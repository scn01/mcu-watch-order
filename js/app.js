{
const DATA = window.DATA;
const $ = id => document.getElementById(id);

const PHASES = {
  0: "X-Men films", 1: "Phase One", 2: "Phase Two", 3: "Phase Three",
  4: "Phase Four", 5: "Phase Five", 6: "Phase Six",
  7: "Marvel Television · legacy", 8: "Sony's Spider-Man films", 9: "Early Marvel films"
};
// section order for release view
const RANK = {0: 0, 9: 1, 7: 2, 8: 3, 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9};
const TYPES = {film: "Film", tv: "Series", special: "Special"};

// saved progress: finished titles, part-watched series and the date each title was finished
const KEY = "mcu-watched-v2", EKEY = "mcu-eps-v1", HKEY = "mcu-history-v1", NKEY = "mcu-notes-v1";
const EPS = window.EPS || {};
const NOTE_MAX = 500;
let watched = new Set(), eps = {}, history = {}, notes = {};
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  watched = new Set(saved.filter(t => typeof t === "string"));
  eps = JSON.parse(localStorage.getItem(EKEY) || "{}") || {};
  history = JSON.parse(localStorage.getItem(HKEY) || "{}") || {};
  notes = JSON.parse(localStorage.getItem(NKEY) || "{}") || {};
} catch (e) {}
try { localStorage.removeItem("mcu-rewatch-v1"); } catch (e) {}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...watched]));
    localStorage.setItem(EKEY, JSON.stringify(eps));
    localStorage.setItem(HKEY, JSON.stringify(history));
    localStorage.setItem(NKEY, JSON.stringify(notes));
  } catch (e) {}
}

const epCount = d => EPS[d.title] || 0;
const range = n => Array.from({length: n}, (_, i) => i + 1);

// throw away anything odd in saved data (bad episode numbers, unknown titles, wrong formats)
{
  const plain = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const count = t => EPS[t] || 0;
  const cleanEps = {}, cleanHistory = {};
  for (const [t, list] of Object.entries(plain(eps))) {
    if (!Array.isArray(list) || !count(t) || watched.has(t)) continue;
    const ok = [...new Set(list.filter(k => Number.isInteger(k) && k >= 1 && k <= count(t)))].sort((a, b) => a - b);
    if (ok.length === count(t)) watched.add(t);
    else if (ok.length) cleanEps[t] = ok;
  }
  for (const [t, time] of Object.entries(plain(history))) {
    if (watched.has(t) && Number.isFinite(time) && time > 0) cleanHistory[t] = time;
  }
  eps = cleanEps;
  history = cleanHistory;
  notes = cleanNotes(notes);
}

// personal notes: any title, plain text, up to NOTE_MAX characters
function cleanNotes(obj) {
  const out = {}, known = new Set(DATA.map(d => d.title));
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [t, text] of Object.entries(obj)) {
      if (known.has(t) && typeof text === "string" && text.trim()) out[t] = text.trim().slice(0, NOTE_MAX);
    }
  }
  return out;
}

// how much of a title is watched, from 0 to 1
function progress(d) {
  if (watched.has(d.title)) return 1;
  const n = epCount(d);
  return n && eps[d.title] ? eps[d.title].length / n : 0;
}

function setWatched(title, on) {
  if (on) { watched.add(title); history[title] = history[title] || Date.now(); }
  else { watched.delete(title); delete history[title]; }
  delete eps[title];
}

try { localStorage.removeItem("mcu-ratings-v1"); } catch (e) {}   // ratings were removed

const state = {mode: "all", order: "story", rel: "grouped", type: "all", q: "", hide: false};

function esc(s) {
  return s.replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
}

function formatTime(m) {
  if (m < 60) return m + "m";
  const h = Math.floor(m / 60), rest = m % 60;
  return rest ? `${h}h ${rest}m` : `${h}h`;
}

