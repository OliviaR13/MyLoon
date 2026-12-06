# Loon Box 原版玻璃组件

`main.tsx` 把 [liquid-glass](https://github.com/bilalgursen/liquid-glass)（MIT）的组件接到盒子现有的页面上：页签、开关、复选框、滑动确认、按钮玻璃层、搜索、分类选择器、排序下拉菜单。

## 构建

改了 `ui/` 里的源码推到 main 后，`.github/workflows/build-ui.yml` 会运行 `bash ui/build.sh`，把产物写到 `box/js/ui/` 和 `box/styles/ui.css` 并提交回 main（不要手改产物）。机器人的提交不会触发 Cloudflare 部署，所以之后要再推一个很小的人工提交。

## 改动过的地方

- 弹窗（`dialog`）内不挂原版玻璃层：它对整页截图后折射，会透出弹窗下面的主页。
- 弹窗开关后，主页的玻璃会收到 `glass-measure` 事件重新取景。
- 按钮玻璃不跟随手指拖动（`pull={false}`）。
- `build.sh` 给上游 `glass-layer.tsx` 打了一个补丁：`[data-glass-pinned]`（吸顶栏）里的玻璃不再随页面滚动反复截图。上游版本变了、补丁打不上时构建会报错。
