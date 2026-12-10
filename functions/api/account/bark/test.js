// POST /api/account/bark/test：向已保存的 Bark 密钥发一条测试通知。只需要登录，不会返回密钥。
import { getSessionOr503, json, sameOrigin } from "../../../_lib/auth.js";
import { sessionAccountId } from "../../../_lib/accounts.js";
import { barkEnabled, sendBark } from "../../../_lib/bark.js";
import { rateLimit } from "../../../_lib/rate-limit.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!barkEnabled(env)) return json({ error: "bark_unavailable" }, 503);
  const limited = await rateLimit(request, env, "bark-act");
  if (limited) return limited;
  const got = await getSessionOr503(request, env);
  if (got.response) return got.response;
  const accountId = sessionAccountId(got.user);
  if (!accountId) return json({ error: "unauthorized" }, 401);
  const sent = await sendBark(env, accountId, {
    title: "Loon Box 测试通知",
    body: "收到这条通知，说明 Bark 已经配置好了。",
    url: new URL(request.url).origin + "/",
    level: "active",
  });
  if (sent.ok) return json({ ok: true });
  if (sent.reason === "none") return json({ error: "not_configured", message: "还没有设置 Bark 密钥" }, 404);
  return json({ error: "bark_failed", message: "Bark 没有发送成功，请检查密钥是否正确，以及手机上的 Bark 是否已登录。" }, 502);
}
