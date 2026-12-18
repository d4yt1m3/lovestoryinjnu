set -eu
mkdir -p .cache dist/game/{background,figure,bgm}
zip=.cache/webgal-4.7.0.zip
if [ ! -f "$zip" ]; then
  curl -fLsS --retry 2 https://github.com/OpenWebGAL/WebGAL/releases/download/4.7.0/WebGAL-4.7.0-web.zip -o "$zip.part"
  mv "$zip.part" "$zip"
fi
echo "dc2f2ba98ffa1be1d713b0732f1ad84d5cad96d02fe8182ffe79fbaed3064ced  $zip" | shasum -a 256 -c -
unzip -oq "$zip" 'assets/*' 'icons/*' 'game/animation/*' 'game/template/*' index.html manifest.json webgal-serviceworker.js webgal-engine.json -d dist
cp -R game/. dist/game/
cp assets/music/*.mp3 dist/game/bgm/
for src in assets/backgrounds/*.png; do
  dst=dist/game/background/$(basename "$src" .png).webp
  if [ "$src" -nt "$dst" ]; then magick "$src" -resize 1920x1080^ -gravity center -extent 1920x1080 -quality 90 "$dst"; fi
done
for src in assets/characters/*.png; do
  dst=dist/game/figure/$(basename "$src" .png).webp
  if [ "$src" -nt "$dst" ]; then magick "$src" -crop 1024x920+0+0 +repage -gravity north -background none -splice 0x50 -resize x1440 -quality 96 "$dst"; fi
done
sed -i.bak -e 's/PRESS THE SCREEN TO START/轻触屏幕，翻开九月/' -e 's|<title>WebGAL</title>|<title>恋在江南</title><link rel="stylesheet" href="./game/theme.css">|' -e 's@loadIifePlugin(.*\.js\x27);@Promise.resolve(false);@' dist/index.html
mv dist/index.html.bak .cache/original.html
cp LICENSE NOTICE.txt dist/
cp -R licenses dist/
touch dist/.nojekyll
node -e '
const fs = require("node:fs");
const file = "dist/manifest.json";
const manifest = JSON.parse(fs.readFileSync(file));
manifest.name = manifest.short_name = "恋在江南";
manifest.description = "江南大学校园恋爱短篇 · 从迎新到下一个九月";
fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
'
node scripts/eyelids.cjs
node scripts/screens.cjs
