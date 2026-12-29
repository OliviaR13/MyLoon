// POST /api/account/totp/verify：校验首次扫码后的 6 位动态码，正式激活 TOTP 并一次性返回 8 个恢复码。
// 激活成功后抬高会话代数（rotateSession），让其他设备重新登录。
import { getSessionOr503, json, rotateSession, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { isAccountBlocked } from "../../../_lib/account-deletion.js";
import { confirmTotpSetup, totpAvailable } from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!totpAvailable(env)) return json({ error: "totp_unavailable", message: "两步验证暂未开放" }, 503);
  const limited = await rateLimit(request, env, "totp-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  let text = "";
  try { text = await request.text(); } catch { return json({ error: "bad_json" }, 400); }
  if (text.length > 8 * 1024) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text || "{}"); } catch { return json({ error: "bad_json" }, 400); }

  const code = typeof body?.code === "string" ? body.code : "";
  if (!code.trim()) return json({ error: "invalid_code", message: "请输入验证器里的 6 位动态码" }, 400);

  try {
    if (await isAccountBlocked(env, accountId)) {
      return json({ error: "pending_deletion", message: "账号正在注销中，不能开启两步验证" }, 409);
    }
    const out = await confirmTotpSetup(env, accountId, code);
    if (!out.ok) {
      if (out.error === "not_started") return json({ error: "not_started", message: "请先点击开启生成二维码" }, 400);
      if (out.error === "already_enabled") return json({ error: "already_enabled", message: "两步验证已经开启" }, 409);
      return json({ error: "invalid_code", message: "动态码不正确，请检查设备时间后重试" }, 401);
    }
    return json(
      { ok: true, recoveryCodes: out.recoveryCodes, remainingRecovery: out.remainingRecovery },
      200,
      { "Set-Cookie": await rotateSession(env, user) },
    );
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
