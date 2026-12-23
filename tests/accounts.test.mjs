// 统一账号：绑定、解绑、冲突、老用户的数据还在原来的 ID 上。
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { onRequestGet as onGithubLogin } from "../functions/api/auth/login.js";
import { onRequestGet as onGithubCallback } from "../functions/api/auth/callback.js";
import { onRequestGet as onAccount } from "../functions/api/account/index.js";
import { onRequestDelete as onUnlink } from "../functions/api/account/identities/[kind].js";
import { onRequestDelete as onDeletePasskey } from "../functions/api/auth/passkey/[id].js";
import { onRequestPost as onConflict } from "../functions/api/account/conflict.js";
import { onRequestGet as onMe, onRequestPut } from "../functions/api/me.js";
import { seal, unseal } from "../functions/_lib/auth.js";
import { conflictMarker, sealLinkIntent, stageConflictToken } from "../functions/_lib/accounts.js";
import { listCredentials, putCredential } from "../functions/_lib/passkeys.js";
import { b64urlEncode } from "../functions/_lib/webauthn.js";
import { resetSyncCache } from "../functions/_lib/sync-store.js";

const SECRET = "test-session-secret";
const ORIGIN = "https://olivia-loon-box.pages.dev";
const GITHUB = { GITHUB_CLIENT_ID: "gh-id", GITHUB_CLIENT_SECRET: "gh-secret", SESSION_SECRET: SECRET };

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
  };
}
function cookieValue(res, name) {
  const raw = res.headers.getSetCookie().find((c) => c.startsWith(name + "="));
  if (!raw || raw.includes("Max-Age=0")) return "";
  return raw.split(";")[0].slice(name.length + 1);
}
function jar(res, prev = "") {
  const map = new Map();
  for (const part of prev.split(";").map((s) => s.trim()).filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) map.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const c of res.headers.getSetCookie()) {
    const pair = c.split(";")[0];
    const i = pair.indexOf("=");
    const name = pair.slice(0, i);
    if (c.includes("Max-Age=0")) map.delete(name);
    else map.set(name, pair.slice(i + 1));
  }
  return [...map].map(([k, v]) => `${k}=${v}`).join("; ");
}
async function sessionCookie(payload) {
  const token = await seal({ exp: Math.floor(Date.now() / 1000) + 3600, ...payload }, SECRET);
  return "mlb_session=" + token;
}
const envWith = (extra) => ({ ...GITHUB, ...extra });

function mockGithub(id, login) {
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.includes("access_token")) return Response.json({ access_token: "tok" });
    if (u.includes("api.github.com/user")) return Response.json({ id, login });
    throw new Error("unexpected " + u);
  };
}

async function githubCallback(env, cookie, id = 42, login = "ada") {
  mockGithub(id, login);
  const start = await onGithubLogin({
    request: new Request(ORIGIN + "/api/auth/login", { headers: cookie ? { cookie } : {} }),
    env,
  });
  const next = jar(start, cookie);
  return onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + cookieValue(start, "mlb_state"), { headers: { cookie: next } }),
    env,
  });
}

async function githubLink(env, cookie, id, login) {
  mockGithub(id, login);
  const start = await onGithubLogin({
    request: new Request(ORIGIN + "/api/auth/login?intent=link", { headers: { cookie } }),
    env,
  });
  const next = jar(start, cookie);
  return onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + cookieValue(start, "mlb_state"), { headers: { cookie: next } }),
    env,
  });
}

async function conflictJar(cookie, token, res) {
  const marker = res ? cookieValue(res, "mlb_conflict") : await conflictMarker(token);
  return marker ? `${cookie}; mlb_conflict=${marker}` : cookie;
}

function conflictPost(cookie, token, origin = ORIGIN) {
  const headers = { cookie, "content-type": "application/json" };
  if (origin) headers.origin = origin;
  return new Request(ORIGIN + "/api/account/conflict", {
    method: "POST",
    headers,
    body: JSON.stringify({ token }),
  });
}

let tail = Promise.resolve();
function serial(name, fn) {
  const prev = tail;
  let release;
  tail = new Promise((resolve) => { release = resolve; });
  test(name, async () => {
    await prev;
    try { await fn(); }
    finally { release(); }
  });
}

