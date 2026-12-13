/* 整页波纹：直接用 bilalgursen/liquid-glass 的 sweepPage（编译产物 js/glass-sweep.js），安装用它的默认波纹；换主题照搬原站的
   src/site/theme.ts（它自己的页头开关：光带、数值、两套配色都一致）。
   文件缺失、不支持 WebGL / View Transitions、或开了「减少动画」时不播放，页面照常切换。 */

import { motionOff, buzz } from "./dom.js";

let sweep = null;
/* 提前加载：sweepPage 要在点击当下同步调用 */
import("./glass-sweep.js").then((m) => { sweep = m; }).catch(() => {});

/* 以下 PALETTE、TURN（时长三项除外）、调用方式和切换后结束过渡的做法，原样取自 bilalgursen/liquid-glass 的 src/site/theme.ts (MIT)，
   其注明沿用 glimm 的 "Toggle the theme" 演示 (glimm.dev/demos/theme, MIT) */
const TURN = {
  look: "band",
  gather: 60, // 原站 620。点下去到页面开始换色的固定等待就是它，越小越跟手
  hold: 1,
  strike: 1,
  snap: 200, // 原站 440
  release: 220,
  run: 1200, // 原站 2700。一趟播完之前再点只能直接换色，所以越短越跟手
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
};
const PALETTE = {
  dark: { a: [0.6845, 0.4668, 0.5485], b: [0.3523, 0.3275, 0.4449], c: [0.5, 0.5, 0.5], d: [0.8777, 0.2144, 0.525] },
  light: { a: [0.2145, 0.5587, 0.8347], b: [0.258, 0.2285, 0.173], c: [0.5, 0.5, 0.5], d: [0.3511, 0.9302, 0.6401] },
};

/* 颜色一次换完，不拖影：换主题引发的 CSS 过渡在下一帧绘制前直接结束 */
function settle() {
  const swap = new ResizeObserver(() => {
    swap.disconnect();
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish();
  });
  swap.observe(document.documentElement);
}

/* 原版同一时间只播一趟（一个全屏的视图过渡 + 一块共用的画布），不能叠着播第二趟。
   所以：这一趟还在播时再点，排队等它播完再播这一次（不跟手，但每一次都会播完整）；
   排队期间又点了别的，只播最后点的那个；回到屏幕上已经是的深浅就不用播。
   「刚开播、颜色还没换」的那几十毫秒里的点击同样先等一下，免得两次点击的颜色顺序错乱。 */
let started = 0; // 最近一趟开播的时间
let landing = false; // 开播了但颜色还没换
let timer = 0;
document.addEventListener("click", (e) => { if (e.target.closest?.("[data-theme-opt]")) clearTimeout(timer); }, true);

const sysDark = matchMedia("(prefers-color-scheme: dark)");
const darkNow = () => (document.documentElement.dataset.theme || (sysDark.matches ? "dark" : "light")) === "dark";

/* 设置弹窗开着时，整页截图会把弹窗下面的主页一并画进去（弹窗半透明，主页的字会透出来、被玻璃折射）：
   播放期间让截图跳过弹窗以外的内容（data-glass-skip 是原版截图认的标记） */
function coverOthers() {
  const dlg = document.querySelector("dialog[open]");
  const marked = [];
  for (let el = dlg; el && el !== document.body; el = el.parentElement) {
    for (const sib of el.parentElement?.children ?? []) {
      if (sib !== el && !sib.hasAttribute("data-glass-skip")) { sib.setAttribute("data-glass-skip", ""); marked.push(sib); }
    }
  }
  return () => marked.forEach((n) => n.removeAttribute("data-glass-skip"));
}

function turnTheme(control, change) {
  const t = control.dataset.themeOpt;
  const to = t === "system" ? (sysDark.matches ? "dark" : "light") : t;
  /* change() 读的是最新的设置；排队时这一趟仍要落在它自己的颜色上，下一趟才有得换 */
  const apply = (soft = false) => {
    change();
    if (t === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
    landing = false;
    if (!soft) settle();
  };
  /* 选中框点下去就动，不等换色 */
  const press = () => control.parentElement.querySelectorAll("[data-theme-opt]").forEach((b) => b.setAttribute("aria-pressed", String(b === control)));
  press();
  buzz(8);
  const run = () => {
    if (!sweep || motionOff()) return apply();
    const busy = Date.now() - started < 8000;
    if (busy && landing) {
      /* 上一趟刚开播、颜色还没换：等它换完（几十毫秒）再处理这次点击 */
      press();
      timer = setTimeout(run, 40);
      return;
    }
    /* 又点回了屏幕上现在的深浅：不用再播 */
    if (busy && darkNow() === (to === "dark")) return apply();
    const { at, keep, above } = sweep.sweepFrom(control, "center");
    const unmark = coverOthers();
    if (sweep.sweepPage({ at, keep, above, from: "top", colors: null, tune: { ...TURN, palette: PALETTE[to] }, work: Promise.resolve(), change: apply })) {
      started = Date.now();
      landing = true;
      setTimeout(unmark, TURN.run + 800);
      return;
    }
    /* 开不了新的一趟（上一趟还在播）：宁可不跟手也要播完——等上一趟播完再播这一次。
       等的时候又点了别的：click 监听会掐掉这个定时器，由新的一次接手（只播最后点的）。
       等太久（4 秒）还没轮到就放弃动画，直接换色，免得颜色一直不变 */
    unmark();
    if (Date.now() - begin < 4000) {
      press();
      timer = setTimeout(run, 60);
      return;
    }
    apply();
  };
  const begin = Date.now();
  run();
}

export function turnPage(control, change = () => {}) {
  if (control.dataset.themeOpt) return turnTheme(control, change);
  if (!sweep || motionOff() || !sweep.sweepPage({ ...sweep.sweepFrom(control, "top"), change })) change();
}
