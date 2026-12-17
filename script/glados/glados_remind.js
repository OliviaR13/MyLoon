// GLaDOS 签到提醒 for Loon
// GLaDOS 的签到接口带有 Cloudflare Turnstile 人机验证，脚本无法代替你完成，所以本脚本不会替你签到，
// 只做两件事：① 记住你在 glados.cloud 登录后的会话；② 每天到点只读查询今天签到了没有，没签就推送提醒，点击通知打开签到页。
// 按触发方式分工：
//   http-request（glados.cloud/api/user/）  你正常使用 glados.cloud 时，把登录 Cookie 保存到本机
//   cron                                   到了提醒时间还没签到，就推送提醒（每天最多 3 次，间隔 2 小时以上）
//   generic（插件页的「立即检查」按钮）      马上查一次并推送结果
// 所有登录信息只保存在本机的 Loon 持久化存储里，不会出现在仓库或日志中。
// 文件位置：script/glados/glados_remind.js
// 参数：REMIND 总开关，NOTIFY 通知开关，DEBUG 调试日志（日志不输出任何登录信息），TIME 每天几点开始提醒

const AUTH_KEY = "MyLoon_GLaDOS_auth"; // { cookie, ua, at }
const STATE_KEY = "MyLoon_GLaDOS_state"; // { day, done, reminds, last, expDay, noAuthDay, blockDay }
const HOST = "glados.cloud";
const BASE = "https://" + HOST;
const PAGE = BASE + "/console";
const TITLE = "GLaDOS 签到提醒";
const MAX_REMINDS = 3; // 每天最多提醒次数
const GAP_MS = 2 * 3600 * 1000; // 两次提醒的最小间隔

const arg = (typeof $argument === "object" && $argument) || {};
const enabled = String(arg.REMIND) !== "false";
const notify = String(arg.NOTIFY) !== "false";
const debug = String(arg.DEBUG) === "true";
const tm = /^\s*(\d{1,2})\s*[:：]\s*(\d{1,2})\s*$/.exec(String(arg.TIME || "10:00"));
const SCHED = tm ? Math.min(23, +tm[1]) * 60 + Math.min(59, +tm[2]) : 10 * 60; // 开始提醒的时间（分钟数）

const log = (...a) => { if (debug) console.log("[glados_remind] " + a.join(" ")); };
const push = (sub, body) => { if (notify) $notification.post(TITLE, sub, body || "", { openUrl: PAGE, url: PAGE }); };
const readJ = (k) => { try { return JSON.parse($persistentStore.read(k) || "null"); } catch (e) { return null; } };
const writeJ = (k, o) => $persistentStore.write(JSON.stringify(o), k);
const readState = () => Object.assign({ day: "", done: false, reminds: 0, last: 0, expDay: "", noAuthDay: "", blockDay: "" }, readJ(STATE_KEY) || {});

// GLaDOS 积分记录里的 detail 是东八区日期（实测：UTC 前一天 20:25 的记录写的是后一天），所以固定按 UTC+8 算「今天」
const cnNow = () => new Date(Date.now() + 8 * 3600 * 1000);
const cnDay = () => cnNow().toISOString().slice(0, 10);
const cnMins = () => cnNow().getUTCHours() * 60 + cnNow().getUTCMinutes();

// 每天第一次进来时重置当天的计数
function stateOfToday() {
  const st = readState(), day = cnDay();
  if (st.day !== day) return { day, done: false, reminds: 0, last: 0, expDay: "", noAuthDay: "", blockDay: "" };
  return st;
}

// ---------- 抓取登录状态 ----------
function capture() {
  const h = $request.headers || {};
  const get = (n) => { for (const k in h) if (k.toLowerCase() === n) return String(h[k] || ""); return ""; };
  const cookie = get("cookie"), ua = get("user-agent");
  if (!/(koa:sess|gld:sess)/.test(cookie)) return $done({});
  const old = readJ(AUTH_KEY);
  if (!old || old.cookie !== cookie) {
    writeJ(AUTH_KEY, { cookie, ua, at: Date.now() });
    const st = stateOfToday();
    const wasBad = !old || st.expDay === st.day || st.noAuthDay === st.day;
    st.expDay = ""; st.noAuthDay = ""; st.blockDay = "";
    writeJ(STATE_KEY, st);
    log("已更新登录状态");
    if (wasBad) push("已获取登录状态", "之后每天到点会检查今天有没有签到，没签就提醒你。");
  }
  $done({});
}

// ---------- 查询今天是否已签到（只读，和网页自己调用的是同一个接口） ----------
function getJson(path, auth) {
  return new Promise((resolve) => {
    const headers = {
      Accept: "application/json, text/plain, */*",
      Cookie: auth.cookie,
      Referer: PAGE,
      "User-Agent": auth.ua || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1",
    };
    $httpClient.get({ url: BASE + path, headers, timeout: 15 }, (err, resp, data) => {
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

  const r = await getJson("/api/user/points", auth);
  log("points → HTTP " + (r.status || "-") + (r.err ? " err=" + r.err : "") + (r.json ? " code=" + r.json.code : " 非 JSON"));

  if (r.err) { // 网络问题：定时检查下个周期再试，不打扰
    if (manual) push("查询失败", "网络出错：" + r.err);
    return save();
  }
  if (!r.json) { // 返回的不是 JSON，多半是 Cloudflare 拦截页
    if (manual || st.blockDay !== day) { st.blockDay = day; push("暂时无法查询", "GLaDOS 返回了非 JSON 内容（HTTP " + r.status + "），可能被 Cloudflare 拦截。请直接打开网页确认今天是否已签到。"); }
    return save();
  }
  if (r.status === 401 || r.status === 403 || r.json.code !== 0 || !Array.isArray(r.json.history)) {
    if (manual || st.expDay !== day) { st.expDay = day; push("登录已失效", "请开着 Loon，用 Safari 打开 " + HOST + " 重新登录一次。"); }
    return save();
  }

  const rec = r.json.history.find((x) => x && x.business === "system:checkin" && x.detail === day);
  if (rec) {
    st.done = true;
    if (manual) push("今天已签到 ✓", "本次 +" + Number(rec.change) + " 积分，当前共 " + Math.floor(Number(r.json.points)) + " 积分。");
    return save();
  }

  st.reminds++; st.last = Date.now();
  push("今天还没签到", "点击打开 GLaDOS，手动签到一次（有人机验证，无法自动完成）。");
  save();
}

// ---------- 入口 ----------
const S = (typeof $script !== "undefined" && $script) || {};
if (typeof $request !== "undefined" && $request) {
  if (enabled) { try { capture(); } catch (e) { log("capture error " + e); $done({}); } } else $done({});
} else if (!enabled) {
  $done();
} else {
  const manual = S.type === "generic" || /立即|检查/.test(S.name || "");
  check(manual ? "manual" : "cron").catch((e) => { log("error " + e); if (manual) push("脚本出错", String((e && e.message) || e)); }).then(() => $done());
}
