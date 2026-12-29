// POST /api/account/totp/options：遗失验证器时，查询能否用通行密钥来关闭两步验证。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { challengeCookie, listCredentials, newChallenge, saveChallenge } from "../../../_lib/passkeys.js";
import { totpAvailable } from "../../../_lib/totp.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { requestRp } from "../../../_lib/webauthn.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!totpAvailable(env)) return json({ error: "totp_unavailable" }, 503);
  const limited = await rateLimit(request, env, "totp-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  const creds = env.PASSKEYS ? await listCredentials(env.PASSKEYS, accountId) : [];
  if (!creds.length) return json({ mode: "code" });

  const rp = requestRp(request);
  if (!rp) return json({ error: "rp_id" }, 400);
  const challenge = newChallenge();
  try {
    await saveChallenge(env, challenge, "totp", { userId: accountId });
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
  }, 200, { "Set-Cookie": await challengeCookie(env, challenge, "totp") });
}
