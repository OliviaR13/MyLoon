// POST /api/auth/password/login：用户名 + 密码登录，校验通过后签发与 GitHub / 通行密钥相同的 mlb_session。
// 仅对已在账号设置中配置过密码的用户生效，不开放独立注册。
import { allowListed, cookie, issueSession, json, sameOrigin, SESSION_TTL } from "../../../_lib/auth.js";
import { openAccountStore, sessionPayload } from "../../../_lib/accounts.js";
import { isAccountDeleted } from "../../../_lib/account-tomb.js";
import { loginGate } from "../../../_lib/account-deletion.js";
import { isTotpEnabled, issueTotpPendingCookie } from "../../../_lib/totp.js";
import {
  dummyVerify,
  getPasswordByUsername,
  MAX_PASSWORD_LEN,
  normalizeUsername,
  passwordEnabled,
  verifyHash,
} from "../../../_lib/passwords.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

const BAD_CRED = "用户名或密码不正确";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!passwordEnabled(env)) return json({ error: "password_unavailable", message: "密码登录暂未开放" }, 503);

  const limitedIp = await rateLimit(request, env, "password-login");
  if (limitedIp) return limitedIp;

  let text = "";
  try { text = await request.text(); } catch { return json({ error: "bad_json" }, 400); }
  if (text.length > 16 * 1024) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text || "{}"); } catch { return json({ error: "bad_json" }, 400); }

  const rawUser = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const username = normalizeUsername(rawUser);

  if (username) {
    const limitedUser = await rateLimit(request, env, "password-login-user", username);
    if (limitedUser) return limitedUser;
  }

  if (!username || !password || password.length > MAX_PASSWORD_LEN) {
    await dummyVerify(password);
    return json({ error: "invalid_credentials", message: BAD_CRED }, 401);
  }

  let cred;
  try {
    cred = await getPasswordByUsername(env, username);
  } catch {
    return json({ error: "storage_error" }, 500);
  }

  if (!cred) {
    await dummyVerify(password);
    return json({ error: "invalid_credentials", message: BAD_CRED }, 401);
  }

  const ok = await verifyHash(password, cred);
  if (!ok) {
    return json({ error: "invalid_credentials", message: BAD_CRED }, 401);
  }

  try {
    if (await isAccountDeleted(env, cred.accountId)) {
      return json({ error: "account_deleted", message: "这个账号已永久删除" }, 403);
    }
    const store = openAccountStore(env);
    const identities = store ? await store.list(cred.accountId) : [];
    const gh = identities.find((row) => row.kind === "github");
    const displayLogin = gh?.label || cred.login || cred.username;

    if (!allowListed(env, gh?.label, cred.login, cred.username)) {
      return json({ error: "denied", message: "该账号没有登录权限" }, 403);
    }

    if (await isTotpEnabled(env, cred.accountId)) {
      const pendingCookie = await issueTotpPendingCookie(env, {
        accountId: cred.accountId,
        login: displayLogin,
        provider: "password",
      });
      return json({ ok: true, totpRequired: true }, 200, { "Set-Cookie": pendingCookie });
    }

    const gate = await loginGate(env, cred.accountId);
    if (gate.action === "unavailable") return json({ error: "storage_error" }, 500);
    if (gate.action === "deleted") return json({ error: "account_deleted", message: "这个账号已永久删除" }, 403);
    if (gate.action === "pending") {
      const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      headers.append("Set-Cookie", gate.cookie);
      return new Response(JSON.stringify({ ok: true, pendingDeletion: true }), { status: 200, headers });
    }

    const session = await issueSession(env, sessionPayload(cred.accountId, { label: displayLogin }));
    return json({ ok: true }, 200, { "Set-Cookie": cookie("mlb_session", session, { maxAge: SESSION_TTL }) });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
