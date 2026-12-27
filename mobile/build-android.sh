#!/usr/bin/env bash
# Package a Vite production build without Gradle, dependency downloads or a device.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
dist=${1:-"$here/../dist"}
out="$here/build"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-"$HOME/Library/Android/sdk"}}
tools="$sdk/build-tools/${ANDROID_BUILD_TOOLS:-36.0.0}"
android="$sdk/platforms/android-36/android.jar"

if [[ ! -f "$dist/index.html" || ! -f "$dist/icon-512.png" ]]; then
  echo "Expected index.html and icon-512.png in $dist. Run npm run build first." >&2
  exit 1
fi
dist=$(cd "$dist" && pwd)
if [[ ! -f "$android" || ! -x "$tools/aapt2" ]]; then
  echo "Install Android SDK Platform 36 and Build Tools 36.0.0, then set ANDROID_HOME." >&2
  exit 1
fi

mkdir -p "$out"
stage=$(mktemp -d "$out/android.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$stage"/{resources/mipmap-xxxhdpi,classes,dex}
icon="$dist/icon-192.png"
if [[ ! -f "$icon" ]]; then icon="$dist/icon-512.png"; fi
cp "$icon" "$stage/resources/mipmap-xxxhdpi/game_icon.png"
cp -R "$here/android/res/." "$stage/resources/"

"$tools/aapt2" compile --no-crunch --dir "$stage/resources" -o "$stage/res.zip"
"$tools/aapt2" link -o "$stage/unsigned.apk" -I "$android" \
  --manifest "$here/android/AndroidManifest.xml" -A "$dist" "$stage/res.zip"
javac --release 8 -encoding UTF-8 -classpath "$android" -d "$stage/classes" \
  "$here/android/src/com/slimeevolution/adventure/MainActivity.java"
jar cf "$stage/classes.jar" -C "$stage/classes" .
"$tools/d8" --min-api 26 --lib "$android" --output "$stage/dex" "$stage/classes.jar"
zip -jq "$stage/unsigned.apk" "$stage/dex/classes.dex"
"$tools/zipalign" -f 4 "$stage/unsigned.apk" "$stage/aligned.apk"

# Disposable, local Android test identity. Never use it for distribution.
key="$out/debug.keystore"
if [[ ! -f "$key" ]]; then
  (umask 077
    keytool -genkeypair -keystore "$key" -alias androiddebugkey \
      -storepass android -keypass android -keyalg RSA -keysize 2048 \
      -validity 10000 -dname "CN=Android Debug,O=Android,C=US" -noprompt
  )
fi
"$tools/apksigner" sign --ks "$key" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false \
  --out "$stage/game.apk" "$stage/aligned.apk"
"$tools/apksigner" verify --verbose "$stage/game.apk"
"$tools/zipalign" -c 4 "$stage/game.apk"
unzip -tq "$stage/game.apk"
# Confirm packaging kept every bundled asset, including dynamically imported chunks.
while IFS= read -r -d '' file; do
  name=${file#"$dist"/}
  if ! unzip -p "$stage/game.apk" "assets/$name" | cmp -s - "$file"; then
    echo "Missing or altered asset: $name" >&2
    exit 1
  fi
done < <(find "$dist" -type f ! -name '.DS_Store' -print0)
mv -f "$stage/game.apk" "$out/SlimeEvolution-debug.apk"
echo "Verified $out/SlimeEvolution-debug.apk"
