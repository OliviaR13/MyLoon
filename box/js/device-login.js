/* 手机确认登录（/api/auth/device）：独立的一种登录方式，不改动 GitHub / Google / 通行密钥的流程。
   未登录的一端显示二维码和两位数；已登录的手机扫码后会打开独立的确认页（/device，见 device-approve.js）。
   电脑上点「手机确认」（已记住账号）时，手机只要开着本站，就会在几秒内自动跳到确认页。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";
import { qrSvg } from "./qr.js";

const KEY = "myloon_box_device_request";
const SEEN = "myloon_box_device_seen";
const POLL_MS = 2000;
const WATCH_MS = 3000;

const call = async (url, body) => {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
    body: body && JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "device"), { status: res.status, code: data.error });
  return data;
};

const store = (key) => ({
  get: () => { try { return sessionStorage.getItem(key) || ""; } catch { return ""; } },
  set: (v) => { try { v ? sessionStorage.setItem(key, v) : sessionStorage.removeItem(key); } catch { /* 隐私模式 */ } },
});
const session = store(KEY); // 扫码来了但手机还没登录：登录后送回确认页
const seenId = store(SEEN); // 已经自动跳转过的请求号，同一个请求不重复跳

// 页面结构和样式由本模块自己插入，现有登录的标记和脚本不用改
const ROW = `
<div class="row" id="deviceRow" hidden>
<span class="row-text"><span>手机确认</span><span class="sub" id="deviceSub">用已登录的手机扫码确认</span></span>
<button class="btn btn-login" id="deviceBtn" type="button"><svg class="b-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg><span id="deviceBtnLbl">扫码登录</span></button>
</div>`;

const DIALOGS = `
<dialog class="conflict-dialog" id="deviceDialog" aria-labelledby="deviceTitle">
<div class="conflict-card device-card">
<h2 id="deviceTitle">手机确认登录</h2>
<div id="deviceStage"><div class="device-qr" id="deviceQr" role="img" aria-label="登录二维码"></div><div class="device-code" id="deviceCode"></div></div>
<p id="deviceText" role="status"></p>
<div class="conflict-actions">
<button class="btn btn-ghost" id="deviceOther" type="button" hidden>换个账号</button>
<button class="btn btn-ghost" id="deviceCancel" type="button">取消</button>
<button class="btn btn-primary" id="deviceRetry" type="button" hidden>重新生成</button>
</div>
</div>
</dialog>`;

function mount() {
  const anchor = $id("accountRow");
  if (!anchor) return;
  anchor.insertAdjacentHTML("beforebegin", ROW);
  document.body.insertAdjacentHTML("beforeend", DIALOGS);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "./styles/device-login.css";
  document.head.append(link);
}

