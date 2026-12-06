# Mruczek English

A vocabulary game for *World of Wonders 3* (Helen Doron English), Lessons 1–8.
Mruczek the astronaut cat flies across 24 planets; each planet is one set of workbook words or one grammar rule.

## Files

| File | What it is |
|---|---|
| `index.html` | Page, styles and sprites |
| `app.js` | Game logic, shop, home planet, parent panel |
| `words.js` | All words and grammar items. Edit this file for the next book |

No build step and no server code: any static hosting works.

## Publish on GitHub Pages

1. On github.com, create a new repository, e.g. `mruczek-english` (public, or private if your plan allows Pages on private repos).
2. **Add file → Upload files**, drop in `index.html`, `app.js`, `words.js` (and this README), then **Commit changes**.
3. **Settings → Pages**: under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, **Save**.
4. After a minute the game is live at `https://<your-github-username>.github.io/mruczek-english/`.
5. On her PC, open that address in Firefox and bookmark it (or add it to the desktop/taskbar).

## Where progress is saved

- In Firefox on her PC (browser storage). It survives shutdowns and weeks between sessions.
- The first click asks Firefox to protect the site's storage so it is never cleared automatically. Accept if Firefox shows a prompt.
- Progress is tied to the exact address. A different browser, Firefox profile or URL starts from zero.
- Make sure Firefox does **not** delete cookies and site data on close (Settings → Privacy & Security), or add the game's address as an exception. Don't use a private window.

## Backups

Parent panel (⚙︎, default PIN 1234, change it in Settings) → **Settings → Download backup file**.
Keep the `.json` file somewhere safe. **Load backup file** restores it on any browser or address.
The overview shows a reminder when the last backup is over 14 days old.

## Updating

Change a file, upload it again to the repository (same name), and Pages redeploys in about a minute.
Progress is kept, because it lives in the browser and not in the files.