// everything in watch order (anything not in ORDER goes before the last title)
const byTitle = new Map(DATA.map(d => [d.title, d]));
const STORY = window.ORDER.map(t => byTitle.get(t)).filter(Boolean);
const missing = DATA.filter(d => !STORY.includes(d));
STORY.splice(STORY.length - 1, 0, ...missing);

const isFF = d => d.title.includes("Fantastic Four");
const isXMen97 = d => d.title.startsWith("X-Men '97");

function category(d) {
  if (isFF(d)) return ["Fantastic Four", "f"];
  if (d.phase === 0 || isXMen97(d)) return ["X-Men", "b"];
  if (d.phase === 7) return ["Legacy TV", "l"];
  if (d.phase === 8) return ["Sony Spider-Man", "s"];
  if (d.phase === 9) return ["Early Marvel", "r"];
  return ["MCU", "m"];
}

function inSection(d, mode = state.mode) {
  switch (mode) {
    case "all":    // no legacy tv, shorts or early films, apart from the exceptions below
      if (d.type === "special") return SAGA_SPECIALS.includes(d.title);
      if (d.phase === 7) return NETFLIX_DD.includes(d.title);
      if (SAGA_SKIP.includes(d.title)) return false;
      return d.phase !== 9 || isFF(d) || CAMEO_FILMS.includes(d.title);
    case "doom":   return d.doom;
    case "ess":    return d.ess;
    case "mcu":    return d.phase >= 1 && d.phase <= 6 && !isXMen97(d) && (!ANIMATED.includes(d.title) || MCU_ANIMATED.includes(d.title));
    case "xmen":   return d.phase === 0 || isXMen97(d) || d.title === "Deadpool & Wolverine";
    case "legacy": return d.phase === 7;
    case "sony":   return d.phase === 8;
    case "ff":     return isFF(d);
    case "early":  return d.phase === 9;
    case "shorts": return d.type === "special";
    case "anim":   return ANIMATED.includes(d.title);
  }
  return false;
}

// animated titles are left out of the MCU section, apart from any listed here
const MCU_ANIMATED = [];

// animated side stories: their own section, and none are needed for the main story
const ANIMATED = ["What If...? · Season 1", "What If...? · Season 2", "What If...? · Season 3",
  "Your Friendly Neighborhood Spider-Man", "Eyes of Wakanda", "Marvel Zombies",
  "X-Men '97 · Season 1", "X-Men '97 · Season 2", "I Am Groot · Season 1", "I Am Groot · Season 2",
  // coming soon (they join on release day)
  "Your Friendly Neighborhood Spider-Man · Season 2", "X-Men '97 · Season 3", "Marvel Zombies: The Winter Soldier"];

// kept in their own sections, but left out of full saga (nothing else connects to them)
const SAGA_SKIP = ["Madame Web", "Spider-Noir", "Spider-Man: Into the Spider-Verse", "Spider-Man: Across the Spider-Verse", "Spider-Man: Beyond the Spider-Verse", "Kraven the Hunter", "The New Mutants", "Morbius", ...ANIMATED];

// the only shorts/specials in full saga: later titles pick up from them
const SAGA_SPECIALS = ["All Hail the King", "The Guardians of the Galaxy Holiday Special", "The Punisher: One Last Kill"];

// early films whose characters cameo in deadpool & wolverine (full saga puts them just before it)
const CAMEO_FILMS = ["Blade", "Daredevil (2003)", "Elektra"];

// in full saga, netflix daredevil + defenders go as one block right before born again
const NETFLIX_DD = ["Daredevil · Season 1", "Daredevil · Season 2", "The Defenders", "Daredevil · Season 3"];

function moveBefore(list, titles, anchor) {
  const block = titles.map(t => byTitle.get(t)).filter(Boolean);
  list = list.filter(d => !block.includes(d));
  const at = list.findIndex(d => d.title === anchor);
  list.splice(at < 0 ? list.length - 1 : at, 0, ...block);
  return list;
}

