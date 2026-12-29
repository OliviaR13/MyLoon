// 密码登录（仅作为已登录账号的补充登录方式）：设置、登录、修改并旋转会话、忘记密码重置、最后一种登录方式保护、注销与彻底清除、限流。
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { onRequestGet as onPasswordEnabled } from "../functions/api/auth/password/index.js";
import { onRequestPost as onPasswordLogin } from "../functions/api/auth/password/login.js";
import {
  onRequestGet as onAccountPasswordGet,
  onRequestPost as onAccountPasswordPost,
  onRequestDelete as onAccountPasswordDelete,
} from "../functions/api/account/password/index.js";
import { onRequestPost as onAccountPasswordOptions } from "../functions/api/account/password/options.js";
import { onRequestGet as onAccount } from "../functions/api/account/index.js";
import { onRequestDelete as onUnlink } from "../functions/api/account/identities/[kind].js";
import { onRequestGet as onMe } from "../functions/api/me.js";
import { onRequestPost as onDeleteOptions } from "../functions/api/account/deletion/options.js";
import { onRequestPost as onDeleteRequest } from "../functions/api/account/deletion/index.js";
import { onRequestPost as onDeleteCancel } from "../functions/api/account/deletion/cancel.js";
import { issueSession } from "../functions/_lib/auth.js";
import { purgeAccount } from "../functions/_lib/account-deletion.js";
import { getPasswordByAccount } from "../functions/_lib/passwords.js";
import { resetSyncCache } from "../functions/_lib/sync-store.js";

const SECRET = "test-password-secret";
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

function req(path, { method = "GET", cookie = "", body, origin = ORIGIN, ip = "198.51.100.1" } = {}) {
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

test("设置密码后可用用户名（不区分大小写）登录，响应不泄露哈希，用户名全局唯一", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };

  // 可用性检查
  const enabledRes = await onPasswordEnabled({ env });
  assert.equal((await enabledRes.json()).enabled, true);

  // 老用户 1001（GitHub 登录）首次设置密码
  const ck1 = await sessionCookie(env, { id: 1001, login: "OliviaR13" });
  const setRes = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck1,
      body: { username: "Olivia_13", newPassword: "MySecretPassword!1" },
    }),
    env,
  });
  assert.equal(setRes.status, 200);
  const setBody = await setRes.json();
  assert.equal(setBody.username, "olivia_13");
  assert.equal(setBody.rotated, false);

  // 查询接口不返回 salt 或 hash
  const getRes = await onAccountPasswordGet({
    request: req("/api/account/password", { cookie: ck1 }),
    env,
  });
  const getBody = await getRes.json();
  assert.equal(getBody.configured, true);
  assert.equal(getBody.username, "olivia_13");
  assert.equal("hash" in getBody, false);
  assert.equal("salt" in getBody, false);

  // GET /api/account 同步返回密码状态
  const acctRes = await onAccount({ request: req("/api/account", { cookie: ck1 }), env });
  const acct = await acctRes.json();
  assert.equal(acct.password.configured, true);
  assert.equal(acct.password.username, "olivia_13");

  // 另一个账号不能占用相同用户名
  const ck2 = await sessionCookie(env, { id: 2002, login: "OtherUser" });
  const dupRes = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck2,
      body: { username: "OLIVIA_13", newPassword: "AnotherPassword123" },
    }),
    env,
  });
  assert.equal(dupRes.status, 409);
  assert.equal((await dupRes.json()).error, "username_taken");

  // 错误密码 / 不存在的用户名返回统一 401
  const badPw = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "olivia_13", password: "WrongPassword!" },
    }),
    env,
  });
  assert.equal(badPw.status, 401);
  assert.equal((await badPw.json()).error, "invalid_credentials");

  const badUser = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "nobody_here", password: "MySecretPassword!1" },
    }),
    env,
  });
  assert.equal(badUser.status, 401);
  assert.equal((await badUser.json()).error, "invalid_credentials");

  // 正确用户名（大写）+ 密码登录成功，签发有效会话
  const okLogin = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "OLIVIA_13", password: "MySecretPassword!1" },
    }),
    env,
  });
  assert.equal(okLogin.status, 200);
  const newSession = cookieValue(okLogin, "mlb_session");
  assert.ok(newSession);

  const meRes = await onMe({ request: req("/api/me", { cookie: "mlb_session=" + newSession }), env });
  const me = await meRes.json();
  assert.equal(me.user.id, 1001);
  assert.equal(me.user.login, "OliviaR13");
});

