// GET    /api/account/password：查询当前账号是否已设置密码及登录用户名（绝不返回哈希或盐）。
// POST   /api/account/password：首次设置密码，或修改/重置密码。
//   - 首次设置：提供 username 和 newPassword 即可（账号需已登录）。
//   - 修改已有密码：提供 currentPassword；忘记旧密码时可用通行密钥断言（挑战用途 "password"）或 10 分钟内 GitHub 重新验证（ra）重置。
//   - 修改成功后会抬高会话代数（rotateSession），令其他设备下线。
// DELETE /api/account/password：移除密码登录，至少保留一种其他登录方式（GitHub 或通行密钥）。
import { getSessionOr503, json, rotateSession, sameOrigin } from "../../../_lib/auth.js";
import { openAccountStore, passkeyCount, sessionAccountId } from "../../../_lib/accounts.js";
import { isAccountBlocked, reauthFresh } from "../../../_lib/account-deletion.js";
import { assertDeletionPasskey } from "../../../_lib/deletion-http.js";
import {
  deletePassword,
  getPasswordByAccount,
  normalizeUsername,
  passwordEnabled,
  savePassword,
  validatePassword,
  verifyHash,
} from "../../../_lib/passwords.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

const USERNAME_MSG = "用户名需为 3–32 位，以字母或数字开头，仅限字母、数字、点、下划线和短横线";

export async function onRequestGet({ request, env }) {
  if (!passwordEnabled(env)) return json({ enabled: false, configured: false, username: "", updatedAt: 0 });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const accountId = sessionAccountId(got.user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  try {
    const cred = await getPasswordByAccount(env, accountId);
    return json({
      enabled: true,
      configured: !!cred,
      username: cred?.username || "",
      updatedAt: cred?.updatedAt || 0,
    });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!passwordEnabled(env)) {
    return json({ error: "password_unavailable", message: "需要绑定 D1（MLB_DB）并设置 SESSION_SECRET 才能使用密码登录" }, 503);
  }
  const limited = await rateLimit(request, env, "password-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  let text = "";
  try { text = await request.text(); } catch { return json({ error: "bad_json" }, 400); }
  if (text.length > 64 * 1024) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text || "{}"); } catch { return json({ error: "bad_json" }, 400); }

  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  const validPw = validatePassword(newPassword);
  if (!validPw.ok) return json({ error: "bad_password", message: validPw.message }, 400);

  try {
    if (await isAccountBlocked(env, accountId)) {
      return json({ error: "pending_deletion", message: "账号正在注销中，不能修改密码" }, 409);
    }

    const store = openAccountStore(env);
    if (store) await store.ensureFromSession(user);

    const existing = await getPasswordByAccount(env, accountId);
    const rawUsername = typeof body?.username === "string" && body.username.trim()
      ? body.username
      : (existing ? existing.username : "");
    const username = normalizeUsername(rawUsername);
    if (!username) return json({ error: "bad_username", message: USERNAME_MSG }, 400);

    if (existing) {
      const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
      if (currentPassword) {
        const match = await verifyHash(currentPassword, existing);
        if (!match) return json({ error: "wrong_password", message: "当前密码不正确" }, 401);
      } else if (body?.type === "public-key") {
        const proved = await assertDeletionPasskey(request, env, user, "password", text);
        if (proved.response) return proved.response;
        if (!proved.passkey) {
          return json({ error: "reauth_required", message: "请输入当前密码，或重新验证身份后再重置" }, 401);
        }
      } else if (!reauthFresh(user)) {
        return json({ error: "reauth_required", message: "请输入当前密码，或重新验证身份后再重置" }, 401);
      }
    }

    const saved = await savePassword(env, {
      accountId,
      username,
      login: user.login || existing?.login || username,
      password: newPassword,
    });

    if (existing) {
      return json(
        { ok: true, username: saved.username, updatedAt: saved.updatedAt, rotated: true },
        200,
        { "Set-Cookie": await rotateSession(env, user) },
      );
    }
    return json({ ok: true, username: saved.username, updatedAt: saved.updatedAt, rotated: false });
  } catch (err) {
    if (err?.code === "username_taken") {
      return json({ error: "username_taken", message: "这个用户名已被其他账号使用，请换一个" }, 409);
    }
    if (err?.code === "bad_username") {
      return json({ error: "bad_username", message: USERNAME_MSG }, 400);
    }
    return json({ error: "storage_error" }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!passwordEnabled(env)) {
    return json({ error: "password_unavailable", message: "需要绑定 D1（MLB_DB）并设置 SESSION_SECRET" }, 503);
  }
  const limited = await rateLimit(request, env, "password-act");
  if (limited) return limited;

  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const user = got.user;
  const accountId = sessionAccountId(user);
  if (!accountId) return json({ error: "unauthorized" }, 401);

  try {
    const existing = await getPasswordByAccount(env, accountId);
    if (!existing) return json({ error: "not_set", message: "当前账号还没有设置密码" }, 404);

    const store = openAccountStore(env);
    let identities = [];
    if (store) {
      await store.ensureFromSession(user);
      identities = await store.list(accountId);
    }
    const passkeys = await passkeyCount(env, accountId);
    if (identities.length + passkeys < 1) {
      return json({ error: "last_method", message: "至少保留一种登录方式" }, 409);
    }

    await deletePassword(env, accountId);
    return json({ ok: true }, 200, { "Set-Cookie": await rotateSession(env, user) });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
