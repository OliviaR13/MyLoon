// TOTP 两步验证（RFC 6238 / HMAC-SHA1 / 6 位 / 30 秒周期）与一次性恢复码。
// - 密钥使用 SESSION_SECRET 通过 HKDF 派生的 AES-GCM-256 加密后存入 D1（totp_credentials），并绑定 account_id 作 AAD。
// - 允许 ±1 个时间步（±30 秒）漂移；通过 last_step 原子推进防止同一动态码在窗口内重放。
// - 开启后生成 8 个一次性恢复码（XXXX-XXXX），数据库仅存加盐 SHA-256 哈希，消费时用 UPDATE … RETURNING 保证单次生效。
// - 登录第一步通过后下发 5 分钟有效期的签名 Cookie（mlb_totp_pending），完成 TOTP 后再签发真正的 mlb_session。
import { clearCookie, cookie, getCookie, seal, unseal } from "./auth.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

export const TOTP_PERIOD = 30;
export const TOTP_DIGITS = 6;
export const TOTP_WINDOW = 1; // ±1 步（±30 秒）
export const TOTP_PENDING_TTL = 300; // 5 分钟
export const RECOVERY_COUNT = 8;

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 去掉易混淆的 0/O/1/I

export const totpAvailable = (env) => !!(env?.MLB_DB && env?.SESSION_SECRET);

const ready = new WeakMap();

export function ensureTotpSchema(DB) {
  let pending = ready.get(DB);
  if (!pending) {
    pending = DB.batch([
      DB.prepare(`CREATE TABLE IF NOT EXISTS totp_credentials (
        account_id TEXT PRIMARY KEY,
        secret     TEXT NOT NULL,
        enabled    INTEGER NOT NULL DEFAULT 0,
        last_step  INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`),
      DB.prepare(`CREATE TABLE IF NOT EXISTS totp_recovery_codes (
        account_id TEXT NOT NULL,
        code_hash  TEXT NOT NULL,
        used_at    INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (account_id, code_hash)
      )`),
    ]).catch((err) => {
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

export function base32Encode(bytes) {
  let out = "";
  let buf = 0;
  let bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += BASE32[(buf >> bits) & 31];
    }
  }
  if (bits > 0) out += BASE32[(buf << (5 - bits)) & 31];
  return out;
}

export function base32Decode(str) {
  const clean = String(str || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
  const out = [];
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    const idx = BASE32.indexOf(ch);
    if (idx < 0) continue;
    buf = (buf << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

export function generateSecret(bytes = 20) {
  return base32Encode(crypto.getRandomValues(new Uint8Array(bytes)));
}

function timingSafeStrEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function generateTotpCode(secretBase32, step) {
  const keyBytes = base32Decode(secretBase32);
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const counter = new Uint8Array(8);
  const view = new DataView(counter.buffer);
  view.setUint32(0, Math.floor(step / 0x100000000), false);
  view.setUint32(4, step >>> 0, false);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counter));
  const offset = mac[mac.length - 1] & 0x0f;
  const bin =
    ((mac[offset] & 0x7f) << 24) |
    ((mac[offset + 1] & 0xff) << 16) |
    ((mac[offset + 2] & 0xff) << 8) |
    (mac[offset + 3] & 0xff);
  return String(bin % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, "0");
}

export function normalizeTotpCode(raw) {
  const s = String(raw || "").replace(/[\s-]+/g, "");
  return /^\d{6}$/.test(s) ? s : "";
}

export function normalizeRecoveryCode(raw) {
  const s = String(raw || "").toUpperCase().replace(/[\s-]+/g, "");
  return /^[A-Z2-9]{8}$/.test(s) ? s : "";
}

// 校验 6 位动态码，返回命中的时间步（整数），未命中返回 null。
export async function verifyTotpCode(secretBase32, rawCode, { now = Date.now(), minStep = 0 } = {}) {
  const code = normalizeTotpCode(rawCode);
  if (!code) return null;
  const baseStep = Math.floor(now / 1000 / TOTP_PERIOD);
  let matched = null;
  for (let delta = -TOTP_WINDOW; delta <= TOTP_WINDOW; delta++) {
    const step = baseStep + delta;
    if (step <= minStep) continue;
    const expected = await generateTotpCode(secretBase32, step);
    if (timingSafeStrEqual(code, expected) && matched === null) matched = step;
  }
  return matched;
}

export function buildOtpAuthUrl(secret, label) {
  // 控制编码后的 label 在 24 字节内，保证整条 URI ≤ 102 字节，兼容前端极简 QR（版本 1–5）
  const raw = String(label || "user").replace(/[\u0000-\u001f\u007f:]/g, "").trim() || "user";
  let safe = "";
  for (const ch of raw) {
    const next = safe + ch;
    if (enc.encode(encodeURIComponent(next)).length > 24) break;
    safe = next;
  }
  const encodedLabel = encodeURIComponent(safe || "user");
  return `otpauth://totp/LoonBox:${encodedLabel}?secret=${secret}&issuer=LoonBox`;
}

async function aesKey(env) {
  const base = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: enc.encode("mlb-totp-v1"), info: enc.encode("totp-secret") },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encryptSecret(env, accountId, plain) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: enc.encode(String(accountId)) },
    await aesKey(env),
    enc.encode(plain),
  ));
  return b64u(iv) + "." + b64u(ct);
}

