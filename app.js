{
// ================= helpers =================
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAY = 864e5, INT = [0, 1, 2, 4, 8, 16];
const now = () => Date.now();
const dayKey = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtTime = t => new Date(t).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const mins = ms => Math.round(ms / 6e4);
const norm = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
const compact = s => norm(s).replace(/^to /, "").replace(/[\s-]/g, "");
function lev(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 2;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// ================= speech =================
let voice = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  } catch (e) {}
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
function speak(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB"; u.rate = 0.85; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  } catch (e) {}
}

// ================= content index =================
const PL = BOOK.planets;
const PIDX = {}; PL.forEach((p, i) => PIDX[p.id] = i);
const ITEMS = {}; // key -> item
const PITEMS = {}; // planet id -> items
const SYN = {}; // polish -> [english]
PL.forEach(p => {
  PITEMS[p.id] = [];
  if (p.kind === "vocab") p.words.forEach(([en, pl, e, say]) => {
    const it = { key: "w:" + en, pid: p.id, kind: "w", en, pl, e: e || "", say: say || en };
    ITEMS[it.key] = it; PITEMS[p.id].push(it); (SYN[pl] = SYN[pl] || []).push(en);
  });
  else p.items.forEach(([q, a, ch], i) => {
    const it = { key: "g:" + p.id + ":" + i, pid: p.id, kind: "g", q, a, ch: ch || null };
    ITEMS[it.key] = it; PITEMS[p.id].push(it);
  });
});

// ================= state =================
const KEY = "mruczek-english-v1";
const fresh = () => ({ v: 1, updatedAt: 0, coins: 0, earned: 0, spent: 0,
  settings: { pin: "1234", passPct: 85, needGames: true, pretest: true, typo: true },
  inv: { owned: [], skin: "skin:mruczek", hat: "hat:none", rocket: "rocket:std", placed: {} },
  planets: {}, words: {}, sessions: [], log: [] });
function normS() { const f = fresh(); S.settings = Object.assign(f.settings, S.settings); S.inv = Object.assign(f.inv, S.inv); S.inv.placed = S.inv.placed || {}; }
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
normS();

const ps = id => S.planets[id] || (S.planets[id] = { games: {}, checks: [], passed: false, lock: null, pre: false });
const ws = k => S.words[k] || (S.words[k] = { box: 0, right: 0, wrong: 0, last: 0, due: 0, pre: 0 });
function status(k) { const w = S.words[k]; if (!w || (!w.right && !w.wrong && !w.pre)) return "new"; return w.box >= 3 ? "known" : "learning"; }
function isOpen(id) {
  const st = ps(id), i = PIDX[id];
  if (st.lock === "open") return true;
  if (st.lock === "locked") return false;
  return i === 0 || st.passed || ps(PL[i - 1].id).passed;
}
function save() {
  S.updatedAt = now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  cloudPushSoon();
}
function activity() {
  const t = now(); let s = S.sessions[S.sessions.length - 1];
  if (!s || t - s.end > 5 * 6e4) { s = { start: t, end: t, active: 0, answers: 0 }; S.sessions.push(s); if (S.sessions.length > 300) S.sessions.shift(); }
  else { s.active += Math.min(t - s.end, 6e4); s.end = t; }
  s.answers++;
}
function addFish(n) { if (n > 0) { S.coins += n; S.earned = (S.earned || 0) + n; } }
function log(type, p, d) { S.log.push({ t: now(), type, p, d }); if (S.log.length > 400) S.log.shift(); }
function record(k, ok, mode) {
  const w = ws(k), t = now();
  if (mode === "pre") { if (ok) { w.box = 3; w.pre = 1; w.right++; w.last = t; w.due = t + INT[3] * DAY; } return; }
  activity();
  if (ok) {
    w.right++;
    w.box = mode === "game" ? Math.max(w.box, Math.min(w.box + 1, 2)) : Math.min(Math.max(w.box, 2) + 1, 5);
  } else { w.wrong++; w.box = 1; }
  w.last = t; w.due = t + INT[w.box] * DAY;
}
const dueItems = () => Object.keys(S.words).filter(k => ITEMS[k] && S.words[k].box >= 1 && S.words[k].due <= now() && isOpen(ITEMS[k].pid))
  .sort((a, b) => S.words[a].due - S.words[b].due);

// ================= cloud sync (claude db) =================
let db = null, ref = null, cloud = "off", pushT = null, lastPull = 0;
const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);
async function cloudInit() {
  try { if (typeof claude !== "undefined" && claude.use) db = await claude.use("db"); } catch (e) { db = null; }
  if (!db) { cloud = "off"; renderTop(); return; }
  try { ref = db.doc("progress/state"); cloud = "on"; await cloudPull(true); } catch (e) { cloud = "error"; }
  renderTop();
}
async function cloudPull(force) {
  if (!ref || (!force && now() - lastPull < 15000)) return false;
  lastPull = now();
  try {
    const r = await timeout(ref.get(), 10000);
    let d = r && typeof r.data === "function" ? r.data() : r;
    if (d && d.data && d.data.json) d = d.data;
    if (d && d.json && d.updatedAt > S.updatedAt) {
      const remote = JSON.parse(d.json);
      S = Object.assign(fresh(), remote); normS();
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      cloud = "on"; return true;
    }
    cloud = "on";
  } catch (e) { cloud = "error"; }
  return false;
}
function cloudPushSoon() {
  if (!ref) return; clearTimeout(pushT);
  pushT = setTimeout(cloudPush, 2500);
}
async function cloudPush() {
  if (!ref) return; clearTimeout(pushT); pushT = null;
  try { await timeout(ref.set({ json: JSON.stringify(S), updatedAt: S.updatedAt }), 10000); cloud = "on"; }
  catch (e) { cloud = "error"; }
}
document.addEventListener("visibilitychange", () => { if (document.hidden && pushT) cloudPush(); });

// ================= storage safety (GitHub Pages / plain hosting) =================
const IN_CLAUDE = typeof claude !== "undefined" && !!claude.use;
let persisted = null;
try { navigator.storage && navigator.storage.persisted && navigator.storage.persisted().then(v => persisted = v); } catch (e) {}
function askPersist() {
  // Firefox asks once; with permission, the browser never clears this site's data on its own.
  try { if (navigator.storage && navigator.storage.persist && persisted === false) navigator.storage.persist().then(v => { persisted = v; if (V.view === "parent") renderParent(); }); } catch (e) {}
}
document.addEventListener("click", function firstClick() { askPersist(); document.removeEventListener("click", firstClick); });
const daysSince = t => t ? Math.floor((now() - t) / DAY) : null;
function downloadBackup() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "mruczek-backup-" + dayKey(now()) + ".json"; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  S.lastBackup = now(); save();
}

