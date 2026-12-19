# My Mind & Me

A cute, private self-care diary app: a daily, monthly and yearly diary that opens as a book you can download, a to-do list that carries unfinished tasks forward, a period calendar with history, weight and body sizes, events with reminders, a Pinterest-style vision board, fitness, money and weekly / monthly / yearly insights.

**Open it:** https://sriharinishri.github.io/my-mind-and-me/

- Works on phone and desktop. In Chrome or Edge, use **Settings → Install as an app** (or the install icon in the address bar).
- Sign in with email or Google and every entry is saved to your account, live on every phone and laptop (works offline too, and syncs when back online).
- Without an account, entries stay in that browser only. **Settings → Download backup** keeps a copy as a file.

## Switch on sign-in and the online database (Firebase, free)

1. Go to https://console.firebase.google.com, sign in with your Google account, **Add project** (any name, e.g. `my-mind-and-me`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method**: enable **Email/Password** and **Google**.
3. **Authentication → Settings → Authorized domains → Add domain**: `sriharinishri.github.io`.
4. **Build → Firestore Database → Create database** (production mode, a location near you, e.g. `asia-south1`).
   Then open the **Rules** tab, paste the contents of `app-src/firestore.rules`, and **Publish**.
5. **Project settings (gear) → General → Your apps → Web (`</>`)**, register the app, and copy the `firebaseConfig` values into
   `app-src/src/app/core/firebase/firebase.config.ts` (`FIREBASE_CONFIG`). These values are public identifiers, not passwords.
6. In the same file set `SIGN_IN_ON = true`, then `cd app-src && npm run deploy`, commit and push.

Phone-number sign-in is written and ready: it needs the Firebase pay-as-you-go (Blaze) plan because SMS codes cost money.
Enable **Phone** in Authentication → Sign-in method, then set `PHONE_SIGN_IN = true` in the same config file.

## Folders

| Path | What it is |
|---|---|
| `app-src/` | The Angular source code (edit here) |
| `app-src/firestore.rules` | Database rules: each person can only read and write their own diary |
| `index.html`, `main-*.js`, `chunk-*.js`, `styles-*.css` | The built app that GitHub Pages serves (made by `npm run deploy`; do not edit) |
| `classic/` | The earlier one-file version, kept as a fallback (same saved data) |

## Code layout (`app-src/src/app`)

```
core/
  data/        constants, menu list, table setups, data shapes
  firebase/    Firebase project settings (fill in to switch on sign-in)
  guards/      sends people to the login page when sign-in is switched on
  services/    store (saving on the device), auth (sign-in), sync (cloud database),
               tasks, money, cycle, events, fitness, insights, moods, nav
  util/        date and number helpers
shared/        Sprout character, kawaii stickers, bar chart, task / money forms, table, small UI parts
layout/        page frame with reminders and the bottom menu bar
features/      one folder per menu: login, home, diary (+ book), todo, cycle, events, board,
               fitness, money, analytics, manifest, gratitude, selfcare, notes, lists, more, settings
```

How saving works: every entry is a small JSON document. `Store` keeps them on the device (works offline) and
records when each one changed. When signed in, `SyncService` copies each change to Firestore at
`users/{your id}/docs/{entry}` and listens for changes from your other devices; the newest copy wins.

## Work on it

```
cd app-src
npm install
npm start          # http://localhost:4200
npm run deploy     # build and copy to the repo root, then commit and push
```