async function decryptSecret(env, accountId, stored) {
  try {
    const [iv, ct] = String(stored || "").split(".");
    if (!iv || !ct) return "";
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: unb64u(iv), additionalData: enc.encode(String(accountId)) },
      await aesKey(env),
      unb64u(ct),
    );
    return dec.decode(plain);
  } catch {
    return "";
  }
}

async function hashRecoveryCode(env, accountId, normalizedCode) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    enc.encode(`mlb-totp-recovery-v1|${env.SESSION_SECRET}|${accountId}|${normalizedCode}`),
  );
  return b64u(new Uint8Array(digest));
}

function generateRecoveryCodes(count = RECOVERY_COUNT) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    let s = "";
    for (let j = 0; j < 8; j++) s += RECOVERY_ALPHABET[bytes[j] % RECOVERY_ALPHABET.length];
    codes.push(s.slice(0, 4) + "-" + s.slice(4));
  }
  return codes;
}

export async function getTotpRecord(env, accountId) {
  if (!env?.MLB_DB) return null;
  await ensureTotpSchema(env.MLB_DB);
  const row = await env.MLB_DB.prepare(
    "SELECT account_id, secret, enabled, last_step, created_at, updated_at FROM totp_credentials WHERE account_id = ?1",
  ).bind(String(accountId)).first();
  if (!row) return null;
  return {
    accountId: String(row.account_id),
    secret: String(row.secret),
    enabled: Number(row.enabled) === 1,
    lastStep: Number(row.last_step) || 0,
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0,
  };
}

export async function isTotpEnabled(env, accountId) {
  if (!totpAvailable(env)) return false;
  const row = await getTotpRecord(env, accountId);
  return !!(row && row.enabled);
}

export async function countRecoveryCodes(env, accountId) {
  if (!env?.MLB_DB) return 0;
  await ensureTotpSchema(env.MLB_DB);
  const row = await env.MLB_DB.prepare(
    "SELECT COUNT(*) AS n FROM totp_recovery_codes WHERE account_id = ?1 AND used_at = 0",
  ).bind(String(accountId)).first();
  return Number(row?.n) || 0;
}

export async function getTotpStatus(env, accountId) {
  if (!totpAvailable(env)) {
    return { enabled: false, configured: false, remainingRecovery: 0, updatedAt: 0 };
  }
  const row = await getTotpRecord(env, accountId);
  if (!row || !row.enabled) {
    return { enabled: true, configured: false, remainingRecovery: 0, updatedAt: 0 };
  }
  const remainingRecovery = await countRecoveryCodes(env, accountId);
  return { enabled: true, configured: true, remainingRecovery, updatedAt: row.updatedAt };
}

export async function startTotpSetup(env, accountId, label) {
  const DB = env.MLB_DB;
  await ensureTotpSchema(DB);
  const id = String(accountId);
  const existing = await getTotpRecord(env, id);
  if (existing?.enabled) {
    const err = new Error("already_enabled");
    err.code = "already_enabled";
    throw err;
  }
  const secret = generateSecret(20);
  const encrypted = await encryptSecret(env, id, secret);
  const now = Date.now();
  await DB.prepare(
    `INSERT INTO totp_credentials (account_id, secret, enabled, last_step, created_at, updated_at)
     VALUES (?1, ?2, 0, 0, ?3, ?3)
     ON CONFLICT(account_id) DO UPDATE SET
       secret = excluded.secret,
       enabled = 0,
       last_step = 0,
       updated_at = excluded.updated_at
     WHERE totp_credentials.enabled = 0`,
  ).bind(id, encrypted, now).run();
  return { secret, otpauthUrl: buildOtpAuthUrl(secret, label) };
}

async function replaceRecoveryCodes(env, accountId) {
  const DB = env.MLB_DB;
  const id = String(accountId);
  const codes = generateRecoveryCodes(RECOVERY_COUNT);
  const hashes = await Promise.all(codes.map((c) => hashRecoveryCode(env, id, normalizeRecoveryCode(c))));
  const stmts = [DB.prepare("DELETE FROM totp_recovery_codes WHERE account_id = ?1").bind(id)];
  for (const h of hashes) {
    stmts.push(DB.prepare("INSERT INTO totp_recovery_codes (account_id, code_hash, used_at) VALUES (?1, ?2, 0)").bind(id, h));
  }
  await DB.batch(stmts);
  return codes;
}

