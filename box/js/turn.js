/* 整页波纹：直接用 bilalgursen/liquid-glass 的 sweepPage（编译产物 js/glass-sweep.js），安装用它的默认波纹；换主题照搬原站的
   src/site/theme.ts（它自己的页头开关：光带、数值、两套配色都一致）。
   文件缺失、不支持 WebGL / View Transitions、或开了「减少动画」时不播放，页面照常切换。 */

import { motionOff } from "./dom.js";

let sweep = null;
/* 提前加载：sweepPage 要在点击当下同步调用 */
import("./glass-sweep.js").then((m) => { sweep = m; }).catch(() => {});

/* 以下 TURN、PALETTE、调用方式和切换后结束过渡的做法，原样取自 bilalgursen/liquid-glass 的 src/site/theme.ts (MIT)，
   其注明沿用 glimm 的 "Toggle the theme" 演示 (glimm.dev/demos/theme, MIT) */
const TURN = {
  look: "band",
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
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

function turnTheme(control, change) {
  const t = control.dataset.themeOpt;
  const to = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
  const apply = () => { change(); settle(); };
  if (!sweep || motionOff()) return apply();
  const { at, keep, above } = sweep.sweepFrom(control, "center");
  const played = sweep.sweepPage({ at, keep, above, from: "top", colors: null, tune: { ...TURN, palette: PALETTE[to] }, work: Promise.resolve(), change: apply });
  if (!played) apply();
}

export function turnPage(control, change = () => {}) {
  if (control.dataset.themeOpt) return turnTheme(control, change);
  if (!sweep || motionOff() || !sweep.sweepPage({ ...sweep.sweepFrom(control, "top"), change })) change();
}
