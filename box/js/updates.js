/* 收藏的插件有更新：
   对比「上次看到的版本」和清单里现在的版本。只看已收藏的插件；第一次见到的收藏先记成基准，不会一上来满屏都是「有更新」。
   有变化的卡片在名称行放一个空槽（.upd-slot），ui/main.tsx 里的 Badges 把原版 GlassBadge 挂进去；
   原版组件没加载出来时，槽位自己用 CSS 画一个简易徽章（styles/updates.css）。
   点安装（列表或详情页）就算看过了，徽章消失。「上次看到的版本」只存在本机 localStorage，不跨设备同步；
   跨设备的提醒走 Bark 推送（functions/api/internal/notify-updates.js）。 */

import { el, els, lsGet, lsSet } from "./dom.js";
import { state } from "./state.js";
import { toast } from "./toast.js";

const SEEN_KEY = "myloon_box_seen_versions";
const sigOf = (p) => (p.version ?? "") + "|" + (p.date ?? "");

function loadSeen() {
  try {
    const o = JSON.parse(lsGet(SEEN_KEY) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

const seen = loadSeen();
const saveSeen = () => lsSet(SEEN_KEY, JSON.stringify(seen));

/* 已收藏且版本和上次看到的不一样的插件 id */
function updatedIds() {
  const out = new Set();
  let dirty = false;
  for (const p of state.plugins) {
    if (!state.favorites.has(p.id)) continue;
    const sig = sigOf(p);
    if (!(p.id in seen)) {
      seen[p.id] = sig;
      dirty = true;
    } else if (seen[p.id] !== sig) {
      out.add(p.id);
    }
  }
  if (dirty) saveSeen();
  return out;
}

function markSeen(id) {
  const p = state.plugins.find((x) => x.id === id);
  if (!p) return;
  seen[id] = sigOf(p);
  saveSeen();
  els.list.querySelectorAll(".card").forEach((c) => {
    if (c.dataset.id === id) c.querySelector(".upd-slot")?.remove();
  });
}

let announced = false;
function announce(n) {
  if (announced || !n) return;
  announced = true;
  toast(`${n} 个收藏的插件有更新`, {
    label: "查看",
    run: () => els.tabs.querySelector('[data-view="fav"]')?.click(),
  });
}

function decorate() {
  if (!state.plugins.length) return;
  const ups = updatedIds();
  els.list.querySelectorAll(".card:not(.card-ghost)").forEach((card) => {
    const slot = card.querySelector(".upd-slot");
    const want = ups.has(card.dataset.id);
    if (want && !slot) {
      const s = el("span", "upd-slot");
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", "有更新");
      (card.querySelector(".card-name") || card.querySelector("h2"))?.append(s);
    } else if (!want && slot) {
      slot.remove();
    }
  });
  announce(ups.size);
}

export function initUpdates() {
  const link = el("link");
  link.rel = "stylesheet";
  link.href = new URL("../styles/updates.css", import.meta.url).href;
  document.head.append(link);

  /* 列表里点安装：捕获阶段读出是哪张卡 */
  els.list.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest(".act-install");
      if (b) markSeen(b.closest(".card")?.dataset.id);
    },
    true
  );
  /* 详情页里点安装：详情页没有暴露当前插件，按名称对回清单 */
  document.querySelector("#detailInstall")?.addEventListener("click", () => {
    const name = document.querySelector("#detailName")?.textContent?.trim();
    const p = state.plugins.find((x) => x.name === name);
    if (p) markSeen(p.id);
  });

  /* 每次重绘列表（清单加载完、收藏变化、搜索排序）后重新标一遍；只看直接子节点，槽位自己的变化不会再触发 */
  new MutationObserver(decorate).observe(els.list, { childList: true });
  decorate();
}
