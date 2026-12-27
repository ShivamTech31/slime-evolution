# Android 0.3.0 · Test notes

The local debug APK has version code 3, targets Android API 36 and requires API 26 or higher. Its offline WebView requires WebGL 2. The app has no network permission.

## Scope of checks

- All 14 Node tests passed. Story tests use position fixtures, movement simulation and saved-state reloads. They exercise missions 1–207 and expedition progression through 1001, manual collection, spell use, stairs, districts, tactics and boss attacks. The actor test instantiates all 30 model identifiers and checks finite geometry and animated transforms, including after releasing a shared instance.
- With the production preview running on port 4173, run node tests/absorption.mjs and node tests/empire.mjs. These Chromium touch diagnostics cover walking to the herb, retaining position and camera after collection, repeat interaction, manual casting, the opening, squad recruitment, tactics and expedition entry. Screenshots in screenshots/v3 with region numbers use late-game save fixtures. A label placement adjustment followed these captures.
- A temporary Pixel 8a emulator retained level 2 when updating from 0.2 to an intermediate 0.3 APK. The final APK also installed and opened the level 1 cave on a temporary Pixel 8a emulator. The Android build checks signatures, ZIP alignment and contents against the production bundle. The iOS game resources were prepared and the project and plist validated. There is no signed iOS installer.

## Limits

The simulations do not establish that every route is comfortable with a joystick. Full manual playthroughs, real phone performance and heat testing, multi-device compatibility, release signing and store submission remain outstanding. Assets are procedural and several character roles share a base model. Older screenshots outside v3 illustrate prior versions.
