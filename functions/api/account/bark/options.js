// POST /api/account/bark/options：有通行密钥时发一次性挑战（已经解锁就直接告诉页面不用再验）；
// 没有通行密钥时告诉页面最近是否已用 GitHub / Google 重新验证过。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { reauthFresh } from "../../../_lib/account-deletion.js";
import { barkEnabled, unlocked } from "../../../_lib/bark.js";
import { challengeCookie, listCredentials, newChallenge, saveChallenge } from "../../../_lib/passkeys.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { requestRp } from "../../../_lib/webauthn.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!barkEnabled(env)) return json({ error: "bark_unavailable" }, 503);
  const limited = await rateLimit(request, env, "bark-act");
  if (limited) return limited;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  const creds = env.PASSKEYS ? await listCredentials(env.PASSKEYS, accountId) : [];
  if (!creds.length) return json({ mode: "oauth", reauthFresh: reauthFresh(user) });
  if (await unlocked(request, env, accountId)) return json({ mode: "unlocked" });
  const rp = requestRp(request);
  if (!rp) return json({ error: "rp_id" }, 400);
  const challenge = newChallenge();
  try {
    await saveChallenge(env, challenge, "bark", { userId: accountId });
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
  }, 200, { "Set-Cookie": await challengeCookie(env, challenge, "bark") });
}
