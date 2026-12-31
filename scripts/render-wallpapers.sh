#!/bin/sh
# Turns wallpapers/*.svg into the images the extension loads: a 2880x1800 .webp and a small one for Settings.
# Not from SVGs: sen-* (wallpapers/sen/render.js), dem-trang, cuc-quang and binh-minh (wallpapers/canh/render.js).
# (Drawing the SVG itself takes a few tenths of a second on every new tab.)  Needs Chrome and cwebp.
# Usage: scripts/render-wallpapers.sh [name ...]     e.g. scripts/render-wallpapers.sh hoang-hon
set -e
cd "$(dirname "$0")/.."
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" ROOT="$PWD" TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
mkdir -p wallpapers/thumb
[ $# -gt 0 ] || set -- $(cd wallpapers && ls *.svg | sed 's/\.svg$//')
printf '%s\n' "$@" | xargs -P 4 -n 1 sh -c '
  n="$1"; d="$TMP_DIR/$n"; mkdir "$d"
  printf "<style>*{margin:0}img{display:block;width:100vw;height:100vh}</style><img src=\"file://%s/wallpapers/%s.svg\">" "$ROOT" "$n" > "$d/p.html"
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=1440,900 --user-data-dir="$d/u" --screenshot="$d/s.png" "file://$d/p.html" >/dev/null 2>&1
  cwebp -quiet -q 86 -m 6 -sharp_yuv "$d/s.png" -o "wallpapers/$n.webp"
  cwebp -quiet -q 82 -m 6 -resize 320 200 "$d/s.png" -o "wallpapers/thumb/$n.webp"
  echo "$n $(du -k "wallpapers/$n.webp" | cut -f1) KB"' _
