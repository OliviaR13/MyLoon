// GET /api/auth/password：告知页面站点是否已启用密码登录（需要 D1 与 SESSION_SECRET）。
import { json } from "../../../_lib/auth.js";
import { passwordEnabled } from "../../../_lib/passwords.js";

export async function onRequestGet({ env }) {
  return json({ enabled: passwordEnabled(env) });
}
