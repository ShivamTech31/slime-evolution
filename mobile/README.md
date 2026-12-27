# Slime Evolution on Android and iOS

Both apps bundle the Three.js game from `dist/`. They run in a landscape WebView and load all game content from the installed package. Each app stores progress on the device, separately from any browser save. Uninstalling or clearing app data can erase progress.

Run these commands from the repository root. Run `npm ci` first on a fresh checkout. Rebuild and repackage after changing game assets or code.

## Android

Use a JDK 17 installation with `java`, `jar`, `javac` and `keytool` on the path, Android SDK Platform 36, Android Build Tools 36.0.0, Bash, zip and unzip. The script reads `ANDROID_HOME` or `ANDROID_SDK_ROOT` and defaults to `~/Library/Android/sdk` on macOS. Override the build tools folder name with `ANDROID_BUILD_TOOLS` if needed.

```sh
npm run build
./mobile/build-android.sh
```

The installer is **mobile/build/SlimeEvolution-debug.apk**. Transfer it to an Android 8+ device with a current Android System WebView, hardware acceleration and WebGL 2 support. Open the APK to install it. Android Back sends Escape during gameplay and closes the app at the title screen.

The script compiles the native shell, signs it with a locally generated debug key, checks signatures and ZIP alignment, and compares bundled assets against the production build. Keep `mobile/build/debug.keystore` private and in place for local test updates. Distribution requires separate release signing. The app requests no network permission.

## iPhone and iPad

Use macOS with Xcode, iOS 16+ and a compatible WebGL 2 device or simulator. Open Xcode once to complete Apple's license review and install a simulator runtime if needed.

```sh
npm run build
./mobile/prepare-ios.sh
```

Open **mobile/ios/SlimeEvolution.xcodeproj**, choose the SlimeEvolution scheme and a simulator, then press Run. On a physical device select a development team under Signing & Capabilities. The project includes no account details or provisioning profiles. Both app identifiers default to `com.slimeevolution.adventure`.

The preparation script refreshes the generated `ios/SlimeEvolution/game/` folder and app icon. Make game changes in the root source files. WebKit reads the bundle through a local URL scheme.

## Device checks

1. Start in airplane mode. Check the title, opening scene and 3D rendering.
2. Move with the left thumb and rotate the camera with the right. Test jumping, combat and absorbing a defeated enemy.
3. Switch apps, then return. Check that gameplay pauses correctly and menus remain reachable around display cutouts.
4. Close and reopen the game. Confirm that the save and learned powers persist.

Package checks do not measure device frame rate or verify touch input on hardware.
