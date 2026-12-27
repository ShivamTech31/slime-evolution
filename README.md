# Slime Evolution · Rise of the Supreme 0.3

An offline single-player Android RPG prototype based on the supplied journey summary. The Android app runs packaged Three.js and WebGL 2 content in a landscape WebView. It requires no server, account or network permission. See [native packaging](mobile/README.md) for Android and iOS project setup.

## मोबाइल पर शुरुआत

1. Android पर APK इंस्टॉल करें। Begin Journey दबाकर गुफा में Awaken चुनें। संवाद स्वीकार करें।
2. बाएँ जॉयस्टिक से सुनहरे निशान की तरफ जाएँ और पास पहुँचकर Jump करें। कैमरा घुमाने के लिए खाली जगह पर उँगली खींचें।
3. Hipokute को Absorb करें और Brew से दवा बनाएँ। खनिज, क्रिस्टल और पानी सोखें। अगले निशान की ओर Dash करें।
4. Quests में Scan से कुछ सेकंड के लिए निशान देखें। रास्ते तक खुद चलकर Travel दबाएँ। मुहर के चिह्न बाएँ से दाएँ मिलाएँ। वेल्डोरा को सुरक्षित रखकर गुफा से निकलें।
5. Attack दबाए रखें। Magic से निशाना लगाएँ। लड़ाई के बाद हर क्रिस्टल के पास जाकर Absorb करें। गोल तीर से अगली शक्ति चुनें। रूप बदलने के लिए ऊपर बाईं तरफ़ अपने चित्र को दबाकर Evolution खोलें।
6. Town में साथी चुनें। बस्ती का निर्माण लेवल 30 पर शुरू होता है। Settings में Camera distance कम करके किरदार को करीब से देखें। हर मिशन के बाद प्रगति इसी डिवाइस पर सेव होती है। ऐप का डेटा हटाने या अनइंस्टॉल करने से सेव मिट सकती है।

Free Roam uses the v0.1 save slot and original progression. Journey uses a separate slot. Android saves and development preview saves are local to their own install.

## Build and check

On Node 20 with the Android SDK and JDK installed, run the following from the project root.

```sh
npm ci
npm test
npm run build
./mobile/build-android.sh
```

The signed test APK is in mobile/build. Keep the debug keystore private. The Xcode project can be prepared with ./mobile/prepare-ios.sh. Use a configured signing account for a device build.

## Scope

[Mission index](docs/campaign.md) lists the base story steps and the expansion ranges. The 29 chapters contain 107 story missions and 100 themed combat floors with traps. After the final rescue, Quests offers repeatable trials from floor 101 and a separate expedition route from mission 208. This route uses generated encounter combinations through 1000 and beyond. These mission numbers belong to this adaptation. Two base landscapes and shared characters are reused with region props, different encounters, fog and story conditions. Some story events are short interactions with text. Cinematic menu art is separate from in-engine graphics. [Generated art prompts](docs/visuals-v2.md).

The 3D models, effects and story combat are prototypes. City building uses five fixed plots plus four unlockable districts. One party member and up to two barracks soldiers fight alongside you. This build has local progression, Hindi story guidance and mostly English controls. Dedicated cinematics, unique environments for every region, full voice acting, online play, cloud sync and store distribution are outside this version.

## Developer reference

- src/journey.js holds story steps and floor generation. src/story.js handles progression, unlocks, parties, negotiation and puzzles. src/game.js contains the common action and combat simulation.
- src/storyModels.js, src/scene.js, src/surfaces.js, src/world.js and the scenery and creature modules draw the world. The HUD and app controls live in src/ui.js, src/main.js and src/cinematic.css.
- npm test simulates all levels with position fixtures and saved-state reloads. For diagnostic touch checks only, run npm run preview and then node tests/absorption.mjs && node tests/empire.mjs in a separate terminal with Playwright Chromium installed. Later screenshots use checkpoint fixtures. tests/playthrough.mjs covers Free Roam.
- Desktop diagnostics use WASD to move, drag to look, Space to jump, Shift to dash, E to interact, J to attack, Q to cast, R to cycle, K for spells, L for quests and F to scan for the current goal.
- [Third-party notices](docs/THIRD-PARTY-NOTICES.txt). Keep game and reference rights under review before public distribution.
