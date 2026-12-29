// GLaDOS 签到提醒 for Loon
// GLaDOS 的签到接口带有 Cloudflare Turnstile 人机验证，脚本无法代替你完成，所以本脚本不会替你签到，
// 只做三件事：① 记住你在 glados.cloud 登录后的会话；② 从网页自己的请求里"顺便"读出今天是否已签到（不额外联网）；
// ③ 每天到点如果还不知道签没签，只读查询一次，没签就推送提醒，点击通知打开签到页。
// 按触发方式分工：
//   http-response（glados.cloud/api/user/info|status|points|checkin）
//       你正常使用 glados.cloud 时：保存登录 Cookie；从 points / checkin 的响应判断今天已签到；
//       手动签到成功时推送一条「签到成功 +N 积分」。响应内容原样放行，不做任何修改。
//   cron       到了提醒时间还没签到，就推送提醒（每天最多 3 次，间隔 2 小时以上）
//   generic    插件页的「立即检查」按钮：马上查一次并推送结果
// 所有登录信息只保存在本机的 Loon 持久化存储里，不会出现在仓库或日志中。
// 文件位置：script/glados/glados_remind.js
// 参数：REMIND 总开关，NOTIFY 通知开关，DEBUG 调试日志（日志不输出任何登录信息），TIME 每天几点开始提醒

const AUTH_KEY = "MyLoon_GLaDOS_auth"; // { cookie, ua, at, exp }
const STATE_KEY = "MyLoon_GLaDOS_state"; // { day, done, reminds, last, expDay, noAuthDay, blockDay }
const INFO_KEY = "MyLoon_GLaDOS_info"; // { points, streak, leftDays, at } 仅用于展示
const HOST = "glados.cloud";
const BASE = "https://" + HOST;
const PAGE = BASE + "/console/checkin";
const TITLE = "GLaDOS 签到提醒";
const MAX_REMINDS = 3; // 每天最多提醒次数
const GAP_MS = 2 * 3600 * 1000; // 两次提醒的最小间隔
const DAY_MS = 24 * 3600 * 1000;
const DEFAULT_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1";

const arg = (typeof $argument === "object" && $argument) || {};
const enabled = String(arg.REMIND) !== "false";
const notify = String(arg.NOTIFY) !== "false";
const debug = String(arg.DEBUG) === "true";
const tm = /^\s*(\d{1,2})\s*[:：]\s*(\d{1,2})\s*$/.exec(String(arg.TIME || "10:00"));
const SCHED = tm ? Math.min(23, +tm[1]) * 60 + Math.min(59, +tm[2]) : 10 * 60; // 开始提醒的时间（分钟数）

const log = (...a) => { if (debug) console.log("[glados_remind] " + a.join(" ")); };
let lastMsg = null; // 「立即检查」会把最后一条结果作为 generic 脚本的返回值，在 Loon 里直接弹出，不依赖通知权限
const push = (sub, body) => { lastMsg = { title: TITLE + " · " + sub, content: body || "" }; if (notify) $notification.post(TITLE, sub, body || "", { openUrl: PAGE }); };
const readJ = (k) => { try { return JSON.parse($persistentStore.read(k) || "null"); } catch (e) { return null; } };
const writeJ = (k, o) => $persistentStore.write(JSON.stringify(o), k);
const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };
const fmtNum = (v) => { const n = num(v); return Math.round(n) === n ? String(n) : n.toFixed(2).replace(/\.?0+$/, ""); };

// GLaDOS 积分记录里的 detail 是东八区日期（实测：UTC 12-17 21:20 签到，记录写的是 12-18），所以固定按 UTC+8 算「今天」
const cnDate = (t) => new Date((t === undefined ? Date.now() : t) + 8 * 3600 * 1000);
const cnDay = (t) => cnDate(t).toISOString().slice(0, 10);
const cnMins = () => { const d = cnDate(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };

const freshState = (day) => ({ day, done: false, reminds: 0, last: 0, expDay: "", noAuthDay: "", blockDay: "" });
// 每天第一次进来时重置当天的计数
function stateOfToday() {
  const day = cnDay();
  const st = Object.assign(freshState(""), readJ(STATE_KEY) || {});
  return st.day === day ? st : freshState(day);
}

// 根据积分记录计算连续签到天数（今天没签就从昨天往前数）
function streakOf(history) {
  const days = {};
  (history || []).forEach((x) => { if (x && x.business === "system:checkin" && x.detail) days[x.detail] = 1; });
  let t = Date.now(), n = 0;
  if (!days[cnDay(t)]) t -= DAY_MS;
  while (days[cnDay(t)]) { n++; t -= DAY_MS; }
  return n;
}

function saveInfo(patch) {
  writeJ(INFO_KEY, Object.assign(readJ(INFO_KEY) || {}, patch, { at: Date.now() }));
}

// koa:sess 是 base64 编码的 JSON，里面有 _expire（毫秒时间戳），用来提前知道登录什么时候过期
function b64decode(s) {
  const T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  s = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/]/g, "");
  let out = "", buf = 0, bits = 0;
  for (let i = 0; i < s.length; i++) {
    buf = (buf << 6) | T.indexOf(s[i]); bits += 6;
    if (bits >= 8) { bits -= 8; out += String.fromCharCode((buf >> bits) & 0xff); }
  }
  return out;
}
function sessionExpire(cookie) {
  const m = /(?:^|[;,]\s*)koa:sess=([^;,\s]+)/.exec(cookie);
  if (!m) return 0;
  try { return num(JSON.parse(b64decode(decodeURIComponent(m[1])))._expire); } catch (e) { return 0; }
}