export function initDeviceLogin() {
  // 旧版二维码（/?device=…）：直接转到新的确认页，已经打印 / 发出去的码也能用
  const url = new URL(location.href);
  const scanned = url.searchParams.get("device");
  if (scanned && /^[0-9a-f]{32}$/.test(scanned)) {
    location.replace("/device?id=" + scanned);
    return;
  }

  mount();
  const row = $id("deviceRow");
  const wait = $id("deviceDialog");
  if (!row || !wait) return;

  let enabled = false;
  let signedIn = null; // null：还不知道
  let remembered = "";
  let run = 0; // 每次发起 / 关闭加一，旧的轮询自己停下
  let watching = 0;

  if (url.searchParams.get("login") === "device") toast("已通过手机确认登录");
  if (scanned) {
    url.searchParams.delete("device");
    history.replaceState(null, "", url.pathname + url.search);
  }

  const paintRow = () => {
    row.hidden = !enabled || !!signedIn;
    $id("deviceSub").textContent = remembered ? "发送到 " + remembered + " 的手机确认" : "用已登录的手机扫码确认";
    $id("deviceBtnLbl").textContent = remembered ? "手机确认" : "扫码登录";
  };

  /* ---------- 要登录的这一端 ---------- */
  const note = (text, over) => {
    $id("deviceText").textContent = text;
    $id("deviceStage").toggleAttribute("data-over", !!over);
    $id("deviceRetry").hidden = !over;
  };

  async function start(forget) {
    const mine = ++run;
    $id("deviceQr").replaceChildren();
    $id("deviceCode").textContent = "··";
    note("正在生成…");
    $id("deviceOther").hidden = true;
    if (!wait.open) wait.showModal();
    let made;
    try {
      made = await call("/api/auth/device", { forget: !!forget });
    } catch (err) {
      if (mine === run) note(err.status === 429 ? "操作太频繁了，请稍等一会儿再试。" : "暂时无法发起，请稍后再试。", true);
      return;
    }
    if (mine !== run) return;
    remembered = made.remembered || "";
    paintRow();
    // 手机扫码后打开独立的确认页，而不是首页
    const svg = qrSvg(location.origin + "/device?id=" + made.id);
    if (svg) $id("deviceQr").append(svg);
    $id("deviceCode").textContent = made.code;
    $id("deviceOther").hidden = !remembered;
    note(remembered
      ? "手机上打开着 Loon Box 的话会自动跳到确认页，也可以扫码。请核对两边数字一致。"
      : "用手机相机扫码，在手机上确认。请核对两边数字一致。");
    const until = Date.now() + made.expiresIn * 1000;
    while (mine === run && Date.now() < until) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      if (mine !== run) return;
      let data;
      try { data = await call("/api/auth/device/poll", {}); } catch { continue; }
      if (mine !== run) return;
      if (data.status === "approved") {
        location.assign(data.pendingDeletion ? "/deletion.html" : "/?login=device");
        return;
      }
      if (data.status === "denied") return note("手机上拒绝了这次登录。", true);
      if (data.status === "expired") break;
    }
    if (mine === run) note("二维码已过期。", true);
  }

  $id("deviceBtn").addEventListener("click", () => start(false));
  $id("deviceRetry").addEventListener("click", () => start(false));
  $id("deviceOther").addEventListener("click", () => start(true));
  $id("deviceCancel").addEventListener("click", () => wait.close());
  wait.addEventListener("close", () => { run++; });

  /* ---------- 已登录的手机 ---------- */
  // 有待确认的请求就直接跳到确认页；同一个请求只自动跳一次，免得关掉确认页后又被拉回来
  async function check() {
    if (!enabled || !signedIn || wait.open) return;
    const pendingId = session.get();
    if (pendingId && /^[0-9a-f]{32}$/.test(pendingId)) {
      session.set("");
      seenId.set(pendingId);
      location.assign("/device?id=" + pendingId);
      return;
    }
    let found;
    try {
      found = (await call("/api/auth/device/pending")).request;
    } catch {
      return;
    }
    if (!found || found.id === seenId.get()) return;
    seenId.set(found.id);
    location.assign("/device?id=" + found.id);
  }

  // 手机开着本站（页面可见）时持续检查；切走就停，切回来立刻查一次
  function watch() {
    clearInterval(watching);
    if (document.visibilityState !== "visible" || !enabled || !signedIn) return;
    check();
    watching = setInterval(check, WATCH_MS);
  }
  document.addEventListener("visibilitychange", watch);
  window.addEventListener("pageshow", watch); // 从后台 / 返回键恢复页面
  window.addEventListener("online", watch);

  // 账号行显示出来表示已登录：页面打开时问一次，之后跟着它变化（用别的方式登录、退出）
  const account = $id("accountRow");
  const follow = (next) => {
    if (next === signedIn) return;
    signedIn = next;
    paintRow();
    watch();
  };
  new MutationObserver(() => follow(!account.hidden)).observe(account, { attributes: true, attributeFilter: ["hidden"] });

  Promise.all([call("/api/auth/device"), call("/api/me")]).then(([data, me]) => {
    enabled = data.enabled === true;
    remembered = data.remembered || "";
    follow(!!me.user);
    paintRow();
    watch();
    if (!me.user && session.get()) toast("请先在这台手机上登录，再确认电脑登录");
  }).catch(() => {});
}
