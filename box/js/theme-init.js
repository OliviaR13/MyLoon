/* 在页面绘制前套用用户在设置里选的主题 / 减少动效，避免闪一下。
   放在外部文件里（而不是内联脚本），这样不用为它在 CSP 里加哈希。 */
(function (d) {
  var s = {};
  try { s = JSON.parse(localStorage.getItem("myloon_box_settings") || "{}"); } catch (e) {}
  if (s.theme === "light" || s.theme === "dark") d.dataset.theme = s.theme;
  if (s.reduceMotion) d.setAttribute("data-reduce-motion", "");
})(document.documentElement);