test("修改密码校验旧密码并抬高会话代数，忘记旧密码可通过新近 GitHub 重新验证重置", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };
  const ckDeviceA = await sessionCookie(env, { id: 1002, login: "Alice" });
  const ckDeviceB = await sessionCookie(env, { id: 1002, login: "Alice" });

  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ckDeviceA,
      body: { username: "alice", newPassword: "OldPassword#123" },
    }),
    env,
  });

  // 不带旧密码且会话没有新鲜 reauth：拒绝
  const noCur = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ckDeviceA,
      body: { username: "alice", newPassword: "NewPassword#456" },
    }),
    env,
  });
  assert.equal(noCur.status, 401);
  assert.equal((await noCur.json()).error, "reauth_required");

  // 旧密码填错：拒绝
  const wrongCur = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ckDeviceA,
      body: { username: "alice", currentPassword: "NotOldPassword", newPassword: "NewPassword#456" },
    }),
    env,
  });
  assert.equal(wrongCur.status, 401);
  assert.equal((await wrongCur.json()).error, "wrong_password");

  // 正确旧密码修改成功并旋转会话
  const changed = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ckDeviceA,
      body: { username: "alice", currentPassword: "OldPassword#123", newPassword: "NewPassword#456" },
    }),
    env,
  });
  assert.equal(changed.status, 200);
  const rotatedCookie = "mlb_session=" + cookieValue(changed, "mlb_session");
  assert.ok(rotatedCookie.length > 20);

  // 设备 B 的旧 Cookie 已失效，当前设备的新 Cookie 仍有效
  const meB = await (await onMe({ request: req("/api/me", { cookie: ckDeviceB }), env })).json();
  assert.equal(meB.user, null);
  const meA = await (await onMe({ request: req("/api/me", { cookie: rotatedCookie }), env })).json();
  assert.equal(meA.user.id, 1002);

  // 忘记旧密码场景：options 返回 oauth，携带新鲜 ra 后免旧密码重置
  const optRes = await onAccountPasswordOptions({
    request: req("/api/account/password/options", { method: "POST", cookie: rotatedCookie }),
    env,
  });
  const opt = await optRes.json();
  assert.equal(opt.mode, "oauth");
  assert.equal(opt.reauthFresh, false);

  const freshCk = await sessionCookie(env, { id: 1002, login: "Alice", ra: Math.floor(Date.now() / 1000) });
  const resetRes = await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: freshCk,
      body: { username: "alice", newPassword: "ResetPassword#789" },
    }),
    env,
  });
  assert.equal(resetRes.status, 200);

  const loginReset = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "alice", password: "ResetPassword#789" },
    }),
    env,
  });
  assert.equal(loginReset.status, 200);
});

test("最后一种登录方式保护：设了密码后可解绑 GitHub，随后不能再删密码", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };
  const ck = await sessionCookie(env, { id: 1003, login: "Bob" });

  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck,
      body: { username: "bob_user", newPassword: "BobPassword123!" },
    }),
    env,
  });

  // 有密码兜底，允许解绑 GitHub
  const unlinkRes = await onUnlink({
    request: req("/api/account/identities/github", { method: "DELETE", cookie: ck }),
    env,
    params: { kind: "github" },
  });
  assert.equal(unlinkRes.status, 200);
  const rotated = "mlb_session=" + cookieValue(unlinkRes, "mlb_session");

  // 现在密码是唯一登录方式，移除密码必须被 409 last_method 拦截
  const delPw = await onAccountPasswordDelete({
    request: req("/api/account/password", { method: "DELETE", cookie: rotated }),
    env,
  });
  assert.equal(delPw.status, 409);
  assert.equal((await delPw.json()).error, "last_method");
});

