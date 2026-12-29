// TOTP 两步验证：RFC 6238 测试向量、二维码容量、开启与恢复码、密码/GitHub 登录二次验证、防重放、关闭、彻底清除与限流。
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  base32Decode,
  base32Encode,
  buildOtpAuthUrl,
  countRecoveryCodes,
  generateTotpCode,
  getTotpRecord,
  verifyTotpCode,
} from "../functions/_lib/totp.js";
import { qrMatrix } from "../box/js/qr.js";
import { onRequestPost as onTotpSetup } from "../functions/api/account/totp/setup.js";
import { onRequestPost as onTotpConfirm } from "../functions/api/account/totp/verify.js";
import { onRequestPost as onTotpRecovery } from "../functions/api/account/totp/recovery.js";
import { onRequestGet as onTotpGet, onRequestDelete as onTotpDelete } from "../functions/api/account/totp/index.js";
import { onRequestPost as onTotpLoginVerify } from "../functions/api/auth/totp/verify.js";
import { onRequestPost as onAccountPasswordPost } from "../functions/api/account/password/index.js";
import { onRequestPost as onPasswordLogin } from "../functions/api/auth/password/login.js";
import { onRequestGet as onGithubLogin } from "../functions/api/auth/login.js";
import { onRequestGet as onGithubCallback } from "../functions/api/auth/callback.js";
import { onRequestGet as onAccount } from "../functions/api/account/index.js";
import { onRequestGet as onMe } from "../functions/api/me.js";
import { onRequestPost as onDeleteRequest } from "../functions/api/account/deletion/index.js";
import { issueSession } from "../functions/_lib/auth.js";
import { purgeAccount } from "../functions/_lib/account-deletion.js";
import { resetSyncCache } from "../functions/_lib/sync-store.js";

const SECRET = "test-totp-secret";
const ORIGIN = "https://olivia-loon-box.pages.dev";

class Stmt {
  constructor(db, sql, params = []) { this.db = db; this.sql = sql; this.params = params; }
  bind(...p) { return new Stmt(this.db, this.sql, p); }
  exec() {
    const st = this.db.prepare(this.sql);
    const read = /^\s*SELECT/i.test(this.sql) || /RETURNING/i.test(this.sql);
    return read
      ? { results: st.all(...this.params).map((r) => ({ ...r })) }
      : (st.run(...this.params), { results: [] });
  }
  async first() { return this.exec().results[0] ?? null; }
  async all() { return this.exec(); }
  async run() { return this.exec(); }
}

function fakeD1() {
  resetSyncCache();
  const db = new DatabaseSync(":memory:");
  return {
    prepare: (sql) => new Stmt(db, sql),
    async batch(stmts) {
      db.exec("BEGIN");
      try { const out = stmts.map((s) => s.exec()); db.exec("COMMIT"); return out; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}

function memoryKv() {
  const m = new Map();
  return {
    get: async (k) => (m.has(k) ? m.get(k) : null),
    put: async (k, v) => { m.set(k, v); },
    delete: async (k) => { m.delete(k); },
    list: async ({ prefix = "" } = {}) => ({
      keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })),
      list_complete: true,
    }),
  };
}

function cookieValue(res, name) {
  const raw = res.headers.getSetCookie().find((c) => c.startsWith(name + "="));
  if (!raw || raw.includes("Max-Age=0")) return "";
  return raw.split(";")[0].slice(name.length + 1);
}

async function sessionCookie(env, payload) {
  const token = await issueSession(env, { exp: Math.floor(Date.now() / 1000) + 3600, ...payload });
  return "mlb_session=" + token;
}

