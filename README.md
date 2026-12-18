# My Mind & Me

A private self-care diary app: a daily, monthly and yearly diary that opens as a book you can download, a to-do list that carries unfinished tasks forward, a period calendar with history, weight and body sizes, events with reminders, a Pinterest-style vision board, fitness, money and weekly / monthly / yearly insights.

**Open it:** https://sriharinishri.github.io/my-mind-and-me/

- Works on phone and desktop. In Chrome or Edge, use **Settings → Install as an app** (or the install icon in the address bar).
- Everything you write is saved in your browser on that device only. Nothing is sent to a server.
- Use **Settings → Download backup** now and then, and **Restore from backup** on a new device.

## Folders

| Path | What it is |
|---|---|
| `app-src/` | The Angular source code (edit here) |
| `index.html`, `main-*.js`, `chunk-*.js`, `styles-*.css` | The built app that GitHub Pages serves (made by `npm run deploy`; do not edit) |
| `classic/` | The earlier one-file version, kept as a fallback (same saved data) |

## Code layout (`app-src/src/app`)

```
core/
  data/        constants, menu list, table setups, data shapes
  services/    store (saving), tasks, money, cycle, events, fitness, insights, nav
  util/        date and number helpers
shared/        Sprout character, bar chart, task / money forms, table, small UI parts
layout/        page frame with reminders and the bottom menu bar
features/      one folder per menu: home, diary (+ book), todo, cycle, events, board,
               fitness, money, analytics, manifest, gratitude, selfcare, notes, lists, more, settings
```

## Work on it

```
cd app-src
npm install
npm start          # http://localhost:4200
npm run deploy     # build and copy to the repo root, then commit and push
```
