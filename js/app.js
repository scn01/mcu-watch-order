// Filters, rendering and watched progress
{
const DATA=window.DATA;
const PHASES={0:"X-Men films",1:"Phase One",2:"Phase Two",3:"Phase Three",4:"Phase Four",5:"Phase Five",6:"Phase Six",7:"Marvel Television · legacy",8:"Sony's Spider-Man films",9:"Early Marvel films"};
// The first version's list, in its original order, to read old position-based saves.
const V1=["Captain America: The First Avenger","Captain Marvel","Iron Man","Iron Man 2","The Incredible Hulk","Thor","The Avengers","Thor: The Dark World","Iron Man 3","Captain America: The Winter Soldier","Guardians of the Galaxy","Guardians of the Galaxy Vol. 2","Avengers: Age of Ultron","Ant-Man","Captain America: Civil War","Black Widow","Black Panther","Spider-Man: Homecoming","Doctor Strange","Thor: Ragnarok","Ant-Man and the Wasp","Avengers: Infinity War","Avengers: Endgame","Spider-Man: Far From Home","WandaVision","The Falcon and the Winter Soldier","Loki · Season 1","What If...? · Season 1","Shang-Chi and the Legend of the Ten Rings","Eternals","Hawkeye","Spider-Man: No Way Home","Moon Knight","Doctor Strange in the Multiverse of Madness","Ms. Marvel","Thor: Love and Thunder","She-Hulk: Attorney at Law","Werewolf by Night","Black Panther: Wakanda Forever","The Guardians of the Galaxy Holiday Special","Ant-Man and the Wasp: Quantumania","Guardians of the Galaxy Vol. 3","Secret Invasion","Loki · Season 2","The Marvels","What If...? · Season 2","Echo","X-Men '97","Deadpool & Wolverine","Agatha All Along","What If...? · Season 3","Your Friendly Neighborhood Spider-Man","Captain America: Brave New World","Daredevil: Born Again · Season 1","Thunderbolts*","Ironheart","Eyes of Wakanda","The Fantastic Four: First Steps","Marvel Zombies","Wonder Man","Daredevil: Born Again · Season 2","Spider-Man: Brand New Day","VisionQuest","Avengers: Doomsday"];
const KEY="mcu-watched-v2"; // saved by title, so adding titles never shifts progress
let watched=new Set();
try{
  const v2=localStorage.getItem(KEY);
  if(v2)watched=new Set(JSON.parse(v2).filter(t=>typeof t==="string"));
  else{ // migrate saves from the first version, which stored list positions, not titles
    const old=JSON.parse(localStorage.getItem("mcu-watched-v1")||"[]");
    old.forEach(i=>{const t=V1[i];if(t)watched.add(t)});
  }
}catch(e){}
// Titles that were split into seasons: tick every season of anything already ticked.
for(const [old,parts] of Object.entries(window.RENAMED||{}))if(watched.delete(old))parts.forEach(t=>watched.add(t));
const S={mode:"all",order:"story",type:"all",q:"",hide:false};
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...watched]))}catch(e){}};
save(); // keeps any migrated progress
const typeLabel={film:"Film",tv:"Series",special:"Special"};
const fmtH=m=>m>=60?`${Math.floor(m/60)}h ${m%60?m%60+"m":""}`.trim():`${m}m`;

// Release-order section order: Fox X-Men, early Marvel films, legacy TV, Sony, then Phases One to Six.
const RANK={0:0,9:1,7:2,8:3,1:4,2:5,3:6,4:7,5:8,6:9};

// Full story order comes from ORDER in data.js. Anything missing from it goes just before the finale.
function storyOrder(){
  const by=new Map(DATA.map(d=>[d.title,d]));
  const a=(window.ORDER||[]).map(t=>by.get(t)).filter(Boolean);
  const seen=new Set(a);
  const rest=DATA.filter(d=>!seen.has(d));
  if(rest.length)a.splice(a.length-1,0,...rest);
  return a;
}
const STORY=storyOrder();

// Full saga: the whole MCU plus the Fantastic Four, X-Men and Spider-Man films.
// Left out: legacy Marvel TV, shorts and specials, and the early Blade, Daredevil and Elektra films.
const inSaga=d=>d.phase!==7&&d.type!=="special"&&(d.phase!==9||/Fantastic Four/.test(d.title));

