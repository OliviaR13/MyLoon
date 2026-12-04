/* 液态玻璃外观与手感（原生重做，参考 bilalgursen/liquid-glass 的交互设计，MIT；未复制其代码，不是原版 WebGL 渲染）：
   样式在 styles/glass.css 和 glass-controls.css；这里负责挂样式表、按压高光、色波、箭头水滴和滑动确认。
   波纹纯装饰，不挡点击，也不推迟唤起 Loon（Safari 要求 loon:// 跳转紧跟用户点击）。
   开了「减少动画」时不播放。网页无法知道 Loon 是否装好，所以按钮文字仍是「唤起中…」。 */

import { el, motionOff, buzz } from "./dom.js";

const DURATION = 900;

function wave(btn) {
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

/* Slide：注销账号改为滑动确认。原按钮仍负责提交和状态，这里只是换一种按法：
   必须从滑块开始拖到底才提交，点轨道无效；键盘和读屏软件在滑块上按回车，等同原按钮。提交中换回原按钮显示进度 */
function initSlide() {
  const confirm = document.querySelector("#deleteConfirm");
  if (!confirm) return;
  const track = el("div", "lg-slide");
  const thumb = el("button", "lg-thumb", "»");
  thumb.type = "button";
  thumb.setAttribute("aria-label", "确认注销");
  track.append(el("span", "lg-slide-text", "滑动确认注销"), thumb);
  confirm.parentElement.before(track);

  const sync = () => {
    const busy = confirm.hasAttribute("data-busy");
    track.hidden = busy;
    confirm.classList.toggle("lg-tucked", !busy);
    thumb.disabled = confirm.disabled;
  };
  new MutationObserver(sync).observe(confirm, { attributes: true, attributeFilter: ["disabled", "data-busy"] });
  sync();

  let start = null, x = 0, max = 0;
  const move = (v) => { x = v; track.style.setProperty("--x", v + "px"); };
  const submit = () => { if (!confirm.disabled) confirm.click(); };
  const end = (commit) => {
    if (start === null) return;
    start = null;
    track.removeAttribute("data-drag");
    const done = commit && max > 0 && x >= max * 0.96;
    move(0);
    if (done) { buzz(18); submit(); }
  };
  thumb.addEventListener("pointerdown", (e) => {
    if (thumb.disabled || e.button !== 0) return;
    start = e.clientX;
    max = track.clientWidth - thumb.offsetWidth - 8;
    thumb.setPointerCapture(e.pointerId);
    track.setAttribute("data-drag", "");
  });
  thumb.addEventListener("pointermove", (e) => { if (start !== null) move(Math.min(max, Math.max(0, e.clientX - start))); });
  thumb.addEventListener("pointerup", () => end(true));
  thumb.addEventListener("pointercancel", () => end(false));
  thumb.addEventListener("click", (e) => { if (e.detail === 0) submit(); });
}

export function initGlass() {
  for (const name of ["glass", "glass-controls"]) {
    const link = el("link");
    link.rel = "stylesheet";
    link.href = new URL(`../styles/${name}.css`, import.meta.url).href;
    document.head.append(link);
  }
  initDroplet();
  initSlide();

  /* Turn：换主题时，从点中的方块扩散一圈色波（页面本身的圆形揭开在 js/settings.js）。捕获阶段读到的是切换前的状态 */
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.("[data-theme-opt]");
    if (t && t.getAttribute("aria-pressed") !== "true") setTimeout(() => wave(t), 0);
  }, true);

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
    if (!b) return;
    b.setAttribute("data-wave", ""); // 配合 data-done 变绿，见 styles/glass.css
    wave(b);
  });
}
