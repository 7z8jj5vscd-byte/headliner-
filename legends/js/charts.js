// Charts and rival artists. Every week a field of made-up rival artists releases songs and albums,
// and the charts (Billboard, radio, streaming, downloads) rank them together with yours.
// Your Hot 100 position matches the game's older ranking curve, so balance is unchanged.
import * as G from './game.js';
import { genreTrend, genreParent, genresIn } from './world.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const r2 = v => Math.round(v * 100) / 100;
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += R(); return (u - 3) / Math.sqrt(.5); };
const S = () => G.state();

// ---------- names ----------
const FIRST = ['Nova', 'Juno', 'Kaia', 'Marlo', 'Ash', 'Sienna', 'Jett', 'Lila', 'Remy', 'Cass', 'Dex', 'Mila', 'Rio', 'Zane', 'Cleo', 'Wren', 'Arlo', 'Luca', 'Nia', 'Tate', 'Vera', 'Gia', 'Rhett', 'Coco', 'Kit', 'Hollis', 'Sasha', 'Mae', 'Orin', 'Pax', 'Quinn', 'Rae', 'Soren', 'Tavi', 'Uma', 'Vince', 'Wade', 'Yara', 'Zola', 'Bo', 'Della', 'Emery', 'Fern', 'Gus', 'Ivy', 'Jules', 'Kenji', 'Lark', 'Milo', 'Noor'];
const LAST = ['Reyes', 'Park', 'Grey', 'Blue', 'Monroe', 'Vale', 'Kane', 'Rivers', 'Hart', 'Lane', 'Steele', 'Wilde', 'Fox', 'Banks', 'Rhodes', 'Sterling', 'Hayes', 'Bishop', 'Avery', 'Shaw', 'Okafor', 'Adeyemi', 'Tanaka', 'Calloway', 'Dunmore', 'Everly', 'Fairbanks', 'Holloway', 'Kincaid', 'Lockhart', 'Mercer', 'Navarro', 'Pryce', 'Rowan', 'Sinclair', 'Thorne', 'Whitlock', 'Yates'];
const BAND_A = ['Midnight', 'Paper', 'Velvet', 'Neon', 'Silver', 'Electric', 'Lonely', 'Wild', 'Hollow', 'Crimson', 'Glass', 'Northern', 'Lucky', 'Static', 'Copper'];
const BAND_B = ['Kites', 'Hearts', 'Tides', 'Lanterns', 'Saints', 'Wolves', 'Arcade', 'Parade', 'Satellites', 'Ghosts', 'Engines', 'Ravens', 'Sparrows', 'Machines'];
const MONO = ['KAIRO', 'VANTA', 'SOLACE', 'YUNA', 'ORACLE', 'NOVAH', 'LUXE', 'ZEPHYR', 'MIRAGE', 'ONYX', 'HALO.', 'RUMI', 'SAINT ODE', 'KOI'];
const LATIN_N = ['Dani', 'Luz', 'Valentina', 'Mateo', 'Camila', 'Rafa', 'Inés', 'Tomás', 'Paloma', 'Nico'], LATIN_L = ['Moreno', 'Cardona', 'Ríos', 'Del Mar', 'Vega', 'Fuentes', 'Ortega', 'Solís'];
const KPOP = ['NOVA9', 'STARLIGHT', 'ECLIPSE', 'AURA', 'PRISM', 'BLOOM', 'VERTEX', 'LUMIN'];
const W1 = ['Midnight', 'Paper', 'Velvet', 'Neon', 'Silver', 'Electric', 'Lonely', 'Wild', 'Sugar', 'Honey', 'Ocean', 'Cherry', 'Broken', 'Faded', 'Burning', 'Second', 'Little', 'Sweet', 'Cold', 'Blue', 'Lucky', 'Crystal', 'Pretty', 'Heavy', 'Secret', 'Summer', 'Rose', 'Diamond', 'Analog', 'Velour'];
const W2 = ['Highway', 'Heartbeat', 'Skyline', 'Motel', 'Fever', 'Avenue', 'Daydream', 'Letters', 'Signal', 'Weekend', 'Rodeo', 'Satellites', 'Thunder', 'Mirrors', 'Promises', 'Parade', 'Postcards', 'Garden', 'Getaway', 'Tears', 'Lightning', 'Lullaby', 'Sirens', 'Silhouette', 'Overdrive', 'Rush', 'Rain', 'Dancer', 'Ride', 'Alibi'];
const ONE = ['Gasoline', 'Tidal', 'Halo', 'Kaleidoscope', 'Wildfire', 'Afterparty', 'Undertow', 'Vertigo', 'Bulletproof', 'Daylight', 'Mercury', 'Nostalgia', 'Cinnamon', 'Riptide', 'Firework Sky', 'Low Tide', 'Over It', 'Call Me Back', 'Stay a Little', 'Hold Me Down', 'No Sleep', 'Run It Back', 'Bad Habit Club', 'Never Enough Time'];
const LATIN_T = ['Fuego Lento', 'Noche Entera', 'Tus Ojos', 'Bailando Sola', 'Mi Verano', 'Sin Ti', 'Luna Llena', 'Dime Que Sí', 'Corazón Roto', 'La Playa'];
const songTitle = g => g === 'latin' && R() < .7 ? pick(LATIN_T) : R() < .4 ? pick(ONE) : `${pick(W1)} ${pick(W2)}`;
const albumTitle = g => R() < .45 ? pick(W2.concat(ONE)) : `${pick(W1)} ${pick(W2)}`;
export function artistName(g, y) {
  const r = R();
  if (g === 'latin') return r < .2 ? 'El ' + pick(['Rayo', 'Sol', 'Lobo', 'Faro']) : `${pick(LATIN_N)} ${pick(LATIN_L)}`;
  if (g === 'kpop') return pick(KPOP);
  if (g === 'hiphop') return r < .35 ? `${y < 2000 ? pick(['MC', 'DJ', 'Grandmaster']) : pick(['Lil', 'Young', 'Big'])} ${pick(LAST)}` : r < .6 ? pick(MONO) : `${pick(FIRST)} ${pick(LAST)}`;
  if (g === 'rock' || g === 'indie') return r < .55 ? `The ${pick(BAND_A)} ${pick(BAND_B)}` : `${pick(FIRST)} ${pick(LAST)}`;
  if (g === 'country') return r < .15 ? `${pick(FIRST)} ${pick(LAST)} & the ${pick(BAND_B)}` : `${pick(FIRST)} ${pick(LAST)}`;
  if (g === 'edm') return r < .5 ? `DJ ${pick(FIRST)}` : pick(MONO);
  return r < .2 ? pick(MONO) : `${pick(FIRST)} ${pick(LAST)}`;
}

