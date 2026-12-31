// badges, sync codes, share image and install button
{
const app = window.MCU;
const $ = id => document.getElementById(id);
const has = t => app.watched.has(t);
const titles = mode => app.getList(mode).map(d => d.title);
const allOf = list => list.length > 0 && list.every(has);
const prog = d => app.progress(d);
const pctOf = list => list.length ? Math.floor(list.reduce((s, d) => s + prog(d), 0) / list.length * 100) : 0;

// ---------- toast ----------
let toastTimer;
function toast(html, isBadge = false) {
  const el = $("toast");
  el.innerHTML = html;
  el.dataset.badge = isBadge ? "1" : "";
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

// ---------- badges ----------
const spiderFilms = app.DATA.filter(d => d.type === "film" && d.title.includes("Spider-Man") && !d.title.includes("Verse")).map(d => d.title);
const infinitySaga = app.DATA.filter(d => d.phase >= 1 && d.phase <= 3 && d.type === "film").map(d => d.title);
const daredevil = ["Daredevil · Season 1", "Daredevil · Season 2", "Daredevil · Season 3",
                   "Daredevil: Born Again · Season 1", "Daredevil: Born Again · Season 2"];

const ironMan = ["Iron Man", "Iron Man 2", "Iron Man 3"];
const thorFilms = ["Thor", "Thor: The Dark World", "Thor: Ragnarok", "Thor: Love and Thunder"];
const capFilms = ["Captain America: The First Avenger", "Captain America: The Winter Soldier",
                  "Captain America: Civil War", "Captain America: Brave New World"];
const guardians = ["Guardians of the Galaxy", "Guardians of the Galaxy Vol. 2",
                   "The Guardians of the Galaxy Holiday Special", "Guardians of the Galaxy Vol. 3"];
const shield = app.DATA.filter(d => d.title.startsWith("Agents of S.H.I.E.L.D. · Season")).map(d => d.title);

// each badge: what you need to tick, and how far along you are
const count = list => [list.filter(has).length, list.length];

// hours watched: finished titles, plus the ticked share of series you're partway through
function hoursWatched() {
  let min = 0;
  for (const d of app.DATA) {
    if (app.watched.has(d.title)) min += d.min;
    else {
      const n = app.epCount(d), seen = (app.eps[d.title] || []).length;
      if (n && seen) min += d.min * seen / n;
    }
  }
  return Math.floor(min / 60);
}
// the day each title was ticked, as a calendar day on this device
function tickDays() {
  const days = {};
  for (const [title, time] of Object.entries(app.history)) {
    const t = new Date(time);
    if (isNaN(t)) continue;
    const day = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5;
    (days[day] = days[day] || []).push(title);
  }
  return days;
}
// most films ticked on a single day
function bestFilmDay() {
  return Math.max(0, ...Object.values(tickDays()).map(list =>
    list.filter(t => app.byTitle.get(t)?.type === "film").length));
}
// longest run of days in a row with at least one title ticked
function longestStreak() {
  const days = Object.keys(tickDays()).map(Number).sort((a, b) => a - b);
  let best = 0, run = 0;
  days.forEach((d, i) => { run = i && d === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}

const BADGES = [
  {id: "first",    icon: "1",  name: "Day One",
   how: () => "Tick any title in the list.",                                   progress: () => [Math.min(app.watched.size, 1), 1]},
  {id: "assemble", icon: "A",  name: "Assembled",
   how: () => "Tick The Avengers (2012).",                                     progress: () => count(["The Avengers"])},
  {id: "ironman",  icon: "IM", name: "I Am Iron Man",
   how: () => "Tick all three Iron Man films.",                                progress: () => count(ironMan)},
  {id: "worthy",   icon: "T",  name: "Worthy",
   how: () => "Tick all four Thor films.",                                     progress: () => count(thorFilms)},
  {id: "cap",      icon: "CA", name: "First Avenger",
   how: () => "Tick all four Captain America films, from The First Avenger to Brave New World.", progress: () => count(capFilms)},
  {id: "groot",    icon: "G",  name: "I Am Groot",
   how: () => "Tick all three Guardians of the Galaxy films and the Holiday Special.", progress: () => count(guardians)},
  {id: "infinity", icon: "∞",  name: "Infinity Saga",
   how: () => `Tick all ${infinitySaga.length} films from Phase One to Three, Iron Man to Far From Home.`, progress: () => count(infinitySaga)},
  {id: "spider",   icon: "SM", name: "Web-slinger",
   how: () => `Tick all ${spiderFilms.length} live-action Spider-Man films.`,  progress: () => count(spiderFilms)},
  {id: "mutant",   icon: "X",  name: "Mutant",
   how: () => `Tick everything in the X-Men films section (${titles("xmen").length} titles).`, progress: () => count(titles("xmen"))},
  {id: "ff",       icon: "4",  name: "Fantastic",
   how: () => `Tick all ${titles("ff").length} Fantastic Four films.`,         progress: () => count(titles("ff"))},
  {id: "dd",       icon: "DD", name: "Man Without Fear",
   how: () => "Tick Daredevil Seasons 1–3 and Born Again Seasons 1–2.",        progress: () => count(daredevil)},
  {id: "shield",   icon: "S",  name: "Agent of S.H.I.E.L.D.",
   how: () => `Tick all ${shield.length} seasons of Agents of S.H.I.E.L.D.`,  progress: () => count(shield)},
  {id: "watcher",  icon: "W",  name: "The Watcher",
   how: () => `Tick everything in What If & more (${titles("anim").length} titles).`, progress: () => count(titles("anim"))},
  {id: "shorts",   icon: "BS", name: "Bite-Sized",
   how: () => `Tick every short and special (${titles("shorts").length} titles).`, progress: () => count(titles("shorts"))},
  {id: "movies",   icon: "3",  name: "Movie Marathon",
   how: () => "Tick 3 or more films on the same day.",                         progress: () => [Math.min(bestFilmDay(), 3), 3]},
  {id: "roll",     icon: "7",  name: "On a Roll",
   how: () => "Tick something 7 days in a row.",                               progress: () => [Math.min(longestStreak(), 7), 7]},
  {id: "fifty",    icon: "50", name: "Marathoner",
   how: () => "Tick 50 titles, from any section.",                             progress: () => [Math.min(app.watched.size, 50), 50]},
  {id: "hours",    icon: "100", name: "100 Hours",
   how: () => "Watch 100 hours in total. Episodes you've ticked count too.",   progress: () => [Math.min(hoursWatched(), 100), 100]},
  {id: "critic",   icon: "✎",  name: "Critic",
   how: () => "Write notes on 10 titles.",                                     progress: () => [Math.min(Object.keys(app.notes).length, 10), 10]},
  {id: "doom",     icon: "D",  name: "Ready for Doom",
   how: () => `Tick everything in Doomsday prep (${titles("doom").length} titles).`, progress: () => count(titles("doom"))},
  {id: "all",      icon: "★",  name: "Completionist",
   how: () => `Tick everything in the Full saga (${titles("all").length} titles).`, progress: () => count(titles("all"))},
];
for (const b of BADGES) b.test = () => { const [have, need] = b.progress(); return have >= need; };

let earned = new Set(BADGES.filter(b => b.test()).map(b => b.id));

function drawBadges() {
  $("badges").innerHTML = BADGES.map(b => {
    const got = earned.has(b.id);
    const [have, need] = b.progress();
    const pct = Math.round(have / need * 100);
    return `<li class="badge-item${got ? " got" : ""}">
      <span class="badge-icon" aria-hidden="true">${b.icon}</span>
      <div class="badge-info">
        <div class="badge-top"><b>${b.name}</b>${got ? '<span class="badge-done">Unlocked</span>' : ""}</div>
        <p>${b.how()}</p>
        <div class="badge-progress"><i class="badge-bar"><i style="width:${pct}%"></i></i><span>${have} / ${need}</span></div>
      </div>
    </li>`;
  }).join("");
  $("badgeCount").textContent = `${earned.size}/${BADGES.length}`;
  $("drawerCount").textContent = `${earned.size} of ${BADGES.length} unlocked`;
}

// side drawers: badges slide in from the right, progress from the left
const drawers = {
  badges:   {box: "badgeDrawer", btn: "badgeBtn", close: "closeDrawer"},
  progress: {box: "progDrawer",  btn: "menuBtn",  close: "closeProg"},
};
let drawerOpener = null;
const wide = matchMedia("(min-width: 1100px)");
const SIDE_KEY = "mcu-sidebar-closed";
let sideClosed = false;
try { sideClosed = localStorage.getItem(SIDE_KEY) === "1"; } catch (e) {}

// on desktop the sidebar sits beside the page; ✕ tucks it away and ☰ brings it back
function setSide(closed) {
  sideClosed = closed;
  try { localStorage.setItem(SIDE_KEY, closed ? "1" : "0"); } catch (e) {}
  syncWide();
  if (wide.matches) (closed ? $("menuBtn") : $("closeProg")).focus();
}
function syncWide() {
  document.body.classList.toggle("side-closed", wide.matches && sideClosed);
  const shown = wide.matches ? !sideClosed : $("progDrawer").classList.contains("open");
  $("progDrawer").setAttribute("aria-hidden", String(!shown));
  $("menuBtn").setAttribute("aria-expanded", String(shown));
  if (wide.matches && $("progDrawer").classList.contains("open")) setDrawer(false);
}
wide.addEventListener("change", syncWide);

function setDrawer(open, name = "badges") {
  if (name === "progress" && wide.matches) { if (open) setSide(false); return; }
  if (!open) {
    const shown = Object.values(drawers).filter(d => $(d.box).classList.contains("open"));
    if (!shown.length) return;
    for (const d of shown) {
      $(d.box).classList.remove("open");
      $(d.box).setAttribute("aria-hidden", "true");
      $(d.btn).setAttribute("aria-expanded", "false");
    }
    document.body.classList.remove("drawer-open");
    (drawerOpener || $(shown[0].btn)).focus();
    drawerOpener = null;
    return;
  }
  const d = drawers[name];
  for (const other of Object.values(drawers)) if (other !== d) {
    $(other.box).classList.remove("open");
    $(other.box).setAttribute("aria-hidden", "true");
    $(other.btn).setAttribute("aria-expanded", "false");
  }
  if (!document.body.classList.contains("drawer-open")) drawerOpener = document.activeElement;
  $(d.box).classList.add("open");
  $(d.box).setAttribute("aria-hidden", "false");
  $(d.btn).setAttribute("aria-expanded", "true");
  document.body.classList.add("drawer-open");
  $(d.close).focus();
}
for (const [name, d] of Object.entries(drawers)) {
  $(d.btn).addEventListener("click", () => setDrawer(true, name));
  $(d.close).addEventListener("click", () => name === "progress" && wide.matches ? setSide(true) : setDrawer(false));
}
$("drawerBackdrop").addEventListener("click", () => setDrawer(false));
// ---------- section dropdown under the title ----------
function setMenu(open) {
  if ($("secMenu").hidden === !open) return;
  $("secMenu").hidden = !open;
  $("secBtn").setAttribute("aria-expanded", String(open));
  if (open) ($("secMenu").querySelector("[aria-selected=true]") || $("secMenu").querySelector("[role=option]")).focus();
}
$("secBtn").addEventListener("click", () => setMenu($("secMenu").hidden));
$("secMenu").addEventListener("click", e => {
  const o = e.target.closest("[data-go]");
  if (!o) return;
  setMenu(false);
  document.querySelector(`#paths [data-mode="${o.dataset.go}"]`).click();
  $("secBtn").focus();
});
$("secMenu").addEventListener("keydown", e => {
  const opts = [...$("secMenu").querySelectorAll("[role=option]")];
  const i = opts.indexOf(document.activeElement);
  if (e.key === "ArrowDown") { e.preventDefault(); opts[Math.min(i + 1, opts.length - 1)].focus(); }
  if (e.key === "ArrowUp")   { e.preventDefault(); opts[Math.max(i - 1, 0)].focus(); }
  if (e.key === "Home")      { e.preventDefault(); opts[0].focus(); }
  if (e.key === "End")       { e.preventDefault(); opts[opts.length - 1].focus(); }
  if (e.key === "Tab") setMenu(false);
});
document.addEventListener("click", e => { if (!$("secPick").contains(e.target)) setMenu(false); });
$("toast").addEventListener("click", () => { if ($("toast").dataset.badge) setDrawer(true, "badges"); });

// tapping the ring also opens the progress drawer
$("ring").addEventListener("click", () => setDrawer(true, "progress"));
$("sideBrand").addEventListener("click", () => setDrawer(false));
$("ring").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDrawer(true, "progress"); }
});

// ---------- progress for every section ----------
const SECTIONS = [...document.querySelectorAll("#paths [data-mode]")].map(b => ({mode: b.dataset.mode, name: b.textContent.trim()}));

function drawProgress() {
  $("secs").innerHTML = SECTIONS.map(s => {
    const list = app.getList(s.mode);
    const done = list.filter(d => has(d.title)).length;
    const pct = pctOf(list);
    const hrs = Math.round(list.reduce((t, d) => t + (1 - prog(d)) * d.min, 0) / 60);
    const current = s.mode === app.mode;
    return `<li><button type="button" class="sec${current ? " on" : ""}${done === list.length ? " full" : ""}" data-go="${s.mode}">
      <div class="sec-top"><b>${s.name}</b><span>${pct}%</span></div>
      <i class="badge-bar"><i style="width:${pct}%"></i></i>
      <small>${done} / ${list.length} watched · ${done === list.length ? "Complete!" : hrs + "h left"}${current ? " · Viewing" : ""}</small>
    </button></li>`;
  }).join("");
  const all = new Set(SECTIONS.flatMap(s => app.getList(s.mode).map(d => d.title)));
  const seen = [...all].filter(has).length;
  $("progSum").textContent = `${seen} of ${all.size} titles watched`;
  $("secName").textContent = SECTIONS.find(s => s.mode === app.mode).name;
  $("secMenu").innerHTML = SECTIONS.map(s => {
    const list = app.getList(s.mode);
    const pct = pctOf(list);
    const on = s.mode === app.mode;
    return `<li><button type="button" role="option" aria-selected="${on}" data-go="${s.mode}"${on ? ' class="on"' : ""}><span>${s.name}</span><small>${pct}%</small></button></li>`;
  }).join("");
}
$("secs").addEventListener("click", e => {
  const b = e.target.closest("[data-go]");
  if (!b) return;
  setDrawer(false);
  document.querySelector(`#paths [data-mode="${b.dataset.go}"]`).click();
  document.querySelector(".bar").scrollIntoView({behavior: "smooth", block: "start"});
});
app.onRender(drawProgress);
drawProgress();
syncWide();

// re-check badges after anything that can change them (ticks, notes, watch dates)
function checkBadges() {
  const now = new Set(BADGES.filter(b => b.test()).map(b => b.id));
  const fresh = BADGES.filter(b => now.has(b.id) && !earned.has(b.id));
  earned = now;
  drawBadges();
  if (fresh.length) {
    const b = fresh[fresh.length - 1];
    toast(`<b>Badge unlocked: ${b.name}</b><span>Tap to see all your badges</span>`, true);
    burst();
  }
}
app.onRender(checkBadges);

// little confetti burst when a badge unlocks
function burst() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ff2d46", "#a66bff", "#ffc23d", "#4dff9a", "#fff"];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement("i");
    p.className = "confetti";
    p.style.left = 50 + (Math.random() - 0.5) * 30 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.setProperty("--x", (Math.random() - 0.5) * 60 + "vw");
    p.style.setProperty("--r", Math.random() * 720 + "deg");
    p.style.animationDelay = Math.random() * 0.2 + "s";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1800);
  }
}