serial("老 GitHub 用户第一次登录后，账号 ID 仍是原来的数字，收藏还在", async () => {
  const db = fakeD1();
  const env = envWith({ MLB_DB: db });
  const old = await sessionCookie({ id: 42, login: "ada" });
  const put = await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie: old, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { plugin: [10, 1] } }),
    }),
    env,
  });
  assert.equal(put.status, 200);

  const res = await githubCallback(env, "", 42, "ada");
  assert.equal(new URL(res.headers.get("Location"), ORIGIN).pathname, "/");
  const token = cookieValue(res, "mlb_session");
  const session = await unseal(token, SECRET, "session");
  assert.equal(session.id, 42);
  assert.equal(session.login, "ada");
  assert.equal(session.provider, undefined);

  const me = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: "mlb_session=" + token } }), env })).json();
  assert.deepEqual(me.data.favorites, ["plugin"]);
  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: "mlb_session=" + token } }), env })).json();
  assert.equal(account.accountId, "42");
  assert.deepEqual(account.identities, [{ kind: "github", login: "ada" }]);
});

serial("还没重新登录的老会话，打开账号管理时补上身份，不搬动同步数据", async () => {
  const env = envWith({ MLB_DB: fakeD1() });
  const cookie = await sessionCookie({ id: 42, login: "ada" });
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie, "content-type": "application/json" },
      body: JSON.stringify({ favorites: ["keep"] }),
    }),
    env,
  });
  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie } }), env })).json();
  assert.equal(account.configured, true);
  assert.deepEqual(account.identities, [{ kind: "github", login: "ada" }]);
  const me = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie } }), env })).json();
  assert.deepEqual(me.data.favorites, ["keep"]);
  assert.equal(me.user.id, 42);
});

serial("解绑 GitHub 后重新绑定新 GitHub 仍用原来的账号；再用新 GitHub 登录也回到这个账号", async () => {
  const passkeys = memoryKv();
  const env = envWith({ MLB_DB: fakeD1(), PASSKEYS: passkeys });
  const first = await githubCallback(env, "", 42, "ada");
  let session = "mlb_session=" + cookieValue(first, "mlb_session");
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie: session, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { plugin: [3, 1] } }),
    }),
    env,
  });
  await putCredential(passkeys, {
    credentialId: "key1", userId: "42", provider: "github", login: "ada",
    name: "", email: "", picture: "", coseKey: b64urlEncode(new Uint8Array([1])), alg: -7, signCount: 0, createdAt: 1,
  }, env.MLB_DB);
  const removed = await onUnlink({
    request: new Request(ORIGIN + "/api/account/identities/github", { method: "DELETE", headers: { origin: ORIGIN, cookie: session } }),
    env,
    params: { kind: "github" },
  });
  assert.equal(removed.status, 200);
  session = "mlb_session=" + cookieValue(removed, "mlb_session");

  const linked = await githubLink(env, session, 99, "bee");
  assert.match(linked.headers.get("Location"), /login=linked_github$/);
  assert.equal(cookieValue(linked, "mlb_session"), "");

  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: session } }), env })).json();
  assert.deepEqual(account.identities, [{ kind: "github", login: "bee" }]);
  const me = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: session } }), env })).json();
  assert.deepEqual(me.data.favorites, ["plugin"]);

  const back = await githubCallback(env, "", 99, "bee");
  const again = await unseal(cookieValue(back, "mlb_session"), SECRET, "session");
  assert.equal(again.id, 42);
  assert.equal(again.login, "bee");
  const me2 = await (await onMe({
    request: new Request(ORIGIN + "/api/me", { headers: { cookie: "mlb_session=" + cookieValue(back, "mlb_session") } }),
    env,
  })).json();
  assert.deepEqual(me2.data.favorites, ["plugin"]);
  assert.equal(me2.user.id, 42);
});

