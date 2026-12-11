import "./style.css";
import { providers, searchProvider } from "./providers/providers.js";

const app = document.querySelector("#app");
const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let activeTab = "discover";
let results = [];
let busy = false;

const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = (s) => s ? `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}` : "—";

function shell() {
  const favs = read("as-favourites"), history = read("as-history");
  app.innerHTML = `
    <header class="top"><div class="brand"><span class="mark">A</span><div><b>ADULTSTREAM</b><small>PRIVATE VIDEO DISCOVERY</small></div></div><span class="adult">18+</span></header>
    <main>
      <section class="hero"><div class="eyebrow">YOUR PRIVATE DISCOVERY SPACE</div><h1>Find what<br><em>you're looking for.</em></h1><p>Search connected providers from one place. Playback is available only through authorised provider integrations.</p></section>
      <nav class="tabs">
        <button data-tab="discover" class="${activeTab==="discover"?"selected":""}">Discover</button>
        <button data-tab="favourites" class="${activeTab==="favourites"?"selected":""}">Favourites <i>${favs.length}</i></button>
        <button data-tab="history" class="${activeTab==="history"?"selected":""}">History <i>${history.length}</i></button>
      </nav>
      ${activeTab==="discover" ? discover() : library(activeTab==="favourites" ? favs : history, activeTab)}
      <footer>AdultStream starter · 18+ only · Provider availability depends on authorised API and playback access.</footer>
    </main>`;
  app.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { activeTab=b.dataset.tab; shell(); }));
  if (activeTab==="discover") wireDiscover();
  wireLibrary();
}
function discover() {
  return `<section class="searchbox">
    <label for="q">SEARCH VIDEOS</label><div class="searchrow"><input id="q" placeholder="Enter a search term…" autocomplete="off"><button id="search">SEARCH</button></div>
    <div class="filters">
      <div><label>PROVIDER</label><select id="provider"><option value="all">All providers</option>${providers.map(p=>`<option value="${p.id}">${p.name}</option>`).join("")}</select></div>
      <div><label>CATEGORY</label><select id="category"><option value="">Any category</option><option>Popular</option><option>Recently added</option><option>Featured</option></select></div>
      <div><label>DURATION</label><select id="duration"><option value="any">Any length</option><option value="short">Under 10 min</option><option value="medium">10–30 min</option><option value="long">Over 30 min</option></select></div>
      <div><label>QUALITY</label><select id="quality"><option value="any">Any quality</option><option>720p</option><option>1080p</option><option>4K</option></select></div>
      <div><label>SORT BY</label><select id="sort"><option value="relevance">Relevance</option><option value="newest">Newest</option><option value="popular">Most popular</option></select></div>
    </div>
  </section>
  <section class="providers"><div class="sectionhead"><h2>PROVIDERS</h2><span>Integration status</span></div>
    <div class="providergrid">${providers.map(p=>`<div class="provider"><b>${esc(p.name)}</b><small>${esc(p.status)}</small><span class="status">NOT CONNECTED</span></div>`).join("")}</div>
  </section>
  <section class="results"><div class="sectionhead"><h2>SEARCH RESULTS</h2><span id="count">0 videos</span></div><div id="resultlist" class="empty"><div class="emptyicon">⌕</div><b>Ready when you are</b><p>Connect an authorised provider integration to enable live results and playback.</p></div></section>`;
}
function library(items, type) {
  return `<section class="results"><div class="sectionhead"><h2>${type==="favourites"?"YOUR FAVOURITES":"WATCH HISTORY"}</h2><button class="clear" id="clear">CLEAR ALL</button></div>
  ${items.length ? `<div class="videolist">${items.map(v=>card(v,type==="favourites")).join("")}</div>` : `<div class="empty"><div class="emptyicon">${type==="favourites"?"♡":"◷"}</div><b>Nothing here yet</b><p>Your ${type} will be saved privately on this device.</p></div>`}</section>`;
}
function card(v, fav) {
  return `<article class="video"><div class="thumb">${v.thumbnailUrl?`<img src="${esc(v.thumbnailUrl)}" alt="">`:"<span>▶</span>"}<small>${esc(fmt(v.durationSeconds))}</small></div><div class="videoinfo"><b>${esc(v.title)}</b><small>${esc(v.provider||"Provider")} · ${esc(v.quality||"Quality n/a")}</small><div class="actions">${v.pageUrl?`<a href="${esc(v.pageUrl)}" target="_blank" rel="noopener">OPEN PROVIDER</a>`:""}<button data-fav="${esc(v.id)}">${fav?"REMOVE":"♡ SAVE"}</button></div></div></article>`;
}
function wireDiscover() {
  const run = async () => {
    const q = document.querySelector("#q").value.trim();
    if (!q || busy) return;
    busy=true; document.querySelector("#search").textContent="SEARCHING…";
    const selected = document.querySelector("#provider").value;
    const chosen = providers.filter(p=>p.enabled && (selected==="all"||p.id===selected));
    results=[];
    for (const p of chosen) {
      try { results.push(...await searchProvider(p.id,q,{
        category:document.querySelector("#category").value,
        duration:document.querySelector("#duration").value,
        quality:document.querySelector("#quality").value,
        sort:document.querySelector("#sort").value
      })); } catch(e) { console.warn("Provider search failed",p.id,e); }
    }
    const target=document.querySelector("#resultlist");
    document.querySelector("#count").textContent=`${results.length} videos`;
    target.className=results.length?"videolist":"empty";
    target.innerHTML=results.length?results.map(v=>card(v,false)).join(""):`<div class="emptyicon">!</div><b>No live providers configured</b><p>The selected providers do not yet have verified API integrations. Add documented API access in src/providers/providers.js before enabling search.</p>`;
    document.querySelector("#search").textContent="SEARCH"; busy=false;
    target.querySelectorAll("[data-fav]").forEach(b=>b.addEventListener("click",()=>toggleFav(b.dataset.fav)));
  };
  document.querySelector("#search").addEventListener("click",run);
  document.querySelector("#q").addEventListener("keydown",e=>{if(e.key==="Enter")run();});
}
function toggleFav(id) {
  const v=results.find(x=>String(x.id)===String(id)); if(!v)return;
  const a=read("as-favourites"), i=a.findIndex(x=>String(x.id)===String(id));
  if(i>=0)a.splice(i,1);else a.unshift(v); write("as-favourites",a); shell();
}
function wireLibrary() {
  const clear=document.querySelector("#clear");
  if(clear) clear.addEventListener("click",()=>{if(confirm("Clear this list from this device?")){write(activeTab==="favourites"?"as-favourites":"as-history",[]);shell();}});
  app.querySelectorAll("[data-fav]").forEach(b=>b.addEventListener("click",()=>{const a=read("as-favourites").filter(x=>String(x.id)!==b.dataset.fav);write("as-favourites",a);shell();}));
}
shell();
