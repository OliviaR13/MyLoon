// GET /api/auth/device：功能是否可用、这个浏览器记住了谁。POST：发起一次登录请求。
// 已记住账号、且这个账号设置了 Bark 密钥时，发起请求的同时向手机推送一条通知，点开直接进确认页。
import { clearCookie, json, sameOrigin } from "../../../_lib/auth.js";
import { isAuthUnavailable } from "../../../_lib/auth-error.js";
import { sendBark } from "../../../_lib/bark.js";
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

export async function onRequestPost({ request, env, waitUntil }) {
  if (!deviceLoginEnabled(env)) return json({ error: "not_configured" }, 503);
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const limited = await rateLimit(request, env, "device-start");
  if (limited) return limited;
  const body = await request.json().catch(() => ({}));
  try {
    const hint = body?.forget ? null : await readHint(request, env);
    const device = describeDevice(request.headers.get("user-agent"));
    const place = [request.cf?.city, request.cf?.country].filter(Boolean).join(", ").slice(0, 80);
    const made = await createRequest(env, {
      target: hint ? hint.accountId : "",
      device,
      place,
      replace: await readRequestId(request, env),
    });
    if (hint) {
      // 通知里不放核对数字，只放设备和地点；数字在确认页上再核对。sendBark 不会抛错，推送失败不影响扫码登录。
      const push = sendBark(env, String(hint.accountId), {
        title: "有设备请求登录 Loon Box",
        body: [device, place].filter(Boolean).join(" · ") + "，点击查看并确认",
        url: new URL(request.url).origin + "/device?id=" + made.id,
      });
      if (typeof waitUntil === "function") waitUntil(push);
    }
    const res = json({ id: made.id, code: made.code, expiresIn: REQUEST_TTL, remembered: hint ? hint.name : "" });
    res.headers.append("Set-Cookie", await requestCookie(env, made.id));
    if (body?.forget) res.headers.append("Set-Cookie", clearCookie("mlb_device_hint"));
    return res;
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