serial("GitHub 已属于另一个账号时拒绝绑定；取消保留两边，确认后注销另一个账号并转走登录方式", async () => {
  const passkeys = memoryKv();
  const env = envWith({ MLB_DB: fakeD1(), PASSKEYS: passkeys });

  // 账号 A：只保留通行密钥，准备绑定 GitHub 99
  const firstA = await githubCallback(env, "", 42, "ada");
  let sessionA = "mlb_session=" + cookieValue(firstA, "mlb_session");
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie: sessionA, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { keep: [2, 1] } }),
    }),
    env,
  });
  await putCredential(passkeys, {
    credentialId: "keep-key", userId: "42", provider: "github", login: "ada",
    name: "", email: "", picture: "", coseKey: b64urlEncode(new Uint8Array([2])), alg: -7, signCount: 0, createdAt: 2,
  }, env.MLB_DB);
  const unlinkedA = await onUnlink({
    request: new Request(ORIGIN + "/api/account/identities/github", { method: "DELETE", headers: { origin: ORIGIN, cookie: sessionA } }),
    env,
    params: { kind: "github" },
  });
  assert.equal(unlinkedA.status, 200);
  sessionA = "mlb_session=" + cookieValue(unlinkedA, "mlb_session");

  // 账号 B：拥有 GitHub 99 和一把通行密钥
  const firstB = await githubCallback(env, "", 99, "side");
  const sessionB = "mlb_session=" + cookieValue(firstB, "mlb_session");
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie: sessionB, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { other: [1, 1] } }),
    }),
    env,
  });
  await putCredential(passkeys, {
    credentialId: "other-key", userId: "99", provider: "github", login: "side",
    name: "", email: "", picture: "", coseKey: b64urlEncode(new Uint8Array([1])), alg: -7, signCount: 0, createdAt: 1,
  }, env.MLB_DB);

  // 账号 A 尝试绑定 GitHub 99 -> 冲突
  const linked = await githubLink(env, sessionA, 99, "side");
  const loc = new URL(linked.headers.get("Location"), ORIGIN);
  assert.equal(loc.searchParams.get("login_error"), "link_conflict");
  assert.equal(loc.searchParams.get("provider"), "github");
  const pending = loc.searchParams.get("pending");
  assert.ok(pending);
  assert.equal(cookieValue(linked, "mlb_session"), "");

  // 冲突确认前两边数据都不受影响
  const mineBefore = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: sessionA } }), env })).json();
  const otherBefore = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: sessionB } }), env })).json();
  assert.deepEqual(mineBefore.data.favorites, ["keep"]);
  assert.deepEqual(otherBefore.data.favorites, ["other"]);

  // 非法来源、过期/伪造/不存在的确认 token 均拒绝
  assert.equal((await onConflict({ request: conflictPost(sessionA, pending, ""), env })).status, 403);
  assert.equal((await onConflict({ request: conflictPost(sessionA, pending, "https://evil.example"), env })).status, 403);
  const expired = await seal({
    typ: "conflict", jti: "expired", accountId: "42", otherAccountId: "99",
    kind: "github", subject: "99", exp: Math.floor(Date.now() / 1000) - 30,
  }, SECRET);
  assert.equal((await onConflict({ request: conflictPost(sessionA, expired), env })).status, 400);
  const forged = await seal({
    typ: "conflict", jti: crypto.randomUUID(), accountId: "42", otherAccountId: "99",
    kind: "github", subject: "99", exp: Math.floor(Date.now() / 1000) + 300,
  }, "wrong-secret");
  assert.equal((await onConflict({ request: conflictPost(sessionA, forged), env })).status, 400);
  const ghost = await seal({
    typ: "conflict", jti: crypto.randomUUID(), accountId: "42", otherAccountId: "99",
    kind: "github", subject: "99", exp: Math.floor(Date.now() / 1000) + 300,
  }, SECRET);
  assert.equal((await onConflict({ request: conflictPost(sessionA, ghost), env })).status, 400);

  // 确认转移后，只能成功一次；账号 B 被注销，GitHub 99 转到账号 A
  const ok = await onConflict({ request: conflictPost(await conflictJar(sessionA, pending, linked), pending), env });
  assert.equal(ok.status, 200, JSON.stringify(await ok.clone().json()));
  const again = await onConflict({ request: conflictPost(await conflictJar(sessionA, pending, linked), pending), env });
  assert.equal(again.status, 400);

  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: sessionA } }), env })).json();
  assert.deepEqual(account.identities, [{ kind: "github", login: "side" }]);
  assert.deepEqual(account.passkeys.map((c) => c.id), ["keep-key"]);
  assert.deepEqual(await listCredentials(passkeys, "99"), []);
  const mine = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: sessionA } }), env })).json();
  assert.deepEqual(mine.data.favorites, ["keep"]);
  assert.equal(mine.user.id, 42);
  const gone = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: sessionB } }), env })).json();
  assert.equal(gone.user, null);
});

