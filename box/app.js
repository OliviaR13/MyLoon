/* OliviaR13's Loon Box — 前端应用主入口（ES Module）
   组装并初始化各功能模块，保持零构建依赖的原生 HTML/CSS/JS 架构：
   - js/config.js       全局配置、存储键名与 URL 构造
   - js/dom.js          DOM 工具、SVG 图标生成与通用交互动效
   - js/state.js        中心状态管理、插件数据标准化与搜索排序逻辑
   - js/toast.js        灵动岛提示条（Toast）组件
   - js/detail.js       插件详情全屏抽屉组件
   - js/render.js       插件列表、卡片构建、FLIP 重排与分类筛选渲染
   - js/search-sort.js  搜索框、变形排序菜单与吸顶栏控制
   - js/label-search.js 搜索框的浮动标签与缺口描边（Bencho Label input）
   - js/tour-splash.js  四步新手引导向导与启动页控制
   - js/step-player.js  引导的进度条：圆点 + 播放键（Bencho Step player）
   - js/seek-feel.js    搜索框的手感：靠近偏移、按下先让一下、打字时放大镜加粗（Bencho Search，不含展开收起）
   - js/watcher.js      会看着你的小方块：空状态和「关于」卡片（Bencho Eye tracker）
   - js/verify-cells.js 人机验证等待时的四个格子，通过后融合成胶囊（Bencho One-time code）
   - js/low-power.js    低性能模式：在其他模块之前给 <html> 打标记并补样式（styles/low-power.css），设置里的开关见 settings.js
   - js/glass.js        液态玻璃外观、按压高光与安装波纹（styles/glass.css）
   - js/filter-pop.js   分类筛选弹出层（styles/filter-pop.css）
   - js/updates.js      收藏的插件有新版本时，卡片名称行的「有更新」徽章（原版 GlassBadge，在 ui/main.tsx 里挂载）
   - js/manifest.js     Cloudflare Turnstile 人机验证与清单加载
   - js/settings.js     设置面板：主题、卡片显示项、全屏与双列布局、恢复默认设置
   - js/account.js      GitHub 账号登录与收藏/偏好云端同步
   - js/bark.js         设置里的 Bark 密钥（默认密码样式，查看 / 修改前验证本人），必须排在 account.js 前面初始化
   - js/devices.js      设置里的已登录设备：列表、单台退出、退出其他所有设备
   - js/device-login.js 手机确认登录（扫码 / 打开页面自动跳转确认页），二维码生成在 js/qr.js
   - js/pull.js         触屏下拉刷新 × 灵动岛动效 */

import "./js/low-power.js"; // 必须第一个：先打上低性能模式的标记，后面的模块要读
import { els } from "./js/dom.js";
import { initRender } from "./js/render.js";
import { initSearchAndSort } from "./js/search-sort.js";
import { initLabelSearch } from "./js/label-search.js";
import { initSeekFeel } from "./js/seek-feel.js";
import { createWatcher } from "./js/watcher.js";
import { initSettings } from "./js/settings.js";
import { initPullToRefresh } from "./js/pull.js";
import { initAccount } from "./js/account.js";
import { initBark } from "./js/bark.js";
import { initPassword } from "./js/password.js";
import { initTotp } from "./js/totp.js";
import { initDevices } from "./js/devices.js";
import { initDeviceLogin } from "./js/device-login.js";
import { load } from "./js/manifest.js";
import { initGlass } from "./js/glass.js";
import { initFilterPop } from "./js/filter-pop.js";
import { initUpdates } from "./js/updates.js";

/* 每个初始化各自兜底：任何一个功能出错，只影响它自己，不会让后面的 load()（人机验证 + 清单）跟着不执行。
   之前正是一行 els.refresh.addEventListener 抛错，让整个页面停在「请完成人机验证…」。 */
const run = (name, fn) => {
  try { fn(); } catch (e) { console.error("[init:" + name + "]", e); }
};

run("render", initRender);
run("search", initSearchAndSort);
run("label-search", initLabelSearch);
run("seek-feel", () => initSeekFeel(els.searchBox, els.search));
/* 设置面板「关于」卡片右边的小方块：气泡朝左冒出，不会被卡片的圆角裁掉 */
run("watcher", () => {
  const aboutCard = document.querySelector(".about-card");
  if (aboutCard) createWatcher(aboutCard, { size: 52, say: "left" });
});
run("settings", initSettings);
/* 排查滚动抖动用的临时开关：网址后加 ?off=clip,blur,pull,glass（逗号分隔）可逐项关掉可疑项，找到原因后会删掉 */
const off = new Set((new URLSearchParams(location.search).get("off") || "").split(","));
if (off.has("clip") || off.has("blur")) {
  const css = document.createElement("style");
  css.textContent =
    (off.has("clip") ? "html,.shell{overflow-x:visible!important}" : "") +
    (off.has("blur") ? ".dock::before,.dock-blur{display:none!important}" : "");
  document.head.append(css);
}
if (!off.has("pull")) run("pull", initPullToRefresh);
run("totp", initTotp);
run("password", initPassword);
run("bark", initBark);
run("devices", initDevices);
run("device-login", initDeviceLogin);
run("account", initAccount);
if (off.has("glass")) document.documentElement.classList.add("ui-ready");
else run("glass", initGlass);
run("filter-pop", initFilterPop);
run("updates", initUpdates);

els.refresh?.addEventListener("click", () => load(true));
load();
