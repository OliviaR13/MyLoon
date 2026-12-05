#!/usr/bin/env bash
# 取固定版本的原版 liquid-glass 组件，打包成 box/js/ui/ 下的静态文件（部署端无需构建步骤）。
set -euo pipefail
cd "$(dirname "$0")"
REF=da081af
if [ ! -d upstream ]; then git clone -q https://github.com/bilalgursen/liquid-glass upstream; fi
git -C upstream checkout -q "$REF"
[ -d node_modules ] || npm install --no-audit --no-fund
rm -rf ../box/js/ui && mkdir -p ../box/js/ui
npx esbuild main.tsx --bundle --minify --format=esm --splitting --jsx=automatic --target=es2022 \
  --define:process.env.NODE_ENV='"production"' --outdir=../box/js/ui --legal-comments=eof --external:../state.js \
  --banner:js='/* liquid-glass (MIT) https://github.com/bilalgursen/liquid-glass — 由 ui/build.sh 生成，勿手改 */'
cp LIQUID-GLASS-LICENSE ../box/js/ui/LICENSE.txt
npx tailwindcss -i ui.css -o ../box/styles/ui.css --minify