// keep <html> locked whenever <body> is (for browsers without :has support)
new MutationObserver(() => {
  const b = document.body.classList;
  document.documentElement.classList.toggle("locked", b.contains("panel-open") || b.contains("drawer-open"));
}).observe(document.body, {attributes: true, attributeFilter: ["class"]});

// ---------- panels (sync + share) ----------
let opener = null;
function openPanel(id) {
  opener = document.activeElement;
  $(id).hidden = false;
  document.body.classList.add("panel-open");
  $(id).querySelector("button, textarea")?.focus();
}
function closePanels() {
  if (!document.body.classList.contains("panel-open")) return;
  for (const p of document.querySelectorAll(".panel")) p.hidden = true;
  document.body.classList.remove("panel-open");
  opener?.focus();
}
for (const btn of document.querySelectorAll("[data-close]")) btn.addEventListener("click", closePanels);
for (const p of document.querySelectorAll(".panel")) p.addEventListener("click", e => { if (e.target === p) closePanels(); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!$("secMenu").hidden) { setMenu(false); $("secBtn").focus(); return; }
  closePanels(); setDrawer(false);
});

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select();
    document.execCommand("copy"); t.remove();
  }
  const old = btn.textContent;
  btn.textContent = "Copied!";
  setTimeout(() => btn.textContent = old, 1500);
}