// Every entry gets exactly one category tag.
function category(d){
  if(/Fantastic Four/.test(d.title))return["Fantastic Four","f"];
  if(d.phase===0||/^X-Men '97/.test(d.title))return["X-Men","b"];
  if(d.phase===7)return["Legacy TV","l"];
  if(d.phase===8)return["Sony Spider-Man","s"];
  if(d.phase===9)return["Early Marvel","r"];
  return["MCU","m"];
}
const catPill=d=>{const [t,c]=category(d);return`<span class="pill ${c}">${t}</span>`};

function pool(){
  const only={xmen:0,legacy:7,sony:8,early:9}[S.mode];
  let a=STORY.filter(d=>S.mode==="shorts"?d.type==="special":S.mode==="mcu"?d.phase>=1&&d.phase<=6:S.mode==="ff"?/Fantastic Four/.test(d.title):S.mode==="xmen"?d.phase===0||/^X-Men '97/.test(d.title)||d.title==="Deadpool & Wolverine":only!==undefined?d.phase===only:S.mode==="all"?inSaga(d):(S.mode==="doom"?d.doom:d.ess));
  if(S.order==="release")a=[...a].sort((x,y)=>RANK[x.phase]-RANK[y.phase]||x.rel.localeCompare(y.rel)||x.id-y.id);
  return a;
}

function render(){
  const base=pool();
  const shown=base.filter(d=>
    (S.type==="all"||d.type===S.type)&&
    (!S.q||d.title.toLowerCase().includes(S.q))&&
    !(S.hide&&watched.has(d.title)));

  let html="",last=null;
  shown.forEach(d=>{
    const n=base.indexOf(d)+1, isFinal=d.title==="Avengers: Doomsday";
    const g=d.phase;
    if(S.order==="release"&&g!==last){
      html+=(last!==null?"</div>":"")+`<div class="phase" style="--c:var(--p${g})"><h2>${PHASES[g]}</h2><hr></div><div class="grid">`;
      last=g;
    }
    html+=`<div class="card${watched.has(d.title)?" done":""}${isFinal?" final":""}" data-id="${d.id}" role="checkbox" tabindex="0"
      aria-checked="${watched.has(d.title)}" style="--c:var(--k-${category(d)[1]});animation-delay:${Math.min(n*18,500)}ms">
      <div class="num">${String(n).padStart(2,"0")}</div>
      <div><div class="t">${esc(d.title)}</div>
        <div class="meta">${d.rel.slice(0,4)} · ${typeLabel[d.type]} · ${fmtH(d.min)}
          ${catPill(d)}${d.ess?'<span class="pill e">Essential</span>':""}${d.doom&&!isFinal?'<span class="pill d">Doomsday</span>':""}
          ${isFinal?'<span class="pill d">Final stop</span>':""}</div></div>
      <div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.5"><path d="M5 12l5 5L20 7"/></svg></div>
    </div>`;
  });
  if(S.order==="story"&&shown.length)html=`<div class="phase" style="--c:var(--red)"><h2>Story order</h2><hr><small>the order to watch</small></div><div class="grid">`+html;
  html+=shown.length?"</div>":`<p class="empty">Nothing here. Try another filter.</p>`;
  $("list").innerHTML=html;

  const done=base.filter(d=>watched.has(d.title));
  const pct=base.length?Math.round(done.length/base.length*100):0;
  $("ring").style.setProperty("--p",pct);
  $("pct").textContent=pct+"%";
  $("cnt").textContent=`${done.length} / ${base.length} watched`;
  $("left").textContent=base.length-done.length;
  $("hrs").textContent=Math.round(base.filter(d=>!watched.has(d.title)).reduce((s,d)=>s+d.min,0)/60);
  $("films").textContent=base.filter(d=>d.type==="film").length;
}

function toggle(card){
  const id=+card.dataset.id;
  const t=DATA[id].title;
  watched.has(t)?watched.delete(t):watched.add(t);
  save(); render();
}
$("list").addEventListener("click",e=>{const c=e.target.closest(".card");if(c)toggle(c)});
$("list").addEventListener("keydown",e=>{const c=e.target.closest(".card");if(c&&(e.key===" "||e.key==="Enter")){e.preventDefault();toggle(c)}});

function seg(id,key){$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  [...$(id).children].forEach(x=>x.classList.toggle("on",x===b));S[key]=b.dataset.v||b.dataset.mode;render()})}
seg("order","order");seg("type","type");seg("paths","mode");
$("q").addEventListener("input",e=>{S.q=e.target.value.trim().toLowerCase();render()});
$("hide").addEventListener("change",e=>{S.hide=e.target.checked;render()});
$("reset").addEventListener("click",()=>{if(watched.size&&!window.confirm("Clear all your progress?"))return;watched.clear();save();render()});

render();
}
