# COACH — PWA hardening package

This package is intended to replace the files in the root of the existing GitHub Pages `COACH` site.

## Files

- `index.html` — COACH app, including the Light / Dark / System selector, install helper, and more resilient iOS audio initialization.
- `manifest.json` — app identity, standalone display settings, theme colors, and launcher icons.
- `sw.js` — versioned app-shell cache with network-first page navigation and offline fallback.
- `apple-touch-icon.png` — 180×180 iOS Home Screen icon.
- `icons/` — 192×192, 512×512, maskable 512×512, and 48×48 PNG assets.

## GitHub Pages deployment

1. Unzip this package.
2. Copy `index.html`, `manifest.json`, `sw.js`, `apple-touch-icon.png`, and the `icons/` folder into the root of the repository folder served as `/COACH/`.
3. Commit and push the changes. Make sure GitHub Pages is served over HTTPS.
4. Open `https://awesomeariel86.github.io/COACH/` while online. Leave it open until the service worker has installed, then reload once.
5. Test offline mode only after that first successful online visit and reload.

The service worker cache is versioned as `coach-pwa-shell-v1`. Increment `CACHE_VERSION` in `sw.js` when you later deploy changed app-shell assets so clients replace the cached version.

## Install on iPhone / iPad

1. Open the site in Safari while online.
2. Tap Share → Add to Home Screen.
3. Keep “Open as Web App” enabled if iOS shows that option, then tap Add.
4. If you previously installed an older COACH shortcut, remove that old shortcut and add it again to refresh its icon and web-app metadata.

On iOS there is no in-page `beforeinstallprompt` install dialog. The built-in install button is therefore only displayed on browsers that expose that prompt; iOS uses the Share sheet flow.

## iOS timer / audio limitation

COACH creates or resumes Web Audio from the Start/Resume user gesture and retries when a bell is requested after an audio interruption. It falls back gracefully if speech synthesis is unavailable. iOS can suspend a Home Screen web app or Safari page when it is backgrounded or the device locks. In that situation, JavaScript, Web Audio, speech synthesis, and phase cues are not guaranteed to run continuously. COACH corrects elapsed time when you return, but it cannot replay missed voice/bell cues or guarantee background operation like a native app. For a live workout, keep COACH foregrounded and the screen awake; verify the Screen Wake Lock behavior on the actual iPhone/iOS version.

## Real-device test checklist

Run these on the iPhone itself, not just desktop emulation:

- [ ] In Safari, add COACH to Home Screen. Confirm the icon is the white C/glove mark and the app opens without Safari browser chrome.
- [ ] Open Customize → Appearance. Test System, Light, and Dark; switch the device appearance while System is selected; force-quit and relaunch to confirm the saved preference.
- [ ] Start a short workout. Confirm the first bell, spoken combination, execution-gap countdown, work/rest transitions, and finish cue.
- [ ] Pause and resume. Confirm elapsed session time excludes the pause and no extra phase time is granted.
- [ ] Lock the screen or switch apps briefly, then return. Confirm the timer display catches up to elapsed wall time. Do not expect missed voice/bell cues to play in the background.
- [ ] While a workout runs, confirm whether the screen stays awake. Repeat from the installed Home Screen app.
- [ ] While online, load COACH and reload. Then enable Airplane Mode and relaunch from the Home Screen. Confirm the app shell and icons load and local settings/history remain available.
- [ ] Disable Airplane Mode, reload, and verify the latest app version is served.
- [ ] Export a backup while online, then import it in a test browser profile and verify settings/history.

## Validation completed in this build

- Manifest JSON parsed; all referenced local icon files exist and match declared dimensions.
- Inline app JavaScript and service-worker JavaScript pass Node syntax checks.
- CSS stylesheet parses with no syntax errors; no duplicate HTML IDs or missing local asset references were found.
- A Node-based service-worker harness passed install/precache, activate/cleanup, offline navigation fallback, and cached static-asset checks.
- Chromium navigation was blocked by the build environment, so there was no live browser interaction test. A physical iPhone / iOS Safari test has not been performed; the checklist above remains outstanding.
