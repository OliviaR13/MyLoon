// POST /api/account/sessions/others：退出其他所有设备，只保留当前这一台。
// 抬高会话代数，让所有旧 Cookie 失效，再给当前浏览器换一张新代数的会话（sid 不变，所以列表里这一台还在）。
// 这台浏览器如果记住了「手机确认」的账号，记忆也跟着换成新代数，否则会一起失效。
import { SESSION_TTL, cookie, getSessionOr503, json, sameOrigin, seal } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { isAuthUnavailable } from "../../../_lib/auth-error.js";
import { hintCookie, readHint } from "../../../_lib/device-login.js";
import { keepOnly, sessionsEnabled } from "../../../_lib/login-sessions.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { bumpEpoch } from "../../../_lib/session-epoch.js";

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
  try {
    const hint = await readHint(request, env).catch(() => null); // 要在抬高代数之前读
    const sv = await bumpEpoch(env, accountId);
    const token = await seal({ ...user, sv }, env.SESSION_SECRET, "session");
    await keepOnly(env, accountId, user.sid, sv);
    const res = json({ ok: true });
    res.headers.append("Set-Cookie", cookie("mlb_session", token, { maxAge: SESSION_TTL }));
    if (hint) res.headers.append("Set-Cookie", await hintCookie(env, accountId, hint.name, sv));
    return res;
  } catch (err) {
    if (isAuthUnavailable(err)) return json({ error: "auth_unavailable" }, 503);
    return json({ error: "storage_error" }, 500);
  }
}