// ---------- 被动处理网页自己的请求（http-response，不修改任何内容） ----------
function header(h, name) {
  for (const k in h || {}) {
    if (k.toLowerCase() !== name) continue;
    const v = h[k];
    return Array.isArray(v) ? v.join("; ") : String(v || ""); // HTTP/2 可能拆成多个 cookie 头
  }
  return "";
}

function capture(st) {
  const h = $request.headers || {};
  const cookie = header(h, "cookie"), ua = header(h, "user-agent");
  if (!/(koa:sess|gld:sess)=/.test(cookie)) return;
  const old = readJ(AUTH_KEY);
  const wasBad = !old || !old.cookie || st.expDay === st.day || st.noAuthDay === st.day;
  if (old && old.cookie === cookie && !wasBad) return;
  writeJ(AUTH_KEY, { cookie, ua, at: Date.now(), exp: sessionExpire(cookie) });
  if (wasBad) st.last = 0; // 重新登录后解除查询间隔限制
  st.expDay = ""; st.noAuthDay = ""; st.blockDay = "";
  log("已更新登录状态");
  if (wasBad) push("已获取登录状态", "之后每天到点会检查今天有没有签到，没签就提醒你。");
}

function observe() {
  const st = stateOfToday();
  const wasDone = st.done;
  const path = String($request.url || "").replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
  const method = String($request.method || "GET").toUpperCase();
  const status = num($response && ($response.status || $response.statusCode));
  let json = null;
  try { json = JSON.parse(($response && $response.body) || "null"); } catch (e) {}
  log(method + " " + path + " → HTTP " + (status || "-") + (json ? " code=" + json.code : " 非 JSON"));

  if (json && json.code === 0) {
    try { capture(st); } catch (e) { log("capture error " + e); }
    if (/\/api\/user\/checkin$/.test(path) && method === "POST") {
      // 你刚刚手动签到：响应里带着最新的积分记录
      const list = Array.isArray(json.list) ? json.list : [];
      const rec = list.find((x) => x && x.business === "system:checkin" && x.detail === st.day);
      if (rec || json.repeated === true || /checkin/i.test(String(json.message || ""))) {
        st.done = true;
        const streak = num(json.streak) || streakOf(list);
        const balance = rec ? rec.balance : list[0] && list[0].balance;
        saveInfo({ points: num(balance) || undefined, streak });
        if (!wasDone && json.repeated !== true) {
          const parts = ["本次 +" + fmtNum(rec ? rec.change : json.points) + " 积分"];
          if (streak) parts.push("已连续 " + streak + " 天");
          if (balance !== undefined) parts.push("当前共 " + Math.floor(num(balance)) + " 积分");
          push("签到成功 ✓", parts.join("，") + "。今天不会再提醒。");
        }
      }
    } else if (/\/api\/user\/points$/.test(path) && Array.isArray(json.history)) {
      // 打开控制台时网页会自动拉积分记录，顺便看看今天签了没有，省掉一次定时查询
      if (json.history.some((x) => x && x.business === "system:checkin" && x.detail === st.day)) st.done = true;
      saveInfo({ points: num(json.points), streak: streakOf(json.history) });
    } else if (/\/api\/user\/status$/.test(path) && json.data && json.data.leftDays !== undefined) {
      saveInfo({ leftDays: num(json.data.leftDays) });
    }
  }
  if (st.done !== wasDone) log("今天已签到（来自网页请求）");
  writeJ(STATE_KEY, st);
  $done({});
}

// ---------- 查询今天是否已签到（只读，和网页自己调用的是同一个接口） ----------
function getJson(path, auth) {
  return new Promise((resolve) => {
    const headers = {
      Accept: "application/json, text/plain, */*",
      Cookie: auth.cookie,
      Referer: BASE + "/console",
      "User-Agent": auth.ua || DEFAULT_UA,
    };
    $httpClient.get({ url: BASE + path, headers, timeout: 15000 }, (err, resp, data) => { // timeout 单位是毫秒
      if (err) return resolve({ err: String(err) });
      const status = (resp && (resp.status || resp.statusCode)) || 0;
      let json = null;
      try { json = JSON.parse(data); } catch (e) {}
      resolve({ status, json });
    });
  });
}

