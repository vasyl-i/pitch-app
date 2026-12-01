#!/usr/bin/env bash
# Renders the Android adaptive icon layers from the same SVGs as the iOS icon
# (Icons.icon/Assets). Needs Google Chrome + ImageMagick.
#
# Adaptive icon geometry (1024 px canvas = 108 dp): launchers show only the
# middle 72 dp (171..853 px), cut to the device's mask shape (circle,
# squircle, rounded square, teardrop...). The cat's flat cut edge sits just
# below that visible square, so it meets the bottom edge on every mask, and
# its face stays inside the 66 dp safe circle.
#
#   scripts/android-icon/render.sh            # writes assets/android-icon-*.png
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

CAT_W=640          # cat width
CAT_BOTTOM=862     # flat cut edge, just below the visible square (853)
CAT_H=$(( CAT_W * 77 / 114 ))
CAT_TOP=$(( CAT_BOTTOM - CAT_H ))
NOTE=280           # note box (the glyph fills ~60% of it)
NOTE_X=$(( 650 - NOTE / 2 ))
NOTE_Y=$(( 335 - NOTE / 2 ))

cp Icons.icon/Assets/smirk.svg Icons.icon/Assets/flowbite_music-solid.svg "$TMP/"
cat > "$TMP/fg.html" <<HTML
<!doctype html><html><head><style>
html,body{margin:0;width:1024px;height:1024px;background:transparent;overflow:hidden}
img{position:absolute;display:block}
</style></head><body>
<img src="smirk.svg" style="left:$(( (1024 - CAT_W) / 2 ))px;top:${CAT_TOP}px;width:${CAT_W}px;height:${CAT_H}px">
<img src="flowbite_music-solid.svg" style="left:${NOTE_X}px;top:${NOTE_Y}px;width:${NOTE}px;height:${NOTE}px">
</body></html>
HTML

"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --default-background-color=00000000 --window-size=1024,1024 \
  --screenshot="$TMP/fg.png" "file://$TMP/fg.html" >/dev/null 2>&1

cp "$TMP/fg.png" assets/android-icon-foreground.png
# themed (monochrome) icon: the dark line art plus the note, as white on transparent
magick "$TMP/fg.png" -channel RGBA -fx "(a>0.5 && (r+g+b)/3<0.3) || (a>0.5 && b<0.5 && g>0.8 && r>0.7) ? 1 : 0" \
  -separate -delete 1-3 -morphology dilate disk:1.5 -blur 0x0.8 "$TMP/mono-alpha.png"
magick -size 1024x1024 xc:white "$TMP/mono-alpha.png" -alpha off -compose copy-opacity -composite \
  assets/android-icon-monochrome.png
echo "wrote assets/android-icon-foreground.png, assets/android-icon-monochrome.png"