serial("确认凭证如果指向当前账号，不会注销当前账号", async () => {
  const env = envWith({ MLB_DB: fakeD1() });
  const cookie = await sessionCookie({ id: 42, login: "ada" });
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { keep: [4, 1] } }),
    }),
    env,
  });
  const token = await stageConflictToken(env, "42", "42", {
    kind: "github", subject: "42", label: "ada", name: "", email: "", picture: "",
  });
  const res = await onConflict({ request: conflictPost(await conflictJar(cookie, token), token), env });
  assert.equal(res.status, 200);
  const me = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie } }), env })).json();
  assert.equal(me.user.id, 42);
  assert.deepEqual(me.data.favorites, ["keep"]);
});

serial("不能解绑最后一种登录方式；有通行密钥时可以解绑，解绑后的登录方式不会回到旧账号", async () => {
  const passkeys = memoryKv();
  const env = envWith({ MLB_DB: fakeD1(), PASSKEYS: passkeys });
  const first = await githubCallback(env, "", 42, "ada");
  const session = "mlb_session=" + cookieValue(first, "mlb_session");
  await onRequestPut({
    request: new Request(ORIGIN + "/api/me", {
      method: "PUT",
      headers: { origin: ORIGIN, cookie: session, "content-type": "application/json" },
      body: JSON.stringify({ favMeta: { keep: [9, 1] } }),
    }),
    env,
  });

  const blocked = await onUnlink({
    request: new Request(ORIGIN + "/api/account/identities/github", { method: "DELETE", headers: { origin: ORIGIN, cookie: session } }),
    env,
    params: { kind: "github" },
  });
  assert.equal(blocked.status, 409);
  assert.equal((await blocked.json()).error, "last_method");

  await putCredential(passkeys, {
    credentialId: "cred1",
    userId: "42",
    provider: "github",
    login: "ada",
    name: "",
    email: "",
    picture: "",
    coseKey: b64urlEncode(new Uint8Array([1])),
    alg: -7,
    signCount: 0,
    createdAt: 1,
  }, env.MLB_DB);
  const removed = await onUnlink({
    request: new Request(ORIGIN + "/api/account/identities/github", { method: "DELETE", headers: { origin: ORIGIN, cookie: session } }),
    env,
    params: { kind: "github" },
  });
  assert.equal(removed.status, 200);
  const kept = "mlb_session=" + cookieValue(removed, "mlb_session");
  const stale = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: session } }), env })).json();
  assert.equal(stale.user, null);
  const left = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: kept } }), env })).json();
  assert.deepEqual(left.identities, []);
  assert.equal(left.passkeys.length, 1);

  const again = await githubCallback(env, "", 42, "ada");
  const next = await unseal(cookieValue(again, "mlb_session"), SECRET, "session");
  assert.notEqual(next.id, 42);
  assert.match(String(next.id), /^a:/);
  const oldData = await (await onMe({ request: new Request(ORIGIN + "/api/me", { headers: { cookie: kept } }), env })).json();
  assert.deepEqual(oldData.data.favorites, ["keep"]);
  const newData = await (await onMe({
    request: new Request(ORIGIN + "/api/me", { headers: { cookie: "mlb_session=" + cookieValue(again, "mlb_session") } }),
    env,
  })).json();
  assert.equal(newData.data, null);

  const lastKey = await onDeletePasskey({
    request: new Request(ORIGIN + "/api/auth/passkey/cred1", { method: "DELETE", headers: { origin: ORIGIN, cookie: kept } }),
    env,
    params: { id: "cred1" },
  });
  assert.equal(lastKey.status, 409);
  assert.equal((await lastKey.json()).message, "至少保留一种登录方式");
});

serial("数据库里残留的历史非 GitHub 身份不展示、也不能顶替唯一登录方式", async () => {
  const db = fakeD1();
  const env = envWith({ MLB_DB: db });
  const first = await githubCallback(env, "", 42, "ada");
  const session = "mlb_session=" + cookieValue(first, "mlb_session");
  await db.prepare(
    "INSERT INTO identities (kind, subject, account_id, label, name, email, picture, linked_at) VALUES (?1, ?2, ?3, ?4, '', ?4, '', 1)",
  ).bind("legacy_other", "10001", "42", "old@example.com").run();

  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: session } }), env })).json();
  assert.deepEqual(account.identities, [{ kind: "github", login: "ada" }]);

  const blocked = await onUnlink({
    request: new Request(ORIGIN + "/api/account/identities/github", { method: "DELETE", headers: { origin: ORIGIN, cookie: session } }),
    env,
    params: { kind: "github" },
  });
  assert.equal(blocked.status, 409);
  assert.equal((await blocked.json()).error, "last_method");
});

