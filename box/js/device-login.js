/* 手机确认登录（/api/auth/device）：独立的一种登录方式，不改动 GitHub / Google / 通行密钥的流程。
   未登录的一端显示二维码和两位数；已登录的手机扫码后会打开独立的确认页（/device，见 device-approve.js），
   或者打开本站时自动弹出确认。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";
import { assertPasskey } from "./passkey.js";
import { qrSvg } from "./qr.js";

const KEY = "myloon_box_device_request";
const POLL_MS = 2000;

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

const session = {
  get: () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } },
  set: (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* 隐私模式 */ } },
};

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
</dialog>

<dialog class="conflict-dialog" id="approveDialog" aria-labelledby="approveTitle">
<div class="conflict-card device-card">
<h2 id="approveTitle">允许这台设备登录你的账号？</h2>
<div class="device-code" id="approveCode"></div>
<p id="approveFrom"></p>
<p>只有当你本人正在那台设备上登录、并且数字一致时才确认。别人发来的二维码或链接请拒绝。</p>
<div class="conflict-actions">
<button class="btn btn-ghost" id="approveNo" type="button">拒绝</button>
<button class="btn btn-primary" id="approveOk" type="button">确认登录</button>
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
  const ask = $id("approveDialog");
  if (!row || !wait || !ask) return;

  let enabled = false;
  let signedIn = null; // null：还不知道
  let remembered = "";
  let run = 0; // 每次发起 / 关闭加一，旧的轮询自己停下
  let asking = null;
  const seen = new Set();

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
      ? "在手机上打开 Loon Box 会自动弹出确认，也可以扫码。请核对两边数字一致。"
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
  async function check() {
    if (!enabled || !signedIn || ask.open || wait.open) return;
    // 刚才是扫码来的、但手机当时还没登录：登录完回到首页后，送回确认页继续
    const pendingId = session.get();
    if (pendingId && /^[0-9a-f]{32}$/.test(pendingId)) {
      session.set("");
      location.assign("/device?id=" + pendingId);
      return;
    }
    let found;
    try {
      found = (await call("/api/auth/device/pending")).request;
    } catch {
      return;
    }
    if (!found || ask.open || seen.has(found.id)) return;
    asking = found;
    $id("approveCode").textContent = found.code;
    $id("approveFrom").textContent = [found.device, found.place].filter(Boolean).join(" · ");
    $id("approveOk").disabled = $id("approveNo").disabled = false;
    ask.showModal();
  }

  const done = (message) => {
    if (asking) seen.add(asking.id);
    session.set("");
    ask.close();
    toast(message);
  };

  $id("approveOk").addEventListener("click", async () => {
    const id = asking?.id;
    if (!id) return;
    $id("approveOk").disabled = $id("approveNo").disabled = true;
    try {
      const opt = await call("/api/auth/device/approve", { id, action: "options" });
      const assertion = opt.mode === "passkey" ? await assertPasskey(opt) : undefined;
      await call("/api/auth/device/approve", { id, action: "approve", assertion });
      done("已确认，电脑上会自动登录");
    } catch (err) {
      if (err.status === 410) return done("这个登录请求已过期");
      $id("approveOk").disabled = $id("approveNo").disabled = false;
      if (err.name !== "NotAllowedError") toast("确认没有成功，请重试");
    }
  });
  $id("approveNo").addEventListener("click", async () => {
    const id = asking?.id;
    if (!id) return;
    try { await call("/api/auth/device/approve", { id, action: "deny" }); } catch { /* 请求会自己过期 */ }
    done("已拒绝这次登录");
  });
  // Esc 只是先关掉，不算拒绝；这次打开页面不再重复弹
  ask.addEventListener("cancel", () => { if (asking) seen.add(asking.id); session.set(""); });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });

  // 账号行显示出来表示已登录：页面打开时问一次，之后跟着它变化（用别的方式登录、退出）
  const account = $id("accountRow");
  const follow = (next) => {
    if (next === signedIn) return;
    signedIn = next;
    paintRow();
    if (next) check();
  };
  new MutationObserver(() => follow(!account.hidden)).observe(account, { attributes: true, attributeFilter: ["hidden"] });

  Promise.all([call("/api/auth/device"), call("/api/me")]).then(([data, me]) => {
    enabled = data.enabled === true;
    remembered = data.remembered || "";
    follow(!!me.user);
    paintRow();
    if (!me.user && session.get()) toast("请先在这台手机上登录，再确认电脑登录");
  }).catch(() => {});
}