// ================= view state =================
let V = { view: "map" };
const go = v => { V = v; render(); window.scrollTo(0, 0); };
const catSvg = (cls = "cat") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#mruczek"/></svg>`;
// Each planet gets its own surface: craters, gas bands, continents or swirls. Grammar planets wear rings.
function texture(v, c, w = 100) {
  const k = w / 100;
  if (v === 0) return [[30, 38, 9], [62, 30, 6], [58, 64, 11], [34, 70, 5], [76, 50, 4]].map(([x, y, r]) =>
    `<circle cx="${x * k}" cy="${y * k}" r="${r * k}" fill="#0003"/><path d="M${(x - r * .8) * k} ${(y - r * .3) * k} a${r * k} ${r * k} 0 0 1 ${r * 1.6 * k} 0" stroke="#fff4" stroke-width="${1.4 * k}" fill="none"/>`).join("");
  if (v === 1) return [22, 34, 46, 58, 70, 80].map((y, i) =>
    `<path d="M0 ${y * k} Q${25 * k} ${(y - 4) * k} ${50 * k} ${y * k} T${100 * k} ${y * k}" stroke="${i % 2 ? "#0002" : "#fff3"}" stroke-width="${(i % 3 + 3) * k}" fill="none"/>`).join("");
  if (v === 2) return `<path d="M${22 * k} ${40 * k} q${10 * k} ${-14 * k} ${24 * k} ${-6 * k} q${8 * k} ${8 * k} ${-4 * k} ${16 * k} q${-14 * k} ${6 * k} ${-20 * k} ${-10 * k}z" fill="#fff3"/><path d="M${56 * k} ${58 * k} q${14 * k} ${-8 * k} ${22 * k} ${4 * k} q${-2 * k} ${14 * k} ${-16 * k} ${12 * k} q${-10 * k} ${-4 * k} ${-6 * k} ${-16 * k}z" fill="#fff3"/><circle cx="${40 * k}" cy="${72 * k}" r="${5 * k}" fill="#fff2"/>`;
  return `<path d="M${20 * k} ${50 * k} a${30 * k} ${14 * k} -20 0 1 ${60 * k} ${-6 * k}" stroke="#fff4" stroke-width="${5 * k}" fill="none"/><path d="M${26 * k} ${66 * k} a${26 * k} ${10 * k} -20 0 0 ${50 * k} ${-12 * k}" stroke="#0003" stroke-width="${6 * k}" fill="none"/>`;
}
let uidN = 0;
function planetSvg(p, opts = {}) {
  const st = ps(p.id), id = "pl" + p.id + "_" + (uidN++), v = PIDX[p.id] % 4, ring = p.kind === "grammar";
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
    <radialGradient id="${id}s" cx="32%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <clipPath id="${id}c"><circle cx="50" cy="50" r="34"/></clipPath></defs>
  <circle cx="50" cy="50" r="39" fill="${p.color}" opacity=".18"/>
  ${ring ? `<path d="M98 54 A48 12 0 0 0 2 54" fill="none" stroke="${p.color}" stroke-width="5" opacity=".55"/>` : ""}
  <circle cx="50" cy="50" r="34" fill="${p.color}"/>
  <g clip-path="url(#${id}c)">${texture(v, p.color)}</g>
  <circle cx="50" cy="50" r="34" fill="url(#${id}s)"/>
  ${ring ? `<path d="M2 54 A48 12 0 0 0 98 54" fill="none" stroke="${p.color}" stroke-width="5"/><path d="M8 57 A44 9 0 0 0 92 57" fill="none" stroke="#fff6" stroke-width="1.5"/>` : ""}
  ${st.passed ? `<circle cx="80" cy="20" r="14" fill="#4be3a0" stroke="#16113a" stroke-width="3"/><path d="M73 20 l5 5 l9 -10" stroke="#10301f" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}
  ${!isOpen(p.id) && !opts.noLock ? `<rect x="38" y="44" width="24" height="18" rx="4" fill="#16113a"/><path d="M43 44 v-6 a7 7 0 0 1 14 0 v6" stroke="#16113a" stroke-width="4" fill="none"/>` : ""}
  </svg>`;
}

// ================= worlds: landing scene, ground, effects =================
const reduced = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function propsFor(p) {
  let src = PITEMS[p.id].filter(it => it.e);
  if (!src.length) src = PL.filter(x => x.lesson === p.lesson && x.kind === "vocab").flatMap(x => PITEMS[x.id]).filter(it => it.e);
  const r = rng(PIDX[p.id] + 3); return src.slice().sort(() => r() - .5).slice(0, 3).map(it => it.e);
}
function sceneSvg(p) {
  const i = p.id ? PIDX[p.id] : 2, v = i % 4, id = "sc" + (p.id || "home") + "_" + (uidN++), r = rng(i + 1), st = p.id ? ps(p.id) : {};
  const gy = p.id ? 640 : 540;
  const stars = Array.from({ length: 34 }, () => `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(r() * 1.6 + .4).toFixed(1)}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`).join("");
  const a = PL[(i + 5) % PL.length], b = PL[(i + 11) % PL.length];
  const props = p.id ? propsFor(p) : [], px = [[300, 292], [415, 280], [505, 300]];
  return `<svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0826"/><stop offset=".6" stop-color="#1d1650"/><stop offset="1" stop-color="${p.color}" stop-opacity=".75"/></linearGradient>
    <radialGradient id="${id}g" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
    <clipPath id="${id}c"><ellipse cx="400" cy="${gy}" rx="760" ry="380"/></clipPath></defs>
  <rect width="800" height="340" fill="url(#${id}k)"/>${stars}
  <circle cx="160" cy="70" r="26" fill="${a.color}"/><circle cx="168" cy="76" r="26" fill="#0b0826" opacity=".45"/><circle cx="152" cy="62" r="7" fill="#fff" opacity=".25"/>
  <circle cx="660" cy="56" r="14" fill="${b.color}" opacity=".9"/>
  <ellipse cx="400" cy="${gy}" rx="772" ry="392" fill="${p.color}" opacity=".3"/>
  <ellipse cx="400" cy="${gy}" rx="760" ry="380" fill="${p.color}"/>
  <g clip-path="url(#${id}c)" transform="translate(0 ${gy - 430}) scale(1 .5)">${texture(v, p.color, 800)}</g>
  <ellipse cx="400" cy="${gy}" rx="760" ry="380" fill="url(#${id}g)"/>
  ${props.map((e, j) => `<ellipse cx="${px[j][0]}" cy="${px[j][1] + 22}" rx="24" ry="6" fill="#0004"/><text x="${px[j][0]}" y="${px[j][1] + 16}" font-size="48" text-anchor="middle">${e}</text>`).join("")}
  ${p.id ? `<ellipse cx="620" cy="318" rx="52" ry="9" fill="#0004"/><use href="#rocket" x="572" y="150" width="96" height="168"/>` : `<ellipse cx="520" cy="250" rx="34" ry="7" fill="#0004"/><use href="#rocket" x="488" y="140" width="64" height="112"/>`}
  ${st.passed ? `<line x1="455" y1="318" x2="455" y2="215" stroke="#e8e4f5" stroke-width="5" stroke-linecap="round"/><path d="M458 218 L522 236 L458 256 Z" fill="#ffc94a"/><path d="M482 228 l3 7 7 0 -6 4 2 7 -6 -4 -6 4 2 -7 -6 -4 7 0z" fill="#fff"/>` : ""}
  </svg>`;
}
function groundSvg(color, v) {
  const id = "gr" + (uidN++);
  return `<svg viewBox="0 0 800 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
    <radialGradient id="${id}g" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
    <clipPath id="${id}c"><ellipse cx="400" cy="460" rx="820" ry="440"/></clipPath></defs>
    <ellipse cx="400" cy="460" rx="832" ry="452" fill="${color}" opacity=".3"/>
    <ellipse cx="400" cy="460" rx="820" ry="440" fill="${color}"/>
    <g clip-path="url(#${id}c)" transform="translate(0 10) scale(1 .45)">${texture(v, color, 800)}</g>
    <ellipse cx="400" cy="460" rx="820" ry="440" fill="url(#${id}g)"/></svg>`;
}
let worldKey = null;
function setWorld(p, withCat) {
  const key = p ? (p.id || p.color) + (withCat ? "+cat" : "") : null;
  if (key === worldKey) return; worldKey = key;
  const g = $("#ground");
  if (!p) { document.body.classList.remove("onplanet"); g.innerHTML = ""; return; }
  document.body.classList.add("onplanet");
  document.body.style.setProperty("--tint", p.color);
  g.innerHTML = groundSvg(p.color, p.id ? PIDX[p.id] % 4 : 2);
  if (withCat) addWalker(g, { bottom: "40px", w: "88px", min: 3, max: 85 });
}
const REVIEW_WORLD = { color: "#3dd6c4" };
function flyTo(el, cb) {
  if (reduced() || !el) return cb();
  const rc = el.getBoundingClientRect(), c = el.cloneNode(true);
  c.style.cssText = `position:fixed;left:${rc.left}px;top:${rc.top}px;width:${rc.width}px;height:${rc.height}px;z-index:60;transition:transform .6s cubic-bezier(.6,0,.9,.6),opacity .3s;pointer-events:none`;
  document.body.appendChild(c);
  const s = Math.max(innerWidth, innerHeight) / rc.width * 2.4, dx = innerWidth / 2 - (rc.left + rc.width / 2), dy = innerHeight * .75 - (rc.top + rc.height / 2);
  requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = `translate(${dx}px,${dy}px) scale(${s})`; }));
  setTimeout(() => { cb(); c.style.opacity = "0"; setTimeout(() => c.remove(), 350); }, 620);
}
function fishFly(fromEl) {
  const to = $("#coinBox");
  if (reduced() || !fromEl || !to) return renderTop();
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
  const f = document.createElement("span"); f.className = "flyfish"; f.textContent = "🐟";
  f.style.left = (a.left + a.width / 2 - 16) + "px"; f.style.top = (a.top + a.height / 2 - 16) + "px";
  document.body.appendChild(f);
  for (let k = 0; k < 8; k++) {
    const sp = document.createElement("i"); sp.className = "spark"; sp.style.left = f.style.left; sp.style.top = f.style.top; document.body.appendChild(sp);
    const ang = k / 8 * Math.PI * 2;
    sp.animate([{ transform: "translate(16px,16px) scale(1)", opacity: 1 }, { transform: `translate(${16 + Math.cos(ang) * 60}px,${16 + Math.sin(ang) * 60}px) scale(.2)`, opacity: 0 }], { duration: 550, easing: "ease-out" }).onfinish = () => sp.remove();
  }
  f.animate([{ transform: "translate(0,0) scale(1.4)" }, { transform: `translate(${(b.left - a.left - a.width / 2 + 16) * .5}px,${(b.top - a.top) * .5 - 60}px) scale(1.2)`, offset: .5 }, { transform: `translate(${b.left - a.left - a.width / 2 + 16}px,${b.top - a.top - a.height / 2 + 16}px) scale(.6)`, opacity: .4 }],
    { duration: 800, easing: "ease-in-out" }).onfinish = () => { f.remove(); renderTop(); const cb = $("#coinBox"); if (cb) cb.animate([{ transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 300 }); };
}
function confetti() {
  if (reduced()) return;
  const cols = ["#ff6f59", "#ffc94a", "#3dd6c4", "#ff9ed2", "#7ad3ff", "#b38bff"];
  for (let k = 0; k < 70; k++) {
    const c = document.createElement("i"); c.className = "conf";
    c.style.left = Math.random() * 100 + "vw"; c.style.background = cols[k % cols.length];
    document.body.appendChild(c);
    c.animate([{ transform: `translateY(-20px) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 160}px, ${innerHeight + 40}px) rotate(${Math.random() * 900}deg)` }],
      { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: "cubic-bezier(.3,.6,.6,1)" }).onfinish = () => c.remove();
  }
}
(function starfield() {
  const box = document.createElement("div"); box.id = "stars"; box.setAttribute("aria-hidden", "true");
  const r = rng(7);
  box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;animation-delay:${(r() * 4).toFixed(1)}s;width:${r() > .8 ? 3 : 2}px;height:${r() > .8 ? 3 : 2}px"></i>`).join("");
  document.body.prepend(box);
})();

// ================= shop catalog =================
// Priced for the whole book: expected earnings ≈ 3,000 fish (incl. pre-test fish and game bonuses); catalog total ≈ 3,450.
// "star" = planets passed before the item can be bought, to spread purchases over the book.
const SHOP = [
  { id: "skin:mruczek", cat: "skin", name: "Mruczek", price: 0, star: 0, sk: { f: "#6f6a86", b: "#ffffff", e: "#c8f56a" } },
  { id: "skin:rudy", cat: "skin", name: "Rudzielec", price: 60, star: 2, sk: { f: "#e8862f", b: "#fff3e0", e: "#7fd36b" } },
  { id: "skin:snow", cat: "skin", name: "Śnieżek", price: 90, star: 5, sk: { f: "#f1eefc", b: "#ffffff", e: "#6fb8ff" } },
  { id: "skin:tiger", cat: "skin", name: "Tygrysek", price: 150, star: 9, sk: { f: "#f0a43a", b: "#fff1d6", e: "#9be35a", st: "#6b3d12" } },
  { id: "skin:galaxy", cat: "skin", name: "Kosmiczny", price: 220, star: 14, sk: { f: "#3d2c8f", b: "#b9a8ff", e: "#ffe066", stars: 1 } },
  { id: "skin:koko", cat: "skin", name: "Koko", price: 300, star: 17, sk: { f: "#1f1b2a", b: "#ffffff", e: "#e9d36a" } },
  { id: "skin:gold", cat: "skin", name: "Złoty kot", price: 350, star: 20, sk: { f: "#e7b52c", b: "#fff4c2", e: "#4fd1c5", stars: 1 } },
  { id: "hat:none", cat: "hat", name: "Bez czapki", price: 0, star: 0 },
  { id: "hat:bow", cat: "hat", name: "Kokardka", price: 30, star: 0 },
  { id: "hat:cap", cat: "hat", name: "Czapka z daszkiem", price: 40, star: 1 },
  { id: "hat:glasses", cat: "hat", name: "Okulary", price: 50, star: 3 },
  { id: "hat:alien", cat: "hat", name: "Czułki kosmity", price: 70, star: 4 },
  { id: "hat:pirate", cat: "hat", name: "Kapelusz pirata", price: 90, star: 7 },
  { id: "hat:santa", cat: "hat", name: "Czapka Mikołaja", price: 60, star: 5 },
  { id: "hat:phones", cat: "hat", name: "Słuchawki", price: 55, star: 6 },
  { id: "hat:crown", cat: "hat", name: "Korona", price: 150, star: 12 },
  { id: "rocket:std", cat: "rocket", name: "Biała rakieta", price: 0, star: 0, rk: { b: "#f2efff", a: "#ff6f59" } },
  { id: "rocket:red", cat: "rocket", name: "Czerwona strzała", price: 40, star: 2, rk: { b: "#ff6f59", a: "#ffffff" } },
  { id: "rocket:gold", cat: "rocket", name: "Złota rakieta", price: 200, star: 18, rk: { b: "#ffd45a", a: "#b8860b" } },
  { id: "home:flowers", cat: "home", name: "Tulipany", price: 20, star: 0, e: "🌷" },
  { id: "home:bowl", cat: "home", name: "Miska rybek", price: 25, star: 0, e: "🐟" },
  { id: "home:tree", cat: "home", name: "Drzewko", price: 30, star: 0, e: "🌳" },
  { id: "home:snowman", cat: "home", name: "Bałwan", price: 35, star: 2, e: "⛄" },
  { id: "home:lantern", cat: "home", name: "Lampion", price: 40, star: 4, e: "🏮" },
  { id: "home:post", cat: "home", name: "Drapak", price: 60, star: 3, e: "🪵" },
  { id: "home:carousel", cat: "home", name: "Karuzela", price: 70, star: 8, e: "🎠" },
  { id: "home:fountain", cat: "home", name: "Fontanna", price: 80, star: 6, e: "⛲" },
  { id: "home:house", cat: "home", name: "Domek", price: 100, star: 1, e: "🏠" },
  { id: "home:rainbow", cat: "home", name: "Tęcza", price: 110, star: 12, e: "🌈" },
  { id: "home:telescope", cat: "home", name: "Teleskop", price: 120, star: 10, e: "🔭" },
  { id: "home:beach", cat: "home", name: "Plaża", price: 150, star: 15, e: "🏖️" },
  { id: "home:mushroom", cat: "home", name: "Grzybek", price: 25, star: 1, e: "🍄" },
  { id: "home:xmas", cat: "home", name: "Choinka", price: 45, star: 2, e: "🎄" },
  { id: "home:cactus", cat: "home", name: "Kaktus", price: 30, star: 4, e: "🌵" },
  { id: "home:tent", cat: "home", name: "Namiot", price: 65, star: 9, e: "⛺" },
  { id: "home:volcano", cat: "home", name: "Wulkan", price: 90, star: 13, e: "🌋" },
  { id: "home:wheel", cat: "home", name: "Diabelski młyn", price: 100, star: 16, e: "🎡" },
  { id: "home:castle", cat: "home", name: "Zamek", price: 300, star: 22, e: "🏰" }
];
const SHOPI = {}; SHOP.forEach(x => SHOPI[x.id] = x);
const owns = id => SHOPI[id] && (SHOPI[id].price === 0 || S.inv.owned.includes(id));
const stars = () => PL.filter(p => ps(p.id).passed).length;
const skin = () => (SHOPI[S.inv.skin] || SHOPI["skin:mruczek"]).sk;
const HOME_WORLD = { color: "#c58bff", id: null };

// ================= Mruczek's look (head symbol, rocket, full body) =================
function hatFront(h) {
  return ({
    "hat:bow": `<path d="M66 24 L55 17 L55 31 Z M66 24 L77 17 L77 31 Z" fill="#ff5fa2"/><circle cx="66" cy="24" r="3.5" fill="#ff9ed2"/>`,
    "hat:cap": `<path d="M27 36 Q50 8 73 36 Z" fill="#ff6f59"/><path d="M60 35 L88 38" stroke="#ff6f59" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="20" r="3" fill="#fff"/>`,
    "hat:glasses": `<ellipse cx="39" cy="53" rx="9" ry="7" fill="#1b1630"/><ellipse cx="61" cy="53" rx="9" ry="7" fill="#1b1630"/><path d="M48 52 L52 52" stroke="#1b1630" stroke-width="3"/><path d="M34 50 l4 -2" stroke="#fff8" stroke-width="2"/>`,
    "hat:alien": `<path d="M40 30 L33 8 M60 30 L67 8" stroke="#7ddc5b" stroke-width="3"/><circle cx="33" cy="8" r="5" fill="#7ddc5b"/><circle cx="67" cy="8" r="5" fill="#7ddc5b"/>`,
    "hat:pirate": `<path d="M22 38 Q50 2 78 38 Q50 28 22 38 Z" fill="#1b1630"/><circle cx="50" cy="24" r="4.5" fill="#fff"/><path d="M46 30 L54 30" stroke="#fff" stroke-width="2"/>`,
    "hat:santa": `<path d="M26 34 Q44 2 78 20 L72 34 Z" fill="#e63946"/><ellipse cx="50" cy="35" rx="27" ry="6" fill="#fff"/><circle cx="79" cy="20" r="6" fill="#fff"/>`,
    "hat:phones": `<path d="M22 54 Q50 0 78 54" stroke="#1b1630" stroke-width="6" fill="none"/><rect x="14" y="44" width="12" height="20" rx="5" fill="#ff6f59"/><rect x="74" y="44" width="12" height="20" rx="5" fill="#ff6f59"/>`,
    "hat:crown": `<path d="M31 34 L35 14 L43 26 L50 9 L57 26 L65 14 L69 34 Z" fill="#ffc94a" stroke="#b8860b" stroke-width="1.5"/><circle cx="50" cy="28" r="3" fill="#ff5fa2"/>`
  })[h] || "";
}
function hatSide(h) {
  return ({
    "hat:bow": `<path d="M112 26 L102 20 L102 32 Z M112 26 L122 20 L122 32 Z" fill="#ff5fa2"/><circle cx="112" cy="26" r="3" fill="#ff9ed2"/>`,
    "hat:cap": `<path d="M84 34 Q104 10 124 34 Z" fill="#ff6f59"/><path d="M112 33 L136 37" stroke="#ff6f59" stroke-width="5" stroke-linecap="round"/>`,
    "hat:glasses": `<ellipse cx="99" cy="45" rx="6" ry="5" fill="#1b1630"/><ellipse cx="113" cy="45" rx="6" ry="5" fill="#1b1630"/><path d="M105 44 L107 44" stroke="#1b1630" stroke-width="2"/>`,
    "hat:alien": `<path d="M98 30 L91 10 M110 28 L117 8" stroke="#7ddc5b" stroke-width="3"/><circle cx="91" cy="10" r="4.5" fill="#7ddc5b"/><circle cx="117" cy="8" r="4.5" fill="#7ddc5b"/>`,
    "hat:pirate": `<path d="M80 36 Q104 2 128 36 Q104 26 80 36 Z" fill="#1b1630"/><circle cx="104" cy="22" r="4" fill="#fff"/>`,
    "hat:santa": `<path d="M84 32 Q100 2 130 16 L124 32 Z" fill="#e63946"/><ellipse cx="104" cy="32" rx="22" ry="4.5" fill="#fff"/><circle cx="131" cy="16" r="5" fill="#fff"/>`,
    "hat:phones": `<path d="M86 46 Q104 10 122 46" stroke="#1b1630" stroke-width="5" fill="none"/><ellipse cx="97" cy="46" rx="6" ry="9" fill="#ff6f59"/>`,
    "hat:crown": `<path d="M88 32 L92 15 L98 26 L104 10 L110 26 L116 15 L120 32 Z" fill="#ffc94a" stroke="#b8860b" stroke-width="1.5"/>`
  })[h] || "";
}
function headInner(sk, h) {
  return `<circle cx="50" cy="52" r="44" fill="#bfe9ff" opacity=".25" stroke="#e8f7ff" stroke-width="3"/>
    <path d="M24 40 L30 14 L44 32 Z" fill="${sk.f}"/><path d="M76 40 L70 14 L56 32 Z" fill="${sk.f}"/>
    <path d="M29 37 L32 22 L40 33 Z" fill="#ff9eb5"/><path d="M71 37 L68 22 L60 33 Z" fill="#ff9eb5"/>
    <ellipse cx="50" cy="56" rx="30" ry="27" fill="${sk.f}"/>
    ${sk.st ? `<path d="M50 30 L50 40 M40 32 L43 41 M60 32 L57 41" stroke="${sk.st}" stroke-width="3" stroke-linecap="round"/>` : ""}
    ${sk.stars ? `<circle cx="32" cy="46" r="1.6" fill="#fff"/><circle cx="68" cy="66" r="1.3" fill="#fff"/><circle cx="62" cy="38" r="1.2" fill="#fff"/>` : ""}
    <path d="M50 44 C38 52 34 70 50 82 C66 70 62 52 50 44 Z" fill="${sk.b}"/>
    <ellipse cx="39" cy="53" rx="6" ry="7" fill="${sk.e}"/><ellipse cx="61" cy="53" rx="6" ry="7" fill="${sk.e}"/>
    <ellipse cx="39" cy="54" rx="2.4" ry="5" fill="#1b1630"/><ellipse cx="61" cy="54" rx="2.4" ry="5" fill="#1b1630"/>
    <path d="M46 63 L54 63 L50 67 Z" fill="#ff7a9a"/>
    <path d="M50 67 Q46 72 42 70 M50 67 Q54 72 58 70" stroke="#1b1630" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M30 64 L14 61 M30 68 L15 70 M70 64 L86 61 M70 68 L85 70" stroke="#e8e4f5" stroke-width="1.6" stroke-linecap="round"/>
    ${hatFront(h)}
    <path d="M22 26 Q30 12 46 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
}
function rocketInner(rk) {
  return `<path d="M22 76 Q30 104 38 76 Z" fill="#ffc94a"><animate attributeName="d" values="M22 76 Q30 104 38 76 Z;M22 76 Q30 94 38 76 Z;M22 76 Q30 104 38 76 Z" dur=".5s" repeatCount="indefinite"/></path>
    <path d="M25 76 Q30 92 35 76 Z" fill="#ff6f59"/>
    <path d="M16 50 L3 80 L17 73 Z" fill="${rk.a}"/><path d="M44 50 L57 80 L43 73 Z" fill="${rk.a}"/>
    <path d="M30 3 C45 18 47 42 44 72 L16 72 C13 42 15 18 30 3 Z" fill="${rk.b}"/>
    <path d="M30 3 C45 18 47 42 44 72 L38 72 C40 42 38 18 30 3 Z" fill="#000" opacity=".12"/>
    <path d="M21 14 Q30 8 39 14" stroke="${rk.a}" stroke-width="5" fill="none"/>
    <circle cx="30" cy="38" r="9" fill="#7ad3ff" stroke="#3b3550" stroke-width="3"/><circle cx="27" cy="35" r="3" fill="#fff" opacity=".8"/>
    <rect x="21" y="72" width="18" height="6" rx="2" fill="#6b6a8a"/><path d="M30 58 L30 72" stroke="${rk.a}" stroke-width="4"/>`;
}
function bodySvg(sk, h) {
  const leg = (x, cls, dark) => `<rect class="leg ${cls}" x="${x}" y="78" width="10" height="24" rx="5" fill="${sk.f}" ${dark ? 'opacity=".7"' : ""} style="transform-origin:${x + 5}px 80px"/>`;
  return `<svg viewBox="0 0 140 112" aria-hidden="true">
    <ellipse cx="70" cy="106" rx="44" ry="5" fill="#0004"/>
    <path class="tail" d="M32 72 Q6 66 12 34" stroke="${sk.f}" stroke-width="9" fill="none" stroke-linecap="round" style="transform-origin:32px 72px"/>
    ${leg(38, "l2", 1)}${leg(86, "l4", 1)}
    <ellipse cx="66" cy="72" rx="38" ry="20" fill="${sk.f}"/>
    ${sk.st ? `<path d="M50 54 Q54 64 50 74 M64 52 Q68 62 64 72 M78 54 Q82 64 78 74" stroke="${sk.st}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}
    ${sk.stars ? `<circle cx="48" cy="64" r="1.8" fill="#fff"/><circle cx="70" cy="60" r="1.4" fill="#fff"/><circle cx="84" cy="70" r="1.6" fill="#fff"/><circle cx="58" cy="76" r="1.2" fill="#fff"/>` : ""}
    <ellipse cx="72" cy="82" rx="26" ry="9" fill="${sk.b}"/>
    ${leg(48, "l1")}${leg(96, "l3")}
    <path d="M88 34 L92 12 L103 28 Z M106 28 L117 12 L121 34 Z" fill="${sk.f}"/>
    <path d="M91 31 L93 18 L100 28 Z M109 28 L116 18 L118 31 Z" fill="#ff9eb5"/>
    <circle cx="104" cy="48" r="22" fill="${sk.f}"/>
    ${sk.st ? `<path d="M104 27 L104 35 M96 29 L98 36 M112 29 L110 36" stroke="${sk.st}" stroke-width="3" stroke-linecap="round"/>` : ""}
    <ellipse cx="108" cy="58" rx="13" ry="9" fill="${sk.b}"/>
    <ellipse cx="99" cy="45" rx="4" ry="5" fill="${sk.e}"/><ellipse cx="113" cy="45" rx="4" ry="5" fill="${sk.e}"/>
    <ellipse cx="99.5" cy="46" rx="1.6" ry="3.6" fill="#1b1630"/><ellipse cx="113.5" cy="46" rx="1.6" ry="3.6" fill="#1b1630"/>
    <path d="M104 53 L110 53 L107 56 Z" fill="#ff7a9a"/>
    <path d="M95 57 L80 54 M95 60 L81 62 M118 57 L134 53 M118 60 L133 62" stroke="#e8e4f5" stroke-width="1.3" stroke-linecap="round"/>
    ${hatSide(h)}
    <circle cx="104" cy="46" r="31" fill="#bfe9ff" opacity=".16" stroke="#e8f7ff" stroke-width="2.5"/>
    <path d="M82 32 Q90 20 104 17" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
  </svg>`;
}
function applyLook() {
  const h = $("#mruczek"), r = $("#rocket");
  if (h) h.innerHTML = headInner(skin(), S.inv.hat);
  if (r) r.innerHTML = rocketInner((SHOPI[S.inv.rocket] || SHOPI["rocket:std"]).rk);
  document.querySelectorAll(".walker .flip").forEach(f => f.innerHTML = bodySvg(skin(), S.inv.hat));
}

// ================= walking Mruczek =================
const walkers = [];
let walkT = 0;
function addWalker(box, o = {}) {
  if (!box) return null;
  const el = document.createElement("div");
  el.className = "walker" + (o.tap ? " tap" : "");
  el.style.cssText = `bottom:${o.bottom || "6%"};width:${o.w || "110px"}`;
  el.innerHTML = `<div class="flip">${bodySvg(skin(), S.inv.hat)}</div>`;
  box.appendChild(el);
  const w = { el, x: o.x ?? 20 + Math.random() * 40, min: o.min ?? 5, max: o.max ?? 75, target: 0, pause: now() + 600, dir: 1, speed: o.speed || 9 };
  w.target = w.min + Math.random() * (w.max - w.min);
  el.style.left = w.x + "%";
  if (o.tap) el.onclick = e => { e.stopPropagation(); jump(el); speak("Meow!"); };
  walkers.push(w);
  if (!walkT && !reduced()) walkT = requestAnimationFrame(walkLoop);
  return w;
}
let lastWalk = 0;
function walkLoop(t) {
  const dt = Math.min(0.05, (t - (lastWalk || t)) / 1000); lastWalk = t;
  for (let i = walkers.length - 1; i >= 0; i--) {
    const w = walkers[i];
    if (!w.el.isConnected) { walkers.splice(i, 1); continue; }
    if (now() < w.pause) { w.el.classList.remove("walking"); continue; }
    const dx = w.target - w.x;
    if (Math.abs(dx) < .6) { w.pause = now() + 900 + Math.random() * 2600; w.target = w.min + Math.random() * (w.max - w.min); continue; }
    w.dir = Math.sign(dx); w.x += w.dir * w.speed * dt;
    w.el.classList.add("walking");
    w.el.style.left = w.x + "%";
    w.el.firstChild.style.transform = w.dir < 0 ? "scaleX(-1)" : "none";
  }
  walkT = walkers.length ? requestAnimationFrame(walkLoop) : 0;
  if (!walkT) lastWalk = 0;
}
function jump(el) { if (!reduced() && el.animate) el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-34%)", offset: .4 }, { transform: "translateY(0)" }], { duration: 480, easing: "ease-out" }); }
function cheer() { walkers.forEach(w => w.el.isConnected && jump(w.el)); }

// ================= shop =================
let shopTab = "skin", armed = null;
function shopPreview(x) {
  if (x.cat === "skin") return `<div class="pv">${bodySvg(x.sk, S.inv.hat)}</div>`;
  if (x.cat === "hat") return `<div class="pv">${bodySvg(skin(), x.id)}</div>`;
  if (x.cat === "rocket") return `<div class="pv"><svg viewBox="0 0 60 100" style="height:100%">${rocketInner(x.rk)}</svg></div>`;
  return `<div class="pv emo">${x.e}</div>`;
}
function renderShop() {
  const tabs = [["skin", "Futerka"], ["hat", "Czapki"], ["rocket", "Rakiety"], ["home", "Planeta"]];
  const st = stars();
  let h = `<div class="row" style="justify-content:space-between"><h1 style="font-size:32px">Sklep Mruczka</h1><div class="coin big" style="font-size:26px">🐟 ${S.coins}</div></div>
    <p class="mute" style="margin:2px 0 0">Kupuj za rybki. Niektóre rzeczy otwierają się po zdobyciu gwiazdek ⭐ (masz ${st}).</p>
    <div class="tabs">${tabs.map(([k, t]) => `<button data-t="${k}" class="${shopTab === k ? "on" : ""}">${t}</button>`).join("")}</div><div class="shop">`;
  SHOP.filter(x => x.cat === shopTab).forEach(x => {
    const own = owns(x.id), locked = !own && st < x.star, poor = !own && S.coins < x.price;
    const worn = (x.cat === "skin" && S.inv.skin === x.id) || (x.cat === "hat" && S.inv.hat === x.id) || (x.cat === "rocket" && S.inv.rocket === x.id);
    const onPlanet = x.cat === "home" && S.inv.placed[x.id];
    let btn;
    if (locked) btn = `<button class="ghost mini" disabled>🔒 ⭐ ${x.star}</button>`;
    else if (!own) btn = `<button class="${armed === x.id ? "cta" : "ghost"} mini" data-buy="${x.id}" ${poor ? "disabled" : ""}>${armed === x.id ? "Kupuję! ✓" : "🐟 " + x.price}</button>`;
    else if (x.cat === "home") btn = `<button class="ghost mini" data-home="1">${onPlanet ? "Na planecie ✓" : "Postaw na planecie"}</button>`;
    else btn = worn ? `<button class="mini cta" disabled>Założone ✓</button>` : `<button class="ghost mini" data-wear="${x.id}">Załóż</button>`;
    h += `<div class="item ${locked ? "locked" : ""} ${worn ? "worn" : ""}">${shopPreview(x)}<b>${esc(x.name)}</b>${btn}</div>`;
  });
  h += `</div><div style="margin-top:16px" class="row"><button class="ghost" id="toHome">Planeta Mruczka →</button><button class="ghost" id="toMap">← Mapa</button></div>`;
  $("#app").innerHTML = h;
  $("#app").querySelectorAll(".tabs button").forEach(b => b.onclick = () => { shopTab = b.dataset.t; armed = null; renderShop(); });
  $("#app").querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
    const x = SHOPI[b.dataset.buy];
    if (armed !== x.id) { armed = x.id; renderShop(); return; } // second tap confirms
    if (S.coins < x.price || stars() < x.star) return;
    S.coins -= x.price; S.spent = (S.spent || 0) + x.price; S.inv.owned.push(x.id); armed = null;
    if (x.cat === "skin") S.inv.skin = x.id; if (x.cat === "hat") S.inv.hat = x.id; if (x.cat === "rocket") S.inv.rocket = x.id;
    log("buy", null, { item: x.id, name: x.name, price: x.price }); save(); applyLook(); confetti(); renderTop(); renderShop();
  });
  $("#app").querySelectorAll("[data-wear]").forEach(b => b.onclick = () => {
    const x = SHOPI[b.dataset.wear];
    if (x.cat === "skin") S.inv.skin = x.id; if (x.cat === "hat") S.inv.hat = x.id; if (x.cat === "rocket") S.inv.rocket = x.id;
    save(); applyLook(); renderShop();
  });
  $("#app").querySelectorAll("[data-home]").forEach(b => b.onclick = () => go({ view: "home", edit: true }));
  $("#toHome").onclick = () => go({ view: "home" });
  $("#toMap").onclick = () => go({ view: "map" });
}

