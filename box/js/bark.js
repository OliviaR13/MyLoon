/* Bark 密钥（设置 → 账号管理）：把电脑上的登录请求推送到手机，见 functions/api/account/bark。
   - 输入框默认是密码样式，已设置时只显示一串圆点，真正的密钥不在页面里。
   - 想查看或修改，先验证本人：有通行密钥就验通行密钥，没有就用 GitHub / Google 重新验证（10 分钟内有效）。
   - 重新验证会整页跳走再回来，回来时 account.js 会以为是「注销账号」的重新验证；
     所以跳走前先在 sessionStorage 里记下用途，回来时本模块先把 ?reauth=1 摘掉（要排在 initAccount 前面运行）。
   页面结构和样式由本模块自己插入，index.html 不用改。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";
import { assertPasskey } from "./passkey.js";

const PURPOSE = "myloon_box_reauth_for";
const DOTS = "················";
const HIDE_MS = 30000;
const ICON = (extra) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${extra}</svg>`;
const EYE = ICON("");
const EYE_OFF = ICON('<path d="M3 3l18 18"/>');

const MARKUP = `
<div class="row" id="barkRow" hidden>
<span class="row-text"><span>Bark 通知</span><span class="sub" id="barkSub"></span></span>
<button class="btn btn-ghost" id="barkMain" type="button">添加</button>
</div>
<div class="bark-box" id="barkBox" hidden>
<div class="bark-field">
<input id="barkInput" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" readonly placeholder="粘贴 Bark 密钥或推送链接" aria-label="Bark 密钥">
<button class="bark-eye" id="barkEye" type="button" aria-label="显示密钥" aria-pressed="false">${EYE}</button>
</div>
<p class="bark-msg" id="barkMsg" role="status" hidden></p>
<div class="bark-reauth" id="barkReauth" hidden>
<p>为确认是你本人，请先重新验证身份，验证后会回到这里。</p>
<div class="bark-reauth-btns">
<a class="btn btn-ghost" id="barkReauthGithub" href="/api/auth/login?intent=reauth">用 GitHub 重新验证</a>
<a class="btn btn-ghost" id="barkReauthGoogle" href="/api/auth/google?intent=reauth">用 Google 重新验证</a>
</div>
</div>
<div class="bark-actions">
<button class="btn btn-ghost" id="barkTest" type="button" hidden>发送测试</button>
<button class="btn btn-ghost" id="barkEdit" type="button" hidden>修改</button>
<button class="btn btn-ghost" id="barkRemove" type="button" hidden>移除</button>
<button class="btn btn-ghost" id="barkCancel" type="button" hidden>取消</button>
<button class="btn btn-primary" id="barkSave" type="button" hidden>保存</button>
</div>
</div>`;

const store = {
  get: () => { try { return sessionStorage.getItem(PURPOSE) || ""; } catch { return ""; } },
  set: (v) => { try { v ? sessionStorage.setItem(PURPOSE, v) : sessionStorage.removeItem(PURPOSE); } catch { /* 隐私模式 */ } },
};