// ---------- sync codes ----------
// code = "MCU1-" + base64 of {n: list size, w: watched titles as a bit list,
//   e: part-watched series "index:1.2.3", h: finish dates "index:day"} (numbers in base 36)
const DAY = 864e5;
// dates travel as "days since 1970" for the local calendar date, so they never shift a day between time zones
const localDay = t => { const x = new Date(t); return Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / DAY); };
const fromLocalDay = n => { const x = new Date(n * DAY); return new Date(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 12).getTime(); };
function makeCode() {
  const bits = new Uint8Array(Math.ceil(app.DATA.length / 8));
  app.DATA.forEach((d, i) => { if (has(d.title)) bits[i >> 3] |= 1 << (i & 7); });
  const e = [], h = [];
  app.DATA.forEach((d, i) => {
    if (app.eps[d.title]) e.push(i.toString(36) + ":" + app.eps[d.title].map(k => k.toString(36)).join("."));
    if (app.history[d.title]) h.push(i.toString(36) + ":" + localDay(app.history[d.title]).toString(36));
  });
  const json = JSON.stringify({n: app.DATA.length, w: btoa(String.fromCharCode(...bits)), e: e.join(","), h: h.join(",")});
  return "MCU1-" + btoa(json);
}

function readCode(code) {
  code = code.trim().replace(/\s+/g, "");
  if (!code.startsWith("MCU1-")) throw new Error("That doesn't look like a progress code.");
  const data = JSON.parse(atob(code.slice(5)));
  if (typeof data.w !== "string") throw new Error("That code is incomplete. Check you copied all of it.");
  const bits = Uint8Array.from(atob(data.w), c => c.charCodeAt(0));
  const watched = [];
  app.DATA.forEach((d, i) => { if (bits[i >> 3] & (1 << (i & 7))) watched.push(d.title); });
  const pairs = s => (typeof s === "string" && s ? s.split(",") : []).map(p => p.split(":"))
    .map(([i, v]) => [app.DATA[parseInt(i, 36)], v]).filter(([d, v]) => d && v);
  const eps = {}, history = {};
  for (const [d, v] of pairs(data.e)) {
    const list = v.split(".").map(k => parseInt(k, 36)).filter(k => k >= 1 && k <= app.epCount(d));
    if (list.length && !watched.includes(d.title)) eps[d.title] = list;
  }
  for (const [d, v] of pairs(data.h)) if (watched.includes(d.title)) history[d.title] = fromLocalDay(parseInt(v, 36));
  return {watched, eps, history: data.h === undefined ? null : history, sameList: data.n === app.DATA.length};
}

