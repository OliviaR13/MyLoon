// Bark 推送（iOS）：每个账号一把 Bark 密钥，加密后存在 D1 的 bark_keys 表里。
//   - 只支持官方服务器 api.day.app，不接受自定义地址（避免被拿来请求内网）。
//   - 密钥用 SESSION_SECRET 派生的 AES-GCM 加密，并绑定账号 ID；换了 SESSION_SECRET 之后旧密钥解不开，当作未设置，重新填一次即可。
//   - 查看 / 修改前必须验证本人：有通行密钥就验通行密钥，没有就要 10 分钟内用 GitHub / Google 重新登录。
//     通行密钥验证通过后，会下发一个 5 分钟的解锁 Cookie（mlb_bark_ok），这段时间里不必每次都弹通行密钥。
import { cookie, getCookie, seal, unseal } from "./auth.js";

const enc = new TextEncoder();
const dec = new TextDecoder();
const PUSH_URL = "https://api.day.app/push";
export const UNLOCK_TTL = 300;

export const barkEnabled = (env) => !!(env?.MLB_DB && env?.SESSION_SECRET);

const ready = new WeakMap();
function ensureTable(DB) {
  let pending = ready.get(DB);
  if (!pending) {
    pending = DB.prepare(
      "CREATE TABLE IF NOT EXISTS bark_keys (account_id TEXT PRIMARY KEY, secret TEXT NOT NULL, updated_at INTEGER NOT NULL)",
    ).run().catch((err) => {
      ready.delete(DB);
      throw err;
    });
    ready.set(DB, pending);
  }
  return pending;
}

const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(String(s).replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));

async function aesKey(env) {
  const base = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: enc.encode("mlb-bark-v1"), info: enc.encode("bark-key") },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encrypt(env, accountId, plain) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(accountId) }, await aesKey(env), enc.encode(plain)));
  return b64u(iv) + "." + b64u(ct);
}

async function decrypt(env, accountId, stored) {
  try {
    const [iv, ct] = String(stored || "").split(".");
    if (!iv || !ct) return "";
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv), additionalData: enc.encode(accountId) }, await aesKey(env), unb64u(ct));
    return dec.decode(plain);
  } catch {
    return "";
  }
}

// 接受 Bark 的密钥本身，或粘贴 https://api.day.app/密钥[/...] 这样的推送链接。不合格返回空字符串。
export function parseBarkKey(input) {
  let s = String(input || "").trim();
  if (!s || s.length > 300) return "";
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      if (u.protocol !== "https:" || u.hostname !== "api.day.app") return "";
      s = u.pathname.split("/").filter(Boolean)[0] || "";
    } catch {
      return "";
    }
  }
  return /^[A-Za-z0-9]{10,64}$/.test(s) ? s : "";
}

export async function hasKey(env, accountId) {
  await ensureTable(env.MLB_DB);
  const row = await env.MLB_DB.prepare("SELECT secret FROM bark_keys WHERE account_id = ?1").bind(String(accountId)).first();
  return !!row && !!(await decrypt(env, String(accountId), row.secret));
}

export async function loadKey(env, accountId) {
  await ensureTable(env.MLB_DB);
  const row = await env.MLB_DB.prepare("SELECT secret FROM bark_keys WHERE account_id = ?1").bind(String(accountId)).first();
  return row ? decrypt(env, String(accountId), row.secret) : "";
}

export async function saveKey(env, accountId, key) {
  await ensureTable(env.MLB_DB);
  const id = String(accountId);
  await env.MLB_DB.prepare(
    "INSERT INTO bark_keys (account_id, secret, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(account_id) DO UPDATE SET secret = excluded.secret, updated_at = excluded.updated_at",
  ).bind(id, await encrypt(env, id, key), Date.now()).run();
}

export async function deleteKey(env, accountId) {
  await ensureTable(env.MLB_DB);
  await env.MLB_DB.prepare("DELETE FROM bark_keys WHERE account_id = ?1").bind(String(accountId)).run();
}

// 发一条 Bark 推送。永远不抛错：返回 { ok, reason }，推送失败不应该影响登录流程。
export async function sendBark(env, accountId, { title, body, url, group = "Loon Box", level = "timeSensitive" }) {
  if (!barkEnabled(env)) return { ok: false, reason: "unavailable" };
  let key = "";
  try {
    key = await loadKey(env, accountId);
  } catch {
    return { ok: false, reason: "storage" };
  }
  if (!key) return { ok: false, reason: "none" };
  try {
    const res = await fetch(PUSH_URL, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ device_key: key, title, body, url, group, level }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? { ok: true } : { ok: false, reason: "bark_" + res.status };
  } catch {
    return { ok: false, reason: "network" };
  }
}

export async function unlockCookie(env, accountId) {
  const token = await seal({ typ: "barkok", id: String(accountId), exp: Math.floor(Date.now() / 1000) + UNLOCK_TTL }, env.SESSION_SECRET, "bark-unlock");
  return cookie("mlb_bark_ok", token, { maxAge: UNLOCK_TTL, path: "/api/account/bark" });
}

export async function unlocked(request, env, accountId) {
  const data = await unseal(getCookie(request, "mlb_bark_ok"), env.SESSION_SECRET, "bark-unlock");
  return !!data && data.typ === "barkok" && data.id === String(accountId);
}