function getList(mode = state.mode) {
  let list = STORY.filter(d => inSection(d, mode));
  if (mode === "all") {
    list = moveBefore(list, NETFLIX_DD, "Daredevil: Born Again · Season 1");
    list = moveBefore(list, CAMEO_FILMS, "Fantastic Four (2005)");
  }
  if (state.order === "release" && state.rel === "all") {
    // everything in one list by release date (titles out the same month keep their story order)
    list = [...list].sort((a, b) => a.rel.localeCompare(b.rel));
  } else if (state.order === "release") {
    list = [...list].sort((a, b) =>
      RANK[a.phase] - RANK[b.phase] || a.rel.localeCompare(b.rel) || a.id - b.id);
  }
  return list;
}

function episodes(d) {
  const n = epCount(d);
  if (!n) return "";
  const seen = watched.has(d.title) ? range(n) : (eps[d.title] || []);
  const open = openEps.has(d.title);
  let html = `<button type="button" class="eps-toggle" data-eps aria-expanded="${open}">Episodes <span>${seen.length}/${n}</span><i aria-hidden="true">▾</i></button>`;
  if (open) {
    html += `<div class="eps" role="group" aria-label="${esc(d.title)} episodes">` + range(n).map(k =>
      `<button type="button" class="ep${seen.includes(k) ? " on" : ""}" data-ep="${k}" aria-pressed="${seen.includes(k)}">${k}</button>`).join("") + "</div>" +
      `<div class="ep-all"><button type="button" data-all="1">Tick all</button><button type="button" data-all="0">Clear</button></div>`;
  }
  return html;
}

function noteButton(d) {
  const text = notes[d.title];
  if (!text) return `<button type="button" class="note-btn" data-note>✎ Add note</button>`;
  return `<button type="button" class="note-btn has" data-note aria-label="Edit your note on ${esc(d.title)}: ${esc(text)}"><i aria-hidden="true">✎</i><span>${esc(text)}</span></button>`;
}

function card(d, n) {
  const done = watched.has(d.title);
  const p = progress(d), part = p > 0 && p < 1;
  const final = d.title === "Avengers: Doomsday";
  const [catName, cat] = category(d);
  let tags = `<span class="pill ${cat}">${catName}</span>`;
  if (d.ess) tags += `<span class="pill e">Essential</span>`;
  const tip = window.TIPS?.[d.title];
  if (tip) tags += `<span class="pill w">${esc(tip)}</span>`;
  if (final) tags += `<span class="pill d">Final stop</span>`;
  else if (d.doom) tags += `<span class="pill d">Doomsday</span>`;

  return `
    <div class="card${done ? " done" : ""}${part ? " part" : ""}${final ? " final" : ""}" data-id="${d.id}"
      role="checkbox" tabindex="0" aria-checked="${done ? "true" : part ? "mixed" : "false"}"
      style="--c:var(--k-${cat});--pp:${Math.round(p * 100)}%;animation-delay:${Math.min(n * 18, 500)}ms">
      <div class="num">${String(n).padStart(2, "0")}</div>
      <div>
        <div class="t">${esc(d.title)}</div>
        <div class="meta">${d.rel.slice(0, 4)} · ${TYPES[d.type]} · ${formatTime(d.min)} ${tags}</div>
        ${episodes(d)}
        ${noteButton(d)}
      </div>
      <div class="tick">${part ? `<b>${eps[d.title].length}/${epCount(d)}</b>` : ""}<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.5"><path d="M5 12l5 5L20 7"/></svg></div>
    </div>`;
}

