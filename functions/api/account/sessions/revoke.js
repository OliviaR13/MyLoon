// POST /api/account/sessions/revoke：{ id } 让列表里的某一台设备退出登录（把它的 sid 放进作废名单）。
// 这一台自己请用「退出登录」，这里不处理。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { isAuthUnavailable } from "../../../_lib/auth-error.js";
import { listSessions, removeSession, sessionHandle, sessionsEnabled } from "../../../_lib/login-sessions.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { revokeSession } from "../../../_lib/revoked-sessions.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!sessionsEnabled(env)) return json({ error: "sessions_unavailable" }, 503);
  const limited = await rateLimit(request, env, "session-act");
  if (limited) return limited;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  const body = await request.json().catch(() => ({}));
  const id = String(body?.id || "").slice(0, 32);
  if (!id) return json({ error: "bad_request" }, 400);
  try {
    let target = null;
    for (const row of await listSessions(env, accountId)) {
      if ((await sessionHandle(row.sid)) === id) { target = row; break; }
    }
    if (!target) return json({ error: "not_found", message: "这台设备已经退出或不在列表里了" }, 404);
    if (target.sid === user.sid) return json({ error: "current", message: "这是当前设备，请用「退出登录」" }, 400);
    await revokeSession(env, target.sid, accountId, target.exp);
    await removeSession(env, target.sid);
    return json({ ok: true });
  } catch (err) {
    if (isAuthUnavailable(err)) return json({ error: "auth_unavailable" }, 503);
    return json({ error: "storage_error" }, 500);
  }
}
