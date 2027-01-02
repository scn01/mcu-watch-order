# MCU Watch Order
 
A watch-order tracker for the MCU (plus X-Men, Spider-Man and Fantastic Four) built around Avengers: Doomsday. Tick things off as you watch and it saves your progress in the browser.
 
**Live site:** https://scn01.github.io/mcu-watch-order/
 
## What's in it
 
146 films, series and shorts, split into sections: Full saga, Doomsday prep, Essentials, MCU only (live action, no animated shows), X-Men, Legacy Marvel TV (Netflix shows, Agents of S.H.I.E.L.D. etc.), Sony Spider-Man, Fantastic Four, early Marvel films, shorts & specials, and What If & more (the animated side stories).
 
The MCU is in story order. The X-Men, Sony and early films are kept together in blocks, placed just before the MCU film that needs them (e.g. the older Spider-Man films come right before No Way Home). There's also a release order view, either split by section or with everything together in one list by date, plus filters, search and a hide-watched toggle.
 
Full saga leaves out titles that don't tie into the main story, such as the Spider-Verse films, Spider-Noir, Madame Web, Kraven, Morbius, The New Mutants and the animated side stories. You can still find them in their own sections.
 
Other features:
 
- **Sidebar** with your progress in every section (always open on desktop, ☰ on phones), plus a section dropdown under the title
- **Episode tracking** for series, so you can tick single episodes, or tick all / clear a whole season
- **Stats & history** showing hours and episodes watched, progress by franchise, and the date you finished each title (you can add or edit dates too)
- **Coming soon** with upcoming titles and a countdown that updates itself every day. Ones with a set date join the list by themselves on release day, in the right sections and in watch order. Ones without a date show the expected month or year, or TBA
- **Personal notes** on any title, just for you (kept in backup files)
- **21 badges** (hero sets, binge days, streaks, hours watched and more), a **share image**, **sync codes** and a **backup file** to move or keep your progress
- **Install** it on your phone as an app, and it works offline
 
## Running locally
 
It's just HTML/CSS/JS, so no install needed. From the project folder:
 
```
py -m http.server 8000
```
 
then open http://localhost:8000 (or just open `index.html`).
 
## Editing
 
Everything is in `js/data.js`. Each title is one row:
 
```js
["Spider-Man: Brand New Day","2026-07","film",6,130,1,1],
// title, release, type, group, minutes, essential, doomsday
```
 
Groups are 1-6 for MCU phases, 0 for X-Men, 7 for legacy TV, 8 for Sony and 9 for early films. To change the watch order, move the title in the `ORDER` list. Episode counts for series are in the `EPS` list near the bottom of the file, so if you add a new series, add its episode count there too.
 
In `js/app.js`:
 
- `SAGA_SKIP`: titles kept out of Full saga
- `ANIMATED`: the animated titles (they go in What If & more and stay out of Full saga and MCU)
- `MCU_ANIMATED`: any animated title you want back in the MCU section (empty for now)
 
### Coming soon
 
Upcoming titles are in `window.UPCOMING` at the bottom of `js/data.js`:
 
```js
{title: "Avengers: Secret Wars", date: "2027-12-17", type: "film", phase: 6, min: 150, ess: 1,
  after: "Avengers: Doomsday", where: "Cinemas"},
```
 
- `date`: `YYYY-MM-DD` for an exact day, `YYYY-MM` or `YYYY` if only the month or year is known, or `""` if it's not announced. Only exact dates join the list by themselves.
- `after`: the title it follows in watch order. Its sections are worked out from its details, the same way as every other title.
- `later: true`: shown in Coming soon, but not placed in the list yet. Add an `after` and remove `later` once you know where it goes.
- `min` is a guess until it's out, so update it to the real running time (and add `eps` for a series).
 
Once a title is out you can leave it in `UPCOMING`, since it moves into the list by itself, or move it into the main list as a normal row.
 
### Link preview
 
`og-image.jpg` is the picture that shows when the link is shared (WhatsApp, Discord, Reddit and so on). The text for it is in the `og:` and `twitter:` tags at the top of `index.html`.
 
### Updating the site
 
When you change any file, bump the `?v=` number in `index.html` and `sw.js`, and the `CACHE` name at the top of `sw.js`, so browsers load the new version.
 
## Credits
 
Title list, story years and runtimes are based on [MCU Watchlist](https://marvelwatchlist.com/).
 
Unofficial fan project, not affiliated with Marvel, Disney or Sony. All titles belong to their owners.
 
## License
 
MIT, see [LICENSE](LICENSE).
