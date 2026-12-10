// POST /api/account/sessions/touch：页面打开时登记这一台设备（更新最近活跃时间）。不返回任何数据。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { recordSession, sessionsEnabled } from "../../../_lib/login-sessions.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!sessionsEnabled(env)) return json({ enabled: false });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  if (!got.user) return json({ error: "unauthorized" }, 401);
  await recordSession(env, got.user, request);
  return json({ ok: true });
}