// ---------- the rival field ----------
// Families with their base share of the music being released.
const GW = { pop: 30, hiphop: 18, rnb: 11, country: 12, rock: 11, latin: 6, edm: 5, indie: 5, kpop: 2, afro: 2 };
export const fam = g => { const p = genreParent(g || 'pop'); return GW[p] != null ? p : 'pop'; };
function famWeights(y) {
  const ok = new Set(genresIn(y).map(g => g.id));
  return Object.entries(GW).filter(([k]) => ok.has(k)).map(([k, w]) => [k, w * genreTrend(k, y)]);
}
const wpick = list => { let t = list.reduce((a, x) => a + x[1], 0) * R(); for (const x of list) { t -= x[1]; if (t <= 0) return x[0]; } return list[list.length - 1][0]; };
function newArtist(rv, y, g) {
  g = g || wpick(famWeights(y));
  let n = artistName(g, y); for (let k = 0; k < 6 && rv.ar.some(a => a.n === n); k++) n = artistName(g, y);
  const a = { n, g, pop: r2(Math.exp(gauss() * .45)), a0: y, a1: y + 5 + (R() * 16 | 0) };
  rv.ar.push(a); return rv.ar.length - 1;
}
const active = (rv, y) => rv.ar.map((a, i) => [a, i]).filter(([a]) => a.a0 <= y && a.a1 >= y);
function spawnSong(rv, y, date, aIdx) {
  const act = active(rv, y), wl = famWeights(y), wm = Object.fromEntries(wl);
  const i = aIdx != null ? aIdx : wpick(act.map(([a, i]) => [i, a.pop * (wm[a.g] || .2)]));
  const a = rv.ar[i], mon = R() < .012 ? 3 : 1;
  rv.so.push({ i: rv.nx++, t: songTitle(a.g), a: i, g: a.g, pk: r2(a.pop * Math.exp(gauss() * .75) * mon), d: date, L: r2(5 + R() * 14 + (mon > 1 ? 10 : 0)), sg: r2(.3 + R()) });
}
function spawnAlbum(rv, y, date) {
  const act = active(rv, y), wm = Object.fromEntries(famWeights(y));
  const i = wpick(act.map(([a, i]) => [i, a.pop * (wm[a.g] || .2)])), a = rv.ar[i];
  const pk = r2(a.pop * Math.exp(gauss() * .85));
  const al = { i: rv.nx++, t: albumTitle(a.g), a: i, g: a.g, pk, d: date, L: r2(2 + R() * 6), tail: r2(.03 + R() * .07) };
  if (pk > 2.6 && date > S().date) { // a big album gets announced weeks ahead: these are the release dates to steer around
    al.d = G.D.add(date, 21 + (R() * 35 | 0)); al.big = true; rv.dr.push(al);
    G.news(`${a.n} announces a new album, ${al.t}, out ${G.D.fmt(al.d)}`);
  } else rv.al.push(al);
}
const age = (d, now) => Math.max(0, G.D.diff(d, now) / 7);
const songSt = (x, now) => { const w = age(x.d, now); return x.pk * (w < 1 ? .75 : 1) * (Math.exp(-w / x.L) * .97 + .03); };
const albSt = (x, now) => { const w = age(x.d, now); return x.pk * (Math.exp(-w / x.L) * (1 - x.tail) + x.tail); };
export function rivals() {
  const s = S(); if (s.rv && s.rv.ar) return s.rv;
  const y = G.D.year(s.date), rv = s.rv = { ar: [], so: [], al: [], dr: [], nx: 1 };
  for (let k = 0; k < 46; k++) { const i = newArtist(rv, y); const a = rv.ar[i]; a.a0 = y - (R() * 10 | 0); }
  for (let w = 40; w > 0; w--) { const d = G.D.add(s.date, -7 * w); for (let k = 0; k < 8; k++) spawnSong(rv, y, d); for (let k = 0; k < 3; k++) spawnAlbum(rv, y, d); }
  return rv;
}
function rivalWeek(date) {
  const rv = rivals(), y = G.D.year(date);
  if (active(rv, y).length < 46 || R() < .08) newArtist(rv, y);
  const n = 6 + (R() * 4 | 0); for (let k = 0; k < n; k++) spawnSong(rv, y, G.D.add(date, -(R() * 6 | 0)));
  for (let k = 0; k < 3; k++) spawnAlbum(rv, y, G.D.add(date, -(R() * 6 | 0)));
  rv.dr = rv.dr.filter(al => { if (al.d <= date) { rv.al.push(al); return false; } return true; });
  rv.so = rv.so.filter(x => age(x.d, date) < 60).sort((a, b) => songSt(b, date) - songSt(a, date)).slice(0, 230);
  rv.al = rv.al.filter(x => age(x.d, date) < 110).sort((a, b) => albSt(b, date) - albSt(a, date)).slice(0, 260);
  // retired artists with nothing left on the lists can go, keeping indexes stable by blanking them
  const used = new Set(rv.so.map(x => x.a).concat(rv.al.map(x => x.a), rv.dr.map(x => x.a)));
  rv.ar.forEach((a, i) => { if (a.a1 < y - 1 && !used.has(i) && !a.gone) { a.gone = 1; } });
}
export const artistOf = i => (rivals().ar[i] || {}).n || 'Unknown';
// Big rival albums coming up, for the release calendar.
export function upcomingDrops() { return (rivals().dr || []).slice().sort((a, b) => a.d < b.d ? -1 : 1).map(x => ({ title: x.t, artist: artistOf(x.a), date: x.d, size: x.pk })); }
export function clashFor(p) {
  if (!p.release) return null;
  const d = (rivals().dr || []).filter(x => Math.abs(G.D.diff(x.d, p.release)) <= 6).sort((a, b) => b.pk - a.pk)[0];
  return d ? { title: d.t, artist: artistOf(d.a), date: d.d, size: d.pk } : null;
}