$("syncBtn").addEventListener("click", () => {
  $("myCode").value = makeCode();
  $("codeIn").value = "";
  $("codeMsg").textContent = "";
  openPanel("syncPanel");
});
$("copyCode").addEventListener("click", e => copyText($("myCode").value, e.currentTarget));
$("loadCode").addEventListener("click", () => {
  const msg = $("codeMsg");
  try {
    const {watched, eps, history, sameList} = readCode($("codeIn").value);
    if (!confirm(`Load ${watched.length} watched titles? This replaces the progress on this device.`)) return;
    app.replaceProgress(watched, eps, history);
    closePanels();
    toast(`<b>Progress loaded</b><span>${watched.length} titles ticked${sameList ? "" : " (made on an older version of the list)"}</span>`);
  } catch (err) {
    msg.textContent = err.message.startsWith("That") ? err.message : "That code didn't work. Check you copied all of it.";
    $("codeIn").focus();
  }
});

// ---------- personal notes ----------
let noteTitle = null;
function noteCount() {
  const n = $("noteText").value.length;
  $("noteCount").textContent = `${n} / ${app.NOTE_MAX}`;
}
app.onNote(d => {
  noteTitle = d.title;
  $("noteFor").textContent = d.title;
  $("noteText").value = app.notes[d.title] || "";
  $("deleteNote").hidden = !app.notes[d.title];
  noteCount();
  openPanel("notePanel");
  $("noteText").focus();
});
$("noteText").addEventListener("input", noteCount);
function finishNote(text) {
  const title = noteTitle;
  noteTitle = null;
  closePanels();
  app.setNote(title, text);   // re-renders, then focuses the card's note button
}
$("saveNote").addEventListener("click", () => finishNote($("noteText").value));
$("deleteNote").addEventListener("click", () => finishNote(""));
$("noteText").addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finishNote($("noteText").value); }
});

