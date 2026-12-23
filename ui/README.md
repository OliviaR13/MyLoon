# Loon Box 原版玻璃组件

`main.tsx` 把 [liquid-glass](https://github.com/bilalgursen/liquid-glass)（MIT）的组件接到盒子现有的页面上：页签、开关、复选框、滑动确认、按钮玻璃层、搜索、分类选择器、排序下拉菜单。

## 构建

改了 `ui/` 里的源码推到 main 后，`.github/workflows/build-ui.yml` 会运行 `bash ui/build.sh`，把产物写到 `box/js/ui/` 和 `box/styles/ui.css` 并提交回 main（不要手改产物）。机器人的提交不会触发 Cloudflare 部署，所以之后要再推一个很小的人工提交。

## 改动过的地方

- 弹窗（`dialog`）内不挂原版玻璃层：它对整页截图后折射，会透出弹窗下面的主页。
- 弹窗开关后，主页的玻璃会收到 `glass-measure` 事件重新取景。
- 按钮玻璃不跟随手指拖动（`pull={false}`），同时关闭按钮间的液态粘连（`COHESION.on = false`）：原版只按屏幕坐标判断是否相邻，弹窗里的按钮经过主页被遮住的按钮上方时会被 shader 切出缺口甚至整颗消失。
- `build.sh` 给上游打了补丁，上游版本变了、补丁打不上时构建会报错：
  - `glass-layer.tsx`：`[data-glass-pinned]`（吸顶栏）里的玻璃不再随页面滚动反复截图，也不响应页面滚动事件；`[data-glass-still]`（卡片列表）里的玻璃跟页面一起走，同样不因滚动重绘。
  - `glass-popup.tsx`：筛选、排序的触发按钮在吸顶栏里时，页面滚动不再让它重绘；弹层打开时照常重绘，否则弹层里映出的页面内容会停在旧位置。
- 筛选、排序用原版自带的 `tempo="quick"` 节奏（250ms 内展开，200ms 内收起）。

下拉框（排序、分类筛选）的弹出面板用 CSS 高斯模糊（原版的磨砂回退），不再用 WebGL 玻璃：玻璃映的是页面截图，页面一动背景就跟不上。展开 / 收起动效在 `ui.css` 里用 CSS 重做：面板从按钮的位置弹簧式放大，选项依次淡入。
