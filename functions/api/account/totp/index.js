// GET    /api/account/totp：查询当前账号两步验证状态及剩余恢复码数量（绝不返回密钥）。
// DELETE /api/account/totp：关闭两步验证，需提供当前 6 位动态码 / 恢复码，或通行密钥断言（挑战用途 "totp"）。
import { getSessionOr503, json, rotateSession, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { assertDeletionPasskey } from "../../../_lib/deletion-http.js";
import {
  deleteTotp,
  getTotpStatus,
  isTotpEnabled,
  totpAvailable,
  verifyTotpOrRecovery,
} from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestGet({ request, env }) {
  if (!totpAvailable(env)) return json({ enabled: false, configured: false, remainingRecovery: 0, updatedAt: 0 });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const accountId = sessionAccountId(got.user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  try {
    return json(await getTotpStatus(env, accountId));
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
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
  if (text.length > 64 * 1024) return json({ error: "too_large" }, 413);
  let body = {};
  if (text.trim()) {
    try { body = JSON.parse(text); } catch { return json({ error: "bad_json" }, 400); }
  }

  try {
    if (!(await isTotpEnabled(env, accountId))) {
      return json({ error: "not_enabled", message: "当前账号未开启两步验证" }, 404);
    }

    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (code) {
      const check = await verifyTotpOrRecovery(env, accountId, code);
      if (!check.ok) return json({ error: "invalid_code", message: "验证码或恢复码不正确" }, 401);
    } else if (body?.type === "public-key") {
      const proved = await assertDeletionPasskey(request, env, user, "totp", text);
      if (proved.response) return proved.response;
      if (!proved.passkey) return json({ error: "reauth_required", message: "请输入动态码、恢复码或使用通行密钥验证" }, 401);
    } else {
      return json({ error: "reauth_required", message: "请输入动态码、恢复码或使用通行密钥验证" }, 401);
    }

    await deleteTotp(env, accountId);
    return json({ ok: true }, 200, { "Set-Cookie": await rotateSession(env, user) });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