// ---------- the charts ----------
// kind: song | album; val: how a song scores on it (all plays, radio, streaming, downloads).
const B_STREAM = { hiphop: 1.3, latin: 1.2, kpop: 1.15, afro: 1.15, rnb: 1.05, pop: 1, edm: 1, indie: .9, rock: .8, country: .75 };
const B_APPLE = { hiphop: 1.35, rnb: 1.1, pop: 1, latin: 1, kpop: 1, afro: 1, edm: .95, indie: .95, rock: .85, country: .85 };
const B_ITUNES = { pop: 1.1, country: 1.15, rock: 1, edm: 1, indie: 1, rnb: .95, latin: .9, kpop: 1.1, afro: .9, hiphop: .85 };
const B_RADIO = { pop: 1.2, rnb: .95, hiphop: .8, edm: 1, latin: .6, indie: .6, kpop: .5, afro: .6, rock: .5 };
const B_GLOBAL = { latin: 1.45, kpop: 1.6, afro: 1.5, pop: 1, hiphop: .95, rnb: .9, edm: 1.1, indie: .8, rock: .7, country: .5 };
export const CHARTS = [
  { id: 'hot100', name: () => 'Billboard Hot 100', from: '1958-08-04', kind: 'song', n: 100, grp: 'main', min: .004 },
  { id: 'bb200', name: () => 'Billboard 200', from: '1956-03-24', kind: 'album', n: 200, grp: 'main' },
  { id: 'global', name: () => 'Billboard Global 200', from: '2020-09-14', kind: 'song', n: 200, grp: 'main', bias: B_GLOBAL },
  { id: 'country', name: () => 'Hot Country Songs', from: '1958-10-20', kind: 'song', n: 50, grp: 'genre', fams: ['country'], share: .25 },
  { id: 'rnb', name: y => y < 1999 ? 'Hot R&B Songs' : 'Hot R&B/Hip-Hop Songs', from: '1958-10-20', kind: 'song', n: 50, grp: 'genre', fams: ['rnb', 'hiphop', 'afro'], share: .5 },
  { id: 'latin', name: () => 'Hot Latin Songs', from: '1986-09-06', kind: 'song', n: 50, grp: 'genre', fams: ['latin'], share: .2 },
  { id: 'rock', name: y => y < 2009 ? 'Mainstream Rock' : 'Hot Rock & Alternative Songs', from: '1981-03-21', kind: 'song', n: 50, grp: 'genre', fams: ['rock', 'indie'], share: .2 },
  { id: 'dance', name: () => 'Hot Dance/Electronic Songs', from: '2013-01-26', kind: 'song', n: 50, grp: 'genre', fams: ['edm'], share: .15 },
  { id: 'countryalb', name: () => 'Top Country Albums', from: '1964-01-11', kind: 'album', n: 50, grp: 'genre', fams: ['country'], share: .3 },
  { id: 'rnbalb', name: y => y < 1999 ? 'Top R&B Albums' : 'Top R&B/Hip-Hop Albums', from: '1965-01-30', kind: 'album', n: 50, grp: 'genre', fams: ['rnb', 'hiphop', 'afro'], share: .5 },
  { id: 'radio', name: y => y < 1992 ? 'Radio Songs' : 'Pop Airplay', from: '1958-08-04', kind: 'song', val: 'air', n: 40, grp: 'radio', fams: ['pop', 'rnb', 'hiphop', 'edm', 'latin', 'indie', 'kpop', 'afro', 'rock'], bias: B_RADIO, share: .9 },
  { id: 'countryair', name: () => 'Country Airplay', from: '1990-01-20', kind: 'song', val: 'air', n: 50, grp: 'radio', fams: ['country'], share: .25 },
  { id: 'spotify', name: () => 'Spotify Top 50 · USA', from: '2013-04-01', kind: 'song', val: 'stream', n: 50, grp: 'stream', bias: B_STREAM },
  { id: 'apple', name: () => 'Apple Music Top 100', from: '2015-07-06', kind: 'song', val: 'stream', n: 100, grp: 'stream', bias: B_APPLE },
  { id: 'itunes', name: () => 'iTunes Top Songs', from: '2003-05-05', kind: 'song', val: 'sales', n: 100, grp: 'stream', bias: B_ITUNES },
];
export const chartsOn = (date = S().date) => CHARTS.filter(c => date >= c.from);
export const chartName = (c, y = G.D.year(S().date)) => (typeof c === 'string' ? CHARTS.find(x => x.id === c) : c).name(y);
// Album charts follow real unit levels: No. 10 sells about a third of No. 1, No. 200 about 2.5%.
const albCurve = r => Math.pow(r, -(.45 + .25 * r / 200));
const kN = (r, n) => Math.pow(1 - Math.pow(r / n, 1 / 1.6), 2);
// A song's genre family: its album's genre, or your main genre for older catalog songs.
function songFam(s, pm) { const p = pm[s.pid]; return fam(p ? G.projGenre(p) : S().subgenre || S().genre); }
function albumTop(y) { const s = S(); return (y < 1991 ? 1.1e5 : y < 2008 ? 1.7e5 : y < 2015 ? 1e5 : 1.2e5) * (s.mode === 'rise' ? s.albComp || 1 : 1); }