// ================= Mruczek's home planet =================
let pick = null;
function renderHome() {
  const edit = !!V.edit, placed = S.inv.placed;
  const ownedHome = SHOP.filter(x => x.cat === "home" && owns(x.id));
  const tray = ownedHome.filter(x => !placed[x.id]);
  let h = `<div class="row" style="justify-content:space-between"><h1 style="font-size:30px">Planeta Mruczka</h1>
    <div class="row" style="gap:8px"><button class="${edit ? "cta" : "ghost"} mini" id="edit">${edit ? "Gotowe ✓" : "✏️ Urządzaj"}</button><button class="ghost mini" id="shop">Sklep 🐟</button></div></div>
    <div class="homeScene" id="hs">${sceneSvg(HOME_WORLD)}<div class="ground" id="hg"></div>
    ${!ownedHome.length ? `<div class="bubble">To moja planeta! Kup coś w sklepie i postaw tutaj.</div>` : edit ? `<div class="bubble">${pick ? "Dotknij ziemi, żeby postawić: " + esc(SHOPI[pick].name) : "Wybierz rzecz z dołu, a potem dotknij ziemi. Dotknij rzeczy na planecie, żeby ją zabrać."}</div>` : ""}</div>`;
  if (edit) h += `<div class="tray">${tray.length ? tray.map(x => `<button class="titem ${pick === x.id ? "on" : ""}" data-pick="${x.id}"><span>${x.e}</span><small>${esc(x.name)}</small></button>`).join("") : `<p class="mute small">Wszystko stoi na planecie. Kup więcej w sklepie!</p>`}</div>`;
  h += `<div style="margin-top:14px"><button class="ghost" id="toMap">← Mapa</button></div>`;
  $("#app").innerHTML = h;
  const g = $("#hg");
  Object.entries(placed).filter(([id]) => owns(id)).sort((a, b) => a[1].y - b[1].y).forEach(([id, pos]) => {
    const it = document.createElement("button"); it.className = "placed"; it.textContent = SHOPI[id].e;
    it.style.cssText = `left:${pos.x}%;top:${pos.y}%;font-size:${34 + pos.y * .5}px;z-index:${Math.round(pos.y)}`;
    it.setAttribute("aria-label", SHOPI[id].name);
    it.onclick = e => { e.stopPropagation(); if (edit) { delete placed[id]; save(); renderHome(); } else jump(it); };
    g.appendChild(it);
  });
  addWalker(g, { bottom: "18%", w: "clamp(90px,22vw,140px)", tap: true, min: 2, max: 78 });
  g.onclick = e => {
    if (!edit || !pick) return;
    const r = g.getBoundingClientRect();
    placed[pick] = { x: Math.max(4, Math.min(92, (e.clientX - r.left) / r.width * 100)), y: Math.max(2, Math.min(80, (e.clientY - r.top) / r.height * 100)) };
    pick = null; save(); renderHome();
  };
  $("#app").querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { pick = pick === b.dataset.pick ? null : b.dataset.pick; renderHome(); });
  $("#edit").onclick = () => { pick = null; V.edit = !edit; renderHome(); };
  $("#shop").onclick = () => go({ view: "shop" });
  $("#toMap").onclick = () => go({ view: "map" });
}

