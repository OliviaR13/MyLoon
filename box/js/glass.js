/* 液态玻璃外观与手感（原生重做，参考 bilalgursen/liquid-glass 的交互设计，MIT；未复制其代码，不是原版 WebGL 渲染）：
   样式在 styles/glass.css；这里负责挂样式表、按压高光的位置，以及安装按钮的绿色波纹。
   波纹纯装饰，不挡点击，也不推迟唤起 Loon（Safari 要求 loon:// 跳转紧跟用户点击）。
   开了「减少动画」时不播放。网页无法知道 Loon 是否装好，所以按钮文字仍是「唤起中…」。 */

import { el, motionOff, buzz } from "./dom.js";

const DURATION = 900;

function installWave(btn) {
  btn.setAttribute("data-wave", ""); // 配合 data-done 变绿，见 styles/glass.css
  if (motionOff() || !Element.prototype.animate) return;
  document.querySelector(".wave-layer")?.remove();

  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  // 波的后沿在半径 55% 处：放大到后沿也越过最远的屏幕角
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const size = (far / 0.55) * 2;

  const layer = el("div", "wave-layer");
  layer.setAttribute("aria-hidden", "true");
  const ring = el("i");
  Object.assign(ring.style, { width: size + "px", height: size + "px", left: x - size / 2 + "px", top: y - size / 2 + "px" });
  layer.append(ring);
  document.body.append(layer);
  // 详情页是 showModal 的 dialog，普通元素盖不住它，用 popover 进顶层
  if (layer.showPopover) { layer.popover = "manual"; layer.showPopover(); }

  buzz(12);
  ring.animate(
    [
      { transform: "scale(0)", opacity: 1 },
      { opacity: 1, offset: 0.65 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: DURATION, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" }
  ).onfinish = () => layer.remove();
}

export function initGlass() {
  const link = el("link");
  link.rel = "stylesheet";
  link.href = new URL("../styles/glass.css", import.meta.url).href;
  document.head.append(link);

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
    if (b) installWave(b);
  });
}
