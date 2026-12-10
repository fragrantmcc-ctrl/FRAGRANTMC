# FRAGRANT MC website

The whole site is now **one page** (`index.html`). Menu buttons only swap the visible
section, so the browser never reloads and the music keeps playing.

## How it is built
- `index.html`        – the entry gate + every page as a `<div class="view" data-view="...">`
- `assets/js/main.js` – header/footer, **entry gate (loading + human check)**, **hash router**
- `assets/js/pages.js`– scripts for Home, How to Play, Vote, Commands, Online
- `assets/js/staff.js`, `store.js`, `leaderboards.js` – per-page scripts
- `assets/js/audio.js`– button sounds + the **music panel**
- `assets/js/config.js` – all settings (server info, gate, music, staff, store…)

Page addresses: `#/` `#/howto` `#/vote` `#/online` `#/leaderboards` `#/commands`
`#/staff` `#/rules` `#/faq` `#/store`  (`#/howto/bedrock` opens the Bedrock tab).
The old `staff.html`, `faq.html`… files are small redirects so old links still work.

## Things you can change (assets/js/config.js)
- `gate`  – `loadingSeconds` (10), `verify` (true/false), `rememberVerified`
- `music` – tracks (put MP3s in `assets/audio/`)
- `staff` – name, ranks, motd, plus optional `status`, `tz`, `activity`, `skin`
- `rankStyles` – colour of each role chip (order = highest → lowest)

## Music panel commands
`/playsound` play · `/stop sound` stop · `/volume 0-100` · `/help`
Hide button (–) collapses it to a ♪ icon; click the icon to bring it back.

## Staff page accent colour
In `assets/css/style.css`, change `--st-accent` in `.st-wrap` (e.g. `#b57cff` for purple).

## Hosting note
Open the site through a web server / GitHub Pages (not by double-clicking the file) so the
leaderboard data and live server status can load.