// ================= top bar =================
function renderTop() {
  const passed = PL.filter(p => ps(p.id).passed).length;
  $("#top").innerHTML = `
    <button class="icon-btn" id="homeBtn" aria-label="Mapa">${catSvg("cat")}</button>
    <div class="name">Mruczek</div>
    <div class="coin" id="coinBox" title="Rybki">🐟 ${S.coins}</div>
    <div class="coin" title="Planety">⭐ ${passed}/${PL.length}</div>
    <button class="icon-btn" id="parentBtn" aria-label="Panel rodzica">⚙︎</button>`;
  $("#homeBtn").querySelector("svg").style.cssText = "width:36px;height:36px";
  $("#homeBtn").onclick = () => go({ view: "map" });
  $("#parentBtn").onclick = () => go({ view: "pin" });
}

// ================= map =================
function currentPlanet() { return PL.find(p => isOpen(p.id) && !ps(p.id).passed) || null; }
function renderMap() {
  const cur = currentPlanet(), due = dueItems().length;
  const lines = cur ? ["Lecimy dalej? Planeta " + cur.name + " czeka!", "Miau! Gotowa na nowe słowa?", "Każda planeta = nowa naklejka ⭐"] : ["Wszystkie planety zdobyte! Jesteś mistrzynią!"];
  let html = `<div class="guide">${catSvg()}<div class="bubble">${esc(lines[Math.floor(Math.random() * lines.length)])}</div></div>`;
  html += `<div class="hub"><button id="hubHome"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#c58bff" opacity=".2"/><circle cx="50" cy="50" r="34" fill="#c58bff"/><circle cx="40" cy="38" r="12" fill="#fff" opacity=".25"/><text x="50" y="62" font-size="34" text-anchor="middle">🏠</text></svg><span><b>Planeta Mruczka</b><small>Urządź swoją planetę</small></span></button>
    <button id="hubShop"><span class="shopico">🛍️</span><span><b>Sklep</b><small>🐟 ${S.coins} do wydania</small></span></button></div>`;
  if (stars() > 0) { const left = Math.max(0, MIX_PAID_PER_DAY - mixToday().n);
    html += `<button class="review mix" id="mixBtn"><span style="font-size:34px">🏁</span><span><b class="big" style="font-size:21px">Kosmiczny maraton</b><br><span class="small">Słowa ze wszystkich zdobytych planet. ${left ? "Dziś jeszcze " + left + "× z rybkami 🐟" : "Dziś już bez rybek – ale ćwiczyć można!"}</span></span></button>`; }
  if (due) html += `<button class="review" id="reviewBtn"><span style="font-size:34px">🛟</span><span><b class="big" style="font-size:21px">Misja ratunkowa</b><br><span class="small">${due} ${due === 1 ? "słowo ucieka" : "słów ucieka"} z dawnych planet. Złap je!</span></span></button>`;
  const lessons = [...new Set(PL.map(p => p.lesson))];
  lessons.forEach(L => {
    html += `<div class="lesson"><h2>Lekcja ${L}</h2><span>${esc(BOOK.lessons[L] || "")}</span></div><div class="path">`;
    PL.filter(p => p.lesson === L).forEach(p => {
      const open = isOpen(p.id), st = ps(p.id), n = PITEMS[p.id].length;
      const sub = st.passed ? "Zdobyta ✓" : !open ? "Zamknięta" : p.kind === "grammar" ? "Gramatyka" : n + " słów";
      html += `<button class="node ${open ? "" : "locked"} ${cur && cur.id === p.id ? "current" : ""}" data-p="${p.id}" ${open ? "" : "aria-disabled='true'"}>${planetSvg(p)}${cur && cur.id === p.id ? `<svg class="rkt" viewBox="0 0 60 100" aria-hidden="true"><use href="#rocket"/></svg>` : ""}<span><b>${esc(p.name)}</b><small>${sub}</small></span></button>`;
    });
    html += `</div>`;
  });
  $("#app").innerHTML = html;
  $("#app").querySelectorAll(".node").forEach(b => b.onclick = () => {
    const id = b.dataset.p;
    if (!isOpen(id)) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); return; }
    flyTo(b.querySelector("svg"), () => go({ view: "planet", id }));
  });
  const rb = $("#reviewBtn"); if (rb) rb.onclick = startReview;
  const mb = $("#mixBtn"); if (mb) mb.onclick = startMarathon;
  $("#hubHome").onclick = () => go({ view: "home" });
  $("#hubShop").onclick = () => go({ view: "shop" });
  if (cloud === "on") cloudPull(false).then(ch => { if (ch && V.view === "map") render(); });
}

