#!/usr/bin/env bash
# 取固定版本的原版 liquid-glass 组件，打包成 box/js/ui/ 下的静态文件（部署端无需构建步骤）。
set -euo pipefail
cd "$(dirname "$0")"
REF=da081af
if [ ! -d upstream ]; then git clone -q https://github.com/bilalgursen/liquid-glass upstream; fi
git -C upstream checkout -q -- .
git -C upstream checkout -q "$REF"
# 补丁：吸顶栏（[data-glass-pinned]）里的玻璃不跟页面滚动走。
# 原版对「固定在窗口上、页面在下面滚」的玻璃，每帧都要重新给整页截图（手机上一滚就卡、顶部抖）；
# 我们在药丸后面垫了页面底色，下面滚过什么都看不见，所以让它当作页面没动，
# 并且不再按 120ms 的间隔重新截图（carried）。
# [data-glass-fixed]（弹窗）：同样按「固定在窗口上」取景（不加页面滚动量），但弹窗自己的滚动照常处理。
f=upstream/src/components/liquid-glass/glass-layer.tsx
perl -0pi -e 's/(\n[ \t]*)(const key = `\$\{target\.width\})/$1const PIN = !!host.closest("[data-glass-pinned],[data-glass-fixed]")$1$2/; s/Math\.round\(scrollX\)/Math.round(PIN ? 0 : scrollX)/; s/Math\.round\(scrollY\)/Math.round(PIN ? 0 : scrollY)/; s/lx - page\.lx \+ scrollX - page\.sx/lx - page.lx + (PIN ? 0 : scrollX) - page.sx/; s/ly - page\.ly \+ scrollY - page\.sy/ly - page.ly + (PIN ? 0 : scrollY) - page.sy/; s/scrollX === page\.sx && scrollY === page\.sy/(PIN ? 0 : scrollX) === page.sx \&\& (PIN ? 0 : scrollY) === page.sy/; s/page\.sx = scrollX/page.sx = PIN ? 0 : scrollX/; s/page\.sy = scrollY/page.sy = PIN ? 0 : scrollY/; s/const carried = rides && byScroll/const carried = PIN || (rides \&\& byScroll)/; s/\(holds \? recoloured :/(PIN ? (moved || recoloured) : holds ? recoloured :/; s/(const onScroll = \(e: Event\) => \{)/$1\n      if (host.closest("[data-glass-pinned],[data-glass-still]")) return/' "$f"
grep -c "PIN" "$f" | grep -qx 9 || { echo "补丁没打上（上游文件变了？）"; exit 1; }
# 同样：下拉框（排序、筛选弹出层，glass-popup.tsx）的触发按钮在吸顶栏里时，页面滚动不再让它重绘（弹出层打开时照常重绘，否则弹层里映出的页面内容会停在旧位置）。
fp=upstream/src/components/liquid-glass/glass-popup.tsx
perl -0pi -e 's/(const onScroll = \(ev: Event\) => \{)/$1\n      if (el.closest("[data-glass-pinned]") \&\& !panelView) return/' "$fp"
grep -c "data-glass-pinned" "$fp" | grep -qx 1 || { echo "glass-popup 补丁没打上"; exit 1; }
# 下拉框（排序、分类筛选）的弹出面板不用 WebGL 玻璃，改成原版自带的「磨砂」回退（CSS 高斯模糊）：
# WebGL 玻璃映的是一张页面截图，页面一动背景就跟不上；CSS 的 backdrop-filter 由浏览器实时合成，永远跟手。
perl -0pi -e 's/if \(!e\) \{\n(\s*)el\.dataset\.glassOff/if (!e || true) {\n$1el.dataset.glassOff/' "$fp"
grep -c "if (!e || true)" "$fp" | grep -qx 1 || { echo "磨砂面板补丁没打上"; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund
rm -rf ../box/js/ui && mkdir -p ../box/js/ui
npx esbuild main.tsx --bundle --minify --format=esm --splitting --jsx=automatic --target=es2022 \
  --define:process.env.NODE_ENV='"production"' --outdir=../box/js/ui --legal-comments=eof --external:../state.js \
  --banner:js='/* liquid-glass (MIT) https://github.com/bilalgursen/liquid-glass — 由 ui/build.sh 生成，勿手改 */'
cp LIQUID-GLASS-LICENSE ../box/js/ui/LICENSE.txt
npx tailwindcss -i ui.css -o ../box/styles/ui.css --minify
