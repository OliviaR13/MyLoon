/* TOTP 两步验证（验证器动态码 + 一次性恢复码）：
   - 登录第二步弹窗：响应密码登录返回的 totpRequired 或 GitHub 回调的 /?totp=1。
   - 账号管理面板：生成二维码与密钥、首次验证开启、展示并复制 8 个一次性恢复码、重新生成恢复码、关闭两步验证（支持动态码/恢复码或通行密钥）。
   - 必须在 bark.js / password.js / account.js 之前初始化，确保 ?totp=1 时暂存 reauth 用途。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";
import { qrSvg } from "./qr.js";
import { assertPasskey } from "./passkey.js";

const BARK_REAUTH_KEY = "myloon_box_reauth_for";
const PW_REAUTH_KEY = "myloon_box_pw_reauth";

const LOGIN_DIALOG = `
<dialog class="conflict-dialog" id="totpLoginDialog" aria-labelledby="totpLoginTitle">
  <form class="conflict-card" id="totpLoginForm" novalidate>
    <h2 id="totpLoginTitle">两步验证</h2>
    <p id="totpLoginLead">请输入验证器 App 中的 6 位动态码。</p>
    <div style="margin:0 0 12px">
      <input class="totp-input" id="totpLoginInput" type="text" inputmode="numeric" autocomplete="one-time-code" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="12" placeholder="6 位动态码" aria-label="两步验证码" required>
    </div>
    <div class="totp-mode-row">
      <button class="totp-link" id="totpLoginSwitch" type="button">改用一次性恢复码</button>
    </div>
    <p class="totp-msg" id="totpLoginErr" role="alert" hidden></p>
    <div class="conflict-actions" style="margin-top:12px">
      <button class="btn btn-ghost" id="totpLoginCancel" type="button">取消</button>
      <button class="btn btn-primary" id="totpLoginSubmit" type="submit">验证</button>
    </div>
  </form>
</dialog>`;

const MANAGE_MARKUP = `
<div class="row" id="totpManageRow" hidden>
  <span class="row-text"><span>两步验证 (TOTP)</span><span class="sub" id="totpManageSub">正在读取…</span></span>
  <button class="btn btn-ghost" id="totpManageBtn" type="button">开启</button>
</div>
<div class="totp-box" id="totpManageBox" hidden>
  <div class="totp-step" id="totpSetupStep" hidden>
    <p class="totp-hint">使用验证器 App（如 Apple 密码、Google Authenticator、1Password 等）扫描下方二维码，或手动输入密钥。</p>
    <div class="totp-qr-wrap" id="totpQr" role="img" aria-label="两步验证二维码"></div>
    <div class="totp-secret-row">
      <span class="totp-secret-code" id="totpSecretText"></span>
      <button class="btn btn-ghost" id="totpCopySecret" type="button">复制密钥</button>
    </div>
    <input class="totp-input" id="totpSetupCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="输入验证器显示的 6 位动态码" aria-label="6 位动态码">
    <div class="totp-actions">
      <button class="btn btn-ghost" id="totpSetupCancel" type="button">取消</button>
      <button class="btn btn-primary" id="totpSetupVerify" type="button">验证并开启</button>
    </div>
  </div>

  <div class="totp-step" id="totpCodesStep" hidden>
    <p class="totp-hint"><strong>请立即保存这些一次性恢复码</strong>（仅显示这一次）。如果更换手机或丢失验证器，每个恢复码可用来登录一次。</p>
    <div class="totp-codes" id="totpCodesGrid"></div>
    <div class="totp-actions">
      <button class="btn btn-ghost" id="totpCopyCodes" type="button">复制全部</button>
      <button class="btn btn-primary" id="totpCodesDone" type="button">我已保存</button>
    </div>
  </div>

  <div class="totp-step" id="totpActiveStep" hidden>
    <p class="totp-hint" id="totpActiveHint">已开启两步验证。通过 GitHub 或账号密码登录时，需额外输入验证器 6 位动态码。</p>
    <div class="totp-panel-bar">
      <button class="btn btn-ghost" id="totpRegenBtn" type="button">重新生成恢复码</button>
      <button class="btn btn-ghost totp-danger-btn" id="totpDisableBtn" type="button">关闭两步验证</button>
    </div>
    <div class="totp-step" id="totpActionForm" hidden>
      <p class="totp-hint" id="totpActionHint"></p>
      <input class="totp-input" id="totpActionCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="12" placeholder="输入 6 位动态码" aria-label="验证码">
      <div class="totp-actions">
        <button class="btn btn-ghost" id="totpDisablePasskey" type="button" hidden>用通行密钥关闭</button>
        <button class="btn btn-ghost" id="totpActionCancel" type="button">取消</button>
        <button class="btn btn-primary" id="totpActionSubmit" type="button">确认</button>
      </div>
    </div>
  </div>

  <p class="totp-msg" id="totpManageMsg" role="status" hidden></p>
</div>`;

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

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const formatSecret = (s) => String(s || "").replace(/(.{4})(?=.)/g, "$1 ");

export function initTotp() {
  // 如果当前是 /?totp=1（GitHub 回调触发的两步验证），先暂存 bark/password 的 reauth 标记，防止它们初始化时清掉
  const url = new URL(location.href);
  const fromRedirect = url.searchParams.get("totp") === "1";
  let savedBarkReauth = "";
  let savedPwReauth = "";
  if (fromRedirect) {
    try {
      savedBarkReauth = sessionStorage.getItem(BARK_REAUTH_KEY) || "";
      savedPwReauth = sessionStorage.getItem(PW_REAUTH_KEY) || "";
    } catch { /* 隐私模式 */ }
    url.searchParams.delete("totp");
    history.replaceState(null, "", url.pathname + url.search);
  }

  const githubManageRow = $id("linkGithubBtn")?.closest(".row");
  if (!githubManageRow) return;

  githubManageRow.insertAdjacentHTML("afterend", MANAGE_MARKUP);
  document.body.insertAdjacentHTML("beforeend", LOGIN_DIALOG);

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "./styles/totp.css";
  document.head.append(css);

  // 登录二次验证弹窗元素
  const loginDialog = $id("totpLoginDialog");
  const loginForm = $id("totpLoginForm");
  const loginLead = $id("totpLoginLead");
  const loginInput = $id("totpLoginInput");
  const loginSwitch = $id("totpLoginSwitch");
  const loginErr = $id("totpLoginErr");
  const loginCancel = $id("totpLoginCancel");
  const loginSubmit = $id("totpLoginSubmit");

  // 账号管理面板元素
  const manageRow = $id("totpManageRow");
  const manageSub = $id("totpManageSub");
  const manageBtn = $id("totpManageBtn");
  const manageBox = $id("totpManageBox");
  const manageMsg = $id("totpManageMsg");

  const setupStep = $id("totpSetupStep");
  const qrWrap = $id("totpQr");
  const secretText = $id("totpSecretText");
  const copySecretBtn = $id("totpCopySecret");
  const setupCode = $id("totpSetupCode");
  const setupCancel = $id("totpSetupCancel");
  const setupVerify = $id("totpSetupVerify");

  const codesStep = $id("totpCodesStep");
  const codesGrid = $id("totpCodesGrid");
  const copyCodesBtn = $id("totpCopyCodes");
  const codesDoneBtn = $id("totpCodesDone");

  const activeStep = $id("totpActiveStep");
  const activeHint = $id("totpActiveHint");
  const regenBtn = $id("totpRegenBtn");
  const disableBtn = $id("totpDisableBtn");
  const actionForm = $id("totpActionForm");
  const actionHint = $id("totpActionHint");
  const actionCode = $id("totpActionCode");
  const disablePasskeyBtn = $id("totpDisablePasskey");
  const actionCancel = $id("totpActionCancel");
  const actionSubmit = $id("totpActionSubmit");

  let enabled = false;
  let signedIn = false;
  let configured = false;
  let remainingRecovery = 0;
  let hasPasskey = false;
  let open = false;
  let view = "idle"; // idle | setup | codes | active
  let activeAction = ""; // "" | "regen" | "disable"
  let busy = false;
  let currentSecret = "";
  let latestCodes = [];
  let loginRecoveryMode = false;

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

  /* ---------- 登录第二步验证弹窗 ---------- */
  function paintLoginMode() {
    if (loginRecoveryMode) {
      loginLead.textContent = "请输入保存的一次性恢复码（格式如 XXXX-XXXX），每个恢复码仅可使用一次。";
      loginInput.inputMode = "text";
      loginInput.placeholder = "XXXX-XXXX";
      loginInput.setAttribute("data-recovery", "");
      loginSwitch.textContent = "改用 6 位动态码";
    } else {
      loginLead.textContent = "请输入验证器 App 中的 6 位动态码。";
      loginInput.inputMode = "numeric";
      loginInput.placeholder = "6 位动态码";
      loginInput.removeAttribute("data-recovery");
      loginSwitch.textContent = "改用一次性恢复码";
    }
    loginInput.value = "";
    sayLoginErr("");
  }

  function openLoginDialog() {
    if (loginDialog.open) return;
    loginRecoveryMode = false;
    paintLoginMode();
    loginDialog.showModal();
    setTimeout(() => loginInput.focus({ preventScroll: true }), 40);
  }

  function closeLoginDialog() {
    if (!loginDialog.open) return;
    loginInput.value = "";
    sayLoginErr("");
    loginDialog.close();
  }

  loginSwitch.addEventListener("click", () => {
    loginRecoveryMode = !loginRecoveryMode;
    paintLoginMode();
    loginInput.focus({ preventScroll: true });
  });
  loginCancel.addEventListener("click", closeLoginDialog);
  loginDialog.addEventListener("click", (e) => { if (e.target === loginDialog) closeLoginDialog(); });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = loginInput.value.trim();
    if (!code) {
      sayLoginErr(loginRecoveryMode ? "请输入一次性恢复码" : "请输入 6 位动态码");
      loginInput.focus();
      return;
    }
    loginSubmit.disabled = true;
    loginSubmit.textContent = "正在验证…";
    sayLoginErr("");
    try {
      const { res, data } = await call("POST", "/api/auth/totp/verify", { code });
      if (!res.ok) {
        const msg = res.status === 429
          ? "尝试次数过多，请稍等一分钟后再试"
          : (data.message || "验证码或恢复码不正确");
        sayLoginErr(msg);
        return;
      }
      if (data.pendingDeletion) {
        location.assign("/deletion.html");
        return;
      }
      closeLoginDialog();
      if (data.reauth) {
        try {
          if (savedBarkReauth) sessionStorage.setItem(BARK_REAUTH_KEY, savedBarkReauth);
          if (savedPwReauth) sessionStorage.setItem(PW_REAUTH_KEY, savedPwReauth);
        } catch { /* 隐私模式 */ }
        location.assign("/?reauth=1");
        return;
      }
      document.dispatchEvent(new CustomEvent("totp:login", {
        detail: {
          provider: data.provider || "password",
          usedRecovery: !!data.usedRecovery,
          remainingRecovery: data.remainingRecovery,
        },
      }));
    } catch (err) {
      sayLoginErr(err.message || "验证失败，请稍后重试");
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "验证";
    }
  });

  /* ---------- 账号管理：开启 / 恢复码 / 关闭 ---------- */
  function paintManage() {
    manageRow.hidden = !signedIn || !enabled;
    if (!signedIn || !enabled) {
      manageBox.hidden = true;
      return;
    }
    if (configured) {
      manageSub.textContent = remainingRecovery > 0
        ? `已开启 · 剩余 ${remainingRecovery} 个恢复码`
        : "已开启 · 恢复码已用完，建议重新生成";
      manageBtn.textContent = open ? "收起" : "管理";
    } else {
      manageSub.textContent = "未开启 · 登录时额外输入验证器 6 位动态码";
      manageBtn.textContent = open ? "收起" : "开启";
    }
    manageBtn.disabled = busy;
    manageBox.hidden = !open;
    setupStep.hidden = view !== "setup";
    codesStep.hidden = view !== "codes";
    activeStep.hidden = view !== "active";

    if (view === "active") {
      activeHint.textContent = remainingRecovery > 0
        ? `已开启两步验证，当前剩余 ${remainingRecovery} 个一次性恢复码。`
        : "已开启两步验证，一次性恢复码已全部用完，建议立即重新生成。";
      actionForm.hidden = !activeAction;
      if (activeAction === "regen") {
        actionHint.textContent = "请输入当前验证器的 6 位动态码以重新生成 8 个恢复码（旧恢复码将立即失效）：";
        actionCode.inputMode = "numeric";
        actionCode.placeholder = "6 位动态码";
        actionCode.removeAttribute("data-recovery");
        actionSubmit.textContent = "生成新恢复码";
        actionSubmit.className = "btn btn-primary";
        disablePasskeyBtn.hidden = true;
      } else if (activeAction === "disable") {
        actionHint.textContent = "请输入验证器的 6 位动态码或恢复码以关闭两步验证：";
        actionCode.inputMode = "text";
        actionCode.placeholder = "6 位动态码或恢复码";
        actionCode.setAttribute("data-recovery", "");
        actionSubmit.textContent = "确认关闭";
        actionSubmit.className = "btn btn-danger";
        disablePasskeyBtn.hidden = !hasPasskey;
      }
    }

    setupVerify.disabled = busy;
    setupCancel.disabled = busy;
    regenBtn.disabled = busy;
    disableBtn.disabled = busy;
    actionSubmit.disabled = busy;
    actionCancel.disabled = busy;
    disablePasskeyBtn.disabled = busy;
  }

  function closeManage() {
    open = false;
    view = "idle";
    activeAction = "";
    currentSecret = "";
    latestCodes = [];
    setupCode.value = "";
    actionCode.value = "";
    sayManage("");
    paintManage();
  }

  function showRecoveryCodes(codes) {
    latestCodes = codes || [];
    codesGrid.replaceChildren();
    for (const c of latestCodes) {
      const el = document.createElement("code");
      el.textContent = c;
      codesGrid.append(el);
    }
    view = "codes";
    open = true;
    sayManage("");
    paintManage();
  }

  async function beginSetup() {
    busy = true;
    sayManage("");
    open = true;
    view = "idle";
    paintManage();
    try {
      const { res, data } = await call("POST", "/api/account/totp/setup", {});
      if (!res.ok) {
        sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "无法生成密钥，请重试"), true);
        return;
      }
      currentSecret = data.secret || "";
      secretText.textContent = formatSecret(currentSecret);
      qrWrap.replaceChildren();
      const svg = qrSvg(data.otpauthUrl || "");
      if (svg) qrWrap.append(svg);
      else qrWrap.textContent = "请使用下方密钥手动添加到验证器";
      setupCode.value = "";
      view = "setup";
      paintManage();
      setTimeout(() => setupCode.focus({ preventScroll: true }), 40);
    } catch (err) {
      sayManage(err.message || "无法生成密钥，请稍后重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  }

  manageBtn.addEventListener("click", () => {
    if (busy) return;
    if (open) { closeManage(); return; }
    if (configured) {
      open = true;
      view = "active";
      activeAction = "";
      sayManage("");
      paintManage();
    } else {
      beginSetup();
    }
  });

  copySecretBtn.addEventListener("click", async () => {
    if (!currentSecret) return;
    toast((await copyText(currentSecret)) ? "已复制 TOTP 密钥" : "复制失败，请手动选中复制");
  });

  setupCancel.addEventListener("click", () => { if (!busy) closeManage(); });

  setupVerify.addEventListener("click", async () => {
    if (busy) return;
    const code = setupCode.value.trim();
    if (!code) { sayManage("请输入验证器里的 6 位动态码", true); setupCode.focus(); return; }
    busy = true;
    sayManage("");
    paintManage();
    try {
      const { res, data } = await call("POST", "/api/account/totp/verify", { code });
      if (!res.ok) {
        sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "动态码不正确，请重试"), true);
        return;
      }
      configured = true;
      remainingRecovery = Number(data.remainingRecovery) || (data.recoveryCodes?.length || 0);
      showRecoveryCodes(data.recoveryCodes || []);
      toast("已开启两步验证，请保存恢复码");
      document.dispatchEvent(new CustomEvent("totp:change"));
    } catch (err) {
      sayManage(err.message || "开启失败，请稍后重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  copyCodesBtn.addEventListener("click", async () => {
    if (!latestCodes.length) return;
    toast((await copyText(latestCodes.join("\n"))) ? "已复制全部恢复码" : "复制失败，请手动保存");
  });

  codesDoneBtn.addEventListener("click", () => {
    closeManage();
  });

  regenBtn.addEventListener("click", () => {
    if (busy) return;
    activeAction = activeAction === "regen" ? "" : "regen";
    actionCode.value = "";
    sayManage("");
    paintManage();
    if (activeAction) actionCode.focus({ preventScroll: true });
  });

  disableBtn.addEventListener("click", () => {
    if (busy) return;
    activeAction = activeAction === "disable" ? "" : "disable";
    actionCode.value = "";
    sayManage("");
    paintManage();
    if (activeAction) actionCode.focus({ preventScroll: true });
  });

  actionCancel.addEventListener("click", () => {
    if (busy) return;
    activeAction = "";
    actionCode.value = "";
    sayManage("");
    paintManage();
  });

  actionSubmit.addEventListener("click", async () => {
    if (busy || !activeAction) return;
    const code = actionCode.value.trim();
    if (!code) {
      sayManage(activeAction === "regen" ? "请输入当前 6 位动态码" : "请输入 6 位动态码或恢复码", true);
      actionCode.focus();
      return;
    }
    busy = true;
    sayManage("");
    paintManage();
    try {
      if (activeAction === "regen") {
        const { res, data } = await call("POST", "/api/account/totp/recovery", { code });
        if (!res.ok) {
          sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "动态码不正确，请重试"), true);
          return;
        }
        activeAction = "";
        remainingRecovery = Number(data.remainingRecovery) || (data.recoveryCodes?.length || 0);
        showRecoveryCodes(data.recoveryCodes || []);
        toast("已重新生成恢复码，旧恢复码已失效");
        document.dispatchEvent(new CustomEvent("totp:change"));
      } else {
        const { res, data } = await call("DELETE", "/api/account/totp", { code });
        if (!res.ok) {
          sayManage(res.status === 429 ? "操作太频繁了，请稍后再试" : (data.message || "验证码不正确，请重试"), true);
          return;
        }
        configured = false;
        remainingRecovery = 0;
        closeManage();
        toast("已关闭两步验证");
        document.dispatchEvent(new CustomEvent("totp:change"));
      }
    } catch (err) {
      sayManage(err.message || "操作失败，请稍后重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  disablePasskeyBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    sayManage("请在系统弹窗里使用通行密钥验证…");
    paintManage();
    try {
      const optRes = await call("POST", "/api/account/totp/options", {});
      if (!optRes.res.ok || optRes.data.mode !== "passkey") {
        sayManage(optRes.data.message || "当前无法使用通行密钥验证", true);
        return;
      }
      const assertion = await assertPasskey(optRes.data);
      const { res, data } = await call("DELETE", "/api/account/totp", assertion);
      if (!res.ok) {
        sayManage(data.message || "关闭失败，请重试", true);
        return;
      }
      configured = false;
      remainingRecovery = 0;
      closeManage();
      toast("已通过通行密钥关闭两步验证");
      document.dispatchEvent(new CustomEvent("totp:change"));
    } catch (err) {
      if (err?.name === "NotAllowedError") sayManage("已取消通行密钥验证", true);
      else sayManage(err.message || "验证失败，请重试", true);
    } finally {
      busy = false;
      paintManage();
    }
  });

  /* ---------- 状态与事件联动 ---------- */
  document.addEventListener("totp:required", openLoginDialog);

  document.addEventListener("account:methods", (e) => {
    const detail = e.detail || {};
    signedIn = !!detail.user;
    hasPasskey = Array.isArray(detail.passkeyCreds) && detail.passkeyCreds.length > 0;
    const t = detail.totp;
    if (t && typeof t.enabled === "boolean") {
      enabled = t.enabled;
      configured = signedIn && t.configured === true;
      remainingRecovery = signedIn ? (Number(t.remainingRecovery) || 0) : 0;
    } else if (!signedIn) {
      configured = false;
      remainingRecovery = 0;
    }
    if (!signedIn) closeManage();
    paintManage();
  });

  if (fromRedirect) {
    setTimeout(openLoginDialog, 60);
  }
}