export async function confirmTotpSetup(env, accountId, rawCode, now = Date.now()) {
  const DB = env.MLB_DB;
  await ensureTotpSchema(DB);
  const id = String(accountId);
  const row = await getTotpRecord(env, id);
  if (!row) return { ok: false, error: "not_started" };
  if (row.enabled) return { ok: false, error: "already_enabled" };
  const secret = await decryptSecret(env, id, row.secret);
  if (!secret) return { ok: false, error: "not_started" };
  const step = await verifyTotpCode(secret, rawCode, { now, minStep: 0 });
  if (step === null) return { ok: false, error: "invalid_code" };

  const updated = await DB.prepare(
    `UPDATE totp_credentials
     SET enabled = 1, last_step = ?2, updated_at = ?3
     WHERE account_id = ?1 AND enabled = 0
     RETURNING account_id`,
  ).bind(id, step, now).all();
  if (!updated.results?.length) return { ok: false, error: "already_enabled" };

  const recoveryCodes = await replaceRecoveryCodes(env, id);
  return { ok: true, recoveryCodes, remainingRecovery: recoveryCodes.length };
}

// 校验已启用的 6 位动态码，并用 last_step 原子更新防重放。
export async function verifyActiveTotp(env, accountId, rawCode, now = Date.now()) {
  const DB = env.MLB_DB;
  await ensureTotpSchema(DB);
  const id = String(accountId);
  const row = await getTotpRecord(env, id);
  if (!row || !row.enabled) return false;
  const secret = await decryptSecret(env, id, row.secret);
  if (!secret) return false;
  const step = await verifyTotpCode(secret, rawCode, { now, minStep: row.lastStep });
  if (step === null) return false;
  const out = await DB.prepare(
    `UPDATE totp_credentials
     SET last_step = ?2, updated_at = ?3
     WHERE account_id = ?1 AND enabled = 1 AND last_step < ?2
     RETURNING account_id`,
  ).bind(id, step, now).all();
  return !!(out.results && out.results.length);
}

// 消费一条一次性恢复码（原子 UPDATE … RETURNING）。
export async function consumeRecoveryCode(env, accountId, rawCode, now = Date.now()) {
  const DB = env.MLB_DB;
  const normalized = normalizeRecoveryCode(rawCode);
  if (!normalized || !DB) return false;
  await ensureTotpSchema(DB);
  const id = String(accountId);
  const codeHash = await hashRecoveryCode(env, id, normalized);
  const out = await DB.prepare(
    `UPDATE totp_recovery_codes
     SET used_at = ?3
     WHERE account_id = ?1 AND code_hash = ?2 AND used_at = 0
     RETURNING code_hash`,
  ).bind(id, codeHash, now).all();
  return !!(out.results && out.results.length);
}

// 验证动态码或恢复码（两者皆可）。
export async function verifyTotpOrRecovery(env, accountId, rawCode, now = Date.now()) {
  if (normalizeTotpCode(rawCode)) {
    const ok = await verifyActiveTotp(env, accountId, rawCode, now);
    if (ok) return { ok: true, usedRecovery: false };
    return { ok: false };
  }
  if (normalizeRecoveryCode(rawCode)) {
    const ok = await consumeRecoveryCode(env, accountId, rawCode, now);
    if (ok) return { ok: true, usedRecovery: true };
    return { ok: false };
  }
  return { ok: false };
}

export async function regenerateRecoveryCodes(env, accountId, rawCode, now = Date.now()) {
  const ok = await verifyActiveTotp(env, accountId, rawCode, now);
  if (!ok) return { ok: false, error: "invalid_code" };
  const recoveryCodes = await replaceRecoveryCodes(env, accountId);
  return { ok: true, recoveryCodes, remainingRecovery: recoveryCodes.length };
}

export async function deleteTotp(env, accountId) {
  if (!env?.MLB_DB) return false;
  const DB = env.MLB_DB;
  await ensureTotpSchema(DB);
  const id = String(accountId);
  await DB.batch([
    DB.prepare("DELETE FROM totp_recovery_codes WHERE account_id = ?1").bind(id),
    DB.prepare("DELETE FROM totp_credentials WHERE account_id = ?1").bind(id),
  ]);
  return true;
}

// 登录第一步通过后签发 5 分钟待验证 TOTP 票据 Cookie。
export async function issueTotpPendingCookie(env, { accountId, login, provider = "password", reauth = false }) {
  const token = await seal({
    typ: "totp-pending",
    accountId: String(accountId),
    login: String(login || ""),
    provider: String(provider || "password"),
    reauth: !!reauth,
    exp: Math.floor(Date.now() / 1000) + TOTP_PENDING_TTL,
  }, env.SESSION_SECRET, "totp-pending");
  return cookie("mlb_totp_pending", token, { maxAge: TOTP_PENDING_TTL, path: "/api/auth/totp" });
}

export async function readTotpPending(request, env) {
  if (!env?.SESSION_SECRET) return null;
  const raw = getCookie(request, "mlb_totp_pending");
  if (!raw) return null;
  const data = await unseal(raw, env.SESSION_SECRET, "totp-pending");
  if (!data || data.typ !== "totp-pending" || !data.accountId) return null;
  return {
    accountId: String(data.accountId),
    login: String(data.login || ""),
    provider: String(data.provider || "password"),
    reauth: !!data.reauth,
  };
}

export function clearTotpPendingCookie() {
  return clearCookie("mlb_totp_pending", "/api/auth/totp");
}
