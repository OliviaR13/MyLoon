/* 液态玻璃外观与手感（参考 bilalgursen/liquid-glass，MIT）：
   样式在 styles/glass.css 和 glass-controls.css；这里负责挂样式表和按压高光。
   开关、页签、复选框、滑动确认和按钮玻璃层用的是原版组件，源码在仓库 ui/，产物在 js/ui/。
   详情页底栏和设置页里的按钮也是原版玻璃层（ui/main.tsx 里给 GlassLayer 指定 backdrop="dialog"，折射的是弹窗本身）；
   设置页的主题预览卡片、注销等其他弹窗里的按钮仍用原有的玻璃样式。
   低性能模式（<html data-low-power>，见 js/low-power.js）下不加载原版组件，原有控件直接放出。
   整页波纹（js/turn.js）只用在切换深浅：安装会立刻唤起 Loon，系统的「在 Loon 中打开？」弹窗一出来，
   页面就被压暗，波纹叠在下面糊成一片，所以安装只留按钮自己的状态。
   网页无法知道 Loon 是否装好，所以按钮文字仍是「唤起中…」。
   （详情页安装按钮旁原来有一个装饰用的「箭头水滴」，和安装按钮功能重复，已去掉。） */

import { el } from "./dom.js";

export function initGlass() {
  for (const name of ["glass", "glass-controls"]) {
    const link = el("link");
    link.rel = "stylesheet";
    link.href = new URL(`../styles/${name}.css`, import.meta.url).href;
    document.head.append(link);
  }
  /* 原版 liquid-glass 组件（开关、页签、复选框、滑动确认、按钮玻璃层）；加载失败时原有控件照常可用 */
  /* 工具栏挂好（<html> 出现 ui-bar）后撤掉首屏的隐藏，见 styles/toast-pull.css */
  const root = document.documentElement;
  const watch = new MutationObserver(() => {
    if (!root.classList.contains("ui-bar")) return;
    watch.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ui-ready")));
  });
  watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  if (root.hasAttribute("data-low-power")) {
    /* 低性能模式：不加载原版组件（WebGL 玻璃层、折射截图），直接放出原有控件 */
    watch.disconnect();
    root.classList.add("ui-ready");
  } else {
    import("./ui/main.js").catch((err) => {
      document.documentElement.classList.add("ui-ready"); // 放出原有控件
      console.error("原版组件加载失败", err);
    });
  }

  /* 按下时高光出现在手指的位置 */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest?.(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--gx", e.clientX - r.left + "px");
    b.style.setProperty("--gy", e.clientY - r.top + "px");
  }, { passive: true });
}
