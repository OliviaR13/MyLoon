// POST /api/account/totp/recovery：输入当前 6 位动态码，重新生成 8 个一次性恢复码（旧恢复码立即失效）。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { regenerateRecoveryCodes, totpAvailable } from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!totpAvailable(env)) return json({ error: "totp_unavailable", message: "两步验证暂未开放" }, 503);
  const limited = await rateLimit(request, env, "totp-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const accountId = sessionAccountId(got.user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  let text = "";
  try { text = await request.text(); } catch { return json({ error: "bad_json" }, 400); }
  if (text.length > 8 * 1024) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text || "{}"); } catch { return json({ error: "bad_json" }, 400); }

  const code = typeof body?.code === "string" ? body.code : "";
  if (!code.trim()) return json({ error: "invalid_code", message: "请输入当前 6 位动态码" }, 400);

  try {
    const out = await regenerateRecoveryCodes(env, accountId, code);
    if (!out.ok) return json({ error: "invalid_code", message: "动态码不正确，请重试" }, 401);
    return json({ ok: true, recoveryCodes: out.recoveryCodes, remainingRecovery: out.remainingRecovery });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
