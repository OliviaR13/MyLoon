// 手机确认登录：只有发起方能领取、只能领取一次、指定账号的请求别人看不到、拒绝和跨站请求无效。
// node --test tests/device-login.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { seal, getSession } from "../functions/_lib/auth.js";
import { onRequestPost as start, onRequestGet as status } from "../functions/api/auth/device/index.js";
import { onRequestPost as poll } from "../functions/api/auth/device/poll.js";
import { onRequestGet as pending } from "../functions/api/auth/device/pending.js";
import { onRequestPost as approve } from "../functions/api/auth/device/approve.js";

const SECRET = "test-session-secret";
const ORIGIN = "https://olivia-loon-box.pages.dev";

class Stmt {
  constructor(db, sql, p = []) { this.db = db; this.sql = sql; this.p = p; }
  bind(...p) { return new Stmt(this.db, this.sql, p); }
  exec() {
    const st = this.db.prepare(this.sql);
    return /^\s*SELECT/i.test(this.sql) || /RETURNING/i.test(this.sql)
      ? { results: st.all(...this.p).map((r) => ({ ...r })) }
      : (st.run(...this.p), { results: [] });
  }
  async first() { return this.exec().results[0] ?? null; }
  async all() { return this.exec(); }
  async run() { return this.exec(); }
}
const newEnv = () => {
  const db = new DatabaseSync(":memory:");
  return { SESSION_SECRET: SECRET, MLB_DB: { prepare: (sql) => new Stmt(db, sql), async batch(s) { return s.map((x) => x.exec()); } } };
};
const req = (path, { body, cookie, origin = ORIGIN } = {}) =>
  new Request(ORIGIN + path, {
    method: body ? "POST" : "GET",
    headers: { ...(body ? { origin, "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), "user-agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36" },
    body: body && JSON.stringify(body),
  });
const phone = async (id, login) => `mlb_session=${await seal({ id, login, sid: "p-" + id, exp: Math.floor(Date.now() / 1000) + 3600 }, SECRET)}`;
const jar = (res) => res.headers.getSetCookie().filter((c) => !c.includes("Max-Age=0")).map((c) => c.split(";")[0]).join("; ");
const call = async (fn, env, request) => {
  const res = await fn({ request, env });
  return { res, data: await res.json() };
};
const begin = async (env, cookie) => {
  const { res, data } = await call(start, env, req("/api/auth/device", { body: {}, cookie }));
  return { ...data, cookie: jar(res) };
};

test("扫码确认后发起方拿到会话，只能领一次，并记住账号", async () => {
  const env = newEnv();
  const pc = await begin(env);
  assert.match(pc.code, /^\d\d$/);
  const me = await phone(42, "olivia");
  const seen = await call(pending, env, req("/api/auth/device/pending?id=" + pc.id, { cookie: me }));
  assert.equal(seen.data.request.code, pc.code);
  assert.equal(seen.data.request.device, "Chrome · Windows");

  assert.equal((await call(poll, env, req("/api/auth/device/poll", { body: {}, cookie: pc.cookie }))).data.status, "pending");
  assert.equal((await call(approve, env, req("/api/auth/device/approve", { body: { id: pc.id, action: "approve" }, cookie: me }))).res.status, 200);
  // 只知道二维码里的 id、没有发起方 Cookie 的人领不到
  assert.equal((await call(poll, env, req("/api/auth/device/poll", { body: {} }))).data.status, "expired");

  const got = await call(poll, env, req("/api/auth/device/poll", { body: {}, cookie: pc.cookie }));
  assert.equal(got.data.status, "approved");
  const cookies = jar(got.res);
  assert.equal((await getSession(req("/", { cookie: cookies }), env)).id, 42);
  assert.equal((await call(poll, env, req("/api/auth/device/poll", { body: {}, cookie: pc.cookie }))).data.status, "expired");

  // 记住的账号：新请求不用扫码就出现在本人手机上，别人看不到
  const hint = cookies.split("; ").find((c) => c.startsWith("mlb_device_hint="));
  assert.equal((await call(status, env, req("/api/auth/device", { cookie: hint }))).data.remembered, "olivia");
  const again = await begin(env, hint);
  assert.equal((await call(pending, env, req("/api/auth/device/pending", { cookie: me }))).data.request.id, again.id);
  const other = await phone(7, "someone");
  assert.equal((await call(pending, env, req("/api/auth/device/pending?id=" + again.id, { cookie: other }))).data.request, null);
  assert.equal((await call(approve, env, req("/api/auth/device/approve", { body: { id: again.id, action: "approve" }, cookie: other }))).res.status, 410);
});

test("拒绝、未登录、跨站和过期都拿不到会话", async () => {
  const env = newEnv();
  const pc = await begin(env);
  const me = await phone(42, "olivia");
  const act = (extra) => call(approve, env, req("/api/auth/device/approve", { body: { id: pc.id, action: "approve" }, ...extra }));
  assert.equal((await act({})).res.status, 401);
  assert.equal((await act({ cookie: me, origin: "https://evil.example" })).res.status, 403);
  await call(approve, env, req("/api/auth/device/approve", { body: { id: pc.id, action: "deny" }, cookie: me }));
  assert.equal((await act({ cookie: me })).res.status, 410);
  const got = await call(poll, env, req("/api/auth/device/poll", { body: {}, cookie: pc.cookie }));
  assert.equal(got.data.status, "denied");
  assert.ok(!jar(got.res).includes("mlb_session"));

  const late = await begin(env);
  await env.MLB_DB.prepare("UPDATE device_logins SET exp = 0 WHERE id = ?1").bind(late.id).run();
  assert.equal((await call(approve, env, req("/api/auth/device/approve", { body: { id: late.id, action: "approve" }, cookie: me }))).res.status, 410);
});

test("账号有通行密钥时，不带断言不能确认", async () => {
  const env = newEnv();
  const kv = new Map([["user:42", JSON.stringify(["abc"])], ["cred:abc", JSON.stringify({ createdAt: 1 })]]);
  env.PASSKEYS = { async get(k) { return kv.get(k) ?? null; } };
  const pc = await begin(env);
  const me = await phone(42, "olivia");
  const post = (action) => call(approve, env, req("/api/auth/device/approve", { body: { id: pc.id, action }, cookie: me }));
  const opt = await post("options");
  assert.equal(opt.data.mode, "passkey");
  assert.equal(opt.data.userVerification, "required");
  assert.equal((await post("approve")).res.status, 401);
});

test("没配数据库时功能关闭", async () => {
  assert.equal((await call(status, {}, req("/api/auth/device"))).data.enabled, false);
});
