#!/bin/sh
# Saves the pictures assets/hero/hero.html falls back to, from its default settings:
# stills/wide.jpg (3:1, so any wide window is covered), stills/tall.jpg (a phone) and stills/tablet.jpg, index.html's WebPs, and a
# tiny copy of each written into stills/version.js, which index.html shows at its first paint.
# Run again after changing the defaults: dev/render-stills.sh <version>, e.g. 2026-12-01 (it goes in the stills' address).
cd "$(dirname "$0")/../assets/hero" || exit 1
[ -n "$1" ] || { echo "❌ Give the stills a new version, e.g. dev/render-stills.sh $(date +%F): a browser keeps a decoded picture by address."; exit 1; }
mkdir -p stills
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot() {   # name, frame width, frame height, cwebp options for index.html's WebP, the tiny copy's size
  cat > stills/frame.html <<HTML
<!doctype html><body style="margin:0"><iframe src="../hero.html?time=0" style="border:0;width:$2px;height:$3px"></iframe>
HTML
  ( "$CHROME" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=2 \
      --window-size=$2,$3 --screenshot="$PWD/stills/$1.png" "file://$PWD/stills/frame.html" >/dev/null 2>&1 &
    CP=$!; i=0; while [ $i -lt 60 ] && kill -0 $CP 2>/dev/null; do sleep 1; i=$((i+1)); done; kill $CP 2>/dev/null )
  sips -s format jpeg -s formatOptions 82 "stills/$1.png" --out "stills/$1.jpg" >/dev/null &&
    cwebp -quiet -q 78 $4 "stills/$1.png" -o "stills/$1.webp" && rm "stills/$1.png"   # index.html loads the WebP: a quarter of the JPEG
  # The tiny copy is the still at about half a pixel per point: 96 wide and blurred, it read as "waaay too blurry",
  # and 480 wide was still a jarring jump to the full still. version.js holds all three and loads before the first
  # paint; measured with a throttled network, each 10 KB in it delays that paint ~8 ms at 20 Mbit/s, ~55 ms on slow 4G.
  uv run -q --with pillow python - "stills/$1.webp" "stills/$1-tiny.webp" $5 <<'PY'
import sys
from PIL import Image
src, out, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
Image.open(src).convert('RGB').resize((w, h), Image.LANCZOS).save(out, 'WEBP', quality=75)
PY
}
tiny() { printf "data:image/webp;base64,%s" "$(base64 -i "stills/$1-tiny.webp" | tr -d '\n')"; rm "stills/$1-tiny.webp"; }
# The wide still keeps the whole 3:1 frame, at 1.5x: cut to the middle 2:1 to save bytes, a window wider than 2:1 had
# to scale it up and crop its top and bottom, and its hills sat 32 px below the live hero's in a 2000 x 770 window.
shot wide 2430 810 "-resize 3645 1215" "1080 360"
# The hero's scene follows its width over its height, so each still is baked at the shape it's shown at: a phone's
# is Safari's page on an iPhone 17 with its bars showing (402 x 714). Cut from the 3:4 tablet still, or baked at the
# whole screen's 430 x 932, a phone's shade and hills sat off from the live view's.
shot tall 402 714 "" "288 512"
shot tablet 810 1080 "" "405 540"
rm -f stills/frame.html
cat > stills/version.js <<JS
// Written by render-stills.sh. The stills' version goes in their address: a browser keeps a decoded picture by
// address, so a re-baked still under the old one kept showing the old picture. The hero and the page that holds
// it both read it from here. The tiny copies are painted at index.html's first paint, before the
// full still arrives: this file is already loaded before the page paints, so they cost no request of their own.
window.HERO_STILLS = '$1';
window.HERO_TINY = { wide: '$(tiny wide)', tall: '$(tiny tall)', tablet: '$(tiny tablet)' };
// Which still fits a window: a phone in portrait, a tablet in portrait, or anything wider.
window.heroStill = function (w, h) { var a = w / h; return a < .65 ? 'tall' : a < 1 ? 'tablet' : 'wide'; };
JS
ls -la stills
