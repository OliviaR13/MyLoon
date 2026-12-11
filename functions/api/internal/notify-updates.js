// POST /api/internal/notify-updates：插件有新版本时，给「收藏了它」且设置了 Bark 的账号各推一条通知。
// 只给 GitHub Actions（.github/workflows/update-manifest.yml）调用，不是给浏览器用的：
//   - 需要请求头 Authorization: Bearer <NOTIFY_TOKEN>，令牌放在 Cloudflare 的环境变量（Secret）NOTIFY_TOKEN 里；没设置时直接 501。
//   - body：{ "plugins": [{ "id": "weibo", "name": "微博增强", "version": "1.2.0" }, ...] }
//   - 每个账号只收到一条：把它收藏的、有更新的插件合在一起（最多列出 3 个名字）。
//   - 没有设置 Bark 的账号会被 sendBark 跳过，不算错误。
import { json } from "../../_lib/auth.js";
import { barkEnabled, sendBark } from "../../_lib/bark.js";
import { ensureSyncSchema } from "../../_lib/sync-store.js";

const enc = new TextEncoder();
const MAX_PLUGINS = 60;
const MAX_USERS = 500;
const BATCH = 8;

// 先各自取 SHA-256 再逐字节比较：不会因为长度或前缀不同而提前返回
async function sameToken(a, b) {
  const [x, y] = await Promise.all([a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequestPost({ request, env }) {
  if (!env.NOTIFY_TOKEN) return json({ error: "not_configured" }, 501);
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !(await sameToken(token, String(env.NOTIFY_TOKEN)))) return json({ error: "unauthorized" }, 401);
  if (!env.MLB_DB || !barkEnabled(env)) return json({ error: "bark_unavailable" }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_json" }, 400);
  }
  const list = (Array.isArray(body?.plugins) ? body.plugins : [])
    .filter((p) => p && typeof p.id === "string" && p.id.length > 0 && p.id.length <= 80)
    .slice(0, MAX_PLUGINS)
    .map((p) => ({ id: p.id, name: String(p.name || p.id).slice(0, 40), version: p.version ? String(p.version).slice(0, 20) : "" }));
  if (!list.length) return json({ ok: true, users: 0, sent: 0 });
  const byId = new Map(list.map((p) => [p.id, p]));

  let rows;
  try {
    await ensureSyncSchema(env.MLB_DB);
    rows = await env.MLB_DB.prepare("SELECT uid, id FROM user_favs WHERE fav = 1 AND id IN (SELECT value FROM json_each(?1))")
      .bind(JSON.stringify([...byId.keys()]))
      .all();
  } catch {
    return json({ error: "storage_error" }, 500);
  }

  const perUser = new Map();
  for (const r of rows.results || []) {
    const p = byId.get(r.id);
    if (!p) continue;
    if (!perUser.has(r.uid)) {
      if (perUser.size >= MAX_USERS) continue;
      perUser.set(r.uid, []);
    }
    perUser.get(r.uid).push(p);
  }

  const origin = new URL(request.url).origin;
  const jobs = [...perUser.entries()].map(([uid, items]) => () => {
    const names = items.slice(0, 3).map((p) => (p.version ? `${p.name} ${p.version}` : p.name)).join("、");
    return sendBark(env, uid, {
      title: items.length > 1 ? `收藏的 ${items.length} 个插件有更新` : "收藏的插件有更新",
      body: names + (items.length > 3 ? ` 等 ${items.length} 个` : ""),
      url: origin + "/",
      group: "Loon Box 更新",
      level: "active",
    });
  });

  let sent = 0;
  for (let i = 0; i < jobs.length; i += BATCH) {
    const results = await Promise.all(jobs.slice(i, i + BATCH).map((run) => run()));
    sent += results.filter((r) => r.ok).length;
  }
  return json({ ok: true, users: perUser.size, sent });
}
