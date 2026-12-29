/* 账号密码登录与管理（仅作为已登录账号的补充登录方式，不开放独立注册）。
   - 未登录时在设置 → 账号下显示「密码登录」入口，弹窗输入用户名和密码。
   - 登录后在设置 → 账号管理里可以设置、修改、重置或移除密码；忘记当前密码时可通过通行密钥或 GitHub 重新验证重置。
   - 必须在 account.js 之前初始化，以便先拦截属于密码重置的 ?reauth=1 回调。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";
import { assertPasskey } from "./passkey.js";

const REAUTH_KEY = "myloon_box_pw_reauth";
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;
const MIN_PW = 8;
const MAX_PW = 128;

const EYE_SVG = (extra) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${extra}</svg>`;
const EYE = EYE_SVG("");
const EYE_OFF = EYE_SVG('<path d="M3 3l18 18"/>');

const LOGIN_ROW = `
<div class="row" id="passwordLoginRow" hidden>
  <span class="row-text"><span>账号密码</span><span class="sub" id="passwordLoginSub">使用已设置的用户名和密码登录</span></span>
  <button class="btn btn-login" id="passwordLoginBtn" type="button"><svg class="b-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>密码登录</span></button>
</div>`;

const LOGIN_DIALOG = `
<dialog class="conflict-dialog" id="passwordLoginDialog" aria-labelledby="pwLoginTitle">
  <form class="conflict-card" id="passwordLoginForm" novalidate>
    <h2 id="pwLoginTitle">密码登录</h2>
    <p>仅支持已在账号管理中设置过密码的账号。</p>
    <div class="pw-dialog-fields">
      <label class="pw-label">
        <span>用户名</span>
        <span class="pw-field"><input class="pw-plain" id="pwLoginUser" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="输入你设置的用户名" required></span>
      </label>
      <label class="pw-label">
        <span>密码</span>
        <span class="pw-field">
          <input id="pwLoginPass" type="password" autocomplete="current-password" placeholder="输入密码" required>
          <button class="pw-eye" type="button" data-eye="pwLoginPass" aria-label="显示密码" aria-pressed="false">${EYE}</button>
        </span>
      </label>
    </div>
    <p class="pw-msg" id="pwLoginErr" role="alert" hidden></p>
    <div class="conflict-actions">
      <button class="btn btn-ghost" id="pwLoginCancel" type="button">取消</button>
      <button class="btn btn-primary" id="pwLoginSubmit" type="submit">登录</button>
    </div>
  </form>
</dialog>`;

const MANAGE_MARKUP = `
<div class="row" id="passwordManageRow" hidden>
  <span class="row-text"><span>账号密码</span><span class="sub" id="passwordManageSub">正在读取…</span></span>
  <button class="btn btn-ghost" id="passwordManageBtn" type="button">设置</button>
</div>
<form class="pw-box" id="passwordManageBox" hidden novalidate>
  <label class="pw-label">
    <span>登录用户名（3–32 位字母/数字，不区分大小写）</span>
    <span class="pw-field"><input class="pw-plain" id="pwManageUser" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="例如 olivia"></span>
  </label>
  <label class="pw-label" id="pwCurWrap" hidden>
    <span>当前密码</span>
    <span class="pw-field">
      <input id="pwCur" type="password" autocomplete="current-password" placeholder="输入当前密码">
      <button class="pw-eye" type="button" data-eye="pwCur" aria-label="显示密码" aria-pressed="false">${EYE}</button>
    </span>
  </label>
  <div class="pw-forgot-row" id="pwForgotRow" hidden>
    <button class="pw-link" id="pwForgotBtn" type="button">忘记当前密码？用其他方式验证重置</button>
  </div>
  <div class="pw-reauth" id="pwReauthBox" hidden>
    <p id="pwReauthText">为确认是你本人，请先重新验证身份，验证后会回到这里。</p>
    <div class="pw-reauth-btns">
      <a class="btn btn-ghost" id="pwReauthGithub" href="/api/auth/login?intent=reauth">用 GitHub 重新验证</a>
    </div>
  </div>
  <label class="pw-label">
    <span id="pwNewLabel">设置密码（至少 8 位）</span>
    <span class="pw-field">
      <input id="pwNew" type="password" autocomplete="new-password" placeholder="至少 8 位字符">
      <button class="pw-eye" type="button" data-eye="pwNew" aria-label="显示密码" aria-pressed="false">${EYE}</button>
    </span>
  </label>
  <label class="pw-label">
    <span>确认密码</span>
    <span class="pw-field">
      <input id="pwConfirm" type="password" autocomplete="new-password" placeholder="再次输入新密码">
      <button class="pw-eye" type="button" data-eye="pwConfirm" aria-label="显示密码" aria-pressed="false">${EYE}</button>
    </span>
  </label>
  <p class="pw-msg" id="pwManageMsg" role="status" hidden></p>
  <div class="pw-actions">
    <button class="btn btn-ghost" id="pwRemoveBtn" type="button" hidden>移除密码</button>
    <button class="btn btn-ghost" id="pwCancelBtn" type="button">取消</button>
    <button class="btn btn-primary" id="pwSaveBtn" type="submit">保存</button>
  </div>
</form>`;

const store = {
  get: () => { try { return sessionStorage.getItem(REAUTH_KEY) || ""; } catch { return ""; } },
  set: (v) => { try { v ? sessionStorage.setItem(REAUTH_KEY, v) : sessionStorage.removeItem(REAUTH_KEY); } catch { /* 隐私模式 */ } },
};