// ================= planet =================
const VG = [["learn", "Poznaj słowa", "Posłuchaj i obejrzyj każde słowo"], ["listen", "Nakarm Mruczka", "Usłysz słowo i wybierz właściwą rybkę"], ["spell", "Literkowy deszcz", "Ułóż słowo z literek"], ["type", "Most do gwiazd", "Napisz słowo po angielsku"]];
const GG = [["rule", "Zasada", "Przeczytaj, jak to działa"], ["gpick", "Wybierz dobrze", "Wybierz poprawną odpowiedź"], ["gtype", "Napisz sama", "Wpisz odpowiedź"]];
function gamesDone(p) { const g = ps(p.id).games, list = p.kind === "vocab" ? ["listen", "spell", "type"] : ["gpick", "gtype"]; return list.every(k => g[k] > 0); }
function renderPlanet() {
  const p = PL[PIDX[V.id]], st = ps(p.id), steps = p.kind === "vocab" ? VG : GG;
  const canCheck = !S.settings.needGames || gamesDone(p);
  if (p.kind === "vocab" && S.settings.pretest && !st.pre) {
    $("#app").innerHTML = `<div class="scene">${sceneSvg(p)}<div class="bubble">Wylądowaliśmy na planecie ${esc(p.name)}! Może znasz już niektóre słowa?</div></div>
      <div class="card glass" style="text-align:center;display:grid;gap:12px;justify-items:center">
      <h2 style="font-size:28px">Szybki test na start</h2><p class="mute" style="margin:0">Napisz po angielsku słowa, które znasz. Których nie znasz – kliknij „Nie wiem”. Znane słowa pominiemy w grach.</p>
      <div class="row" style="justify-content:center"><button class="cta" id="preGo">Start</button><button class="ghost" id="preSkip">Pomiń</button></div></div>`;
    $("#preGo").onclick = () => runQuiz({ title: "Szybki test", mode: "pre", pid: p.id, qs: shuffle(PITEMS[p.id]).map(it => ({ t: "type", it })), done: r => { ps(p.id).pre = true; log("pretest", p.id, { known: r.filter(x => x.ok).length, total: r.length }); save(); go({ view: "planet", id: p.id }); } });
    $("#preSkip").onclick = () => { st.pre = true; save(); render(); };
    addWalker($(".scene"), { bottom: "3%", w: "clamp(80px,20vw,120px)", tap: true, min: 4, max: 42 });
    return;
  }
  const last = st.checks[st.checks.length - 1];
  let html = `<div class="scene">${sceneSvg(p)}<div class="bubble">${st.passed ? "Ta planeta jest już Twoja! Flaga stoi! Możesz ćwiczyć dalej." : canCheck ? "Brawo! Teraz sprawdzian – postaw flagę na tej planecie!" : "Zagraj we wszystkie gry, a potem sprawdzian."}</div></div>
    <div><h1 style="font-size:32px">${esc(p.name)}</h1><span class="mute">Lekcja ${p.lesson} · ${p.kind === "vocab" ? PITEMS[p.id].length + " słów" : "gramatyka"}</span></div>
    <div class="steps">`;
  steps.forEach(([k, t, d], i) => {
    const done = k === "learn" || k === "rule" ? st.games[k] > 0 : st.games[k] > 0;
    html += `<button class="step ${done ? "done" : ""}" data-g="${k}"><span class="n">${done ? "✓" : i + 1}</span><span><b>${t}</b><span class="mute small">${d}</span></span></button>`;
  });
  html += `<button class="step check ${canCheck ? "" : "lockd"}" data-g="check"><span class="n" style="background:var(--gold);color:#3a2a00">★</span><span><b>Sprawdzian</b><span class="mute small">${last ? "Ostatnio: " + last.score + "/" + last.total + (last.passed ? " ✓" : "") : "Zdaj, żeby otworzyć następną planetę"}</span></span></button></div>`;
  $("#app").innerHTML = html;
  addWalker($(".scene"), { bottom: "3%", w: "clamp(80px,20vw,120px)", tap: true, min: 4, max: 42 });
  $("#app").querySelectorAll(".step").forEach(b => b.onclick = () => {
    const g = b.dataset.g;
    if (g === "check") { if (!canCheck) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); return; } return startCheck(p); }
    if (g === "learn" || g === "rule") return go({ view: "learn", id: p.id });
    startGame(p, g);
  });
}
function renderLearn() {
  const p = PL[PIDX[V.id]];
  ps(p.id).games[p.kind === "vocab" ? "learn" : "rule"] = (ps(p.id).games[p.kind === "vocab" ? "learn" : "rule"] || 0) + 1; save();
  let html = `<div class="row" style="justify-content:space-between"><h1 style="font-size:28px">${p.kind === "vocab" ? "Poznaj słowa" : "Zasada"}</h1><button class="ghost" id="back">← Wróć</button></div>`;
  if (p.kind === "vocab") {
    html += `<p class="mute">Dotknij karty, żeby usłyszeć słowo.</p><div class="words">` +
      PITEMS[p.id].map(it => `<button class="wcard" data-k="${esc(it.key)}"><span class="e">${it.e || "🔊"}</span><b>${esc(it.en)}</b><small>${esc(it.pl)}</small></button>`).join("") + `</div>`;
  } else {
    html += `<div class="card rule" style="margin-top:12px">${esc(p.rule)}</div><h3 style="margin:18px 0 8px">Przykłady</h3><div class="list">` +
      PITEMS[p.id].slice(0, 5).map(it => `<div class="li"><span>${esc(it.q.replace("___", it.a))}</span></div>`).join("") + `</div>`;
  }
  html += `<div style="margin-top:18px"><button class="cta" id="back2">Gotowe!</button></div>`;
  $("#app").innerHTML = html;
  $("#back").onclick = $("#back2").onclick = () => go({ view: "planet", id: p.id });
  $("#app").querySelectorAll(".wcard").forEach(b => b.onclick = () => speak(ITEMS[b.dataset.k].say));
}

