# Minnal Admin (prototype)

Works on iPhone and Android. Uses sample data stored on the phone. No Firebase or accounts needed.

## Run on your phone
1. Install Node.js (nodejs.org) on your computer.
2. Install **Expo Go** on the phone (App Store or Play Store).
3. In this folder run:
   ```
   npm install
   npx expo start
   ```
4. Scan the QR code (iPhone: Camera app, Android: inside Expo Go). Phone and computer must be on the same Wi-Fi.

Sign in as Admin, or as the site manager of any canteen. Use More > Switch role to change, and More > Reset sample data to start fresh.

## Try in a browser
`npx expo start --web`

## Later: real backend
The Firebase version of the data layer is saved in `_firebase-backend/` (with rules, seed and user scripts and its own README) for when you want real logins and shared data.

## Build an installable APK (Android) and IPA (iPhone)
Needs a free Expo account (expo.dev). Builds run in Expo's cloud, so no Android Studio or Mac is needed.
```
npm install
npm i -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
After ~10-15 minutes you get a download link and QR code for the **.apk**. Send it to any Android phone and open it to install.

iPhone (.ipa): Apple only allows installing on phones registered to an Apple Developer account ($99/year).
```
eas device:create          # vendor opens the link on his iPhone to register it
eas build -p ios --profile preview
```
This gives an install link (ad hoc build) that works on registered iPhones only. For anyone else use TestFlight (`eas submit -p ios`).

## Web demo
`docs/index.html` is the iOS design prototype as a single self-contained web page (all flows work with sample data). Serve it with GitHub Pages (Settings > Pages > main branch, /docs folder). Its source is `design/Main.dc.html`; `design/build-ios-html.py` rebuilds the page.
