#!/usr/bin/env bash
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
dist=${1:-"$here/../dist"}
app="$here/ios/SlimeEvolution"
if [[ ! -f "$dist/index.html" || ! -f "$dist/icon-512.png" ]]; then
  echo "Expected index.html and icon-512.png in $dist. Run npm run build first." >&2
  exit 1
fi

mkdir -p "$app/game"
rsync -a --delete --exclude=.DS_Store "$dist/" "$app/game/"
sips -z 1024 1024 "$dist/icon-512.png" \
  --out "$app/Assets.xcassets/AppIcon.appiconset/AppIcon.png" >/dev/null
echo "Ready for Xcode: $here/ios/SlimeEvolution.xcodeproj"
