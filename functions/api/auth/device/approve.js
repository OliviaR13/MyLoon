// POST /api/auth/device/approve：已登录的手机确认或拒绝。
// { id, action: "options" | "approve" | "deny", assertion? }。账号有通行密钥时，确认必须带一次新的断言。
import { allowListed, getSessionOr503, json } from "../../../_lib/auth.js";
import { deviceLoginEnabled, findPending } from "../../../_lib/device-login.js";
import { bytesField, readBody, rpOrError } from "../../../_lib/passkey-http.js";
import { challengeCookie, getCredential, listCredentials, newChallenge, passkeyConfigError, profileFromSession, saveChallenge, sessionFromProfile, takeChallenge, updateSignCount } from "../../../_lib/passkeys.js";
import { rateLimit } from "../../../_lib/rate-limit.js";
import { currentEpoch } from "../../../_lib/session-epoch.js";
import { counterOk, verifyAssertion } from "../../../_lib/webauthn.js";

async function assertionOk(request, env, userId, kind, assertion) {
  const { rp } = rpOrError(request);
  const clientDataJSON = bytesField(assertion?.response?.clientDataJSON);
  const authenticatorData = bytesField(assertion?.response?.authenticatorData, 1024);
  const signature = bytesField(assertion?.response?.signature, 1024);
  if (!rp || !clientDataJSON || !authenticatorData || !signature) return false;
  try {
    const { challenge } = JSON.parse(new TextDecoder().decode(clientDataJSON));
    const saved = await takeChallenge(env, challenge, kind, request);
    if (!saved || saved.userId !== userId) return false;
    const record = await getCredential(env.PASSKEYS, String(assertion.rawId || assertion.id || ""));
    if (!record || String(record.userId) !== userId) return false;
    const verified = await verifyAssertion({ rpId: rp.rpId, origin: rp.origin, clientDataJSON, authenticatorData, signature, challenge, coseKey: record.coseKeyBytes });
    if (!(verified.flags & 0x04)) return false; // 必须做过面容 / 指纹 / 锁屏验证
    if (!counterOk(record.signCount || 0, verified.signCount)) return false;
    if (verified.signCount > (record.signCount || 0)) await updateSignCount(env.PASSKEYS, record.credentialId, verified.signCount);
    return true;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!deviceLoginEnabled(env)) return json({ error: "not_configured" }, 503);
  const { body, error } = await readBody(request);
  if (error) return error;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  if (!user) return json({ error: "unauthorized" }, 401);
  const limited = await rateLimit(request, env, "device-act");
  if (limited) return limited;
  const userId = String(user.id);
  const id = String(body?.id || "").slice(0, 64);
  const kind = "device:" + id;
  try {
    if (!id || !(await findPending(env, userId, id))) return json({ error: "expired" }, 410);
    if (body.action === "deny") {
      await env.MLB_DB.prepare("UPDATE device_logins SET status = 'denied' WHERE id = ?1 AND status = 'pending'").bind(id).run();
      return json({ ok: true });
    }
    const creds = passkeyConfigError(env) ? [] : await listCredentials(env.PASSKEYS, userId);
    if (body.action === "options") {
      if (!creds.length) return json({ mode: "tap" });
      const { rp, error: badRp } = rpOrError(request);
      if (badRp) return badRp;
      const challenge = newChallenge();
      await saveChallenge(env, challenge, kind, { userId });
      return json(
        { mode: "passkey", challenge, rpId: rp.rpId, timeout: 60000, userVerification: "required", allowCredentials: creds.map((c) => ({ id: c.id })) },
        200,
        { "Set-Cookie": await challengeCookie(env, challenge, kind) },
      );
    }
    if (body.action !== "approve") return json({ error: "bad_action" }, 400);
    if (creds.length && !(await assertionOk(request, env, userId, kind, body.assertion))) return json({ error: "passkey" }, 401);

    const profile = profileFromSession(user);
    if (!profile || !allowListed(env, profile.login, profile.email)) return json({ error: "denied" }, 403);
    const session = { ...sessionFromProfile(profile), sv: await currentEpoch(env, userId) };
    const done = await env.MLB_DB.prepare(
      "UPDATE device_logins SET status = 'approved', session = ?1 WHERE id = ?2 AND status = 'pending' RETURNING id",
    ).bind(JSON.stringify(session), id).all();
    return done.results?.length ? json({ ok: true }) : json({ error: "expired" }, 410);
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