// ================= game builders =================
function practiceItems(p) {
  const all = PITEMS[p.id], rest = all.filter(it => !(S.words[it.key] && S.words[it.key].pre));
  return rest.length >= 4 ? rest : all;
}
function startGame(p, g) {
  const items = shuffle(practiceItems(p));
  const titles = { listen: "Nakarm Mruczka", spell: "Literkowy deszcz", type: "Most do gwiazd", gpick: "Wybierz dobrze", gtype: "Napisz sama" };
  runQuiz({ title: titles[g], mode: "game", pid: p.id, qs: items.map(it => ({ t: g, it })),
    done: r => { ps(p.id).games[g] = (ps(p.id).games[g] || 0) + 1; addFish(3); log("game", p.id, { g, right: r.filter(x => x.ok).length, total: r.length }); save();
      showResult({ title: "Koniec gry!", r, bonus: 3, back: () => go({ view: "planet", id: p.id }) }); } });
}
function startCheck(p) {
  let qs;
  if (p.kind === "vocab") {
    // The check always covers every word of the planet (the pre-test only shortens the games).
    const mine = shuffle(PITEMS[p.id]), rev = dueItems().map(k => ITEMS[k]).filter(it => it.pid !== p.id && it.kind === "w").slice(0, 5);
    const all = shuffle(mine.concat(rev)), nType = Math.ceil(all.length / 2);
    qs = all.map((it, i) => ({ t: i < nType ? "type" : i % 2 ? "listen" : "pl2en", it, own: it.pid === p.id }));
    qs = shuffle(qs);
  } else {
    const items = shuffle(PITEMS[p.id]).slice(0, 12);
    qs = items.map((it, i) => ({ t: i % 3 === 2 ? "gpick" : "gtype", it, own: true }));
  }
  runQuiz({ title: "Sprawdzian: " + p.name, mode: "check", pid: p.id, qs, done: r => {
    const own = r.filter(x => x.q.own), score = own.filter(x => x.ok).length, total = own.length;
    const passed = score / total >= S.settings.passPct / 100 - 1e-9, st = ps(p.id);
    const missed = own.filter(x => !x.ok).map(x => x.q.it.key);
    st.checks.push({ t: now(), score, total, passed, missed }); if (st.checks.length > 30) st.checks.shift();
    const first = passed && !st.passed;
    if (passed) { st.passed = true; if (first) addFish(20); }
    log("check", p.id, { score, total, passed, missed }); save();
    showResult({ title: passed ? (first ? "Planeta zdobyta! ⭐" : "Zdane!") : "Prawie! Jeszcze raz?", r: own, check: { passed, score, total, first, p, missedItems: missed.map(k => ITEMS[k]) },
      back: () => go(passed ? { view: "map" } : { view: "planet", id: p.id }) });
  } });
}
function startReview() {
  const items = dueItems().slice(0, 12).map(k => ITEMS[k]);
  if (!items.length) return;
  const types = ["listen", "pl2en", "type", "spell"];
  runQuiz({ title: "Misja ratunkowa", mode: "review", qs: shuffle(items).map((it, i) => ({ t: it.kind === "g" ? (i % 2 ? "gpick" : "gtype") : types[i % 4], it })),
    done: r => { log("review", null, { right: r.filter(x => x.ok).length, total: r.length }); save();
      showResult({ title: "Misja zakończona!", r, back: () => go({ view: "map" }) }); } });
}

// ================= Kosmiczny maraton: mixed practice from all passed planets =================
const MIX_WORLD = { color: "#ffc94a" };
const MIX_PAID_PER_DAY = 3;
function mixToday() { const d = dayKey(now()); if (!S.mix || S.mix.day !== d) S.mix = { day: d, n: 0 }; return S.mix; }
function startMarathon() {
  const pool = PL.filter(p => ps(p.id).passed).flatMap(p => PITEMS[p.id]);
  if (!pool.length) return;
  // Weighted pick: mistakes, not-yet-known words and long-unseen words come up more often.
  const weight = it => { const w = S.words[it.key]; if (!w) return 4; return 1 + Math.min(w.wrong, 5) * 2 + (w.box < 3 ? 3 : 0) + Math.min((now() - (w.last || 0)) / DAY / 7, 3); };
  const left = pool.slice(), picked = [];
  while (picked.length < 15 && left.length) {
    const tot = left.reduce((s, it) => s + weight(it), 0); let r = Math.random() * tot, i = 0;
    while (i < left.length - 1 && (r -= weight(left[i])) > 0) i++;
    picked.push(left.splice(i, 1)[0]);
  }
  const paid = mixToday().n < MIX_PAID_PER_DAY, vt = ["type", "listen", "type", "pl2en", "spell"];
  runQuiz({ title: "Kosmiczny maraton", mode: "mix", paid, qs: shuffle(picked).map((it, i) => ({ t: it.kind === "g" ? (i % 2 ? "gpick" : "gtype") : vt[i % 5], it })),
    done: r => { const m = mixToday(); m.n++; if (paid) addFish(5);
      log("mix", null, { right: r.filter(x => x.ok).length, total: r.length, paid }); save();
      showResult({ title: "Maraton ukończony!", r, bonus: paid ? 5 : 0, note: paid ? "" : "Dziś maratony już nie dają rybek – Mruczek jest zmęczony. Ale ćwiczenie i tak się liczy!", back: () => go({ view: "map" }) }); } });
}

// ================= quiz runner =================
function options(it, n = 3) {
  const pool = (it.kind === "w" ? PITEMS[it.pid] : []).filter(x => x.key !== it.key && x.pl !== it.pl);
  let d = shuffle(pool).slice(0, n - 1);
  if (d.length < n - 1) d = d.concat(shuffle(Object.values(ITEMS).filter(x => x.kind === "w" && x.key !== it.key && x.pl !== it.pl && !d.includes(x))).slice(0, n - 1 - d.length));
  return shuffle([it].concat(d));
}
function gChoices(it) {
  if (it.ch) return shuffle(it.ch);
  const others = [...new Set(PITEMS[it.pid].map(x => x.a).filter(a => a !== it.a))];
  return shuffle([it.a].concat(shuffle(others).slice(0, 2)));
}
function checkTyped(val, it) {
  if (it.kind === "g") return norm(val) === norm(it.a) ? "ok" : "no";
  const v = compact(val); if (!v) return "no";
  const targets = (SYN[it.pl] || [it.en]).map(compact);
  if (targets.includes(v)) return "ok";
  if (S.settings.typo && targets.some(t => t.length >= 5 && lev(v, t) <= 1)) return "almost";
  return "no";
}
function runQuiz(cfg) {
  const Q = { ...cfg, i: 0, res: [] };
  V = { view: "quiz", Q }; renderTop(); setWorld(Q.pid ? PL[PIDX[Q.pid]] : Q.mode === "mix" ? MIX_WORLD : REVIEW_WORLD, true); showQ(Q); window.scrollTo(0, 0);
}
function answer(Q, ok, extra) {
  const q = Q.qs[Q.i]; Q.res.push({ q, ok, it: q.it });
  const wasKnown = S.words[q.it.key] && S.words[q.it.key].box >= 3;
  if (Q.mode !== "pre") record(q.it.key, ok, Q.mode === "game" ? "game" : "check");
  else record(q.it.key, ok, "pre");
  // Pre-test 1 per word she already knows; games 1 (0 for known words, but +3 for finishing a game); checks 2; rescue missions 3.
  const gain = !ok ? 0 : Q.mode === "pre" ? 1 : Q.mode === "review" ? 3 : Q.mode === "check" ? 2 : Q.mode === "mix" ? (Q.paid ? 1 : 0) : wasKnown ? 0 : 1;
  addFish(gain);
  const fb = $("#fb"), it = q.it;
  const right = it.kind === "w" ? it.en : it.a;
  if (ok) {
    fb.className = "fb ok"; fb.textContent = extra === "almost" ? "Prawie idealnie! Pisze się: " + right : ["Super!", "Brawo!", "Mrrr, pycha!", "Tak jest!"][Math.floor(Math.random() * 4)];
    const c = $("#qcat"); if (c) { c.classList.remove("chomp"); void c.offsetWidth; c.classList.add("chomp"); }
    if (gain) fishFly($("#app .opt.good") || $("#app .slots") || $("#fb"));
    cheer();
    if (it.kind === "w" && q.t !== "listen") speak(it.say);
    setTimeout(() => next(Q), extra === "almost" ? 2000 : 900);
  } else {
    fb.className = "fb no"; fb.innerHTML = Q.mode === "pre" ? "Nic nie szkodzi – nauczymy się!" : "Poprawnie: <b>" + esc(right) + "</b>";
    if (it.kind === "w") speak(it.say);
    const nb = $("#qnext"); if (nb) { nb.hidden = false; nb.focus(); }
  }
}
function next(Q) {
  Q.i++; save();
  if (Q.i >= Q.qs.length) { Q.done(Q.res); return; }
  showQ(Q);
}
function showQ(Q) {
  const q = Q.qs[Q.i], it = q.it, pct = Math.round(Q.i / Q.qs.length * 100);
  let body = "";
  const head = `<div class="row" style="justify-content:space-between"><b class="big" style="font-size:22px">${esc(Q.title)}</b><button class="ghost mini" id="quit">✕ Wyjdź</button></div>
    <div class="bar"><i style="width:${pct}%"></i></div><div class="small mute">${Q.i + 1} / ${Q.qs.length}</div>`;
  if (q.t === "listen") {
    body = `<div class="prompt"><svg id="qcat" class="cat" style="width:96px;height:96px" viewBox="0 0 100 100"><use href="#mruczek"/></svg><div class="mute">Posłuchaj i wybierz</div><button class="say" id="say" aria-label="Posłuchaj">🔊</button></div>
      <div class="opts">${options(it).map(o => `<button class="opt" data-k="${esc(o.key)}">${o.e ? `<span class="e">${o.e}</span>` : "🐟"} ${esc(o.en)}</button>`).join("")}</div>`;
  } else if (q.t === "pl2en") {
    body = `<div class="prompt">${it.e ? `<div class="e">${it.e}</div>` : ""}<div class="pl">${esc(it.pl)}</div><div class="mute">Jak to jest po angielsku?</div></div>
      <div class="opts">${options(it).map(o => `<button class="opt" data-k="${esc(o.key)}">${esc(o.en)}</button>`).join("")}</div>`;
  } else if (q.t === "type") {
    body = `<div class="prompt">${it.e ? `<div class="e">${it.e}</div>` : ""}<div class="pl">${esc(it.pl)}</div><div class="mute">Napisz po angielsku</div></div>
      <form id="tf" class="row" autocomplete="off"><input id="ti" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Odpowiedź"><button class="cta" style="flex:1">Sprawdź</button><button type="button" class="ghost" id="idk">Nie wiem</button></form>`;
  } else if (q.t === "spell") {
    const chars = [...it.en.toLowerCase()];
    body = `<div class="prompt">${it.e ? `<div class="e">${it.e}</div>` : ""}<div class="pl">${esc(it.pl)}</div><button class="say" id="say" aria-label="Posłuchaj">🔊</button></div>
      <div class="slots">${chars.map((c, i) => c === " " || c === "-" ? `<span class="slot sp">${c === "-" ? "-" : ""}</span>` : `<span class="slot" data-i="${i}"></span>`).join("")}</div>
      <div class="tiles" id="tiles"></div><div class="row" style="justify-content:center"><button class="ghost mini" id="idk">Nie wiem</button></div>`;
  } else if (q.t === "gpick") {
    body = `<div class="prompt"><div class="q">${esc(it.q).replace("___", "<u>&nbsp;?&nbsp;</u>")}</div></div>
      <div class="opts">${gChoices(it).map(c => `<button class="opt" data-a="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
  } else if (q.t === "gtype") {
    body = `<div class="prompt"><div class="q">${esc(it.q).replace("___", "<u>&nbsp;?&nbsp;</u>")}</div><div class="mute">Wpisz brakujące słowo</div></div>
      <form id="tf" class="row" autocomplete="off"><input id="ti" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Odpowiedź"><button class="cta" style="flex:1">Sprawdź</button><button type="button" class="ghost" id="idk">Nie wiem</button></form>`;
  }
  $("#app").innerHTML = `<div class="game">${head}${body}<div class="fb" id="fb" aria-live="polite"></div><button class="cta" id="qnext" hidden>Dalej →</button></div>`;
  $("#quit").onclick = () => go(Q.pid ? { view: "planet", id: Q.pid } : { view: "map" });
  $("#qnext").onclick = () => next(Q);
  const sayBtn = $("#say"); if (sayBtn) sayBtn.onclick = () => speak(it.say);
  let answered = false;
  const once = (ok, extra) => { if (answered) return; answered = true; answer(Q, ok, extra); };
  if (q.t === "listen" || q.t === "pl2en") {
    if (q.t === "listen") setTimeout(() => speak(it.say), 250);
    $("#app").querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (answered) return; const ok = b.dataset.k === it.key || ITEMS[b.dataset.k].pl === it.pl;
      b.classList.add(ok ? "good" : "wrong");
      if (!ok) $("#app").querySelector(`.opt[data-k="${CSS.escape(it.key)}"]`)?.classList.add("good");
      once(ok);
    });
  } else if (q.t === "gpick") {
    $("#app").querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (answered) return; const ok = b.dataset.a === it.a;
      b.classList.add(ok ? "good" : "wrong");
      if (!ok) [...$("#app").querySelectorAll(".opt")].find(x => x.dataset.a === it.a)?.classList.add("good");
      once(ok);
    });
  } else if (q.t === "type" || q.t === "gtype") {
    const inp = $("#ti"); setTimeout(() => inp.focus(), 50);
    $("#tf").onsubmit = e => { e.preventDefault(); if (answered || !inp.value.trim()) return;
      const r = checkTyped(inp.value, it); inp.disabled = true; once(r !== "no", r); };
    $("#idk").onclick = () => { inp.disabled = true; once(false); };
  } else if (q.t === "spell") {
    const target = [...it.en.toLowerCase()].map((c, i) => ({ c, i })).filter(x => x.c !== " " && x.c !== "-");
    const decoys = shuffle("abcdefghijklmnoprstuwy".split("").filter(c => !target.some(t => t.c === c))).slice(0, 2);
    const tiles = shuffle(target.map(t => t.c).concat(decoys));
    $("#tiles").innerHTML = tiles.map((c, i) => `<button class="tile" data-c="${c}" data-t="${i}">${c}</button>`).join("");
    let pos = 0, mistakes = 0;
    setTimeout(() => speak(it.say), 250);
    $("#tiles").querySelectorAll(".tile").forEach(b => b.onclick = () => {
      if (answered) return;
      if (b.dataset.c === target[pos].c) {
        b.classList.add("used"); $("#app").querySelector(`.slot[data-i="${target[pos].i}"]`).textContent = b.dataset.c; pos++;
        if (pos === target.length) once(mistakes <= 1);
      } else { mistakes++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
    });
    $("#idk").onclick = () => { target.forEach(t => $("#app").querySelector(`.slot[data-i="${t.i}"]`).textContent = t.c); once(false); };
  }
}

