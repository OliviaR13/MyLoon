/* 低性能模式：在其他模块读取状态之前，先给 <html> 打上 data-low-power，并补上去掉模糊的样式表（styles/low-power.css）。
   开关在设置里（js/settings.js），只存本机 localStorage 的设置对象里；改变后页面会自动刷新。
   必须是 app.js 里第一个 import：turn.js、glass.js 加载时就要读这个标记，决定载不载 WebGL 玻璃层和波纹。
   （index.html 的内联脚本有 CSP 哈希，改它要连 _headers 一起改，所以放在模块里。） */
(function (d) {
  let on = false;
  try { on = JSON.parse(localStorage.getItem("myloon_box_settings") || "{}").lowPower === true; } catch {}
  if (!on) return;
  d.setAttribute("data-low-power", "");
  d.setAttribute("data-reduce-motion", "");
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = new URL("../styles/low-power.css", import.meta.url).href;
  document.head.appendChild(l);
})(document.documentElement);