function req(path, { method = "GET", cookie = "", body, origin = ORIGIN, ip = "198.51.100.7" } = {}) {
  const headers = { "CF-Connecting-IP": ip };
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  if (body !== undefined) headers["content-type"] = "application/json";
  return new Request(ORIGIN + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

test("RFC 6238 官方测试向量、Base32 往返与二维码编码容量", async () => {
  const raw = new TextEncoder().encode("12345678901234567890");
  const b32 = base32Encode(raw);
  assert.equal(b32, "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  assert.deepEqual([...base32Decode(b32)], [...raw]);

  // RFC 6238 Appendix B (SHA-1, 取后 6 位)
  assert.equal(await generateTotpCode(b32, Math.floor(59 / 30)), "287082");
  assert.equal(await generateTotpCode(b32, Math.floor(1111111109 / 30)), "081804");
  assert.equal(await generateTotpCode(b32, Math.floor(1234567890 / 30)), "005924");
  assert.equal(await generateTotpCode(b32, Math.floor(2000000000 / 30)), "279037");

  // ±1 时间步漂移容错与 minStep 防重放
  const stepNow = Math.floor(1234567890 / 30);
  const codeNow = await generateTotpCode(b32, stepNow);
  assert.equal(await verifyTotpCode(b32, codeNow, { now: 1234567890 * 1000, minStep: 0 }), stepNow);
  assert.equal(await verifyTotpCode(b32, codeNow, { now: 1234567890 * 1000, minStep: stepNow }), null);

  // 超长用户名与中文用户名生成的 otpauth:// 均能被前端 qrMatrix 正常编码
  for (const label of ["olivia", "very_long_username_with_32_chars", "中文用户名测试账号很长很长"]) {
    const uri = buildOtpAuthUrl(b32, label);
    assert.ok(qrMatrix(uri), "qrMatrix should encode: " + uri);
  }
});

test("开启 TOTP、密码登录二次验证、防重放、恢复码单次消费与重新生成、关闭 TOTP", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };
  const ckA = await sessionCookie(env, { id: 3001, login: "OliviaR13" });
  const ckB = await sessionCookie(env, { id: 3001, login: "OliviaR13" });

  // 先设置账号密码
  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ckA,
      body: { username: "olivia_totp", newPassword: "StrongPassword!1" },
    }),
    env,
  });

  // 1. 开始设置：返回密钥与 otpauthUrl，但尚未激活
  const setupRes = await onTotpSetup({ request: req("/api/account/totp/setup", { method: "POST", cookie: ckA }), env });
  assert.equal(setupRes.status, 200);
  const { secret, otpauthUrl } = await setupRes.json();
  assert.equal(secret.length, 32);
  assert.ok(otpauthUrl.startsWith("otpauth://totp/LoonBox:"));
  assert.ok(qrMatrix(otpauthUrl));

  const statusBefore = await (await onTotpGet({ request: req("/api/account/totp", { cookie: ckA }), env })).json();
  assert.equal(statusBefore.configured, false);

  // 2. 错误动态码无法激活
  const badConfirm = await onTotpConfirm({
    request: req("/api/account/totp/verify", { method: "POST", cookie: ckA, body: { code: "000000" } }),
    env,
  });
  assert.equal(badConfirm.status, 401);

  // 3. 正确动态码激活，返回 8 个恢复码，旋转会话（旧设备 B 失效）
  const step0 = Math.floor(Date.now() / 1000 / 30);
  const code0 = await generateTotpCode(secret, step0);
  const confirmRes = await onTotpConfirm({
    request: req("/api/account/totp/verify", { method: "POST", cookie: ckA, body: { code: code0 } }),
    env,
  });
  assert.equal(confirmRes.status, 200);
  const confirmBody = await confirmRes.json();
  assert.equal(confirmBody.recoveryCodes.length, 8);
  assert.equal(confirmBody.remainingRecovery, 8);
  const rotatedCk = "mlb_session=" + cookieValue(confirmRes, "mlb_session");
  assert.ok(rotatedCk.length > 20);

  const meB = await (await onMe({ request: req("/api/me", { cookie: ckB }), env })).json();
  assert.equal(meB.user, null);

  // GET /api/account 反映 TOTP 状态且不泄露密钥
  const acct = await (await onAccount({ request: req("/api/account", { cookie: rotatedCk }), env })).json();
  assert.equal(acct.totp.configured, true);
  assert.equal(acct.totp.remainingRecovery, 8);
  assert.equal("secret" in acct.totp, false);

  // 4. 密码登录现在要求两步验证，不直接下发 mlb_session
  const pwLogin = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "olivia_totp", password: "StrongPassword!1" },
    }),
    env,
  });
  assert.equal(pwLogin.status, 200);
  const pwBody = await pwLogin.json();
  assert.equal(pwBody.totpRequired, true);
  assert.equal(cookieValue(pwLogin, "mlb_session"), "");
  const pendingCk = "mlb_totp_pending=" + cookieValue(pwLogin, "mlb_totp_pending");
  assert.ok(pendingCk.length > 20);

  // 5. 防重放：刚在激活时用过的同一步动态码 code0 不能再次用于登录
  const replay = await onTotpLoginVerify({
    request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk, body: { code: code0 } }),
    env,
  });
  assert.equal(replay.status, 401);

  // 6. 使用一次性恢复码完成登录，并验证恢复码不能重复使用
  const firstRecovery = confirmBody.recoveryCodes[0];
  const verifyRec = await onTotpLoginVerify({
    request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk, body: { code: firstRecovery } }),
    env,
  });
  assert.equal(verifyRec.status, 200);
  const verifyRecBody = await verifyRec.json();
  assert.equal(verifyRecBody.usedRecovery, true);
  assert.equal(verifyRecBody.remainingRecovery, 7);
  const loggedSession = "mlb_session=" + cookieValue(verifyRec, "mlb_session");
  assert.ok(loggedSession.length > 20);

  // 再次用同一恢复码登录：应拒绝 401
  const pwLogin2 = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "olivia_totp", password: "StrongPassword!1" },
    }),
    env,
  });
  const pendingCk2 = "mlb_totp_pending=" + cookieValue(pwLogin2, "mlb_totp_pending");
  const reuseRec = await onTotpLoginVerify({
    request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk2, body: { code: firstRecovery } }),
    env,
  });
  assert.equal(reuseRec.status, 401);

  // 用下一时间步 (+1 漂移窗口) 动态码登录成功
  const codeNext = await generateTotpCode(secret, step0 + 1);
  const verifyNext = await onTotpLoginVerify({
    request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk2, body: { code: codeNext } }),
    env,
  });
  assert.equal(verifyNext.status, 200);

  // 7. 关闭两步验证：无凭证拒绝 401，用剩余恢复码关闭成功
  const noProofDel = await onTotpDelete({
    request: req("/api/account/totp", { method: "DELETE", cookie: loggedSession, body: {} }),
    env,
  });
  assert.equal(noProofDel.status, 401);

  const okDel = await onTotpDelete({
    request: req("/api/account/totp", {
      method: "DELETE",
      cookie: loggedSession,
      body: { code: confirmBody.recoveryCodes[1] },
    }),
    env,
  });
  assert.equal(okDel.status, 200);

  // 关闭后密码登录直接下发会话，不再要求 TOTP
  const pwDirect = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "olivia_totp", password: "StrongPassword!1" },
    }),
    env,
  });
  assert.equal(pwDirect.status, 200);
  assert.equal((await pwDirect.json()).totpRequired, undefined);
  assert.ok(cookieValue(pwDirect, "mlb_session"));
});

