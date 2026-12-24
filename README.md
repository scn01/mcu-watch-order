# MCU Watch Order
 
A watch-order tracker for the MCU (plus X-Men, Spider-Man and Fantastic Four) built around Avengers: Doomsday. Tick things off as you watch and it saves your progress in the browser.
 
**Live site:** https://scn01.github.io/mcu-watch-order/
 
## What's in it
 
146 films, series and shorts, split into sections: Full saga, Doomsday prep, Essentials, MCU only, X-Men, Legacy Marvel TV (Netflix shows, Agents of S.H.I.E.L.D. etc.), Sony Spider-Man, Fantastic Four, early Marvel films, shorts & specials, and What If & more (the animated side stories).
 
The MCU is in story order. The X-Men, Sony and early films are kept together in blocks, placed just before the MCU film that needs them (e.g. the older Spider-Man films come right before No Way Home). There's also a release order view, filters, search and a hide-watched toggle.
 
Full saga leaves out titles that don't tie into the main story, such as the Spider-Verse films, Spider-Noir, Madame Web, Kraven, Morbius, The New Mutants and the animated side stories. You can still find them in their own sections.
 
Other features:
 
- **Sidebar** with your progress in every section (always open on desktop, ☰ on phones), plus a section dropdown under the title
- **Episode tracking** for series, so you can tick single episodes, or tick all / clear a whole season
- **Stats & history** showing hours and episodes watched, progress by franchise, and the date you finished each title (you can add or edit dates too)
- **Personal notes** on any title, just for you (kept in backup files)
- **Badges**, a **share image**, **sync codes** and a **backup file** to move or keep your progress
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
 
Groups are 1-6 for MCU phases, 0 for X-Men, 7 for legacy TV, 8 for Sony and 9 for early films. To change the watch order, move the title in the `ORDER` list. Episode counts for series are in the `EPS` list at the bottom of the file, so if you add a new series, add its episode count there too. To keep a title out of Full saga, add it to the `SAGA_SKIP` list in `js/app.js`.
 
When you change any file, bump the `?v=` number in `index.html` and `sw.js`, and the `CACHE` name at the top of `sw.js`, so browsers load the new version.
 
## Credits
 
Title list, story years and runtimes are based on [MCU Watchlist](https://marvelwatchlist.com/).
 
Unofficial fan project, not affiliated with Marvel, Disney or Sony. All titles belong to their owners.
 
## License
 
MIT, see [LICENSE](LICENSE).
 
 
