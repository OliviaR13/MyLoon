// POST /api/account/password/options：忘记当前密码想重置时，查询可用的重新验证方式（通行密钥或 GitHub）。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { openAccountStore, sessionAccountId } from "../../../_lib/accounts.js";
import { reauthFresh } from "../../../_lib/account-deletion.js";
import { challengeCookie, listCredentials, newChallenge, saveChallenge } from "../../../_lib/passkeys.js";
import { passwordEnabled } from "../../../_lib/passwords.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { requestRp } from "../../../_lib/webauthn.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!passwordEnabled(env)) return json({ error: "password_unavailable" }, 503);
  const limited = await rateLimit(request, env, "password-act");
  if (limited) return limited;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  const creds = env.PASSKEYS ? await listCredentials(env.PASSKEYS, accountId) : [];
  if (creds.length) {
    const rp = requestRp(request);
    if (!rp) return json({ error: "rp_id" }, 400);
    const challenge = newChallenge();
    try {
      await saveChallenge(env, challenge, "password", { userId: accountId });
    } catch {
      return json({ error: "storage_error" }, 500);
    }
    return json({
      mode: "passkey",
      challenge,
      timeout: 60000,
      rpId: rp.rpId,
      userVerification: "required",
      allowCredentials: creds.map((row) => ({ type: "public-key", id: row.id })),
    }, 200, { "Set-Cookie": await challengeCookie(env, challenge, "password") });
  }

  let hasGithub = false;
  try {
    const store = openAccountStore(env);
    if (store) {
      await store.ensureFromSession(user);
      const identities = await store.list(accountId);
      hasGithub = identities.some((row) => row.kind === "github");
    }
  } catch {
    return json({ error: "storage_error" }, 500);
  }
  return json({ mode: hasGithub ? "oauth" : "none", hasGithub, reauthFresh: reauthFresh(user) });
}