function render(animate = true) {
  const list = getList();
  const shown = list.filter(d =>
    (state.type === "all" || d.type === state.type) &&
    (!state.q || d.title.toLowerCase().includes(state.q)) &&
    !(state.hide && watched.has(d.title)));

  let html = "";
  if (!shown.length) {
    html = `<p class="empty">Nothing here. Try another filter.</p>`;
  } else if (state.order === "story") {
    html = `<div class="phase" style="--c:var(--red)"><h2>Story order</h2><hr><small>the order to watch</small></div>`;
    html += `<div class="grid">${shown.map(d => card(d, list.indexOf(d) + 1)).join("")}</div>`;
  } else if (state.rel === "all") {
    // all together: one list, with a heading for each year
    let lastYear = null;
    for (const d of shown) {
      const year = d.rel.slice(0, 4);
      if (year !== lastYear) {
        if (lastYear !== null) html += "</div>";
        html += `<div class="phase" style="--c:var(--red)"><h2>${year}</h2><hr></div><div class="grid">`;
        lastYear = year;
      }
      html += card(d, list.indexOf(d) + 1);
    }
    html += "</div>";
  } else {
    let lastPhase = null;
    for (const d of shown) {
      if (d.phase !== lastPhase) {
        if (lastPhase !== null) html += "</div>";
        html += `<div class="phase" style="--c:var(--p${d.phase})"><h2>${PHASES[d.phase]}</h2><hr></div><div class="grid">`;
        lastPhase = d.phase;
      }
      html += card(d, list.indexOf(d) + 1);
    }
    html += "</div>";
  }
  $("list").innerHTML = html;
  $("relView").hidden = state.order !== "release";   // the layout switch only matters in release order
  $("list").classList.toggle("still", !animate);

  // stats (part-watched series count for their share of episodes)
  const done = list.filter(d => watched.has(d.title)).length;
  const share = list.reduce((sum, d) => sum + progress(d), 0);
  const pct = list.length ? Math.floor(share / list.length * 100) : 0;
  const minsLeft = list.reduce((sum, d) => sum + (1 - progress(d)) * d.min, 0);
  $("ring").style.setProperty("--p", pct);
  $("pct").textContent = pct + "%";
  $("cnt").textContent = `${done} / ${list.length} watched`;
  $("left").textContent = list.length - done;
  $("hrs").textContent = Math.round(minsLeft / 60);

  for (const fn of hooks) fn();

  // up next: first title in this section not finished yet
  const next = list.find(d => !watched.has(d.title));
  const nextEp = next && eps[next.title] ? range(epCount(next)).find(k => !eps[next.title].includes(k)) : 0;
  $("nextTitle").textContent = next ? next.title + (nextEp ? ` · Ep ${nextEp}` : "") : "All done!";
  $("next").dataset.id = next ? next.id : "";
}

// lets features.js react to changes and read progress
const hooks = [];
window.MCU = {
  DATA, STORY, byTitle, inSection, getList, category, progress, epCount, formatTime,
  get watched() { return watched; },
  get eps() { return eps; },
  get history() { return history; },
  get notes() { return notes; },
  NOTE_MAX,
  onNote: fn => { hooks.note = fn; },
  // save or delete a note, then put focus back on that card's note button
  setNote(title, text) {
    text = (text || "").trim().slice(0, NOTE_MAX);
    if (text) notes[title] = text;
    else delete notes[title];
    save();
    render(false);
    const d = DATA.find(x => x.title === title);
    $("list").querySelector(`.card[data-id="${d.id}"] [data-note]`)?.focus();
  },
  get mode() { return state.mode; },
  onRender: fn => hooks.push(fn),
  replaceProgress(newWatched, newEps = {}, newHistory = null, newNotes = null) {
    watched = new Set(newWatched);
    eps = {};
    for (const [t, list] of Object.entries(newEps || {})) if (!watched.has(t) && EPS[t]) eps[t] = list;   // a finished season needs no episode list
    const old = history;
    history = newHistory || {};
    for (const t of watched) if (!history[t] && old[t]) history[t] = old[t];   // keep dates we already had
    for (const t of Object.keys(history)) if (!watched.has(t)) delete history[t];
    if (newNotes) notes = cleanNotes(newNotes);   // no notes given (sync codes): keep the ones we had
    save();
    render();
  },
  // set the date a finished title was watched (for titles ticked before dates were saved)
  setDate(title, time) {
    if (!watched.has(title)) return;
    history[title] = time;
    save();
  },
  render
};