test("纯密码账号可用密码确认注销，冷静期内密码登录可取消注销，到期彻底清除密码记录", async () => {
  const env = { MLB_DB: fakeD1(), MLB_KV: memoryKv(), PASSKEYS: memoryKv(), SESSION_SECRET: SECRET };
  let ck = await sessionCookie(env, { id: 1004, login: "Carol" });

  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck,
      body: { username: "carol", newPassword: "CarolPassword!99" },
    }),
    env,
  });

  // 解绑 GitHub，成为纯密码账号
  const unlinkRes = await onUnlink({
    request: req("/api/account/identities/github", { method: "DELETE", cookie: ck }),
    env,
    params: { kind: "github" },
  });
  ck = "mlb_session=" + cookieValue(unlinkRes, "mlb_session");

  // 注销选项应提示 mode = password
  const opt = await (await onDeleteOptions({
    request: req("/api/account/deletion/options", { method: "POST", cookie: ck }),
    env,
  })).json();
  assert.equal(opt.mode, "password");
  assert.equal(opt.hasPassword, true);
  assert.equal(opt.hasGithub, false);

  // 密码错误拒绝注销
  const badDel = await onDeleteRequest({
    request: req("/api/account/deletion", { method: "POST", cookie: ck, body: { password: "WrongPassword" } }),
    env,
  });
  assert.equal(badDel.status, 401);

  // 密码正确进入冷静期
  const okDel = await onDeleteRequest({
    request: req("/api/account/deletion", { method: "POST", cookie: ck, body: { password: "CarolPassword!99" } }),
    env,
  });
  assert.equal(okDel.status, 200);

  // 冷静期内用密码登录，返回 pendingDeletion 并下发 mlb_deletion 票据
  const pendingLogin = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "carol", password: "CarolPassword!99" },
    }),
    env,
  });
  assert.equal(pendingLogin.status, 200);
  const pendingBody = await pendingLogin.json();
  assert.equal(pendingBody.pendingDeletion, true);
  const delCookie = "mlb_deletion=" + cookieValue(pendingLogin, "mlb_deletion");
  assert.ok(delCookie.length > 20);

  // 取消注销后恢复有效会话
  const cancelRes = await onDeleteCancel({
    request: req("/api/account/deletion/cancel", { method: "POST", cookie: delCookie }),
    env,
  });
  assert.equal(cancelRes.status, 200);
  const restored = "mlb_session=" + cookieValue(cancelRes, "mlb_session");
  assert.ok(restored.length > 20);

  // 再次注销并执行彻底清除（purgeAccount），password_credentials 应被清空
  const okDel2 = await onDeleteRequest({
    request: req("/api/account/deletion", { method: "POST", cookie: restored, body: { password: "CarolPassword!99" } }),
    env,
  });
  assert.equal(okDel2.status, 200);
  const purged = await purgeAccount(env, "1004", Date.now() + 15 * 24 * 3600 * 1000);
  assert.equal(purged, true);
  assert.equal(await getPasswordByAccount(env, "1004"), null);
});

test("安全边界：白名单、同源检查与密码登录限流", async () => {
  const env = {
    MLB_DB: fakeD1(),
    MLB_KV: memoryKv(),
    PASSKEYS: memoryKv(),
    SESSION_SECRET: SECRET,
    ALLOWED_USERS: "allowed_only",
  };
  const ck = await sessionCookie(env, { id: 1005, login: "BlockedGuy" });
  await onAccountPasswordPost({
    request: req("/api/account/password", {
      method: "POST",
      cookie: ck,
      body: { username: "blockedguy", newPassword: "SomePassword123!" },
    }),
    env,
  });

  // 跨站请求拒绝
  const cross = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      origin: "https://evil.example",
      body: { username: "blockedguy", password: "SomePassword123!" },
    }),
    env,
  });
  assert.equal(cross.status, 403);

  // 不在白名单里拒绝 403
  const denied = await onPasswordLogin({
    request: req("/api/auth/password/login", {
      method: "POST",
      body: { username: "blockedguy", password: "SomePassword123!" },
    }),
    env,
  });
  assert.equal(denied.status, 403);
  assert.equal((await denied.json()).error, "denied");

  // 连续请求超过 10 次触发 429 限流
  let hit429 = false;
  for (let i = 0; i < 12; i++) {
    const res = await onPasswordLogin({
      request: req("/api/auth/password/login", {
        method: "POST",
        ip: "203.0.113.9",
        body: { username: "other_user", password: "BadPassword123!" },
      }),
      env,
    });
    if (res.status === 429) {
      hit429 = true;
      break;
    }
  }
  assert.equal(hit429, true);
});
