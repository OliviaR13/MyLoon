// POST /api/account/totp/setup：生成 TOTP 密钥（未激活状态），返回 Base32 密钥和 otpauth:// 链接供扫码。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { isAccountBlocked } from "../../../_lib/account-deletion.js";
import { startTotpSetup, totpAvailable } from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!totpAvailable(env)) {
    return json({ error: "totp_unavailable", message: "需要绑定 D1（MLB_DB）并设置 SESSION_SECRET 才能使用两步验证" }, 503);
  }
  const limited = await rateLimit(request, env, "totp-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  try {
    if (await isAccountBlocked(env, accountId)) {
      return json({ error: "pending_deletion", message: "账号正在注销中，不能开启两步验证" }, 409);
    }
    const { secret, otpauthUrl } = await startTotpSetup(env, accountId, user.login || accountId);
    return json({ ok: true, secret, otpauthUrl });
  } catch (err) {
    if (err?.code === "already_enabled") {
      return json({ error: "already_enabled", message: "两步验证已经开启" }, 409);
    }
    return json({ error: "storage_error" }, 500);
  }
}
