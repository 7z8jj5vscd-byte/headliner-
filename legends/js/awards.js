// Award shows. Nominations come from what you put out in each show's eligibility year: quality,
// chart runs, videos, tours and fame. Each show runs in the years it really existed.
// Go to the show (red carpet, maybe a performance) or watch from home and get the results.
import * as G from './game.js';
import * as CR from './crew.js';
import * as CH from './charts.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const S = () => G.state();

// nth weekday of a month (n = -1 for the last one). dow: 0 Sunday.
function nth(y, m, dow, n) {
  if (n > 0) { const d1 = `${y}-${String(m).padStart(2, '0')}-01`; return G.D.add(d1, ((dow - G.D.dow(d1)) + 7) % 7 + 7 * (n - 1)); }
  const last = G.D.add(`${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01`, -1);
  return G.D.add(last, -((G.D.dow(last) - dow + 7) % 7));
}
const GN = { pop: 'Pop', country: 'Country', rnb: 'R&B', hiphop: 'Hip-Hop', rock: 'Rock', indie: 'Alternative', edm: 'Dance/Electronic', latin: 'Latin', kpop: 'K-Pop', afro: 'Afrobeats' };
const GRAMMY_G = {
  pop: ['Best Pop Vocal Album', 'Best Pop Solo Performance'], country: ['Best Country Album', 'Best Country Solo Performance'], rnb: ['Best R&B Album', 'Best R&B Performance'],
  hiphop: ['Best Rap Album', 'Best Rap Performance'], rock: ['Best Rock Album', 'Best Rock Performance'], indie: ['Best Alternative Music Album', 'Best Alternative Music Performance'],
  edm: ['Best Dance/Electronic Album', 'Best Dance/Electronic Recording'], latin: ['Best Latin Pop Album', 'Best Latin Pop Performance'], kpop: ['Best Pop Vocal Album', 'Best Pop Solo Performance'],
  afro: ['Best Global Music Album', 'Best African Music Performance'],
};
// A category: name (or a function of your genre family and the year), what it judges, and how.
// w: q quality, p charts and sales, v music video, f fame, t touring.
const C = (n, k, w, o = {}) => Object.assign({ n, k, w }, o);
export const SHOWS = [
  { id: 'grammys', name: 'Grammy Awards', short: 'Grammys', from: 1959, date: y => nth(y, 2, 0, 1), elig: [-490, -125], prestige: 3, cats: [
    C('Album of the Year', 'album', { q: .7, p: .3 }, { thr: .72 }), C('Record of the Year', 'song', { q: .6, p: .4 }, { thr: .72 }), C('Song of the Year', 'song', { q: .9, p: .1 }, { thr: .74 }),
    C('Best New Artist', 'new', { q: .5, p: .5 }, { thr: .55 }), C(g => GRAMMY_G[g][0], 'album', { q: .7, p: .3 }, { thr: .58 }), C(g => GRAMMY_G[g][1], 'song', { q: .7, p: .3 }, { thr: .58 })] },
  { id: 'ihr', name: 'iHeartRadio Music Awards', short: 'iHeart', from: 2014, date: y => nth(y, 3, 4, -1), elig: [-400, -40], prestige: 1, cats: [
    C('Artist of the Year', 'artist', { p: .5, f: .5 }, { thr: .7 }), C('Song of the Year', 'song', { p: .9, q: .1 }, { thr: .68, radio: true }), C('Best New Artist', 'new', { p: .7, q: .3 }, { thr: .45 })] },
  { id: 'acms', name: 'ACM Awards', short: 'ACMs', from: 1966, fams: ['country'], date: y => nth(y, 4, 0, 1), elig: [-430, -60], prestige: 2, cats: [
    C('Entertainer of the Year', 'artist', { f: .4, t: .4, p: .2 }, { thr: .66 }), C('Album of the Year', 'album', { q: .7, p: .3 }, { thr: .55 }),
    C('Single of the Year', 'song', { p: .6, q: .4 }, { thr: .55 }), C('New Artist of the Year', 'new', { q: .5, p: .5 }, { thr: .4 })] },
  { id: 'bbmas', name: 'Billboard Music Awards', short: 'BBMAs', from: 1990, date: y => nth(y, 5, 0, 3), elig: [-420, -50], prestige: 1, cats: [
    C('Top Artist', 'artist', { p: .7, f: .3 }, { thr: .72 }), C('Top Billboard 200 Album', 'album', { p: 1 }, { thr: .66 }), C('Top Hot 100 Song', 'song', { p: 1 }, { thr: .66 }),
    C(g => `Top ${GN[g]} Artist`, 'artist', { p: .6, f: .4 }, { thr: .5 })] },
  { id: 'bet', name: 'BET Awards', short: 'BET Awards', from: 2001, fams: ['rnb', 'hiphop', 'afro'], date: y => nth(y, 6, 0, -1), elig: [-400, -50], prestige: 2, cats: [
    C('Album of the Year', 'album', { q: .6, p: .4 }, { thr: .6 }), C('Video of the Year', 'video', { v: .6, q: .2, p: .2 }, { thr: .55 }),
    C(g => g === 'hiphop' ? 'Best Hip-Hop Artist' : 'Best R&B/Pop Artist', 'artist', { p: .5, f: .3, q: .2 }, { thr: .5 }), C("Viewer's Choice", 'song', { p: .7, f: .3 }, { thr: .55 })] },
  { id: 'vmas', name: 'MTV Video Music Awards', short: 'VMAs', from: 1984, date: y => nth(y, 8, 0, -1), elig: [-400, -30], prestige: 2, cats: [
    C('Video of the Year', 'video', { v: .6, p: .25, q: .15 }, { thr: .68 }), C('Artist of the Year', 'artist', { p: .5, f: .5 }, { thr: .72 }),
    C(g => `Best ${g === 'indie' ? 'Alternative' : GN[g]} Video`, 'video', { v: .5, p: .3, q: .2 }, { thr: .5 }), C('Best Choreography', 'video', { v: .5, t: .5 }, { thr: .55 }),
    C('Best New Artist', 'new', { p: .5, v: .5 }, { thr: .45 })] },
  { id: 'cmas', name: 'CMA Awards', short: 'CMAs', from: 1967, fams: ['country'], date: y => nth(y, 11, 3, 2), elig: [-410, -60], prestige: 2, cats: [
    C('Entertainer of the Year', 'artist', { f: .4, t: .4, p: .2 }, { thr: .68 }), C('Album of the Year', 'album', { q: .7, p: .3 }, { thr: .56 }),
    C('Single of the Year', 'song', { p: .6, q: .4 }, { thr: .56 }), C('Song of the Year', 'song', { q: .9, p: .1 }, { thr: .6 }), C('Vocalist of the Year', 'artist', { q: .6, p: .2, f: .2 }, { thr: .6 }),
    C((g, y) => y < 2008 ? 'Horizon Award' : 'New Artist of the Year', 'new', { q: .5, p: .5 }, { thr: .4, from: 1981 })] },
  { id: 'amas', name: 'American Music Awards', short: 'AMAs', from: 1974, date: y => nth(y, 11, 0, 3), elig: [-400, -40], prestige: 1, cats: [
    C('Artist of the Year', 'artist', { p: .5, f: .5 }, { thr: .74 }), C(g => `Favorite ${GN[g]} Album`, 'album', { p: .7, q: .3 }, { thr: .5 }),
    C(g => `Favorite ${GN[g]} Song`, 'song', { p: .8, q: .2 }, { thr: .5 }), C(g => `Favorite ${GN[g]} Artist`, 'artist', { p: .5, f: .5 }, { thr: .5 })] },
  { id: 'latgram', name: 'Latin Grammy Awards', short: 'Latin Grammys', from: 2000, fams: ['latin'], date: y => nth(y, 11, 4, 3), elig: [-480, -170], prestige: 3, cats: [
    C('Album of the Year', 'album', { q: .7, p: .3 }, { thr: .6 }), C('Record of the Year', 'song', { q: .6, p: .4 }, { thr: .6 }), C('Song of the Year', 'song', { q: .9, p: .1 }, { thr: .62 }),
    C((g, y) => y < 2007 ? 'Best Latin Pop Album' : 'Best Urban Music Album', 'album', { q: .5, p: .5 }, { thr: .5 })] },
];
const showOf = id => SHOWS.find(x => x.id === id);
// In Legends, generated award shows add to your career score but not the chapter grade, which measures you against history.
const pts = n => S().mode === 'legend' ? (S().score += n) : G._x.sc(n, 'events');
const store = () => { const s = S(); s.aw = s.aw || { done: {}, cur: {} }; return s.aw; };

