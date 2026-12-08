// GET /api/auth/device：功能是否可用、这个浏览器记住了谁。POST：发起一次登录请求。
import { clearCookie, json, sameOrigin } from "../../../_lib/auth.js";
import { isAuthUnavailable } from "../../../_lib/auth-error.js";
import { createRequest, describeDevice, deviceLoginEnabled, readHint, readRequestId, requestCookie, REQUEST_TTL } from "../../../_lib/device-login.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestGet({ request, env }) {
  if (!deviceLoginEnabled(env)) return json({ enabled: false });
  try {
    const hint = await readHint(request, env);
    return json({ enabled: true, remembered: hint ? hint.name : "" });
  } catch (err) {
    if (isAuthUnavailable(err)) return json({ error: "auth_unavailable" }, 503);
    throw err;
  }
}

export async function onRequestPost({ request, env }) {
  if (!deviceLoginEnabled(env)) return json({ error: "not_configured" }, 503);
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const limited = await rateLimit(request, env, "device-start");
  if (limited) return limited;
  const body = await request.json().catch(() => ({}));
  try {
    const hint = body?.forget ? null : await readHint(request, env);
    const made = await createRequest(env, {
      target: hint ? hint.accountId : "",
      device: describeDevice(request.headers.get("user-agent")),
      place: [request.cf?.city, request.cf?.country].filter(Boolean).join(", ").slice(0, 80),
      replace: await readRequestId(request, env),
    });
    const res = json({ id: made.id, code: made.code, expiresIn: REQUEST_TTL, remembered: hint ? hint.name : "" });
    res.headers.append("Set-Cookie", await requestCookie(env, made.id));
    if (body?.forget) res.headers.append("Set-Cookie", clearCookie("mlb_device_hint"));
    return res;
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
