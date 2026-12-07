# Minnal Admin

Admin and site-manager app for Minnal Foods canteens. Built with Expo (React Native) and Firebase.
Runs on iPhone, Android and as a web app. The web app can be added to an iPhone home screen from Safari, so no App Store account is needed.

## 1. Create the Firebase project (about 10 minutes)
1. Go to https://console.firebase.google.com and click Add project.
2. Build > Authentication > Get started > enable Email/Password.
3. Build > Firestore Database > Create database (production mode, pick an Asia region, e.g. asia-south1).
4. Build > Storage > Get started (for bill photos).
5. Project settings > General > Your apps > add a Web app. Copy its config values.
6. Project settings > Service accounts > Generate new private key. Save it in this folder as `serviceAccountKey.json`. Never share or upload this file.

## 2. Configure the app
```
npm install
cp .env.example .env     # then paste your 6 Firebase values into .env
npm i -g firebase-tools && firebase login
firebase use --add       # choose your project
firebase deploy --only firestore:rules,storage
```

## 3. Create logins and demo data
```
node scripts/seed.js                       # optional demo canteens, staff, vendors, sales
node scripts/create-user.js admin  owner@example.com  Pass1234 "Owner"
node scripts/create-user.js site   manager@example.com Pass1234 "Manager" ramapuram
```
Site ids from the demo data: `ramapuram`, `stjoseph`, `cit`. A site manager only sees their own canteen.

## 4a. Try it on your phone
```
npx expo start
```
Install Expo Go from the App Store or Play Store and scan the QR code.

## 4b. Share with the vendor's iPhone (web app)
```
npx expo export --platform web
firebase deploy --only hosting
```
Send the hosting link (https://YOUR-PROJECT.web.app). On the iPhone: open in Safari > Share > Add to Home Screen.

## 5. Later: real store apps
Use EAS Build (`npm i -g eas-cli`, `eas build`) for a TestFlight or Play Store build. An Apple Developer account (about $99 a year) is needed for iOS.

## Notes
- Admin sees every canteen. Site managers can record sales, close the day, update stock, mark attendance, request stock or staff, and add spends for their own canteen only. Rent and salaries are admin only.
- Change the demo passwords before real use.