// ---------- how strong your work is ----------
const nq = q => clamp((q - 55) / 40, 0, 1);
const fame = () => clamp(Math.log10(Math.max(10, G.fans())) / 8.3, 0, 1);
const chartPop = (o, c, n) => o.cpk && o.cpk[c] ? (n + 1 - o.cpk[c][0]) / n * (.8 + .2 * Math.min(1, o.cpk[c][1] / 20)) : 0;
const songPop = (s, radio) => Math.max(chartPop(s, radio ? 'radio' : 'hot100', radio ? 40 : 100), chartPop(s, 'country', 50) * .8, chartPop(s, 'rnb', 50) * .8, chartPop(s, 'latin', 50) * .8, clamp(Math.log10(1 + (s.sold || 0) + (s.streams || 0) / 150) / 7, 0, .9));
const albumPop = p => Math.max(chartPop(p, 'bb200', 200), chartPop(p, 'countryalb', 50) * .8, chartPop(p, 'rnbalb', 50) * .8, clamp(Math.log10(1 + (p.units || p.firstWeek || 0)) / 6.6, 0, 1));
const vidOf = s => s.video ? clamp(Math.log10(1 + (s.views || 0)) / 9, .2, 1) : 0;
function myFam() { const s = S(); return CH.fam(s.subgenre || s.genre); }
function elig(sh, date) { return [G.D.add(date, sh.elig[0]), G.D.add(date, sh.elig[1])]; }
function works(sh, date) {
  const s = S(), [a, b] = elig(sh, date), inW = d => d && d >= a && d <= b;
  const songs = s.songs.filter(x => x.released && inW(x.relDate) && (x.single || x.peak || x.cpk)), albums = s.projects.filter(p => p.status === 'released' && p.type !== 'single' && inW(p.relDate));
  const tours = s.tours.filter(t => t.shows.some(x => x.done && inW(x.date)));
  return { songs, albums, tours };
}
function score(cat, w, y) {
  const s = S(), f = fame(), wt = cat.w, sum = o => Object.entries(wt).reduce((a, [k, v]) => a + v * (o[k] || 0), 0);
  const t = w.tours.length ? clamp(w.tours.reduce((a, x) => a + x.ratingSum / Math.max(1, x.shows.filter(z => z.done).length), 0) / w.tours.length / 90, 0, 1) * (w.tours.some(x => !x.club) ? 1 : .6) : 0;
  const best = (list, fn) => list.map(o => [o, fn(o)]).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  if (cat.k === 'song') return best(w.songs, x => sum({ q: nq(x.q), p: songPop(x, cat.radio), f, t }));
  if (cat.k === 'album') return best(w.albums, p => sum({ q: nq(p.rating || 60), p: albumPop(p), f, t }));
  if (cat.k === 'video') return best(w.songs.filter(x => x.video), x => sum({ q: nq(x.q), p: songPop(x), v: vidOf(x), f, t }));
  const all = w.songs.map(x => songPop(x)).concat(w.albums.map(albumPop)), pop = all.length ? Math.max(...all) : 0;
  const q = w.songs.length ? nq(w.songs.reduce((a, x) => a + x.q, 0) / w.songs.length) : 0;
  if (cat.k === 'new') { const first = s.projects.filter(p => p.status === 'released').reduce((m, p) => !m || p.relDate < m ? p.relDate : m, null); if (!first || !w.songs.length || G.D.diff(first, elig(showOf(cat.show), w.date)[0]) > 120 || (s.mode === 'rise' ? G.careerYears() > 3 : s.ch > 2)) return [null, 0]; return [{ title: s.name }, sum({ q, p: pop, f, t })]; }
  if (!w.songs.length && !w.albums.length && !(cat.w.t && w.tours.length)) return [null, 0];
  return [{ title: s.name }, sum({ q, p: pop, f, t })];
}
// The other nominees, from the rival field.
function rivalsFor(cat, g, n) {
  const rv = CH.rivals(), ok = x => !g || CH.fam(x.g) === g, out = [];
  const src = cat.k === 'album' ? rv.al : cat.k === 'artist' || cat.k === 'new' ? null : rv.so;
  const seen = new Set(); // one nomination per rival artist in a category
  if (src) { for (const x of src.filter(ok).sort((a, b) => b.pk - a.pk)) { if (seen.has(x.a)) continue; seen.add(x.a); out.push(`${cat.k === 'album' ? x.t : `"${x.t}"`} · ${CH.artistOf(x.a)}`); if (out.length >= n) break; } }
  else for (const a of rv.ar.filter(a => !a.gone && ok(a)).sort((a, b) => b.pop - a.pop)) { if (!out.includes(a.n)) out.push(a.n); if (out.length >= n) break; }
  while (out.length < n) out.push(CH.artistOf(rv.ar.length * R() | 0));
  return out.sort(() => R() - .5);
}

