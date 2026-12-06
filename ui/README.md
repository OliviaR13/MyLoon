# Loon Box 原版玻璃组件

`main.tsx` 把 [liquid-glass](https://github.com/bilalgursen/liquid-glass)（MIT）的组件接到盒子现有的页面上：页签、开关、复选框、滑动确认、按钮玻璃层、搜索、分类选择器、排序下拉菜单。

改了这里的源码后运行 `bash ui/build.sh`，产物写到 `box/js/ui/` 和 `box/styles/ui.css`，不要手改产物。

弹窗（`dialog`）内不挂原版玻璃层：它对整页截图后折射，会透出弹窗下面的主页。

弹窗开关后，主页的玻璃会收到 `glass-measure` 事件重新取景，避免映出弹窗里的字。

按钮玻璃不跟随手指拖动（`pull={false}`），从玻璃按钮上起手的拖动也不再触发下拉刷新。
