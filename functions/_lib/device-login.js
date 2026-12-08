// 手机确认登录：电脑发起请求，已登录的手机确认后，电脑拿到一张新会话。独立于 GitHub / Google / 通行密钥登录。
//   mlb_device       发起请求的浏览器持有，只有它能领取会话（二维码里的 id 领不走）
//   mlb_device_hint  登录成功后记住账号，下次发起的请求会直接出现在该账号的手机上
//   D1 device_logins 请求记录，2 分钟过期，领取时原子删除
import { cookie, getCookie, seal, unseal } from "./auth.js";
import { currentEpoch } from "./session-epoch.js";

export const REQUEST_TTL = 120;
export const HINT_TTL = 180 * 24 * 3600;

const ready = new WeakMap();

export function deviceLoginEnabled(env) {
  return !!(env?.MLB_DB && env?.SESSION_SECRET);
}

export function ensureDeviceTable(DB) {
  let pending = ready.get(DB);
  if (!pending) {
    pending = DB.prepare(
      "CREATE TABLE IF NOT EXISTS device_logins (id TEXT PRIMARY KEY, code TEXT NOT NULL, status TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', session TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '', place TEXT NOT NULL DEFAULT '', exp INTEGER NOT NULL)",
    ).run().catch((err) => {
      ready.delete(DB);
      throw err;
    });
    ready.set(DB, pending);
  }
  return pending;
}

// 只给手机上的确认框看：浏览器和系统，不保存完整 User-Agent。
export function describeDevice(ua) {
  const s = String(ua || "");
  const browser = /Edg\//.test(s) ? "Edge" : /Firefox\/|FxiOS/.test(s) ? "Firefox" : /Chrome\/|CriOS/.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "浏览器";
  const os = /iPhone/.test(s) ? "iPhone" : /iPad/.test(s) ? "iPad" : /Android/.test(s) ? "Android" : /Windows/.test(s) ? "Windows" : /Mac OS X/.test(s) ? "Mac" : /Linux/.test(s) ? "Linux" : "未知系统";
  return `${browser} · ${os}`;
}

// 记住的账号。会话代数抬高（解绑、移除通行密钥、注销）之后一起失效。
export async function readHint(request, env) {
  const data = await unseal(getCookie(request, "mlb_device_hint"), env.SESSION_SECRET, "device-hint");
  if (!data || data.typ !== "devhint" || !data.accountId) return null;
  return Number(data.sv) === (await currentEpoch(env, data.accountId)) ? data : null;
}

export async function hintCookie(env, accountId, name, sv) {
  const token = await seal({ typ: "devhint", accountId: String(accountId), name, sv, exp: Math.floor(Date.now() / 1000) + HINT_TTL }, env.SESSION_SECRET, "device-hint");
  return cookie("mlb_device_hint", token, { maxAge: HINT_TTL });
}

export async function requestCookie(env, id) {
  const token = await seal({ typ: "devreq", id, exp: Math.floor(Date.now() / 1000) + REQUEST_TTL }, env.SESSION_SECRET, "device-request");
  return cookie("mlb_device", token, { maxAge: REQUEST_TTL });
}

export async function readRequestId(request, env) {
  const data = await unseal(getCookie(request, "mlb_device"), env.SESSION_SECRET, "device-request");
  return data?.typ === "devreq" ? data.id : "";
}

export async function createRequest(env, { target, device, place, replace }) {
  const DB = env.MLB_DB;
  await ensureDeviceTable(DB);
  await DB.prepare("DELETE FROM device_logins WHERE exp < ?1 OR id = ?2").bind(Date.now(), replace || "").run();
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const code = String(10 + (crypto.getRandomValues(new Uint16Array(1))[0] % 90));
  const exp = Date.now() + REQUEST_TTL * 1000;
  await DB.prepare(
    "INSERT INTO device_logins (id, code, status, target, device, place, exp) VALUES (?1, ?2, 'pending', ?3, ?4, ?5, ?6)",
  ).bind(id, code, target, device, place, exp).run();
  return { id, code, exp };
}

// 手机能看到的待确认请求：指定了账号的只给那个账号；扫码的要带上 id。
export async function findPending(env, accountId, id = "") {
  await ensureDeviceTable(env.MLB_DB);
  const sql = "SELECT id, code, device, place, exp FROM device_logins WHERE status = 'pending' AND exp >= ?1 AND ";
  const stmt = id
    ? env.MLB_DB.prepare(sql + "id = ?2 AND (target = '' OR target = ?3)").bind(Date.now(), id, String(accountId))
    : env.MLB_DB.prepare(sql + "target = ?2 ORDER BY exp DESC LIMIT 1").bind(Date.now(), String(accountId));
  return (await stmt.first()) || null;
}
