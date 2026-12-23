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

// saved progress (list of titles)
const KEY = "mcu-watched-v2";
let watched = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  watched = new Set(saved.filter(t => typeof t === "string"));
} catch (e) {}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...watched])); } catch (e) {}
}

try { localStorage.removeItem("mcu-ratings-v1"); } catch (e) {}   // ratings were removed

const state = {mode: "all", order: "story", type: "all", q: "", hide: false};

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
    case "mcu":    return d.phase >= 1 && d.phase <= 6;
    case "xmen":   return d.phase === 0 || isXMen97(d) || d.title === "Deadpool & Wolverine";
    case "legacy": return d.phase === 7;
    case "sony":   return d.phase === 8;
    case "ff":     return isFF(d);
    case "early":  return d.phase === 9;
    case "shorts": return d.type === "special";
  }
  return false;
}

// kept in their own sections, but left out of full saga (nothing else connects to them)
const SAGA_SKIP = ["Madame Web", "Kraven the Hunter", "The New Mutants", "Morbius", "X-Men '97 · Season 1", "X-Men '97 · Season 2"];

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
  if (state.order === "release") {
    list = [...list].sort((a, b) =>
      RANK[a.phase] - RANK[b.phase] || a.rel.localeCompare(b.rel) || a.id - b.id);
  }
  return list;
}

function card(d, n) {
  const done = watched.has(d.title);
  const final = d.title === "Avengers: Doomsday";
  const [catName, cat] = category(d);
  let tags = `<span class="pill ${cat}">${catName}</span>`;
  if (d.ess) tags += `<span class="pill e">Essential</span>`;
  const tip = window.TIPS?.[d.title];
  if (tip) tags += `<span class="pill w">${esc(tip)}</span>`;
  if (final) tags += `<span class="pill d">Final stop</span>`;
  else if (d.doom) tags += `<span class="pill d">Doomsday</span>`;

  return `
    <div class="card${done ? " done" : ""}${final ? " final" : ""}" data-id="${d.id}"
      role="checkbox" tabindex="0" aria-checked="${done}"
      style="--c:var(--k-${cat});animation-delay:${Math.min(n * 18, 500)}ms">
      <div class="num">${String(n).padStart(2, "0")}</div>
      <div>
        <div class="t">${esc(d.title)}</div>
        <div class="meta">${d.rel.slice(0, 4)} · ${TYPES[d.type]} · ${formatTime(d.min)} ${tags}</div>
      </div>
      <div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.5"><path d="M5 12l5 5L20 7"/></svg></div>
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
  $("list").classList.toggle("still", !animate);

  // stats
  const done = list.filter(d => watched.has(d.title)).length;
  const pct = list.length ? Math.round(done / list.length * 100) : 0;
  const minsLeft = list.filter(d => !watched.has(d.title)).reduce((sum, d) => sum + d.min, 0);
  $("ring").style.setProperty("--p", pct);
  $("pct").textContent = pct + "%";
  $("cnt").textContent = `${done} / ${list.length} watched`;
  $("left").textContent = list.length - done;
  $("hrs").textContent = Math.round(minsLeft / 60);

  for (const fn of hooks) fn();

  // up next: first unwatched title in this section
  const next = list.find(d => !watched.has(d.title));
  $("nextTitle").textContent = next ? next.title : "All done!";
  $("next").dataset.id = next ? next.id : "";
}

// lets features.js react to changes and read progress
const hooks = [];
window.MCU = {
  DATA, STORY, byTitle, inSection, getList,
  get watched() { return watched; },
  get mode() { return state.mode; },
  onRender: fn => hooks.push(fn),
  replaceProgress(newWatched) {
    watched = new Set(newWatched);
    save();
    render();
  },
  render
};

function toggle(el) {
  const id = el.dataset.id;
  const title = DATA[+id].title;
  if (watched.has(title)) watched.delete(title);
  else watched.add(title);
  save();
  render(false);
  if (document.activeElement === document.body) {
    $("list").querySelector(`.card[data-id="${id}"]`)?.focus();
  }
}

$("list").addEventListener("click", e => {
  const el = e.target.closest(".card");
  if (el) toggle(el);
});
$("list").addEventListener("keydown", e => {
  const el = e.target.closest(".card");
  if (el && (e.key === " " || e.key === "Enter")) {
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
  if (watched.size && !confirm("Clear all your progress?")) return;
  watched.clear();
  save();
  render();
});

render();
}
