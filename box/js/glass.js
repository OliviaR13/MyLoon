/* 液态玻璃外观与手感（参考 bilalgursen/liquid-glass，MIT）：
   样式在 styles/glass.css 和 glass-controls.css；这里负责挂样式表、按压高光和箭头水滴。
   开关、页签、复选框、滑动确认和按钮玻璃层用的是原版组件，源码在仓库 ui/，产物在 js/ui/。
   整页波纹见 js/turn.js，不推迟唤起 Loon（Safari 要求 loon:// 跳转紧跟用户点击）。
   网页无法知道 Loon 是否装好，所以按钮文字仍是「唤起中…」。 */

import { el, buzz } from "./dom.js";
import { turnPage } from "./turn.js";

/* Merge：详情页安装按钮旁的箭头水滴，按下后融进按钮，唤起等待结束再分出来。纯装饰，点它等于点安装 */
function initDroplet() {
  const btn = document.querySelector("#detailInstall");
  if (!btn) return;
  const drop = el("span", "lg-drop", "↓");
  drop.setAttribute("aria-hidden", "true");
  btn.after(drop);
  btn.parentElement.classList.add("lg-has-drop");
  drop.addEventListener("click", () => btn.click());
  const sync = () => drop.toggleAttribute("data-merged", btn.hasAttribute("data-done"));
  new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ["data-done"] });
}

export function initGlass() {
  for (const name of ["glass", "glass-controls"]) {
    const link = el("link");
    link.rel = "stylesheet";
    link.href = new URL(`../styles/${name}.css`, import.meta.url).href;
    document.head.append(link);
  }
  initDroplet();
  /* 原版 liquid-glass 组件（开关、页签、复选框、滑动确认、按钮玻璃层）；加载失败时原有控件照常可用 */
  /* 工具栏挂好（<html> 出现 ui-bar）后撤掉首屏的隐藏，见 styles/toast-pull.css */
  const root = document.documentElement;
  const watch = new MutationObserver(() => {
    if (!root.classList.contains("ui-bar")) return;
    watch.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ui-ready")));
  });
  watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  import("./ui/main.js").catch((err) => {
    document.documentElement.classList.add("ui-ready"); // 放出原有控件
    console.error("原版组件加载失败", err);
  });

  /* 按下时高光出现在手指的位置 */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest?.(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--gx", e.clientX - r.left + "px");
    b.style.setProperty("--gy", e.clientY - r.top + "px");
  }, { passive: true });

  /* 事件委托：卡片是动态生成的；按钮自己的唤起逻辑先执行，这里只补动效 */
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".act-install, #detailInstall");
    if (b) turnPage(b);
  });
}