async function call(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
      body: body && JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw Object.assign(new Error("网络不太顺畅，请稍后重试"), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export function initBark() {
  // 从「重新验证」回来：只有这个用途是 bark 时才接手，并把 ?reauth=1 摘掉，别让 account.js 去打开注销弹窗
  const url = new URL(location.href);
  const purpose = store.get();
  store.set("");
  let resume = false;
  if (purpose === "bark" && url.searchParams.get("reauth") === "1") {
    resume = true;
    url.searchParams.delete("reauth");
    history.replaceState(null, "", url.pathname + url.search);
  }

  const manage = $id("accountManage");
  const group = $id("passkeyAdd")?.closest(".group");
  if (!manage || !group) return;
  group.insertAdjacentHTML("beforeend", MARKUP);
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "./styles/bark.css";
  document.head.append(css);

  const row = $id("barkRow");
  const sub = $id("barkSub");
  const main = $id("barkMain");
  const box = $id("barkBox");
  const input = $id("barkInput");
  const eye = $id("barkEye");
  const msg = $id("barkMsg");
  const reauth = $id("barkReauth");
  const btn = {
    test: $id("barkTest"),
    edit: $id("barkEdit"),
    remove: $id("barkRemove"),
    cancel: $id("barkCancel"),
    save: $id("barkSave"),
  };

  let enabled = false;
  let configured = false;
  let loaded = false;
  let open = false;
  let editing = false;
  let revealed = false; // 页面里已经有明文密钥（查看过，或者正在输入新的）
  let visible = false;  // 输入框正以明文显示
  let busy = false;
  let hideTimer = 0;
  let askTimer = 0;

  const say = (text, err) => {
    msg.hidden = !text;
    msg.textContent = text || "";
    msg.toggleAttribute("data-err", !!err);
  };

  function paint() {
    row.hidden = !enabled;
    sub.textContent = configured ? "已设置 · 电脑上点「手机确认」时会推送到手机" : "未设置 · 用于把电脑上的登录请求推送到手机";
    main.textContent = open ? "收起" : configured ? "管理" : "添加";
    box.hidden = !enabled || !open;
    input.readOnly = !editing;
    input.type = visible ? "text" : "password";
    eye.innerHTML = visible ? EYE_OFF : EYE;
    eye.setAttribute("aria-pressed", String(visible));
    eye.setAttribute("aria-label", visible ? "隐藏密钥" : "显示密钥");
    btn.test.hidden = !configured || editing;
    btn.edit.hidden = !configured || editing;
    btn.remove.hidden = !configured || !editing;
    btn.cancel.hidden = !editing;
    btn.save.hidden = !editing;
    for (const b of [eye, main, ...Object.values(btn)]) b.disabled = busy;
  }

  function lock() {
    clearTimeout(hideTimer);
    clearTimeout(askTimer);
    btn.remove.textContent = "移除";
    btn.remove.removeAttribute("data-ask");
    editing = false;
    revealed = false;
    visible = false;
    input.value = configured ? DOTS : "";
    reauth.hidden = true;
    paint();
  }

  function setBusy(on) {
    busy = on;
    paint();
  }

  async function askReauth() {
    say("为了安全，需要先重新验证身份。", true);
    reauth.hidden = false;
    try {
      const { res, data } = await call("GET", "/api/account");
      if (res.ok) {
        const kinds = (data.identities || []).map((i) => i.kind);
        const gh = kinds.includes("github");
        const google = kinds.includes("google");
        $id("barkReauthGithub").hidden = !gh && google;
        $id("barkReauthGoogle").hidden = !google && gh;
      }
    } catch { /* 两个都显示 */ }
  }
  for (const id of ["barkReauthGithub", "barkReauthGoogle"]) {
    $id(id).addEventListener("click", () => store.set("bark"));
  }

  // 拿到「本人验证」的凭据：通行密钥断言，或已经验证过（解锁 / 刚重新登录）时的空对象。null 表示要先去重新验证
  async function proof() {
    const { res, data: opt } = await call("POST", "/api/account/bark/options", {});
    if (!res.ok) throw Object.assign(new Error(res.status === 429 ? "操作太频繁了，请稍等一会儿再试。" : opt.message || "暂时不能验证，请稍后再试"), { status: res.status });
    if (opt.mode === "unlocked") return {};
    if (opt.mode === "passkey") {
      say("请在系统弹窗里验证通行密钥…");
      return assertPasskey(opt);
    }
    if (opt.reauthFresh) return {};
    await askReauth();
    return null;
  }

  async function act(action, extra = {}) {
    const credential = await proof();
    if (!credential) return null;
    const { res, data } = await call("POST", "/api/account/bark", { ...credential, ...extra, action });
    if (res.status === 401 && data.error === "reauth_required") {
      await askReauth();
      return null;
    }
    if (!res.ok) throw Object.assign(new Error(res.status === 429 ? "操作太频繁了，请稍等一会儿再试。" : data.message || "操作失败，请重试"), { status: res.status });
    return data;
  }

  const fail = (err) => {
    if (err?.name === "NotAllowedError") say("已取消验证，可以再试一次。", true);
    else say(err?.message || "操作失败，请重试", true);
  };

  async function reveal() {
    const data = await act("reveal");
    return data ? String(data.key || "") : null;
  }

  function startAdd() {
    editing = true;
    revealed = true;
    visible = false;
    input.value = "";
    say("");
    paint();
    input.focus({ preventScroll: true });
  }

  main.addEventListener("click", () => {
    if (busy) return;
    open = !open;
    say("");
    if (!open) { if (!configured) { editing = false; input.value = ""; } lock(); return; }
    if (!configured) startAdd();
    else lock();
    paint();
  });

  // 眼睛：已经有明文就只是切换显示；锁着的时候先验证，再取回密钥临时显示 30 秒
  eye.addEventListener("click", async () => {
    if (busy) return;
    if (revealed) { visible = !visible; paint(); return; }
    setBusy(true);
    say("");
    try {
      const key = await reveal();
      if (key === null) return;
      if (!key) { say("还没有读到密钥，可以点「修改」重新填写。", true); return; }
      input.value = key;
      revealed = true;
      visible = true;
      say("");
      hideTimer = setTimeout(() => { if (!editing) { say(""); lock(); } }, HIDE_MS);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  });

  btn.edit.addEventListener("click", async () => {
    if (busy) return;
    setBusy(true);
    say("");
    try {
      if (!revealed) {
        const key = await reveal();
        if (key === null) return;
        input.value = key;
        revealed = true;
      }
      clearTimeout(hideTimer);
      editing = true;
      visible = false;
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
      if (editing) input.focus({ preventScroll: true });
    }
  });

  btn.cancel.addEventListener("click", () => {
    if (busy) return;
    say("");
    if (!configured) { open = false; input.value = ""; }
    lock();
  });

  btn.save.addEventListener("click", async () => {
    if (busy) return;
    const value = input.value.trim();
    if (!value) { say("请先填写 Bark 密钥。", true); return; }
    setBusy(true);
    say("");
    try {
      const data = await act("save", { key: value });
      if (!data) return;
      configured = true;
      toast("已保存 Bark 密钥");
      say("");
      lock();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  });

  // 移除要点两次：第一次按钮变红提示确认，4 秒内再点一次才执行
  btn.remove.addEventListener("click", async () => {
    if (busy) return;
    if (!btn.remove.hasAttribute("data-ask")) {
      btn.remove.setAttribute("data-ask", "");
      btn.remove.textContent = "确认移除";
      askTimer = setTimeout(() => { btn.remove.removeAttribute("data-ask"); btn.remove.textContent = "移除"; }, 4000);
      return;
    }
    clearTimeout(askTimer);
    setBusy(true);
    say("");
    try {
      const data = await act("delete");
      if (!data) return;
      configured = false;
      open = false;
      toast("已移除 Bark 密钥");
      lock();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  });

  btn.test.addEventListener("click", async () => {
    if (busy) return;
    setBusy(true);
    say("");
    try {
      const { res, data } = await call("POST", "/api/account/bark/test", {});
      if (res.ok) toast("已发送测试通知，请看手机");
      else say(res.status === 429 ? "操作太频繁了，请稍等一会儿再试。" : data.message || "发送失败，请重试", true);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  });

  async function loadStatus() {
    loaded = true;
    try {
      const { res, data } = await call("GET", "/api/account/bark");
      enabled = res.ok && data.enabled === true;
      configured = enabled && data.configured === true;
    } catch {
      enabled = false;
      loaded = false;
    }
    lock();
    if (enabled && resume) {
      resume = false;
      open = true;
      if (!configured) startAdd();
      paint();
      $id("settingsBtn")?.click();
      setTimeout(() => row.scrollIntoView({ block: "center" }), 350);
      toast("已重新验证身份，现在可以查看或修改 Bark 密钥");
    }
  }

  // accountManage 显示出来表示已登录
  const sync = () => {
    if (!manage.hidden) {
      if (!loaded) loadStatus();
      return;
    }
    loaded = enabled = configured = open = false;
    lock();
  };
  new MutationObserver(sync).observe(manage, { attributes: true, attributeFilter: ["hidden"] });
  sync();
  paint();
}