// ================= results =================
function showResult({ title, r, check, back, bonus, note }) {
  const ok = r.filter(x => x.ok).length, wrong = r.filter(x => !x.ok);
  V = { view: "result" }; renderTop();
  let html = `<div class="result">${catSvg("cat")}<h1 style="font-size:36px">${esc(title)}</h1><div class="score">${ok}/${r.length}</div>`;
  if (check && check.passed && check.first) html += `<p>+20 🐟 i nowa planeta otwarta!</p>`;
  if (bonus) html += `<p class="coin" style="font-size:20px">+${bonus} 🐟 za ukończenie gry!</p>`;
  if (note) html += `<p class="mute">${esc(note)}</p>`;
  if (check && !check.passed) html += `<p class="mute">Potrzeba ${Math.ceil(check.total * S.settings.passPct / 100)} z ${check.total}. Poćwicz słowa poniżej i spróbuj znowu.</p>`;
  if (wrong.length) html += `<div class="missed"><b>Do powtórki:</b>${wrong.map(x => { const it = x.q.it; return `<div><span>${it.kind === "w" ? (it.e ? it.e + " " : "") + "<b>" + esc(it.en) + "</b>" : esc(it.q.replace("___", "[" + it.a + "]"))}</span><span class="mute">${it.kind === "w" ? esc(it.pl) : ""}</span></div>`; }).join("")}</div>`;
  html += `<div class="row" style="justify-content:center">`;
  if (check && !check.passed && check.missedItems.length) html += `<button class="cta" id="practice">Poćwicz błędy</button>`;
  html += `<button class="${check && !check.passed ? "ghost" : "cta"}" id="back">Dalej</button></div></div>`;
  $("#app").innerHTML = html; window.scrollTo(0, 0);
  if ((check && check.passed) || (!check && r.length && ok / r.length >= .8)) confetti();
  $("#back").onclick = back;
  const pr = $("#practice");
  if (pr) pr.onclick = () => { const p = check.p, items = check.missedItems;
    runQuiz({ title: "Ćwiczenie błędów", mode: "game", pid: p.id, qs: shuffle(items).map(it => ({ t: it.kind === "w" ? "spell" : "gpick", it })),
      done: rr => showResult({ title: "Gotowa na sprawdzian?", r: rr, back: () => go({ view: "planet", id: p.id }) }) }); };
}

// ================= parent: PIN =================
let parentOK = false, ptab = "overview", wfilter = "all", wlesson = "all", resetArm = false;
function renderPin() {
  if (parentOK) return go({ view: "parent" });
  $("#app").innerHTML = `<form class="pin" id="pf" autocomplete="off"><h1 style="font-size:30px">Panel rodzica</h1><p class="mute" style="margin:0">Wpisz PIN</p>
    <input id="pin" inputmode="numeric" type="password" maxlength="8" aria-label="PIN" style="text-align:center;font-size:30px;letter-spacing:8px">
    <button class="cta">Wejdź</button><div class="fb no" id="pinfb"></div>
    ${S.settings.pin === "1234" ? `<p class="small mute">Default PIN is 1234. Change it in Settings.</p>` : ""}
    <button type="button" class="ghost" id="pinBack">← Wróć do gry</button></form>`;
  setTimeout(() => $("#pin")?.focus(), 50);
  $("#pinBack").onclick = () => go({ view: "map" });
  $("#pf").onsubmit = e => { e.preventDefault(); if ($("#pin").value === S.settings.pin) { parentOK = true; go({ view: "parent" }); } else { $("#pinfb").textContent = "Wrong PIN"; $("#pin").value = ""; } };
}