// ---------- backup file ----------
function backupData() {
  return {
    app: "mcu-watch-order", version: 1, saved: new Date().toISOString(),
    watched: [...app.watched], episodes: app.eps, history: app.history, notes: app.notes
  };
}
$("saveBackup").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(backupData(), null, 2)], {type: "application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mcu-watch-order-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("backupMsg").textContent = `Saved a backup of ${app.watched.size} watched titles.`;
});
$("loadBackup").addEventListener("click", () => $("backupFile").click());
$("backupFile").addEventListener("change", async () => {
  const file = $("backupFile").files[0];
  $("backupFile").value = "";
  if (!file) return;
  const msg = $("backupMsg");
  try {
    if (file.size > 2e6) throw new Error("too big");
    const data = JSON.parse(await file.text());
    if (data?.app !== "mcu-watch-order" || !Array.isArray(data.watched)) throw new Error("not ours");
    const known = new Set(app.DATA.map(d => d.title));
    const watched = data.watched.filter(t => typeof t === "string" && known.has(t));
    const eps = {};
    for (const [t, list] of Object.entries(data.episodes || {})) {
      const n = known.has(t) ? app.epCount(app.DATA.find(d => d.title === t)) : 0;
      const ok = Array.isArray(list) ? [...new Set(list.filter(k => Number.isInteger(k) && k >= 1 && k <= n))].sort((a, b) => a - b) : [];
      if (ok.length) eps[t] = ok;
    }
    const history = {};
    for (const [t, time] of Object.entries(data.history || {})) if (Number.isFinite(time) && time > 0) history[t] = time;
    const when = data.saved ? new Date(data.saved).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"}) : "an earlier date";
    if (!confirm(`Load this backup from ${when}? It has ${watched.length} watched titles and replaces the progress on this device.`)) return;
    app.replaceProgress(watched, eps, history, data.notes ? data.notes : null);   // older backups have no notes: keep ours
    msg.textContent = `Loaded ${watched.length} watched titles from your backup.`;
    toast(`<b>Backup loaded</b><span>${watched.length} watched titles</span>`);
  } catch (e) {
    msg.textContent = "That file isn't an MCU Watch Order backup. Pick the .json file you downloaded from here.";
  }
});

// ---------- stats & history ----------
const CATS = [["MCU", "m"], ["X-Men", "b"], ["Sony Spider-Man", "s"], ["Fantastic Four", "f"], ["Legacy TV", "l"], ["Early Marvel", "r"]];
const esc = s => s.replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
let showAllHistory = false, editDates = false;

// date <-> "YYYY-MM-DD" for date pickers (local time, midday so it never slips a day)
const pad = n => String(n).padStart(2, "0");
const toInput = t => { const x = new Date(t); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const fromInput = v => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d, 12).getTime(); };
const today = () => toInput(Date.now());