async function call(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { accept: "application/json", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw Object.assign(new Error("网络不太顺畅，请稍后重试"), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function bindEyes(root) {
  root?.querySelectorAll("[data-eye]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $id(btn.dataset.eye);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "隐藏密码" : "显示密码");
      btn.innerHTML = show ? EYE_OFF : EYE;
    });
  });
}

function resetEyes(root) {
  root?.querySelectorAll("[data-eye]").forEach((btn) => {
    const input = $id(btn.dataset.eye);
    if (input) input.type = "password";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "显示密码");
    btn.innerHTML = EYE;
  });
}

function suggestUsername(login) {
  const s = String(login || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return USERNAME_RE.test(s) ? s : "";
}

export function initPassword() {
  // 拦截属于「忘记密码重置」的 GitHub 重新验证回调
  const url = new URL(location.href);
  let resumeReset = false;
  if (store.get() === "1") {
    store.set("");
    if (url.searchParams.get("reauth") === "1") {
      resumeReset = true;
      url.searchParams.delete("reauth");
      history.replaceState(null, "", url.pathname + url.search);
    }
  }

  const passkeyRow = $id("passkeyRow");
  const githubManageRow = $id("linkGithubBtn")?.closest(".row");
  if (!passkeyRow || !githubManageRow) return;

  passkeyRow.insertAdjacentHTML("afterend", LOGIN_ROW);
  githubManageRow.insertAdjacentHTML("afterend", MANAGE_MARKUP);
  document.body.insertAdjacentHTML("beforeend", LOGIN_DIALOG);

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "./styles/password.css";
  document.head.append(css);

  const loginRow = $id("passwordLoginRow");
  const loginBtn = $id("passwordLoginBtn");
  const loginDialog = $id("passwordLoginDialog");
  const loginForm = $id("passwordLoginForm");
  const loginUser = $id("pwLoginUser");
  const loginPass = $id("pwLoginPass");
  const loginErr = $id("pwLoginErr");
  const loginCancel = $id("pwLoginCancel");
  const loginSubmit = $id("pwLoginSubmit");

  const manageRow = $id("passwordManageRow");
  const manageSub = $id("passwordManageSub");
  const manageBtn = $id("passwordManageBtn");
  const manageBox = $id("passwordManageBox");
  const manageUser = $id("pwManageUser");
  const curWrap = $id("pwCurWrap");
  const curInput = $id("pwCur");
  const forgotRow = $id("pwForgotRow");
  const forgotBtn = $id("pwForgotBtn");
  const reauthBox = $id("pwReauthBox");
  const reauthGithub = $id("pwReauthGithub");
  const newLabel = $id("pwNewLabel");
  const newInput = $id("pwNew");
  const confirmInput = $id("pwConfirm");
  const manageMsg = $id("pwManageMsg");
  const removeBtn = $id("pwRemoveBtn");
  const cancelBtn = $id("pwCancelBtn");
  const saveBtn = $id("pwSaveBtn");

  bindEyes(loginDialog);
  bindEyes(manageBox);

  let enabled = false;
  let signedIn = false;
  let currentLogin = "";
  let configured = false;
  let username = "";
  let methodCount = 0;
  let open = false;
  let busy = false;
  let resetMode = false; // 通过 GitHub 或通行密钥验证后进入免旧密码重置模式
  let pendingPasskeyAssertion = null;
  let askTimer = 0;

  const sayLoginErr = (text) => {
    loginErr.hidden = !text;
    loginErr.textContent = text || "";
    loginErr.toggleAttribute("data-err", !!text);
  };

  const sayManage = (text, err = false) => {
    manageMsg.hidden = !text;
    manageMsg.textContent = text || "";
    manageMsg.toggleAttribute("data-err", !!err);
  };

  const clearRemoveAsk = () => {
    clearTimeout(askTimer);
    removeBtn.removeAttribute("data-ask");
    removeBtn.textContent = "移除密码";
  };

  function paintLoginRow() {
    loginRow.hidden = !enabled || signedIn;
  }

  function paintManage() {
    manageRow.hidden = !signedIn || !enabled;
    if (!signedIn || !enabled) {
      manageBox.hidden = true;
      return;
    }
    const last = configured && methodCount <= 1;
    if (configured) {
      manageSub.textContent = "用户名：" + username + (last ? " · 唯一的登录方式" : "");
      manageBtn.textContent = open ? "收起" : "管理";
    } else {
      manageSub.textContent = "未设置 · 设置后可用用户名和密码登录";
      manageBtn.textContent = open ? "收起" : "设置";
    }
    manageBox.hidden = !open;
    curWrap.hidden = !configured || resetMode;
    forgotRow.hidden = !configured || resetMode;
    newLabel.textContent = configured ? "新密码（至少 8 位）" : "设置密码（至少 8 位）";
    removeBtn.hidden = !configured;
    removeBtn.disabled = busy || last;
    removeBtn.title = last ? "至少保留一种登录方式" : "";
    saveBtn.disabled = busy;
    cancelBtn.disabled = busy;
    forgotBtn.disabled = busy;
    manageBtn.disabled = busy;
  }

  function closeManage() {
    open = false;
    resetMode = false;
    pendingPasskeyAssertion = null;
    reauthBox.hidden = true;
    curInput.value = "";
    newInput.value = "";
    confirmInput.value = "";
    resetEyes(manageBox);
    clearRemoveAsk();
    sayManage("");
    paintManage();
  }

  function openManage({ asReset = false } = {}) {
    open = true;
    resetMode = asReset;
    pendingPasskeyAssertion = null;
    reauthBox.hidden = true;
    curInput.value = "";
    newInput.value = "";
    confirmInput.value = "";
    manageUser.value = configured ? username : (manageUser.value.trim() || suggestUsername(currentLogin));
    resetEyes(manageBox);
    clearRemoveAsk();
    sayManage(asReset ? "已重新验证身份，请输入新的密码并保存。" : "");
    paintManage();
    setTimeout(() => {
      if (asReset || !configured) (configured ? newInput : (manageUser.value ? newInput : manageUser)).focus({ preventScroll: true });
      else curInput.focus({ preventScroll: true });
    }, 30);
  }

  /* ---------- 未登录：密码登录弹窗 ---------- */
  function openLoginDialog() {
    if (!enabled || signedIn || loginDialog.open) return;
    loginPass.value = "";
    sayLoginErr("");
    resetEyes(loginDialog);
    loginDialog.showModal();
    setTimeout(() => (loginUser.value ? loginPass : loginUser).focus({ preventScroll: true }), 30);
  }

  function closeLoginDialog() {
    if (!loginDialog.open) return;
    loginPass.value = "";
    resetEyes(loginDialog);
    loginDialog.close();
  }

  loginBtn.addEventListener("click", openLoginDialog);
  loginCancel.addEventListener("click", closeLoginDialog);
  loginDialog.addEventListener("click", (e) => { if (e.target === loginDialog) closeLoginDialog(); });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = loginUser.value.trim();
    const p = loginPass.value;
    if (!u || !p) {
      sayLoginErr("请输入用户名和密码");
      return;
    }
    loginSubmit.disabled = true;
    loginSubmit.textContent = "正在登录…";
    sayLoginErr("");
    try {
      const { res, data } = await call("POST", "/api/auth/password/login", { username: u, password: p });
      if (!res.ok) {
        const msg = res.status === 429
          ? "尝试次数过多，请稍等一分钟后再试"
          : (data.message || "用户名或密码不正确");
        sayLoginErr(msg);
        return;
      }
      if (data.pendingDeletion) {
        location.assign("/deletion.html");
        return;
      }
      closeLoginDialog();
      if (data.totpRequired) {
        document.dispatchEvent(new CustomEvent("totp:required"));
        return;
      }
      document.dispatchEvent(new CustomEvent("password:login"));
    } catch (err) {
      sayLoginErr(err.message || "登录失败，请稍后重试");
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "登录";
    }
  });

  /* ---------- 已登录：设置 / 修改 / 重置 / 移除密码 ---------- */
  manageBtn.addEventListener("click", () => {
    if (busy) return;
    if (open) closeManage();
    else openManage();
  });

  cancelBtn.addEventListener("click", () => {
    if (!busy) closeManage();
  });

  reauthGithub.addEventListener("click", () => {
    store.set("1");
  });

  forgotBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    sayManage("");
    reauthBox.hidden = true;
    paintManage();
    try {
      const { res, data } = await call("POST", "/api/account/password/options", {});
      if (!res.ok) {
        sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "暂时无法发起验证，请稍后重试"), true);
        return;
      }
      if (data.mode === "passkey") {
        sayManage("请在系统弹窗里用通行密钥验证身份…");
        const assertion = await assertPasskey(data);
        pendingPasskeyAssertion = assertion;
        resetMode = true;
        sayManage("通行密钥验证通过，请输入新的密码并保存。");
        paintManage();
        newInput.focus({ preventScroll: true });
      } else if (data.mode === "oauth") {
        if (data.reauthFresh) {
          resetMode = true;
          sayManage("身份验证仍在有效期内，请输入新的密码并保存。");
          paintManage();
          newInput.focus({ preventScroll: true });
        } else {
          reauthBox.hidden = false;
        }
      } else {
        sayManage("当前账号未绑定 GitHub 或通行密钥，无法免旧密码重置。", true);
      }
    } catch (err) {
      if (err?.name === "NotAllowedError") sayManage("已取消通行密钥验证，可以再试一次。", true);
      else sayManage(err.message || "验证失败，请重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  manageBox.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const u = manageUser.value.trim().toLowerCase();
    const cur = curInput.value;
    const next = newInput.value;
    const confirm = confirmInput.value;

    if (!USERNAME_RE.test(u)) {
      sayManage("用户名需为 3–32 位，以字母或数字开头，仅限字母、数字、点、下划线和短横线", true);
      manageUser.focus();
      return;
    }
    if (configured && !resetMode && !cur) {
      sayManage("请输入当前密码，或点击下方「忘记当前密码」重新验证重置", true);
      curInput.focus();
      return;
    }
    if (next.length < MIN_PW || next.length > MAX_PW || !next.trim()) {
      sayManage(`密码需为 ${MIN_PW}–${MAX_PW} 位，且不能全为空格`, true);
      newInput.focus();
      return;
    }
    if (next !== confirm) {
      sayManage("两次输入的新密码不一致", true);
      confirmInput.focus();
      return;
    }

    busy = true;
    sayManage("");
    clearRemoveAsk();
    paintManage();
    try {
      const payload = { username: u, newPassword: next };
      if (configured && !resetMode) payload.currentPassword = cur;
      if (pendingPasskeyAssertion) Object.assign(payload, pendingPasskeyAssertion);

      const { res, data } = await call("POST", "/api/account/password", payload);
      if (!res.ok) {
        if (data.error === "challenge" || data.error === "reauth_required") {
          pendingPasskeyAssertion = null;
          resetMode = false;
        }
        const msg = res.status === 429 ? "操作太频繁了，请稍等一会儿再试" : (data.message || "保存失败，请重试");
        sayManage(msg, true);
        return;
      }
      const wasConfigured = configured;
      configured = true;
      username = data.username || u;
      closeManage();
      toast(wasConfigured ? "密码已更新，其他设备已退出登录" : "已设置账号密码，用户名：" + username);
      document.dispatchEvent(new CustomEvent("password:change"));
    } catch (err) {
      sayManage(err.message || "保存失败，请稍后重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  removeBtn.addEventListener("click", async () => {
    if (busy || removeBtn.disabled) return;
    if (!removeBtn.hasAttribute("data-ask")) {
      removeBtn.setAttribute("data-ask", "");
      removeBtn.textContent = "确认移除";
      askTimer = setTimeout(clearRemoveAsk, 4000);
      return;
    }
    clearRemoveAsk();
    busy = true;
    sayManage("");
    paintManage();
    try {
      const { res, data } = await call("DELETE", "/api/account/password");
      if (!res.ok) {
        sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "移除失败，请重试"), true);
        return;
      }
      configured = false;
      username = "";
      closeManage();
      toast("已移除账号密码");
      document.dispatchEvent(new CustomEvent("password:change"));
    } catch (err) {
      sayManage(err.message || "移除失败，请稍后重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  /* ---------- 状态同步 ---------- */
  async function checkEnabled() {
    try {
      const { res, data } = await call("GET", "/api/auth/password");
      if (res.ok && typeof data.enabled === "boolean") enabled = data.enabled;
    } catch {
      /* 网络失败保持原状态 */
    }
    paintLoginRow();
    paintManage();
  }

  document.addEventListener("account:methods", (e) => {
    const detail = e.detail || {};
    signedIn = !!detail.user;
    currentLogin = detail.user?.login || "";
    const pw = detail.password;
    if (pw && typeof pw.enabled === "boolean") enabled = pw.enabled;
    configured = !!(signedIn && pw?.configured);
    username = signedIn ? (pw?.username || "") : "";
    methodCount = Number(detail.methodCount) || 0;
    if (!signedIn) closeManage();
    paintLoginRow();
    paintManage();
    if (resumeReset && signedIn && enabled && configured) {
      resumeReset = false;
      openManage({ asReset: true });
      $id("settingsBtn")?.click();
      setTimeout(() => manageRow.scrollIntoView({ block: "center" }), 350);
      toast("已重新验证身份，现在可以重置密码");
    }
  });

  checkEnabled();
}