// Builds this week's charts. `top` is the Hot 100 scale the old ranking used.
export function chartWeek(top, out) {
  const s = S(), now = s.date, y = G.D.year(now);
  rivalWeek(now);
  if (s.mode === 'rise') s.albComp = (.75 + R() * .9) * (R() < .15 ? 2.5 : 1);
  const rv = rivals(), pm = Object.fromEntries(s.projects.map(p => [p.id, p]));
  const rel = s.songs.filter(x => x.released), albs = s.projects.filter(p => p.status === 'released' && p.type !== 'single');
  for (const p of albs) { p.wkU = Math.max(0, (p.units || p.firstWeek || 0) - (p.lastU || 0)); p.lastU = p.units || p.firstWeek || 0; }
  for (const p of albs) if (p.parent) { const par = albs.find(x => x.id === p.parent); if (par) par.wkU += p.wkU; } // Billboard counts a deluxe with the original
  const prevAll = (s.cs && s.cs.c) || {}, res = {}, mine = [];
  for (const c of chartsOn(now)) {
    const prev = Object.fromEntries((prevAll[c.id] || []).map(e => [e[0], e])), bias = c.bias || {};
    const sh = c.share || 1, tc = (c.kind === 'album' ? albumTop(y) : top) * sh * (c.fams && c.fams.length === 1 ? genreTrend(c.fams[0], y) : 1);
    const min = c.min != null ? c.min : .01, fOk = g => !c.fams || c.fams.includes(g);
    const recency = d => c.val === 'sales' ? .6 + 1.2 * Math.exp(-age(d, now) / 2) : 1;
    // rivals in order of strength, valued down the chart's curve
    let rl = c.kind === 'album' ? rv.al.filter(x => fOk(x.g)).map(x => ['a' + x.i, albSt(x, now) * (bias[x.g] || 1)])
      : rv.so.filter(x => fOk(x.g)).map(x => ['r' + x.i, songSt(x, now) * (bias[x.g] || 1) * (c.val === 'air' ? x.sg : 1) * recency(x.d)]);
    rl.sort((a, b) => b[1] - a[1]); rl = rl.slice(0, c.n);
    const ents = rl.map(([k], i) => [k, tc * (c.kind === 'album' ? albCurve(i + 1) : min + (1 - min) * kN(i + 1, c.n)) * (.95 + R() * .1)]);
    // yours
    if (c.kind === 'album') for (const p of albs) if (!p.parent && fOk(fam(G.projGenre(p))) && p.wkU >= tc * albCurve(c.n) * .9) ents.push(['p' + p.id, p.wkU]);
    // Billboard's recurrent rule: a song over a year old stays only while it's in the top quarter of the chart
    const recur = ents.length >= c.n / 4 ? ents[Math.floor(c.n / 4) - 1][1] : 0;
    if (c.kind === 'song') for (const x of rel) {
      const g = songFam(x, pm); if (!fOk(g)) continue;
      let v = x.week * (bias[g] || 1) * recency(x.relDate || now);
      if (c.val === 'air') v *= (x.single ? 1 : .15) * (.8 + s.hype / 250);
      if (v >= tc * min && (age(x.relDate || now, now) < 52 || v >= recur)) ents.push(['s' + x.id, v]);
    }
    ents.sort((a, b) => b[1] - a[1]);
    // each entry: [key, last week, peak, weeks on chart, this week]
    res[c.id] = ents.slice(0, c.n).map(([k], i) => { const p = prev[k], r = i + 1; return [k, p ? p[4] : 0, p ? Math.min(p[2], r) : r, p ? p[3] + 1 : 1, r]; });
    for (const e of res[c.id]) if (e[0][0] === 's' || e[0][0] === 'p') mine.push({ c: c.id, e });
  }
  s.cs = { wk: now, c: res };
  // your songs and albums remember their best runs on every chart
  const byKey = {}; for (const m of mine) byKey[m.e[0]] = (byKey[m.e[0]] || []).concat(m);
  for (const x of rel) { x.rank = 0; }
  for (const [k, ms] of Object.entries(byKey)) {
    const o = k[0] === 's' ? s.songs.find(x => x.id === k.slice(1)) : s.projects.find(x => x.id === k.slice(1)); if (!o) continue;
    o.cpk = o.cpk || {};
    for (const { c, e } of ms) { const h = o.cpk[c] || [999, 0]; const newPk = e[4] < h[0]; o.cpk[c] = [Math.min(h[0], e[4]), h[1] + 1]; e.newPk = newPk && h[1] > 0; e.debut = !h[1]; }
    if (k[0] === 's') { const h = ms.find(m => m.c === 'hot100'); o.rank = h ? h.e[4] : 0; if (o.rank && (!o.peak || o.rank < o.peak)) o.peak = o.rank; }
    else { const b = ms.find(m => m.c === 'bb200'); o.bbRank = b ? b.e[4] : 0; }
  }
  return chartNews(mine, out);
}
// Headlines and the weekly countdown when something big happens.
function chartNews(mine, out) {
  const s = S(), nm = k => k[0] === 's' ? (s.songs.find(x => x.id === k.slice(1)) || {}).title : (s.projects.find(x => x.id === k.slice(1)) || {}).title;
  const big = [];
  for (const { c, e } of mine) {
    const [k, lw, , wks, r] = e, t = nm(k), cn = chartName(c);
    if (r === 1 && (lw !== 1)) { big.push(`"${t}" hits No. 1 on the ${cn}`); if (c === 'hot100' || c === 'bb200') FB.react('no1', t, 2); }
    else if (c === 'hot100' && e.debut && r <= 40) big.push(`"${t}" debuts at No. ${r} on the Hot 100`);
    else if (c === 'bb200' && e.debut && r <= 10) big.push(`${t} debuts at No. ${r} on the Billboard 200`);
    else if (c === 'hot100' && e.newPk && r <= 10) big.push(`"${t}" climbs to a new peak of No. ${r} on the Hot 100`);
  }
  // one line per song or album: "hits No. 1 on the Hot 100, Pop Airplay and Spotify"
  { const m = new Map(); for (const b of big) { const k = b.replace(/ on the .*$/, ''); m.set(k, (m.get(k) || []).concat(b.replace(/^.* on the /, ''))); }
    big.length = 0; for (const [k, cs] of m) big.push(`${k} on the ${cs.length > 1 ? cs.slice(0, -1).join(', ') + ' and ' + cs[cs.length - 1] : cs[0]}`); }
  big.forEach(b => G.news(b));
  const main = mine.filter(m => m.c === 'hot100' || m.c === 'bb200').sort((a, b) => a.e[4] - b.e[4]);
  if (big.length) out.push({ charts: { lines: big, week: s.date } });
  else if (main.length) { const m = main[0]; out.push({ toast: `📈 Charts: ${m.c === 'bb200' ? nm(m.e[0]) : `"${nm(m.e[0])}"`} at No. ${m.e[4]} on the ${chartName(m.c)}${main.length > 1 ? ` (+${main.length - 1} more)` : ''}.` }); }
}
// A chart as rows for the screen.
export function chartRows(id) {
  const s = S(), list = (s.cs && s.cs.c && s.cs.c[id]) || [], rv = rivals();
  const so = new Map(rv.so.map(x => [x.i, x])), al = new Map(rv.al.map(x => [x.i, x]));
  return list.map(([k, lw, pk, wks, r]) => {
    let t, a, me = false;
    if (k[0] === 's') { const x = s.songs.find(z => z.id === k.slice(1)); t = x ? x.title : '?'; a = s.name; me = true; }
    else if (k[0] === 'p') { const x = s.projects.find(z => z.id === k.slice(1)); t = x ? x.title : '?'; a = s.name; me = true; }
    else if (k[0] === 'r') { const x = so.get(+k.slice(1)); t = x ? x.t : '—'; a = x ? artistOf(x.a) : ''; }
    else { const x = al.get(+k.slice(1)); t = x ? x.t : '—'; a = x ? artistOf(x.a) : ''; }
    return { r, lw, pk, wks, t, a, me, mv: !lw ? (wks > 1 ? 'RE' : 'NEW') : lw - r };
  });
}
// Where you are this week on every chart.
export function myEntries() {
  const s = S(), out = [];
  for (const c of chartsOn()) for (const row of chartRows(c.id)) if (row.me) out.push(Object.assign({ chart: c.id, cname: chartName(c) }, row));
  return out;
}
