// 已登录设备列表：每张会话（sid）在 D1 的 login_sessions 表里留一行，记录浏览器和系统、大致地点、登录时间、最近活跃。
// 会话本身是无状态的签名 Cookie，这张表只用来「列出来」；真正让某台设备退出，靠的还是 revoked_sessions（单台）和会话代数（全部）。
//   - 页面每次打开时由前端调一次 touch 登记；手机确认登录的设备在发放会话时就登记，并带上 method = device。
//   - 行里带着登记时的会话代数 sv，只显示和当前代数一致的行：解绑、删除通行密钥、注销账号抬高代数后，旧行自然不再显示。
//   - 只记浏览器和系统（describeDevice），不保存完整 User-Agent，也不保存 IP。
// 所有登记都不抛错：记不上不影响登录。
import { SESSION_TTL } from "./auth.js";
import { describeDevice } from "./device-login.js";
import { currentEpoch } from "./session-epoch.js";

export const sessionsEnabled = (env) => !!(env?.MLB_DB && env?.SESSION_SECRET);

const ready = new WeakMap();
function ensureTable(DB) {
  let pending = ready.get(DB);
  if (!pending) {
    pending = DB.prepare(
      "CREATE TABLE IF NOT EXISTS login_sessions (sid TEXT PRIMARY KEY, account_id TEXT NOT NULL, device TEXT NOT NULL DEFAULT '', place TEXT NOT NULL DEFAULT '', method TEXT NOT NULL DEFAULT '', sv INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, last_seen INTEGER NOT NULL, exp INTEGER NOT NULL)",
    ).run().then(() => DB.prepare("CREATE INDEX IF NOT EXISTS login_sessions_account ON login_sessions (account_id)").run()).catch((err) => {
      ready.delete(DB);
      throw err;
    });
    ready.set(DB, pending);
  }
  return pending;
}

const placeOf = (request) => [request.cf?.city, request.cf?.country].filter(Boolean).join(", ").slice(0, 80);

// 给列表里的每台设备一个不透明的编号，前端用它来指定要踢哪一台，sid 本身不发给浏览器。
export async function sessionHandle(sid) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("login-session|" + sid));
  return [...new Uint8Array(digest)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function recordSession(env, user, request, method = "") {
  try {
    if (!sessionsEnabled(env) || !user?.sid || user.id == null) return;
    await ensureTable(env.MLB_DB);
    const now = Date.now();
    const exp = Number(user.exp) || Math.floor(now / 1000) + SESSION_TTL;
    const created = Math.min(now, (exp - SESSION_TTL) * 1000);
    await env.MLB_DB.prepare(
      `INSERT INTO login_sessions (sid, account_id, device, place, method, sv, created_at, last_seen, exp)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
       ON CONFLICT(sid) DO UPDATE SET device = excluded.device, place = excluded.place, sv = excluded.sv, last_seen = excluded.last_seen, exp = excluded.exp`,
    ).bind(user.sid, String(user.id), describeDevice(request.headers.get("user-agent")), placeOf(request), method, Number(user.sv) || 0, created, now, exp).run();
    await env.MLB_DB.prepare("DELETE FROM login_sessions WHERE exp < ?1").bind(Math.floor(now / 1000)).run();
  } catch {
    /* 登记失败不影响登录 */
  }
}

export async function listSessions(env, accountId) {
  await ensureTable(env.MLB_DB);
  const epoch = await currentEpoch(env, accountId);
  const out = await env.MLB_DB.prepare(
    "SELECT sid, device, place, method, created_at, last_seen, exp FROM login_sessions WHERE account_id = ?1 AND sv = ?2 AND exp >= ?3 ORDER BY last_seen DESC LIMIT 50",
  ).bind(String(accountId), epoch, Math.floor(Date.now() / 1000)).all();
  return out.results || [];
}

export async function removeSession(env, sid) {
  try {
    if (!sessionsEnabled(env) || !sid) return;
    await ensureTable(env.MLB_DB);
    await env.MLB_DB.prepare("DELETE FROM login_sessions WHERE sid = ?1").bind(String(sid)).run();
  } catch {
    /* 列表里多留一行，到期会自己清掉 */
  }
}

// 其他设备全部退出之后：只留当前这一行，并把它的会话代数更新成新的。
export async function keepOnly(env, accountId, sid, sv) {
  await ensureTable(env.MLB_DB);
  await env.MLB_DB.prepare("DELETE FROM login_sessions WHERE account_id = ?1 AND sid != ?2").bind(String(accountId), String(sid)).run();
  await env.MLB_DB.prepare("UPDATE login_sessions SET sv = ?1 WHERE sid = ?2").bind(Number(sv) || 0, String(sid)).run();
}
