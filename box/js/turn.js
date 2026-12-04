/* 整页波纹：直接用 bilalgursen/liquid-glass 的 sweepPage（编译产物 js/glass-sweep.js），配色、节奏都是它的默认值。
   文件缺失、不支持 WebGL / View Transitions、或开了「减少动画」时不播放，页面照常切换。 */

import { motionOff } from "./dom.js";

let sweep = null;
/* 提前加载：sweepPage 要在点击当下同步调用 */
import("./glass-sweep.js").then((m) => { sweep = m; }).catch(() => {});

export function turnPage(control, change = () => {}) {
  if (!sweep || motionOff() || !sweep.sweepPage({ ...sweep.sweepFrom(control, "top"), change })) change();
}