// ================= parent panel =================
function stats() {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const today = S.sessions.filter(s => s.start >= t0.getTime());
  const todayLog = S.log.filter(l => l.t >= t0.getTime());
  const keys = Object.keys(ITEMS);
  const cnt = { known: 0, learning: 0, new: 0 }; keys.forEach(k => cnt[status(k)]++);
  const stubborn = keys.filter(k => S.words[k] && S.words[k].wrong >= 3 && S.words[k].box <= 2).sort((a, b) => S.words[b].wrong - S.words[a].wrong);
  return { today, todayLog, cnt, stubborn };
}
const label = it => it.kind === "w" ? it.en : it.q.replace("___", "[" + it.a + "]");
function renderParent() {
  if (!parentOK) return go({ view: "pin" });
  const tabs = [["overview", "Overview"], ["planets", "Planets"], ["words", "Words"], ["settings", "Settings"]];
  let html = `<div class="row" style="justify-content:space-between"><h1 style="font-size:30px">Parent panel</h1><button class="ghost mini" id="lock">Lock & exit</button></div>
    <p class="small mute" style="margin:4px 0 0">${cloud === "on" ? "☁️ Progress syncs to your Claude account. Open this page on your phone to check." : cloud === "error" ? "⚠️ Cloud sync failed. Showing this device only." : "💾 Progress is saved in this browser" + (persisted ? " (protected from automatic clearing)" : "") + "."} Last activity: ${S.updatedAt ? fmtTime(S.updatedAt) : "none yet"}</p>
    <div class="tabs">${tabs.map(([k, t]) => `<button data-t="${k}" class="${ptab === k ? "on" : ""}">${t}</button>`).join("")}</div><div id="pbody"></div>`;
  $("#app").innerHTML = html;
  $("#lock").onclick = () => { parentOK = false; go({ view: "map" }); };
  $("#app").querySelectorAll(".tabs button").forEach(b => b.onclick = () => { ptab = b.dataset.t; resetArm = false; renderParent(); });
  ({ overview: pOverview, planets: pPlanets, words: pWords, settings: pSettings })[ptab]();
}
function pOverview() {
  const st = stats(), cur = currentPlanet();
  const todayMs = st.today.reduce((a, s) => a + s.active, 0), todayAns = st.today.reduce((a, s) => a + s.answers, 0);
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); days.push(d.getTime()); }
  const perDay = days.map(d => ({ d, ms: S.sessions.filter(s => s.start >= d && s.start < d + DAY).reduce((a, s) => a + s.active, 0) }));
  const maxMs = Math.max(6e5, ...perDay.map(x => x.ms));
  const lastS = S.sessions[S.sessions.length - 1];
  const lastLog = lastS ? S.log.filter(l => l.t >= lastS.start - 1000) : [];
  const checks = S.log.filter(l => l.type === "check").slice(-8).reverse();
  const curSt = cur ? ps(cur.id) : null;
  const bd = daysSince(S.lastBackup);
  let h = !IN_CLAUDE && S.updatedAt && (bd === null || bd > 14) ? `<div class="card" style="border-color:var(--gold);margin-bottom:12px"><b>Backup reminder:</b> ${bd === null ? "no backup yet" : "last backup " + bd + " days ago"}. <button class="cta mini" id="bkNow">Download backup</button></div>` : "";
  h += `<div class="kpis">
    <div class="kpi"><b>${mins(todayMs)} min</b><span>active today</span></div>
    <div class="kpi"><b>${todayAns}</b><span>answers today</span></div>
    <div class="kpi"><b>${PL.filter(p => ps(p.id).passed).length}/${PL.length}</b><span>planets passed</span></div>
    <div class="kpi"><b>${st.cnt.known}</b><span>items known · ${st.cnt.learning} learning</span></div>
    <div class="kpi"><b>🐟 ${S.coins}</b><span>fish now · earned ${S.earned || 0} · spent ${S.spent || 0}</span></div></div>`;
  h += `<div class="sec"><h3>"I'm done!" check</h3><div class="card">`;
  if (lastS) {
    const games = lastLog.filter(l => l.type === "game"), cks = lastLog.filter(l => l.type === "check"), buys = lastLog.filter(l => l.type === "buy"), mixes = lastLog.filter(l => l.type === "mix" || l.type === "review");
    h += `<p style="margin:0 0 8px"><b>Last session:</b> ${fmtTime(lastS.start)} · <b>${mins(lastS.active)} min</b> active · ${lastS.answers} answers</p>`;
    h += games.length || cks.length || buys.length || mixes.length ? `<div class="list">${games.map(l => `<div class="li"><span>Game · ${esc(PL[PIDX[l.p]].name)} · ${esc(l.d.g)}</span><b>${l.d.right}/${l.d.total}</b></div>`).join("")}${cks.map(l => `<div class="li"><span>Check · ${esc(PL[PIDX[l.p]].name)}</span><span><b>${l.d.score}/${l.d.total}</b> <span class="chip ${l.d.passed ? "c-known" : "c-fail"}">${l.d.passed ? "passed" : "failed"}</span></span></div>`).join("")}${buys.map(l => `<div class="li"><span>Shop · ${esc(l.d.name)}</span><span class="mute">−${l.d.price} 🐟</span></div>`).join("")}${lastLog.filter(l => l.type === "mix" || l.type === "review").map(l => `<div class="li"><span>${l.type === "mix" ? "Marathon" : "Rescue mission"}</span><b>${l.d.right}/${l.d.total}</b></div>`).join("")}</div>` : `<p class="mute small" style="margin:0">No finished game or check in this session.</p>`;
  } else h += `<p class="mute" style="margin:0">No sessions yet.</p>`;
  if (cur) h += `<p style="margin:12px 0 0"><b>Now on:</b> Lesson ${cur.lesson} · ${esc(cur.name)} · games ${(cur.kind === "vocab" ? ["listen", "spell", "type"] : ["gpick", "gtype"]).filter(g => curSt.games[g] > 0).length}/${cur.kind === "vocab" ? 3 : 2} · check attempts ${curSt.checks.length}</p>`;
  h += `</div></div><div class="sec"><h3>Last 7 days</h3><div class="days">${perDay.map(x => `<div class="day"><span>${new Date(x.d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}</span><i style="width:${x.ms ? Math.max(3, x.ms / maxMs * 100) : 0}%"></i><em>${mins(x.ms)} min</em></div>`).join("")}</div></div>`;
  h += `<div class="sec"><h3>Recent checks</h3>${checks.length ? `<div class="list">${checks.map(l => `<div class="li"><span><b>${esc(PL[PIDX[l.p]].name)}</b> · ${fmtTime(l.t)}<br><span class="mute">${l.d.missed.length ? "Missed: " + l.d.missed.map(k => ITEMS[k] ? esc(label(ITEMS[k])) : "").join(", ") : "No mistakes"}</span></span><span><b>${l.d.score}/${l.d.total}</b> <span class="chip ${l.d.passed ? "c-known" : "c-fail"}">${l.d.passed ? "passed" : "failed"}</span></span></div>`).join("")}</div>` : `<p class="mute">No checks yet.</p>`}</div>`;
  h += `<div class="sec"><h3>Stubborn words</h3>${st.stubborn.length ? `<div class="list">${st.stubborn.slice(0, 15).map(k => `<div class="li"><span><b>${esc(label(ITEMS[k]))}</b> ${ITEMS[k].kind === "w" ? "· " + esc(ITEMS[k].pl) : ""}</span><span class="mute">${S.words[k].wrong}× wrong</span></div>`).join("")}</div><p class="small mute">Wrong 3+ times and not yet known. Good ones to practise away from the screen.</p>` : `<p class="mute">None yet.</p>`}</div>`;
  $("#pbody").innerHTML = h;
  const bn = $("#bkNow"); if (bn) bn.onclick = () => { downloadBackup(); pOverview(); };
}
function pPlanets() {
  let h = `<div class="list">`;
  PL.forEach(p => {
    const st = ps(p.id), last = st.checks[st.checks.length - 1], open = isOpen(p.id);
    const chip = st.passed ? `<span class="chip c-known">passed</span>` : open ? `<span class="chip c-learning">open</span>` : `<span class="chip c-lock">locked</span>`;
    h += `<div class="li"><span><b>L${p.lesson} · ${esc(p.name)}</b> ${chip}<br><span class="mute">${p.kind === "vocab" ? PITEMS[p.id].length + " words" : "grammar"} · checks ${st.checks.length}${last ? " · last " + last.score + "/" + last.total : ""}</span></span>
      <span class="row" style="gap:6px">${open ? `<button class="ghost mini" data-a="lock" data-p="${p.id}">Lock</button>` : `<button class="ghost mini" data-a="open" data-p="${p.id}">Unlock</button>`}
      <button class="ghost mini" data-a="pass" data-p="${p.id}">${st.passed ? "Unpass" : "Mark passed"}</button></span></div>`;
  });
  h += `</div><p class="small mute">Unlock lets her skip ahead; Lock closes a planet even if the previous one is passed.</p>`;
  $("#pbody").innerHTML = h;
  $("#pbody").querySelectorAll("button[data-a]").forEach(b => b.onclick = () => {
    const st = ps(b.dataset.p), a = b.dataset.a;
    if (a === "open") st.lock = "open"; else if (a === "lock") st.lock = "locked"; else st.passed = !st.passed;
    save(); renderParent();
  });
}
function pWords() {
  let keys = Object.keys(ITEMS);
  if (wlesson !== "all") keys = keys.filter(k => String(PL[PIDX[ITEMS[k].pid]].lesson) === wlesson);
  if (wfilter === "stubborn") keys = keys.filter(k => S.words[k] && S.words[k].wrong >= 3 && S.words[k].box <= 2);
  else if (wfilter !== "all") keys = keys.filter(k => status(k) === wfilter);
  let h = `<div class="row"><select id="wl" style="flex:1"><option value="all">All lessons</option>${Object.keys(BOOK.lessons).map(L => `<option value="${L}" ${wlesson === L ? "selected" : ""}>Lesson ${L}</option>`).join("")}</select>
    <select id="wf" style="flex:1">${["all", "new", "learning", "known", "stubborn"].map(f => `<option ${wfilter === f ? "selected" : ""}>${f}</option>`).join("")}</select></div>
    <p class="small mute">${keys.length} items</p><div class="list">`;
  h += keys.slice(0, 300).map(k => { const it = ITEMS[k], w = S.words[k], s = status(k);
    return `<div class="li"><span><b>${esc(label(it))}</b>${it.kind === "w" ? " · " + esc(it.pl) : ""}<br><span class="mute small">${esc(PL[PIDX[it.pid]].name)}${w && w.last ? " · last " + fmtTime(w.last) : ""}</span></span>
      <span><span class="chip c-${s}">${s}</span> <span class="mute small">${w ? w.right + "✓ " + w.wrong + "✗" : ""}</span>${w ? ` <button class="ghost mini" data-k="${esc(k)}">reset</button>` : ""}</span></div>`; }).join("");
  h += `</div>`;
  $("#pbody").innerHTML = h;
  $("#wl").onchange = e => { wlesson = e.target.value; pWords(); };
  $("#wf").onchange = e => { wfilter = e.target.value; pWords(); };
  $("#pbody").querySelectorAll("button[data-k]").forEach(b => b.onclick = () => { delete S.words[b.dataset.k]; save(); pWords(); });
}
function pSettings() {
  const s = S.settings;
  $("#pbody").innerHTML = `<div class="list">
    <label class="tog">Pass mark for checks<select id="pp" style="width:auto">${[70, 80, 85, 90, 100].map(v => `<option value="${v}" ${s.passPct === v ? "selected" : ""}>${v}%</option>`).join("")}</select></label>
    <label class="tog">Play all games before the check<input type="checkbox" id="ng" ${s.needGames ? "checked" : ""}></label>
    <label class="tog">Quick pre-test on new planets<input type="checkbox" id="pt" ${s.pretest ? "checked" : ""}></label>
    <label class="tog">Accept one-letter typos when typing words<input type="checkbox" id="ty" ${s.typo ? "checked" : ""}></label>
    <form class="tog" id="pinf" style="display:flex;gap:8px"><span>New PIN</span><input id="np" inputmode="numeric" maxlength="8" style="width:120px"><button class="mini cta">Save</button></form>
  </div>
  <div class="sec"><h3>Backup</h3>
  ${IN_CLAUDE ? "" : `<p class="small mute">Last backup: ${S.lastBackup ? fmtTime(S.lastBackup) : "never"}. Storage: ${persisted ? "protected ✓" : persisted === false ? "not protected yet" : "unknown"}.</p>
  <div class="row" style="margin-bottom:10px"><button class="cta mini" id="dlb">Download backup file</button><label class="ghost mini" style="display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border:2px solid var(--line);border-radius:12px;cursor:pointer">Load backup file<input type="file" id="ulb" accept=".json,application/json" hidden></label>
  ${persisted === false ? `<button class="ghost mini" id="prot">Protect storage</button>` : ""}</div>`}
  <p class="small mute">Or copy this text to keep a backup, or paste a backup and press Restore.</p><textarea id="bk">${esc(JSON.stringify(S))}</textarea>
  <div class="row" style="margin-top:8px"><button class="ghost mini" id="cp">Copy</button><button class="ghost mini" id="rs">Restore from text</button><span class="small" id="bkfb"></span></div></div>
  <div class="sec"><h3>Reset</h3><button class="ghost mini" id="rst" style="border-color:var(--bad)">${resetArm ? "Tap again to erase ALL progress" : "Reset all progress"}</button></div>`;
  $("#pp").onchange = e => { s.passPct = +e.target.value; save(); };
  $("#ng").onchange = e => { s.needGames = e.target.checked; save(); };
  $("#pt").onchange = e => { s.pretest = e.target.checked; save(); };
  $("#ty").onchange = e => { s.typo = e.target.checked; save(); };
  $("#pinf").onsubmit = e => { e.preventDefault(); const v = $("#np").value.trim(); if (/^\d{4,8}$/.test(v)) { s.pin = v; save(); $("#np").value = ""; $("#np").placeholder = "saved ✓"; } else $("#np").placeholder = "4–8 digits"; };
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText($("#bk").value); $("#bkfb").textContent = "Copied ✓"; } catch (e) { $("#bk").select(); $("#bkfb").textContent = "Select all and copy manually"; } };
  $("#rs").onclick = () => { try { const o = JSON.parse($("#bk").value); if (!o.words || !o.planets) throw 0; S = Object.assign(fresh(), o); normS(); save(); $("#bkfb").textContent = "Restored ✓"; renderTop(); } catch (e) { $("#bkfb").textContent = "That text is not a valid backup"; } };
  const dl = $("#dlb"); if (dl) dl.onclick = () => { downloadBackup(); pSettings(); };
  const pr = $("#prot"); if (pr) pr.onclick = () => askPersist();
  const ul = $("#ulb"); if (ul) ul.onchange = () => { const f = ul.files[0]; if (!f) return; f.text().then(t => { $("#bk").value = t; $("#rs").click(); }); };
  $("#rst").onclick = () => { if (!resetArm) { resetArm = true; pSettings(); return; } const pin = S.settings.pin; S = fresh(); S.settings.pin = pin; resetArm = false; save(); renderTop(); pSettings(); };
}

// ================= router =================
function render() {
  applyLook(); renderTop();
  setWorld(V.view === "planet" || V.view === "learn" ? PL[PIDX[V.id]] : null);
  if (V.view === "map") renderMap();
  else if (V.view === "planet") renderPlanet();
  else if (V.view === "learn") renderLearn();
  else if (V.view === "pin") renderPin();
  else if (V.view === "shop") renderShop();
  else if (V.view === "home") renderHome();
  else if (V.view === "parent") { renderParent(); if (cloud === "on") cloudPull(true).then(ch => { if (ch && V.view === "parent") renderParent(); }); }
}
render();
cloudInit().then(() => { if (V.view === "map") render(); });
}
