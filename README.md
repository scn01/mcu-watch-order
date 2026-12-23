# MCU Watch Order
 
A watch-order tracker for the MCU (plus X-Men, Spider-Man and Fantastic Four) leading up to Avengers: Doomsday. Tick things off as you watch and it saves your progress in the browser.
 
**Live site:** https://scn01.github.io/mcu-watch-order/
 
## What's in it
 
146 films, series and shorts, split into sections: Full saga, Doomsday prep, Essentials, MCU only, X-Men, Legacy Marvel TV (Netflix shows, Agents of S.H.I.E.L.D. etc.), Sony Spider-Man, Fantastic Four, early Marvel films, and shorts & specials.
 
The MCU is in story order. The X-Men, Sony and early films are kept together in blocks, placed just before the MCU film that needs them (e.g. the older Spider-Man films come right before No Way Home). There's also a release order view, filters, search and a hide-watched toggle.

You can unlock badges, share a progress image, sync your progress to another device with a code, and install it on your phone as an app (it works offline too).
 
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
 
Groups are 1-6 for MCU phases, 0 for X-Men, 7 for legacy TV, 8 for Sony and 9 for early films. To change the watch order, move the title in the `ORDER` list at the bottom of the file.
 
## Credits
 
Title list, story years and runtimes are based on [MCU Watchlist](https://marvelwatchlist.com/).
 
Unofficial fan project, not affiliated with Marvel, Disney or Sony. All titles belong to their owners.
 
## License
 
MIT, see [LICENSE](LICENSE).
 