function drawStats() {
  const D = app.DATA;
  const mins = D.reduce((s, d) => s + prog(d) * d.min, 0);
  const finished = D.filter(d => has(d.title)).length;
  const epsSeen = D.reduce((s, d) => s + (has(d.title) ? app.epCount(d) : (app.eps[d.title] || []).length), 0);
  const dated = D.filter(d => app.history[d.title]).map(d => ({d, t: app.history[d.title]})).sort((a, b) => b.t - a.t);
  const undated = D.filter(d => has(d.title) && !app.history[d.title]);
  const now = new Date();
  const monthKey = t => { const x = new Date(t); return x.getFullYear() * 12 + x.getMonth(); };
  const thisMonth = dated.filter(x => monthKey(x.t) === monthKey(now)).length;

  $("statTiles").innerHTML = [
    [Math.round(mins / 60), "hours watched"], [finished, "titles finished"],
    [epsSeen, "episodes watched"], [thisMonth, "finished this month"]
  ].map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join("");

  $("statCats").innerHTML = CATS.map(([name, k]) => {
    const list = D.filter(d => app.category(d)[0] === name);
    const done = list.filter(d => has(d.title)).length;
    const pct = pctOf(list);
    return `<li style="--c:var(--k-${k})"><div><b>${name}</b><span>${done} / ${list.length}</span></div><i class="badge-bar"><i style="width:${pct}%"></i></i></li>`;
  }).join("");

  // history, newest first, grouped by day
  const shown = showAllHistory || editDates ? dated : dated.slice(0, 15);
  const picker = (d, t) => `<input type="date" data-date="${d.id}" max="${today()}" min="1970-01-01"${t ? ` value="${toInput(t)}"` : ""} aria-label="When you watched ${esc(d.title)}">`;
  let html = "", lastDay = "";
  for (const {d, t} of shown) {
    const day = new Date(t).toLocaleDateString(undefined, {weekday: "short", day: "numeric", month: "short", year: "numeric"});
    if (day !== lastDay) { if (lastDay) html += "</ul>"; html += `<h4>${day}</h4><ul>`; lastDay = day; }
    html += `<li style="--c:var(--k-${app.category(d)[1]})"><span>${esc(d.title)}</span>${editDates ? picker(d, t) : ""}</li>`;
  }
  if (lastDay) html += "</ul>";
  if (!dated.length && !undated.length) html = `<p class="hist-empty">Nothing here yet. Tick a title and it'll show up with today's date.</p>`;

  // titles ticked before dates were saved: let them be dated
  if (undated.length) {
    html += `<div class="nodate">
      <h4>No date yet · ${undated.length}</h4>
      <p>These were ticked before dates were saved. Pick when you watched each one, or give them all the same date.</p>
      <div class="bulk">
        <input type="date" id="bulkDate" max="${today()}" min="1970-01-01" aria-label="One date for all of them" aria-describedby="bulkMsg">
        <button type="button" id="bulkSet">Set for all ${undated.length}</button>
      </div>
      <p class="date-msg" id="bulkMsg" aria-live="polite"></p>
      <ul>${undated.map(d => `<li style="--c:var(--k-${app.category(d)[1]})"><span>${esc(d.title)}</span>${picker(d, 0)}</li>`).join("")}</ul>
    </div>`;
  }
  $("history").innerHTML = html;
  $("moreHistory").hidden = editDates || dated.length <= 15;
  $("moreHistory").textContent = showAllHistory ? "Show less" : `Show all ${dated.length}`;
  $("editDates").hidden = !dated.length;
  $("editDates").textContent = editDates ? "Done editing dates" : "Edit dates";
  $("editDates").setAttribute("aria-pressed", String(editDates));
}

function dateOk(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today() && v >= "1970-01-01"; }

// pick a date for one title
$("history").addEventListener("change", e => {
  const input = e.target.closest("input[data-date]");
  if (!input || !dateOk(input.value)) return;
  const d = app.DATA[+input.dataset.date];
  app.setDate(d.title, fromInput(input.value));
  drawStats();
  checkBadges();
  $("history").querySelector(`input[data-date="${d.id}"]`)?.focus();
});
// one date for all the undated ones
$("history").addEventListener("click", e => {
  if (!e.target.closest("#bulkSet")) return;
  const v = $("bulkDate").value;
  if (!dateOk(v)) {
    $("bulkMsg").textContent = !v ? "Pick a date first." : v > today() ? "Pick a date that isn't in the future." : "Pick a date from 1970 onwards.";
    $("bulkDate").focus();
    return;
  }
  const n = app.DATA.filter(d => has(d.title) && !app.history[d.title]);
  for (const d of n) app.setDate(d.title, fromInput(v));
  drawStats();
  checkBadges();
  toast(`<b>Dates added</b><span>${n.length} title${n.length === 1 ? "" : "s"} set to ${new Date(fromInput(v)).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"})}</span>`);
  $("editDates").focus();
});
$("history").addEventListener("input", e => { if (e.target.id === "bulkDate") $("bulkMsg").textContent = ""; });

