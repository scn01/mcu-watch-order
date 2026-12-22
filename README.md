# MCU Watch Order

An interactive watch-order tracker for the Marvel Cinematic Universe and the films and shows around it, built up to **Avengers: Doomsday**.

Pick a path, tick titles off as you watch them, and your progress saves in your browser.

## Features

- **146 titles**, covering:
  - every MCU film, series, short and special
  - the Fox X-Men films and the Fantastic Four films
  - Sony's Spider-Man films
  - legacy Marvel TV: the Netflix shows, Agents of S.H.I.E.L.D. and more
  - the early Blade, Daredevil and Elektra films
- **A watch order that makes sense.** The MCU runs in its story timeline. The X-Men, Spider-Man and early Marvel films each stay together as a block, placed just before the MCU title that needs them.
- **Ten paths:**

  | Path | What's in it |
  |---|---|
  | Full saga | The whole MCU, plus the X-Men, Spider-Man and Fantastic Four films |
  | Doomsday prep | Everything you need before Avengers: Doomsday |
  | Essentials only | The must-watch core |
  | MCU | Marvel Studios titles only |
  | X-Men films | The Fox films, X-Men '97 and Deadpool & Wolverine |
  | Legacy Marvel TV | The older Marvel shows, one entry per season |
  | Sony Spider-Man | Sony's own Spider-Man films |
  | Fantastic Four | All four Fantastic Four films |
  | Early Marvel films | Blade, Daredevil, Elektra and the older Fantastic Four films |
  | Shorts & specials | The One-Shots, I Am Groot, Team Thor and more |

- **Story order or release order.** You can also filter by films, series or shorts, search by title, and hide what you've watched.
- **Progress tracking.** A progress ring shows how much you've watched, how many titles are left and roughly how many hours. Everything is saved in your browser.
- Works on desktop and mobile, with keyboard support.

## Running it

No build step and nothing to install. Every file is plain HTML, CSS and JavaScript.

1. Download or clone this repo.
2. Open a terminal in the project folder and start a local server:

   ```
   py -m http.server 8000
   ```

   On macOS or Linux, use `python3 -m http.server 8000`.
3. Go to `http://localhost:8000`.

You can also open `index.html` directly, or use the VS Code **Live Server** extension. The fonts load from Google Fonts, so they need an internet connection; everything else works offline.

## Project structure

```
mcu-watch-order/
├── index.html      page layout
├── favicon.svg     tab logo
├── css/style.css   styling
└── js/
    ├── data.js     every title, and the watch order
    ├── app.js      paths, filters, cards and progress
    └── stars.js    animated starfield background
```

## Editing the list

All the content lives in `js/data.js`.

**Adding or fixing a title:** each title is one row in `DATA`:

```js
["Spider-Man: Brand New Day","2026-07","film",6,130,1,1],
//  title                     release   type  group mins essential doomsday
```

- **type:** `film`, `tv` or `special`.
- **group:**
  - `1`–`6` are MCU phases.
  - `0` is the Fox X-Men films.
  - `7` is legacy Marvel TV.
  - `8` is Sony Spider-Man.
  - `9` is the early Marvel films.
- **essential** and **doomsday:** `1` for yes, `0` for no. They control whether the title shows in Essentials only and Doomsday prep.

**Changing the watch order:** move a title's line in the `ORDER` list at the bottom of `data.js`. Every title in `DATA` must also appear in `ORDER`.

Progress is saved by title, so renaming a title resets its tick. If you split a show into seasons, add it to `RENAMED` so saved progress carries over.

## Credits

- Title list, story years and runtimes are based on [MCU Watchlist](https://marvelwatchlist.com/).
- Watch order, sections, design and code by Ishan Fernandes.

## Disclaimer

This is an unofficial fan-made project. It is not affiliated with, endorsed by or sponsored by Marvel, Disney, Sony or 20th Century Studios. All film and series titles are trademarks of their respective owners. No official artwork or logos are used.

## License

The code is released under the [MIT License](LICENSE).
