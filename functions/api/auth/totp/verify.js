// POST /api/auth/totp/verify：登录第二步校验 TOTP 6 位动态码或一次性恢复码。
// 校验通过后清除 mlb_totp_pending，经过注销冷静期检查后签发真正的 mlb_session。
import { cookie, issueSession, json, sameOrigin, SESSION_TTL } from "../../../_lib/auth.js";
import { sessionPayload } from "../../../_lib/accounts.js";
import { loginGate } from "../../../_lib/account-deletion.js";
import { isAccountDeleted } from "../../../_lib/account-tomb.js";
import {
  clearTotpPendingCookie,
  countRecoveryCodes,
  readTotpPending,
  totpAvailable,
  verifyTotpOrRecovery,
} from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!totpAvailable(env)) return json({ error: "totp_unavailable", message: "两步验证暂未开放" }, 503);

  const limitedIp = await rateLimit(request, env, "totp-verify");
  if (limitedIp) return limitedIp;

  const pending = await readTotpPending(request, env);
  if (!pending) {
    return json(
      { error: "pending_expired", message: "两步验证已过期，请重新登录" },
      401,
      { "Set-Cookie": clearTotpPendingCookie() },
    );
  }

  const limitedUser = await rateLimit(request, env, "totp-verify-user", pending.accountId);
  if (limitedUser) return limitedUser;

  let text = "";
  try { text = await request.text(); } catch { return json({ error: "bad_json" }, 400); }
  if (text.length > 8 * 1024) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text || "{}"); } catch { return json({ error: "bad_json" }, 400); }

  const code = typeof body?.code === "string" ? body.code : "";
  if (!code.trim()) return json({ error: "invalid_code", message: "请输入 6 位动态码或恢复码" }, 400);

  try {
    if (await isAccountDeleted(env, pending.accountId)) {
      return json(
        { error: "account_deleted", message: "这个账号已永久删除" },
        403,
        { "Set-Cookie": clearTotpPendingCookie() },
      );
    }

    const result = await verifyTotpOrRecovery(env, pending.accountId, code);
    if (!result.ok) {
      return json({ error: "invalid_code", message: "验证码或恢复码不正确，请重试" }, 401);
    }

    const gate = await loginGate(env, pending.accountId);
    if (gate.action === "unavailable") return json({ error: "storage_error" }, 500);
    if (gate.action === "deleted") {
      return json(
        { error: "account_deleted", message: "这个账号已永久删除" },
        403,
        { "Set-Cookie": clearTotpPendingCookie() },
      );
    }
    if (gate.action === "pending") {
      const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      headers.append("Set-Cookie", clearTotpPendingCookie());
      headers.append("Set-Cookie", gate.cookie);
      return new Response(JSON.stringify({ ok: true, pendingDeletion: true }), { status: 200, headers });
    }

    const payload = sessionPayload(pending.accountId, { label: pending.login });
    if (pending.reauth) payload.ra = Math.floor(Date.now() / 1000);
    const session = await issueSession(env, payload);
    const remainingRecovery = result.usedRecovery ? await countRecoveryCodes(env, pending.accountId) : undefined;

    const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    headers.append("Set-Cookie", clearTotpPendingCookie());
    headers.append("Set-Cookie", cookie("mlb_session", session, { maxAge: SESSION_TTL }));
    return new Response(
      JSON.stringify({
        ok: true,
        provider: pending.provider,
        reauth: pending.reauth,
        usedRecovery: result.usedRecovery,
        ...(remainingRecovery !== undefined ? { remainingRecovery } : {}),
      }),
      { status: 200, headers },
    );
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