$("statsBtn").addEventListener("click", () => {
  setDrawer(false);
  showAllHistory = false;
  editDates = false;
  drawStats();
  openPanel("statsPanel");
});
$("moreHistory").addEventListener("click", () => { showAllHistory = !showAllHistory; drawStats(); });
$("editDates").addEventListener("click", () => { editDates = !editDates; drawStats(); $("editDates").focus(); });
app.onRender(() => { if (!$("statsPanel").hidden) drawStats(); });

// ---------- share image ----------
function drawShare() {
  const c = $("shareCanvas"), g = c.getContext("2d");
  const W = c.width = 1080, H = c.height = 1350;
  const list = app.getList(), done = list.filter(d => has(d.title)).length;
  const pct = pctOf(list);
  const section = document.querySelector("#paths button.on")?.textContent || "Full saga";
  const heading = getComputedStyle(document.querySelector("h1")).fontFamily;

  // background
  g.fillStyle = "#06060c"; g.fillRect(0, 0, W, H);
  for (const [x, y, r, col] of [[200, 150, 600, "rgba(255,45,70,.35)"], [950, 450, 520, "rgba(166,107,255,.3)"], [540, 1350, 700, "rgba(61,217,255,.15)"]]) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, col); grad.addColorStop(1, "transparent");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
  }
  g.fillStyle = "#fff";
  for (let i = 0; i < 160; i++) {
    g.globalAlpha = Math.random() * 0.8 + 0.1;
    g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2.2, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;

  // title
  g.textAlign = "center";
  g.fillStyle = "#fff";
  let size = 130;
  do { g.font = `${size}px ${heading}`; size -= 4; } while (g.measureText("THE MCU WATCH ORDER").width > W - 100);
  g.fillText("THE MCU WATCH ORDER", W / 2, 200);
  g.fillStyle = "#9a9ab3";
  g.font = "600 40px Inter, sans-serif";
  g.fillText(section, W / 2, 265);

  // ring
  const cx = W / 2, cy = 640, R = 260;
  g.lineWidth = 40; g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,.08)";
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
  if (pct > 0) {
    const ring = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    ring.addColorStop(0, "#ff2d46"); ring.addColorStop(1, "#a66bff");
    g.strokeStyle = ring; g.shadowColor = "rgba(255,45,70,.8)"; g.shadowBlur = 40;
    g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct / 100); g.stroke();
    g.shadowBlur = 0;
  }
  g.fillStyle = "#fff";
  g.font = `220px ${heading}`;
  g.fillText(pct + "%", cx, cy + 70);
  g.fillStyle = "#c9c9de";
  g.font = "500 42px Inter, sans-serif";
  g.fillText(`${done} of ${list.length} watched`, cx, cy + 140);

  // badges
  g.font = "600 44px Inter, sans-serif";
  g.fillStyle = "#ffd1d7";
  g.fillText(`${earned.size} of ${BADGES.length} badges unlocked`, W / 2, 1040);
  g.fillStyle = "#9a9ab3";
  g.font = "500 34px Inter, sans-serif";
  g.fillText("scn01.github.io/mcu-watch-order", W / 2, 1270);
  return {pct, done, total: list.length, section};
}

$("shareBtn").addEventListener("click", async () => {
  try { await document.fonts.load('100px "Bebas Neue"'); } catch (e) {}
  const info = drawShare();
  $("shareText").textContent = `I'm ${info.pct}% through the MCU watch order (${info.section}): ${info.done}/${info.total} watched.`;
  $("nativeShare").hidden = !navigator.canShare;
  openPanel("sharePanel");
});
$("saveImg").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = "my-mcu-progress.png";
  a.href = $("shareCanvas").toDataURL("image/png");
  a.click();
});
$("copyShare").addEventListener("click", e => copyText(`${$("shareText").textContent} ${location.href.split("#")[0]}`, e.currentTarget));
$("nativeShare").addEventListener("click", () => {
  $("shareCanvas").toBlob(async blob => {
    const file = new File([blob], "my-mcu-progress.png", {type: "image/png"});
    const data = {text: $("shareText").textContent, url: location.href.split("#")[0]};
    if (navigator.canShare({files: [file]})) data.files = [file];
    try { await navigator.share(data); } catch (e) {}
  });
});