test("GitHub OAuth 登录触发 TOTP 跳转 /?totp=1，重新生成恢复码使旧恢复码失效", async () => {
  const env = {
    MLB_DB: fakeD1(),
    MLB_KV: memoryKv(),
    PASSKEYS: memoryKv(),
    SESSION_SECRET: SECRET,
    GITHUB_CLIENT_ID: "gh-id",
    GITHUB_CLIENT_SECRET: "gh-secret",
  };
  const ck = await sessionCookie(env, { id: 3002, login: "GitHubUser" });

  // 开启 TOTP（用 step - 1 激活，留出 step0 给后续重新生成恢复码）
  const setup = await (await onTotpSetup({ request: req("/api/account/totp/setup", { method: "POST", cookie: ck }), env })).json();
  const step0 = Math.floor(Date.now() / 1000 / 30);
  const codePrev = await generateTotpCode(setup.secret, step0 - 1);
  const confRes = await onTotpConfirm({
    request: req("/api/account/totp/verify", { method: "POST", cookie: ck, body: { code: codePrev } }),
    env,
  });
  assert.equal(confRes.status, 200);
  const oldCodes = (await confRes.json()).recoveryCodes;
  const rotated = "mlb_session=" + cookieValue(confRes, "mlb_session");

  // 用 step0 重新生成恢复码
  const code0 = await generateTotpCode(setup.secret, step0);
  const regenRes = await onTotpRecovery({
    request: req("/api/account/totp/recovery", { method: "POST", cookie: rotated, body: { code: code0 } }),
    env,
  });
  assert.equal(regenRes.status, 200);
  const newCodes = (await regenRes.json()).recoveryCodes;
  assert.equal(newCodes.length, 8);

  // 走 GitHub 登录流程
  const loginStart = await onGithubLogin({ request: req("/api/auth/login"), env });
  const state = cookieValue(loginStart, "mlb_state");
  const pkce = cookieValue(loginStart, "mlb_gh_pkce");

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("access_token")) return Response.json({ access_token: "tok" });
    return Response.json({ id: 3002, login: "GitHubUser" });
  };
  try {
    const cbRes = await onGithubCallback({
      request: req(`/api/auth/callback?code=abc&state=${state}`, {
        cookie: `mlb_state=${state}; mlb_gh_pkce=${pkce}`,
      }),
      env,
    });
    assert.equal(cbRes.status, 302);
    assert.equal(cbRes.headers.get("Location"), "/?totp=1");
    assert.equal(cookieValue(cbRes, "mlb_session"), "");
    const pendingCk = "mlb_totp_pending=" + cookieValue(cbRes, "mlb_totp_pending");
    assert.ok(pendingCk.length > 20);

    // 旧恢复码已失效
    const tryOld = await onTotpLoginVerify({
      request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk, body: { code: oldCodes[0] } }),
      env,
    });
    assert.equal(tryOld.status, 401);

    // 新恢复码可通过并完成登录
    const tryNew = await onTotpLoginVerify({
      request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk, body: { code: newCodes[0] } }),
      env,
    });
    assert.equal(tryNew.status, 200);
    assert.equal((await tryNew.json()).provider, "github");
    assert.ok(cookieValue(tryNew, "mlb_session"));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("注销冷静期不早于 TOTP 泄露，彻底清除删光 TOTP 与恢复码，验证接口限流", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };
  const ck = await sessionCookie(env, { id: 3003, login: "DelUser" });

  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck,
      body: { username: "deluser", newPassword: "DelPassword!123" },
    }),
    env,
  });
  const setup = await (await onTotpSetup({ request: req("/api/account/totp/setup", { method: "POST", cookie: ck }), env })).json();
  const step0 = Math.floor(Date.now() / 1000 / 30);
  const confRes = await onTotpConfirm({
    request: req("/api/account/totp/verify", {
      method: "POST",
      cookie: ck,
      body: { code: await generateTotpCode(setup.secret, step0 - 1) },
    }),
    env,
  });
  const recovery = (await confRes.json()).recoveryCodes;
  const rotated = "mlb_session=" + cookieValue(confRes, "mlb_session");

  // 申请注销
  const delRes = await onDeleteRequest({
    request: req("/api/account/deletion", { method: "POST", cookie: rotated, body: { password: "DelPassword!123" } }),
    env,
  });
  assert.equal(delRes.status, 200);

  // 冷静期内密码登录先过 TOTP，不提前泄露注销状态
  const pwRes = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "deluser", password: "DelPassword!123" },
    }),
    env,
  });
  const pwBody = await pwRes.json();
  assert.equal(pwBody.totpRequired, true);
  assert.equal(pwBody.pendingDeletion, undefined);

  const pendingCk = "mlb_totp_pending=" + cookieValue(pwRes, "mlb_totp_pending");
  const totpRes = await onTotpLoginVerify({
    request: req("/api/auth/totp/verify", { method: "POST", cookie: pendingCk, body: { code: recovery[0] } }),
    env,
  });
  assert.equal(totpRes.status, 200);
  assert.equal((await totpRes.json()).pendingDeletion, true);
  assert.ok(cookieValue(totpRes, "mlb_deletion"));

  // 限流：同一 IP 超过 10 次触发 429
  let hit429 = false;
  for (let i = 0; i < 12; i++) {
    const r = await onTotpLoginVerify({
      request: req("/api/auth/totp/verify", { method: "POST", ip: "203.0.113.55", cookie: pendingCk, body: { code: "111111" } }),
      env,
    });
    if (r.status === 429) { hit429 = true; break; }
  }
  assert.equal(hit429, true);

  // 到期彻底清除：TOTP 密钥与恢复码全部清空
  const purged = await purgeAccount(env, "3003", Date.now() + 15 * 24 * 3600 * 1000);
  assert.equal(purged, true);
  assert.equal(await getTotpRecord(env, "3003"), null);
  assert.equal(await countRecoveryCodes(env, "3003"), 0);
});