serial("state 不对或绑定 Cookie 被改过时，不会登录，也不会绑上", async () => {
  const env = envWith({ MLB_DB: fakeD1() });
  const first = await githubCallback(env, "", 7, "bee");
  const session = "mlb_session=" + cookieValue(first, "mlb_session");

  mockGithub(8, "other");
  const login = await onGithubLogin({
    request: new Request(ORIGIN + "/api/auth/login?intent=link", { headers: { cookie: session } }),
    env,
  });
  const badState = await onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=nope", { headers: { cookie: jar(login, session) } }),
    env,
  });
  assert.match(badState.headers.get("Location"), /login_error=state$/);

  const tampered = jar(login, session).replace(/mlb_link=[^;]*/, "mlb_link=tampered");
  const res = await onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + cookieValue(login, "mlb_state"), { headers: { cookie: tampered } }),
    env,
  });
  assert.match(res.headers.get("Location"), /login_error=link_state$/);
  assert.equal(cookieValue(res, "mlb_session"), "");
  const after = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: session } }), env })).json();
  assert.deepEqual(after.identities, [{ kind: "github", login: "bee" }]);
});

serial("没有 D1 时用已有的 KV 保存绑定；两个都没有时登录仍可用，但不能绑定", async () => {
  const kv = memoryKv();
  const env = envWith({ MLB_KV: kv });
  const blocked = await onGithubLogin({ request: new Request(ORIGIN + "/api/auth/login"), env });
  assert.equal(blocked.status, 503);
  assert.equal((await blocked.json()).error, "rate_limit_unavailable");

  // 授权入口现在没有 D1 会直接失败关闭。回调本身不限流，仍用它确认 KV 能存绑定。
  const state = crypto.randomUUID();
  mockGithub(42, "ada");
  const first = await onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + state, {
      headers: { cookie: `mlb_state=${state}; mlb_gh_pkce=verifier` },
    }),
    env,
  });
  assert.match(first.headers.get("Location"), /login=github$/);
  const session = "mlb_session=" + cookieValue(first, "mlb_session");
  const account = await (await onAccount({ request: new Request(ORIGIN + "/api/account", { headers: { cookie: session } }), env })).json();
  assert.deepEqual(account.identities, [{ kind: "github", login: "ada" }]);

  const bare = envWith({});
  const bareStart = await onGithubLogin({ request: new Request(ORIGIN + "/api/auth/login"), env: bare });
  assert.equal(bareStart.status, 503);
  const aloneState = crypto.randomUUID();
  mockGithub(9, "solo");
  const alone = await onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + aloneState, {
      headers: { cookie: `mlb_state=${aloneState}; mlb_gh_pkce=verifier` },
    }),
    env: bare,
  });
  const solo = await unseal(cookieValue(alone, "mlb_session"), SECRET, "session");
  assert.equal(solo.id, 9);
  const linkState = crypto.randomUUID();
  mockGithub(8, "other");
  const denied = await onGithubCallback({
    request: new Request(ORIGIN + "/api/auth/callback?code=c&state=" + linkState, {
      headers: {
        cookie: `mlb_state=${linkState}; mlb_gh_pkce=verifier; mlb_link=${await sealLinkIntent("9", SECRET)}; mlb_session=${cookieValue(alone, "mlb_session")}`,
      },
    }),
    env: bare,
  });
  assert.match(denied.headers.get("Location"), /login_error=accounts_config$/);
  assert.equal(cookieValue(denied, "mlb_session"), "");
});

serial("GitHub 登录没配置时回到首页提示，不返回纯文本 500", async () => {
  const { onRequestGet: loginStart } = await import("../functions/api/auth/login.js");
  const res = await loginStart({ request: new Request(ORIGIN + "/api/auth/login"), env: {} });
  assert.equal(res.status, 302);
  assert.match(res.headers.get("Location"), /login_error=config$/);
});

serial("GitHub 登录成功后带上 login=github，前端据此提示", async () => {
  const env = envWith({ MLB_DB: fakeD1() });
  const res = await githubCallback(env, "", 77, "zed");
  assert.match(res.headers.get("Location"), /^\/\?login=github$/);
});
