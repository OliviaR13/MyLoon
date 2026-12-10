// GET /api/account/sessions：这个账号登录过的设备（浏览器 · 系统、大致地点、登录时间、最近活跃），current 标出这一台。
import { getSessionOr503, json } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { listSessions, recordSession, sessionHandle, sessionsEnabled } from "../../../_lib/login-sessions.js";

export async function onRequestGet({ request, env }) {
  if (!sessionsEnabled(env)) return json({ enabled: false });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  try {
    await recordSession(env, user, request);
    const rows = await listSessions(env, accountId);
    const sessions = [];
    for (const row of rows) {
      sessions.push({
        id: await sessionHandle(row.sid),
        device: row.device,
        place: row.place,
        method: row.method,
        createdAt: row.created_at,
        lastSeen: row.last_seen,
        current: row.sid === user.sid,
      });
    }
    return json({ enabled: true, sessions });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
