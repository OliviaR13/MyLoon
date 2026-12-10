// POST /api/auth/device/poll：发起方轮询。确认通过后原子删除请求，并写入和其他登录方式相同的 mlb_session。
import { clearCookie, cookie, issueSession, json, sameOrigin, SESSION_TTL } from "../../../_lib/auth.js";
import { loginGate } from "../../../_lib/account-deletion.js";
import { deviceLoginEnabled, ensureDeviceTable, hintCookie, readRequestId } from "../../../_lib/device-login.js";
import { recordSession } from "../../../_lib/login-sessions.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!deviceLoginEnabled(env)) return json({ error: "not_configured" }, 503);
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const limited = await rateLimit(request, env, "device-poll");
  if (limited) return limited;
  const id = await readRequestId(request, env);
  if (!id) return json({ status: "expired" });
  try {
    await ensureDeviceTable(env.MLB_DB);
    const row = await env.MLB_DB.prepare("SELECT status, exp FROM device_logins WHERE id = ?1").bind(id).first();
    if (!row || row.exp < Date.now()) return json({ status: "expired" });
    if (row.status === "pending") return json({ status: "pending" });
    const taken = (await env.MLB_DB.prepare("DELETE FROM device_logins WHERE id = ?1 RETURNING status, session").bind(id).all()).results?.[0];
    if (!taken) return json({ status: "expired" });
    if (taken.status !== "approved") return json({ status: "denied" }, 200, { "Set-Cookie": clearCookie("mlb_device") });

    // sid 在这里先定下来，方便登记到「已登录设备」列表（标记为手机确认登录）
    const payload = { ...JSON.parse(taken.session), exp: Math.floor(Date.now() / 1000) + SESSION_TTL, sid: crypto.randomUUID() };
    const gate = await loginGate(env, String(payload.id));
    if (gate.action === "unavailable") return json({ error: "storage_error" }, 500);
    if (gate.action === "deleted") return json({ error: "account_deleted" }, 403);
    if (gate.action === "pending") return json({ status: "approved", pendingDeletion: true }, 200, { "Set-Cookie": gate.cookie });

    const res = json({ status: "approved" });
    res.headers.append("Set-Cookie", cookie("mlb_session", await issueSession(env, payload), { maxAge: SESSION_TTL }));
    res.headers.append("Set-Cookie", await hintCookie(env, payload.id, payload.name || payload.login, payload.sv));
    res.headers.append("Set-Cookie", clearCookie("mlb_device"));
    await recordSession(env, payload, request, "device");
    return res;
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
