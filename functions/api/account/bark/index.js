// GET  /api/account/bark：这个账号有没有设置 Bark 密钥（只返回 true / false，不返回密钥）。
// POST /api/account/bark：{ action: "reveal" | "save" | "delete", key? }
//   三个动作都要先验证本人：
//   - 账号有通行密钥：请求里带一次新的通行密钥断言（挑战用途 "bark"），或带着 5 分钟内的解锁 Cookie；
//   - 没有通行密钥：会话必须在 10 分钟内用 GitHub / Google 重新登录过（ra）。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { reauthFresh } from "../../../_lib/account-deletion.js";
import { barkEnabled, deleteKey, hasKey, loadKey, parseBarkKey, saveKey, unlockCookie, unlocked } from "../../../_lib/bark.js";
import { assertDeletionPasskey } from "../../../_lib/deletion-http.js";
import { listCredentials } from "../../../_lib/passkeys.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestGet({ request, env }) {
  if (!barkEnabled(env)) return json({ enabled: false });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const accountId = sessionAccountId(got.user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  try {
    return json({ enabled: true, configured: await hasKey(env, accountId) });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!barkEnabled(env)) return json({ error: "bark_unavailable", message: "需要绑定 D1（MLB_DB）并设置 SESSION_SECRET" }, 503);
  const limited = await rateLimit(request, env, "bark-act");
  if (limited) return limited;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  const text = await request.text();
  if (text.length > 64 * 1024) return json({ error: "too_large" }, 413);
  let body = {};
  if (text.trim()) {
    try { body = JSON.parse(text); }
    catch { return json({ error: "bad_json" }, 400); }
  }

  let cookieHeader = "";
  try {
    const creds = env.PASSKEYS ? await listCredentials(env.PASSKEYS, accountId) : [];
    if (creds.length) {
      if (!(await unlocked(request, env, accountId))) {
        const proved = await assertDeletionPasskey(request, env, user, "bark", text);
        if (proved.response) return proved.response;
        cookieHeader = await unlockCookie(env, accountId);
      }
    } else if (!reauthFresh(user)) {
      return json({ error: "reauth_required", message: "请先重新登录，确认是你本人" }, 401);
    }

    const headers = cookieHeader ? { "Set-Cookie": cookieHeader } : {};
    if (body.action === "reveal") {
      return json({ key: await loadKey(env, accountId) }, 200, headers);
    }
    if (body.action === "save") {
      const key = parseBarkKey(body.key);
      if (!key) return json({ error: "bad_key", message: "密钥格式不对：请粘贴 Bark App 里的密钥，或形如 https://api.day.app/密钥 的链接（只支持官方服务器）。" }, 400, headers);
      await saveKey(env, accountId, key);
      return json({ ok: true }, 200, headers);
    }
    if (body.action === "delete") {
      await deleteKey(env, accountId);
      return json({ ok: true }, 200, headers);
    }
    return json({ error: "bad_action" }, 400);
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