const openEps = new Set();   // series whose episode list is open

// re-render, then put focus back where it was
function redraw(id, selector) {
  save();
  render(false);
  if (document.activeElement === document.body || selector) {
    const c = $("list").querySelector(`.card[data-id="${id}"]`);
    (selector && c?.querySelector(selector) || c)?.focus();
  }
}

function toggle(el) {
  const id = el.dataset.id, title = DATA[+id].title;
  setWatched(title, !watched.has(title));   // ticks or unticks every episode too
  redraw(id);
}

function toggleEp(el, k) {
  const id = el.dataset.id, d = DATA[+id], n = epCount(d);
  let seen = watched.has(d.title) ? range(n) : (eps[d.title] || []);
  seen = seen.includes(k) ? seen.filter(x => x !== k) : [...seen, k].sort((a, b) => a - b);
  if (seen.length === n) setWatched(d.title, true);
  else {
    if (watched.has(d.title)) setWatched(d.title, false);
    if (seen.length) eps[d.title] = seen;
    else delete eps[d.title];
  }
  redraw(id, `.ep[data-ep="${k}"]`);
}

$("list").addEventListener("click", e => {
  const el = e.target.closest(".card");
  if (!el) return;
  if (e.target.closest("[data-eps]")) {
    const title = DATA[+el.dataset.id].title;
    openEps.has(title) ? openEps.delete(title) : openEps.add(title);
    render(false);
    $("list").querySelector(`.card[data-id="${el.dataset.id}"] [data-eps]`)?.focus();
    return;
  }
  const ep = e.target.closest("[data-ep]");
  if (ep) return toggleEp(el, +ep.dataset.ep);
  const all = e.target.closest("[data-all]");
  if (all) {
    const on = all.dataset.all === "1", title = DATA[+el.dataset.id].title;
    if (on ? !watched.has(title) : (watched.has(title) || eps[title])) setWatched(title, on);
    return redraw(el.dataset.id, `[data-all="${all.dataset.all}"]`);
  }
  if (e.target.closest(".ep-all")) return;
  if (e.target.closest("[data-note]")) return hooks.note?.(DATA[+el.dataset.id]);
  if (e.target.closest(".eps")) return;   // gap between episode buttons
  toggle(el);
});
$("list").addEventListener("keydown", e => {
  const el = e.target.closest(".card");
  if (el && e.target === el && (e.key === " " || e.key === "Enter")) {
    e.preventDefault();
    toggle(el);
  }
});

// jump to the next title in the list
$("next").addEventListener("click", () => {
  const id = $("next").dataset.id;
  if (!id) return;
  if (state.hide || state.q || state.type !== "all") {   // make sure it's visible
    state.hide = false; state.q = ""; state.type = "all";
    $("hide").checked = false; $("q").value = "";
    for (const b of $("type").children) b.classList.toggle("on", b.dataset.v === "all");
    render();
  }
  const el = $("list").querySelector(`.card[data-id="${id}"]`);
  if (!el) return;
  el.scrollIntoView({behavior: "smooth", block: "center"});
  el.classList.add("flash");
  setTimeout(() => el.classList.remove("flash"), 1600);
});

// button groups
function buttonGroup(id, key) {
  $(id).addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    for (const b of $(id).children) b.classList.toggle("on", b === btn);
    state[key] = btn.dataset.v || btn.dataset.mode;
    render();
  });
}
buttonGroup("order", "order");
buttonGroup("relView", "rel");
buttonGroup("type", "type");
buttonGroup("paths", "mode");

$("q").addEventListener("input", e => {
  state.q = e.target.value.trim().toLowerCase();
  render();
});
$("hide").addEventListener("change", e => {
  state.hide = e.target.checked;
  render(false);
});
$("reset").addEventListener("click", () => {
  if ((watched.size || Object.keys(eps).length) && !confirm("Clear all your progress?")) return;
  watched.clear();
  eps = {};
  history = {};
  notes = {};
  save();
  render();
});

render();
}
