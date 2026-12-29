// 账号密码登录（仅作为已登录账号的补充登录方式，不开放独立注册）。
// 凭证存在 D1 的 password_credentials 表里，一个账号最多一条，用户名全局唯一（不区分大小写）。
// 哈希采用 Web Crypto 原生 PBKDF2-SHA256（100,000 次迭代 + 16 字节随机盐 + 32 字节派生密钥，
// 100,000 是 Cloudflare Workers 允许的最高迭代次数），校验使用定长常量时间比较。
// 用户名不存在时仍做一次虚拟 PBKDF2，减少时序枚举差异。

const enc = new TextEncoder();
export const PBKDF2_ITERATIONS = 100000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;
const DUMMY_SALT = "AAAAAAAAAAAAAAAAAAAAAA"; // 16 字节全零盐，仅用于防枚举空跑
const DUMMY_HASH = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;
export const MIN_PASSWORD_LEN = 8;
export const MAX_PASSWORD_LEN = 128;

export const passwordEnabled = (env) => !!(env?.MLB_DB && env?.SESSION_SECRET);

const ready = new WeakMap();

export function ensurePasswordSchema(DB) {
  let pending = ready.get(DB);
  if (!pending) {
    pending = DB.prepare(`CREATE TABLE IF NOT EXISTS password_credentials (
      account_id TEXT PRIMARY KEY,
      username   TEXT NOT NULL UNIQUE,
      login      TEXT NOT NULL DEFAULT '',
      salt       TEXT NOT NULL,
      hash       TEXT NOT NULL,
      iterations INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`).run().catch((err) => {
      ready.delete(DB);
      throw err;
    });
    ready.set(DB, pending);
  }
  return pending;
}

const b64u = (bytes) => {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};

const unb64u = (s) => {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(String(s).replaceAll("-", "+").replaceAll("_", "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

function timingSafeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function normalizeUsername(raw) {
  if (typeof raw !== "string") return "";
  const s = raw.trim().toLowerCase();
  return USERNAME_RE.test(s) ? s : "";
}

export function validatePassword(raw) {
  if (typeof raw !== "string") return { ok: false, message: "请输入密码" };
  if (raw.length < MIN_PASSWORD_LEN) return { ok: false, message: `密码至少需要 ${MIN_PASSWORD_LEN} 位` };
  if (raw.length > MAX_PASSWORD_LEN) return { ok: false, message: `密码不能超过 ${MAX_PASSWORD_LEN} 位` };
  if (!raw.trim()) return { ok: false, message: "密码不能全为空格" };
  return { ok: true };
}

async function derive(password, saltBytes, iterations) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBytes, iterations },
    base,
    HASH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const derived = await derive(password, saltBytes, PBKDF2_ITERATIONS);
  return { salt: b64u(saltBytes), hash: b64u(derived), iterations: PBKDF2_ITERATIONS };
}

export async function verifyHash(password, { salt, hash, iterations }) {
  try {
    const saltBytes = unb64u(salt);
    const want = unb64u(hash);
    const iters = Math.min(Math.max(Number(iterations) || PBKDF2_ITERATIONS, 10000), PBKDF2_ITERATIONS);
    const got = await derive(password, saltBytes, iters);
    return timingSafeEqual(got, want);
  } catch {
    return false;
  }
}

export async function dummyVerify(password) {
  await verifyHash(String(password || ""), { salt: DUMMY_SALT, hash: DUMMY_HASH, iterations: PBKDF2_ITERATIONS });
}

function cleanLogin(value) {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 80) : "";
}

function rowToCred(row) {
  if (!row) return null;
  return {
    accountId: String(row.account_id),
    username: String(row.username),
    login: String(row.login || ""),
    salt: String(row.salt),
    hash: String(row.hash),
    iterations: Number(row.iterations) || PBKDF2_ITERATIONS,
    updatedAt: Number(row.updated_at) || 0,
  };
}

export async function getPasswordByAccount(env, accountId) {
  if (!env?.MLB_DB) return null;
  await ensurePasswordSchema(env.MLB_DB);
  const row = await env.MLB_DB.prepare(
    "SELECT account_id, username, login, salt, hash, iterations, updated_at FROM password_credentials WHERE account_id = ?1",
  ).bind(String(accountId)).first();
  return rowToCred(row);
}

export async function getPasswordByUsername(env, username) {
  if (!env?.MLB_DB) return null;
  const normalized = normalizeUsername(username);
  if (!normalized) return null;
  await ensurePasswordSchema(env.MLB_DB);
  const row = await env.MLB_DB.prepare(
    "SELECT account_id, username, login, salt, hash, iterations, updated_at FROM password_credentials WHERE username = ?1",
  ).bind(normalized).first();
  return rowToCred(row);
}

export async function passwordCount(env, accountId) {
  if (!env?.MLB_DB) return 0;
  try {
    const row = await getPasswordByAccount(env, accountId);
    return row ? 1 : 0;
  } catch {
    return 0;
  }
}

export async function verifyAccountPassword(env, accountId, password) {
  const cred = await getPasswordByAccount(env, accountId);
  if (!cred || typeof password !== "string" || !password) {
    await dummyVerify(password);
    return false;
  }
  return verifyHash(password, cred);
}

function isUniqueError(err) {
  const msg = String(err?.message || err || "");
  return /UNIQUE constraint failed/i.test(msg);
}

export async function savePassword(env, { accountId, username, login, password }) {
  const DB = env.MLB_DB;
  await ensurePasswordSchema(DB);
  const id = String(accountId);
  const normalized = normalizeUsername(username);
  if (!normalized) {
    const err = new Error("bad_username");
    err.code = "bad_username";
    throw err;
  }
  const { salt, hash, iterations } = await hashPassword(password);
  const now = Date.now();
  const display = cleanLogin(login) || normalized;
  try {
    await DB.prepare(
      `INSERT INTO password_credentials (account_id, username, login, salt, hash, iterations, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(account_id) DO UPDATE SET
         username = excluded.username,
         login = CASE WHEN excluded.login != '' THEN excluded.login ELSE password_credentials.login END,
         salt = excluded.salt,
         hash = excluded.hash,
         iterations = excluded.iterations,
         updated_at = excluded.updated_at`,
    ).bind(id, normalized, display, salt, hash, iterations, now).run();
  } catch (err) {
    if (isUniqueError(err)) {
      const taken = new Error("username_taken");
      taken.code = "username_taken";
      throw taken;
    }
    throw err;
  }
  return { username: normalized, updatedAt: now };
}

export async function deletePassword(env, accountId) {
  if (!env?.MLB_DB) return false;
  await ensurePasswordSchema(env.MLB_DB);
  const out = await env.MLB_DB.prepare(
    "DELETE FROM password_credentials WHERE account_id = ?1 RETURNING account_id",
  ).bind(String(accountId)).all();
  return !!(out.results && out.results.length);
}
