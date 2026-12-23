// badges, sync codes, share image and install button
{
const app = window.MCU;
const $ = id => document.getElementById(id);
const has = t => app.watched.has(t);
const titles = mode => app.getList(mode).map(d => d.title);
const allOf = list => list.length > 0 && list.every(has);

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

// each badge: what you need to tick, and how far along you are
const count = list => [list.filter(has).length, list.length];

const BADGES = [
  {id: "first",    icon: "1",  name: "Day One",
   how: () => "Tick any title in the list.",                                   progress: () => [Math.min(app.watched.size, 1), 1]},
  {id: "assemble", icon: "A",  name: "Assembled",
   how: () => "Tick The Avengers (2012).",                                     progress: () => count(["The Avengers"])},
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
  {id: "fifty",    icon: "50", name: "Marathoner",
   how: () => "Tick 50 titles, from any section.",                             progress: () => [Math.min(app.watched.size, 50), 50]},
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

// badges drawer: slides in from the right
function setDrawer(open) {
  const wasOpen = $("badgeDrawer").classList.contains("open");
  if (!open && !wasOpen) return;
  $("badgeDrawer").classList.toggle("open", open);
  $("badgeDrawer").setAttribute("aria-hidden", !open);
  $("badgeBtn").setAttribute("aria-expanded", open);
  document.body.classList.toggle("drawer-open", open);
  if (open) $("closeDrawer").focus();
  else $("badgeBtn").focus();
}
$("badgeBtn").addEventListener("click", () => setDrawer(true));
$("closeDrawer").addEventListener("click", () => setDrawer(false));
$("drawerBackdrop").addEventListener("click", () => setDrawer(false));
$("toast").addEventListener("click", () => { if ($("toast").dataset.badge) setDrawer(true); });

app.onRender(() => {
  const now = new Set(BADGES.filter(b => b.test()).map(b => b.id));
  const fresh = BADGES.filter(b => now.has(b.id) && !earned.has(b.id));
  earned = now;
  drawBadges();
  if (fresh.length) {
    const b = fresh[fresh.length - 1];
    toast(`<b>Badge unlocked: ${b.name}</b><span>Tap to see all your badges</span>`, true);
    burst();
  }
});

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
document.addEventListener("keydown", e => { if (e.key === "Escape") { closePanels(); setDrawer(false); } });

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
// code = "MCU1-" + base64 of {n: list size, w: watched titles as a bit list}
function makeCode() {
  const bits = new Uint8Array(Math.ceil(app.DATA.length / 8));
  app.DATA.forEach((d, i) => { if (has(d.title)) bits[i >> 3] |= 1 << (i & 7); });
  const json = JSON.stringify({n: app.DATA.length, w: btoa(String.fromCharCode(...bits))});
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
  return {watched, sameList: data.n === app.DATA.length};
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
    const {watched, sameList} = readCode($("codeIn").value);
    if (!confirm(`Load ${watched.length} watched titles? This replaces the progress on this device.`)) return;
    app.replaceProgress(watched);
    closePanels();
    toast(`<b>Progress loaded</b><span>${watched.length} titles ticked${sameList ? "" : " (made on an older version of the list)"}</span>`);
  } catch (err) {
    msg.textContent = err.message.startsWith("That") ? err.message : "That code didn't work. Check you copied all of it.";
    $("codeIn").focus();
  }
});

// ---------- share image ----------
function drawShare() {
  const c = $("shareCanvas"), g = c.getContext("2d");
  const W = c.width = 1080, H = c.height = 1350;
  const list = app.getList(), done = list.filter(d => has(d.title)).length;
  const pct = list.length ? Math.round(done / list.length * 100) : 0;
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

drawBadges();
}