// mode: "cron" 定时检查（没到点、已签、已提醒够了就静默）；"manual" 立即检查（一定给出结果）
async function check(mode) {
  const manual = mode === "manual";
  const st = stateOfToday();
  const day = st.day;
  const save = () => writeJ(STATE_KEY, st);

  if (!manual) {
    if (st.done) return save();
    if (cnMins() < SCHED) return save();
    if (st.reminds >= MAX_REMINDS || (st.last && Date.now() - st.last < GAP_MS)) return save();
  }

  const auth = readJ(AUTH_KEY);
  if (!auth || !auth.cookie) {
    if (manual || st.noAuthDay !== day) { st.noAuthDay = day; push("还没有登录信息", "请开着 Loon，用 Safari 打开 " + HOST + " 登录一次，脚本会自动记住。"); }
    return save();
  }
  if (auth.exp && auth.exp < Date.now()) { // 会话已到期，不用联网就知道
    if (manual || st.expDay !== day) { st.expDay = day; push("登录已过期", "请开着 Loon，用 Safari 打开 " + HOST + " 重新登录一次。"); }
    return save();
  }

  const r = await getJson("/api/user/points", auth);
  Object.assign(st, stateOfToday()); // 避免覆盖查询期间写入的「已签到」
  if (!manual && st.done) return;
  log("points → HTTP " + (r.status || "-") + (r.err ? " err=" + r.err : "") + (r.json ? " code=" + r.json.code : " 非 JSON"));

  if (r.err) { // 网络问题：定时检查下个周期再试，不打扰
    if (manual) push("查询失败", "网络出错：" + r.err);
    return save();
  }
  if (r.status >= 500) { // 服务器临时故障，下个周期再试
    if (manual) push("查询失败", "GLaDOS 服务器错误（HTTP " + r.status + "），请稍后再试。");
    return save();
  }
  if (!r.json) { // 返回的不是 JSON，多半是 Cloudflare 拦截页
    if (!manual) st.last = Date.now();
    if (manual || st.blockDay !== day) { st.blockDay = day; push("暂时无法查询", "GLaDOS 返回了非 JSON 内容（HTTP " + r.status + "），可能被 Cloudflare 拦截。请直接打开网页确认今天是否已签到。"); }
    return save();
  }
  if (r.status === 401 || r.status === 403 || r.json.code !== 0 || !Array.isArray(r.json.history)) {
    if (!manual) st.last = Date.now();
    if (manual || st.expDay !== day) { st.expDay = day; push("登录已失效", "请开着 Loon，用 Safari 打开 " + HOST + " 重新登录一次。"); }
    return save();
  }

  const history = r.json.history;
  const streak = streakOf(history);
  saveInfo({ points: num(r.json.points), streak });
  const rec = history.find((x) => x && x.business === "system:checkin" && x.detail === day);
  if (rec) {
    st.done = true;
    if (manual) {
      const parts = ["本次 +" + fmtNum(rec.change) + " 积分", "已连续 " + streak + " 天", "当前共 " + Math.floor(num(r.json.points)) + " 积分"];
      push("今天已签到 ✓", parts.join("，") + "。" + extraInfo(auth));
    }
    return save();
  }

  if (!manual) { st.reminds++; st.last = Date.now(); }
  const keep = streak ? "已连续签到 " + streak + " 天，别断签～" : "";
  push("今天还没签到", (keep ? keep + "\n" : "") + "点击打开 GLaDOS 手动签到（有人机验证，无法自动完成）。" + (manual ? extraInfo(auth) : ""));
  save();
}

// 立即检查时附带的补充信息：会员剩余天数、登录有效期
function extraInfo(auth) {
  const info = readJ(INFO_KEY) || {};
  const out = [];
  if (info.leftDays !== undefined) out.push("会员剩余 " + Math.floor(num(info.leftDays)) + " 天");
  if (auth && auth.exp) out.push("登录有效至 " + cnDay(auth.exp));
  return out.length ? "\n" + out.join("，") + "。" : "";
}

// ---------- 入口 ----------
const S = (typeof $script !== "undefined" && $script) || {};
if (typeof $request !== "undefined" && $request) {
  if (!enabled) $done({});
  else { try { observe(); } catch (e) { log("observe error " + e); $done({}); } }
} else if (!enabled) {
  $done();
} else {
  // 插件里「立即检查」不传 TIME 参数，以此区分 cron 和手动运行（$script 没有 type 字段，name 也不一定是 tag）
  const manual = !("TIME" in arg) || /立即|检查/.test(S.name || "");
  log("运行方式：" + (manual ? "立即检查" : "定时") + "，name=" + (S.name || "-"));
  check(manual ? "manual" : "cron")
    .catch((e) => { log("error " + e); if (manual) push("脚本出错", String((e && e.message) || e)); })
    .then(() => $done(manual && lastMsg ? lastMsg : {}));
}