// ---------- install as an app ----------
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
let installEvent = null;
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installEvent = e;
  $("installBtn").hidden = false;
});
if (isIOS && !standalone) $("installBtn").hidden = false;
$("installBtn").addEventListener("click", async () => {
  if (installEvent) {
    installEvent.prompt();
    const {outcome} = await installEvent.userChoice;
    installEvent = null;
    $("installBtn").hidden = true;   // Chrome only lets us ask once per visit
    if (outcome === "accepted") {
      toast(`<b>Installing…</b><span>Look for "MCU Order" in your app drawer or home screen in a few seconds.</span>`);
    } else {
      toast(`<b>Not installed</b><span>You can install it any time from the browser's ⋮ menu → "Install app".</span>`);
    }
  } else {
    toast(`<b>Add to Home Screen</b><span>Tap the Share button in Safari, then "Add to Home Screen".</span>`);
  }
});
addEventListener("appinstalled", () => { $("installBtn").hidden = true; toast("<b>Installed!</b><span>Open it from your home screen.</span>"); });

// back-to-top arrow: shows once you've scrolled down a bit
const toTop = $("toTop");
const checkTop = () => toTop.classList.toggle("show", scrollY > 600);
addEventListener("scroll", checkTop, {passive: true});
checkTop();
toTop.addEventListener("click", () => scrollTo({top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}));

// ---------- coming soon ----------
const UPCOMING = window.UPCOMING || [];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TYPE_NAMES = {film: "Film", tv: "Series", special: "Special"};
function soonWhen(u) {
  if (!u.date) return {days: null, label: "Date to be announced", sort: "9999"};
  const [y, m, d] = u.date.split("-").map(Number);
  if (d) {
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const days = Math.round((new Date(y, m - 1, d) - now) / 864e5);
    return {days, label: `${d} ${MONTHS[m - 1]} ${y}`, sort: u.date};
  }
  // a month or year that's gone by without an exact date: it should be out any day
  const passed = m ? new Date() > new Date(y, m, 0, 23, 59) : new Date().getFullYear() > y;
  return {days: null, passed, label: m ? `Expected ${MONTHS[m - 1]} ${y}` : `Expected ${y}`, sort: u.date + (m ? "-99" : "-99-99")};
}
function soonCount(u, w) {
  if (!u.date) return `<b>TBA</b><span>no date</span>`;
  if (w.days === null) {
    const [y, m] = u.date.split("-").map(Number);
    return w.passed ? `<b>Soon</b><span>any day</span>` : m ? `<b>${MONTHS[m - 1].slice(0, 3)}</b><span>${y}</span>` : `<b>${y}</b><span>expected</span>`;
  }
  if (w.days <= 0) return `<b>Out</b><span>today</span>`;
  if (w.days === 1) return `<b>1</b><span>day</span>`;
  return `<b>${w.days}</b><span>days</span>`;
}
// which sections it'll be in, worked out the same way as the real list
function soonJoins(u) {
  if (u.later) return [];
  const d = {title: u.title, type: u.type, phase: u.phase, ess: !!u.ess, doom: !!u.doom};
  return [...document.querySelectorAll("#paths [data-mode]")]
    .filter(b => app.inSection(d, b.dataset.mode))
    .map(b => b.textContent.trim());
}
const soonSorted = () => UPCOMING.map(u => ({u, w: soonWhen(u)})).sort((a, b) => a.w.sort < b.w.sort ? -1 : 1);
function drawSoonButton() {
  const first = soonSorted()[0];
  $("soonBtn").hidden = !first;
  if (!first) return;
  const {u, w} = first;
  const when = !u.date ? "date TBA" : w.passed ? "any day now" : w.days === null ? w.label.replace("Expected ", "") : w.days <= 0 ? "out today" : w.days === 1 ? "tomorrow" : `in ${w.days} days`;
  $("soonNext").textContent = `Next: ${u.title.replace(" · Season ", " S")} · ${when}`;
}
function drawSoon() {
  const list = soonSorted();
  $("soonList").innerHTML = list.map(({u, w}, i) => {
    const joins = soonJoins(u);
    const word = w.days === null || w.days <= 1;
    return `<li>
      <div class="soon-count${word ? " word" : ""}${i === 0 ? " soonest" : ""}" aria-hidden="true">${soonCount(u, w)}</div>
      <div class="soon-info">
        <h3>${esc(u.title)}</h3>
        <p class="soon-meta">${TYPE_NAMES[u.type] || ""} · ${esc(u.where || "")} · ${w.label}${u.note ? " · " + esc(u.note) : ""}</p>
        <p class="soon-joins">${joins.length ? joins.map(j => `<span>${esc(j)}</span>`).join("") : `<span>Its place in the list gets added nearer release</span>`}</p>
      </div>
    </li>`;
  }).join("") || `<li><div></div><p class="soon-meta">Nothing announced right now.</p></li>`;
}
$("soonBtn").addEventListener("click", () => {
  setDrawer(false);
  drawSoon();
  openPanel("soonPanel");
});
drawSoonButton();
// the countdown works from today's date, so redraw it just after midnight and when you come back to the tab
function soonRefresh() {
  drawSoonButton();
  if (!$("soonPanel").hidden) drawSoon();
}
(function tickAtMidnight() {
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  setTimeout(() => { soonRefresh(); tickAtMidnight(); }, next - now);
})();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") soonRefresh(); });

drawBadges();
}
