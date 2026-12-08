// GET /api/auth/device/pending[?id=]：已登录的手机查看有没有等待确认的请求。
import { getSessionOr503, json } from "../../../_lib/auth.js";
import { deviceLoginEnabled, findPending } from "../../../_lib/device-login.js";

export async function onRequestGet({ request, env }) {
  if (!deviceLoginEnabled(env)) return json({ request: null });
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  if (!got.user) return json({ error: "unauthorized" }, 401);
  const id = new URL(request.url).searchParams.get("id") || "";
  try {
    return json({ request: await findPending(env, got.user.id, id.slice(0, 64)) });
  } catch {
    return json({ error: "storage_error" }, 500);
  }
}