// ---------- the season ----------
// Scripted award nights in a Legend chapter replace the same show that year.
function scripted(sh, date) {
  const s = S(); if (s.mode !== 'legend') return false;
  const key = { grammys: /grammy/i, ihr: /iheart/i, acms: /\bACM\b/, bbmas: /billboard|BBMA/i, bet: /\bBET\b/, vmas: /\bVMA|video music/i, cmas: /\bCMA\b/, amas: /\bAMA|american music/i, latgram: /latin grammy/i }[sh.id];
  return G.CHAPTERS.some(c => c.events.some(e => e.set === 'awards' && key.test(e.title) && !(sh.id === 'grammys' && /latin/i.test(e.title)) && Math.abs(G.D.diff(e.date, date)) <= 45));
}
export function weekly(out) {
  const s = S(), st = store(), y = G.D.year(s.date), fm = myFam();
  if (s.mode === 'legend' && s.chapterDone) return;
  for (const sh of SHOWS) for (const yy of [y, y + 1]) {
    if (yy < sh.from) continue;
    const date = sh.date(yy), key = sh.id + yy, lead = G.D.diff(s.date, date);
    if (lead < 28 || lead > 35 || st.done[key]) continue;
    st.done[key] = 1;
    if (sh.fams && !sh.fams.includes(fm)) continue;
    if (scripted(sh, date)) continue;
    const w = Object.assign(works(sh, date), { date });
    const noms = [];
    for (const cat of sh.cats) {
      if (cat.from && yy < cat.from) continue;
      cat.show = sh.id;
      const g = typeof cat.n === 'function' ? fm : null, name = typeof cat.n === 'function' ? cat.n(fm, yy) : cat.n;
      const [work, sc] = score(cat, w, yy);
      const thr = (cat.thr || .55) - (s.mode === 'legend' ? (s.fanMult - 1) * .08 : 0);
      if (!work || sc + (R() - .5) * .12 < thr) continue;
      const others = rivalsFor(cat, g, 4);
      noms.push({ cat: name, work: work.title, mine: cat.k === 'album' ? work.title : cat.k === 'artist' || cat.k === 'new' ? s.name : `"${work.title}"`, others, p: clamp(.14 + (sc - thr) * 1.7, .06, .8) });
    }
    if (!noms.length) continue;
    const busy = G.fixedFor(date);
    st.cur[key] = { key, show: sh.id, name: sh.name, short: sh.short, date, noms, busy: busy ? busy.label : null, perform: noms.length >= 3 || G.fans() > 2e7 && R() < .6 };
    G.addMail(sh.name, `${noms.length} nomination${noms.length > 1 ? 's' : ''} at the ${sh.short}`, `${noms.map(n => `${n.cat}: ${n.mine}`).join('. ')}. The show is ${G.D.fmt(date, { month: 'long', day: 'numeric' })}.`, 'info');
    G.news(`${s.name} earns ${noms.length} ${sh.short} nomination${noms.length > 1 ? 's' : ''}`);
    pts(5 * noms.length);
    out.push({ noms: key });
  }
}
export const nomsFor = key => store().cur[key];
export function upcoming() { return Object.values(store().cur).filter(c => !c.res).sort((a, b) => a.date < b.date ? -1 : 1); }
// Say whether you'll go. Going books the night on your calendar.
export function rsvp(key, go, perform) {
  const c = store().cur[key]; if (!c) return;
  c.go = !!go && !c.busy; c.perf = c.go && !!perform && c.perform;
  if (c.go) { const s = S(); s.gigs = s.gigs || []; s.gigs.push({ date: c.date, kind: 'ceremony', label: `${c.short}${c.perf ? ' · performing' : ''}`, data: { type: 'ceremony', key } }); }
}
// Red carpet looks.
export const LOOKS = [
  { id: 'era', name: 'Your era look', desc: 'On brand. Fans love it.', best: .15, worst: .04, hype: 2 },
  { id: 'glam', name: 'Classic glam', desc: 'Timeless and safe.', best: .25, worst: .05, hype: 4 },
  { id: 'bold', name: 'Statement piece', desc: 'Everyone will talk. Good or bad.', best: .4, worst: .22, hype: 7 },
];
export function carpetLook(id) {
  const s = S(), b = s.look || {}, m = b.body === 'm';
  if (id === 'glam') return Object.assign({}, b, m ? { top: 'suit', topCol: '#151515', topFin: 'satin', bottom: 'slacks', botCol: '#151515', shoes: 'boots', shoeCol: '#151515', hat: 'none' } : { top: 'gown', topCol: '#151515', topFin: 'satin', bottom: 'none', shoes: 'heels', shoeCol: '#c8a050', hat: 'none', necklace: true });
  if (id === 'bold') return Object.assign({}, b, m ? { top: 'suit', topCol: '#c8a050', topFin: 'sequin', bottom: 'slacks', botCol: '#c8a050', shoes: 'boots', shoeCol: '#1a1a1a', hat: 'none' } : { top: 'gown', topCol: '#c8102e', topFin: 'sequin', bottom: 'none', shoes: 'heels', shoeCol: '#c8102e', hat: 'none', necklace: true });
  return b;
}
// The night itself (or the results, if you stayed home). perf is 0..1 from the performance, or null.
export function resolve(key, o = {}) {
  const st = store(), c = st.cur[key], s = S(); if (!c || c.res) return c && c.res;
  const out = { carpet: null, perf: null, wins: [], looks: o.look };
  if (o.look) { const L = LOOKS.find(x => x.id === o.look) || LOOKS[0], r = R(); out.carpet = r < L.best + CR.carpetBonus() ? 'best' : r > 1 - L.worst ? 'worst' : 'fine'; s.hype = clamp(s.hype + (out.carpet === 'best' ? L.hype : out.carpet === 'worst' ? -3 : 1), 0, 100); if (out.carpet !== 'fine') G.news(`${s.name} lands on the ${c.short} ${out.carpet}-dressed lists`); }
  if (o.perf != null) { const r = Math.round(clamp(s.skills.stage * .45 + o.perf * 45 + (R() - .5) * 12, 20, 100)); out.perf = r; s.hype = clamp(s.hype + r / 8, 0, 100); out.perfFans = G._x.swingFans((r - 55) / 2500); if (r >= 85) G.news(`${s.name}'s ${c.short} performance is the moment of the night`); }
  for (const n of c.noms) {
    const won = R() < n.p + (o.perf != null ? .03 : 0);
    n.won = won; n.winner = won ? n.mine : pick(n.others);
    if (won) { s.trophies.push({ name: n.cat, show: c.short, date: c.date }); pts(s.mode === 'legend' ? 20 : 60); G._x.addFans(G.fans() * (s.mode === 'legend' ? .008 : .02)); out.wins.push(n.cat); }
  }
  if (out.wins.length) { G.news(`${s.name} wins ${out.wins.length > 1 ? out.wins.length + ' awards' : out.wins[0]} at the ${c.short}`); FB.event('award', out.wins.length); FB.react('award', out.wins[0], 2); }
  else if (R() < .6) FB.react('snub', c.short, 2);
  c.res = out; return out;
}
// Shows you didn't go to resolve on the night.
export function daily(out) {
  const s = S(), st = store();
  for (const c of Object.values(st.cur)) if (!c.res && c.date <= s.date && !(c.go && c.date === s.date)) {
    const r = resolve(c.key);
    out.push({ toast: r.wins.length ? `🏆 You won ${r.wins.length > 1 ? r.wins.length + ' awards' : r.wins[0]} at the ${c.short}!` : `The ${c.short} were tonight. No wins this time (${c.noms.length} nomination${c.noms.length > 1 ? 's' : ''}).`, good: !!r.wins.length });
  }
  // keep the store small
  for (const [k, c] of Object.entries(st.cur)) if (c.res && G.D.diff(c.date, s.date) > 120) delete st.cur[k];
  for (const k of Object.keys(st.done)) if (+k.slice(-4) < G.D.year(s.date) - 1) delete st.done[k];
}
