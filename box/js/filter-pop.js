/* 分类筛选弹出层：排序旁边的「筛选」按钮弹出玻璃面板。排序仍用原有的下拉菜单（js/search-sort.js）。
   原来那排分类标签只是隐藏，仍由 js/render.js 生成和处理；面板照着它画，点选时转发给原按钮。 */

import { el, els, svgIcon } from "./dom.js";

export function initFilterPop() {
  const chips = () => [...els.filters.querySelectorAll(".chip-filter")];
  const sortBox = els.sort;
  if (!sortBox || !els.filters) return;

  const link = el("link");
  link.rel = "stylesheet";
  link.href = new URL("../styles/filter-pop.css", import.meta.url).href;

  const wrap = el("div", "fp-wrap");
  const btn = el("button", "fp-btn ap");
  btn.type = "button";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "filterPop");
  btn.append(svgIcon("M4 6h16M7 12h10M10 18h4"));
  const pop = el("div", "fp-pop");
  pop.id = "filterPop";
  pop.setAttribute("role", "group");
  pop.setAttribute("aria-label", "按分类筛选");
  wrap.append(btn, pop);

  const isOpen = () => wrap.hasAttribute("data-open");
  const setOpen = (open) => {
    wrap.toggleAttribute("data-open", open);
    btn.setAttribute("aria-expanded", String(open));
  };

  /* 第一个标签是「全部」：选了别的分类时，按钮上亮一个点 */
  const sync = () => {
    const list = chips();
    const on = list.findIndex((c) => c.getAttribute("aria-pressed") === "true");
    btn.toggleAttribute("data-filtered", on > 0);
    btn.setAttribute("aria-label", on > 0 ? "筛选：" + list[on].dataset.name : "按分类筛选");
    btn.disabled = !list.length;
    if (!list.length) setOpen(false);
    /* 分类没变时只改选中状态，保住键盘焦点 */
    const key = list.map((c) => c.textContent).join("\n");
    if (pop.dataset.key !== key) {
      pop.dataset.key = key;
      pop.replaceChildren(...list.map((c, i) => {
        const item = el("button", "fp-item");
        item.type = "button";
        item.append(el("span", "", c.dataset.name), el("small", "", c.querySelector("small")?.textContent || ""));
        item.addEventListener("click", () => {
          chips()[i]?.click();
          setOpen(false);
          btn.focus({ preventScroll: true });
        });
        return item;
      }));
    }
    [...pop.children].forEach((item, i) => item.setAttribute("aria-pressed", String(i === on)));
  };

  btn.addEventListener("click", () => setOpen(!isOpen()));
  /* 点别处（包括排序按钮和页签）就收起 */
  document.addEventListener("pointerdown", (e) => { if (isOpen() && !wrap.contains(e.target)) setOpen(false); });
  wrap.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isOpen()) return;
    e.preventDefault();
    setOpen(false);
    btn.focus({ preventScroll: true });
  });
  wrap.addEventListener("focusout", (e) => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false); });

  new MutationObserver(sync).observe(els.filters, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
  /* 样式表到位后才换上新按钮、藏起原来那排；加载失败就保持原样 */
  link.addEventListener("load", () => {
    sortBox.before(wrap);
    els.filters.hidden = true;
    sync();
  });
  document.head.append(link);
}
