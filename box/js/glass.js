/* 液态玻璃外观与手感（参考 bilalgursen/liquid-glass，MIT）：
   样式在 styles/glass.css 和 glass-controls.css；这里负责挂样式表、按压高光和箭头水滴。
   开关、页签、复选框、滑动确认和按钮玻璃层用的是原版组件，源码在仓库 ui/，产物在 js/ui/。
   整页波纹（js/turn.js）只用在切换深浅：安装会立刻唤起 Loon，系统的「在 Loon 中打开？」弹窗一出来，
   页面就被压暗，波纹叠在下面糊成一片，所以安装只留按钮自己的状态。
   网页无法知道 Loon 是否装好，所以按钮文字仍是「唤起中…」。 */

import { el, buzz } from "./dom.js";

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
}
