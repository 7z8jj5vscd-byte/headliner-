// Release extras: special editions and merch, featured artists, remixes, deluxe editions and leaks.
import * as G from './game.js';
import * as CH from './charts.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const S = () => G.state();
const yr = () => G.D.year(S().date);
const scale = () => Math.max(1, G.fans() / 1e5);

// ---------- editions and merch ----------
// More versions sell more copies in week one, but too many and fans call it a cash grab.
export function editions(y = yr()) {
  const L = y < 1990 ? ['Standard', 'Picture disc', 'Picture disc + poster', 'Box set with extras']
    : y < 2006 ? ['Standard', 'Bonus-track edition', 'Store-exclusive editions', 'Every store gets its own edition']
    : y < 2014 ? ['Standard', 'Deluxe CD', 'Deluxe + store exclusives', 'Deluxe, exclusives and merch bundles']
    : ['Standard', '2 vinyl colors', '4 vinyl variants + signed CDs', '8 variants, signed CDs and merch bundles'];
  return L.map((name, k) => ({ k, name, mult: [1, 1.05, 1.1, 1.16][k], risk: [0, .04, .18, .4][k], cost: Math.round([0, .02, .06, .12][k] * Math.max(2e4, G.fans() * .4)) }));
}
export const editionOf = p => editions()[p.ed || 0];
export function setEditions(p, k) {
  const old = editionOf(p).cost, n = editions()[k]; if (n.cost - old > S().money) return false;
  S().money -= n.cost - old; p.ed = k; return true;
}
// At release: the extra copies, and the risk of a backlash.
export function editionsAtRelease(p, units) {
  const e = editionOf(p); if (!e.k) return { units, note: null };
  units = Math.round(units * e.mult);
  if (R() < e.risk) { const s = S(); s.hype = clamp(s.hype - 8, 0, 100); const n = G._x.swingFans(-.02); G.news(`Fans call out the ${e.name.toLowerCase()} for ${p.title}`); FB.event('cashGrab'); FB.react('editions', p.title, 2); return { units: Math.round(units * .96), note: `Fans are annoyed by all the versions of ${p.title}. ${G.fmtN(n)} fans.`, bad: true }; }
  return { units, note: `${e.name} helped the first week.` };
}

// ---------- featured artists ----------
// Put a rival artist on one of your songs: their fans hear it too. A different genre widens your reach but can clash.
export function featureOptions(s) {
  const st = S(), rv = CH.rivals(), y = yr(), my = CH.fam(st.subgenre || st.genre);
  const act = rv.ar.map((a, i) => [a, i]).filter(([a]) => !a.gone && a.a0 <= y && a.a1 >= y).sort((a, b) => b[0].pop - a[0].pop);
  const same = act.filter(([a]) => a.g === my).slice(0, 2), other = act.filter(([a]) => a.g !== my).slice(0, 8).sort(() => R() - .5).slice(0, 2);
  return same.concat(other).map(([a, i]) => {
    const cross = a.g !== my;
    return { a: i, name: a.n, g: a.g, pop: a.pop, cross, fee: Math.round(a.pop * 2.5e4 * Math.sqrt(scale())), reach: +(1 + .1 * a.pop + (cross ? .08 : 0)).toFixed(2), qd: cross ? [-4, 4] : [-1, 3] };
  });
}
export function addFeature(s, o) {
  const st = S(); if (st.money < o.fee) return null;
  st.money -= o.fee; const qd = Math.round(o.qd[0] + R() * (o.qd[1] - o.qd[0]));
  s.feat = { a: o.a, name: o.name, k: o.reach, g: o.g, cross: o.cross };
  if (s.qw) s.qw = clamp(s.qw + qd, 1, 100); if (s.q) s.q = clamp(s.q + qd, 1, 100);
  if (s.title && !/\(feat\./.test(s.title)) s.title += ` (feat. ${o.name})`;
  FB.react('feature', o.name, 1);
  return qd;
}

// ---------- remixes ----------
export const REMIXES = [
  { id: 'dj', name: 'Club remix', desc: 'A big DJ reworks it for clubs and dance playlists.', cost: 1.2, k: 1.5, wks: 6 },
  { id: 'acoustic', name: 'Acoustic version', desc: 'Stripped back. Cheap, and fans love it.', cost: .4, k: 1.25, wks: 5 },
  { id: 'star', name: 'Remix with a star', desc: 'A new verse from a big name. Expensive, but the biggest push.', cost: 3, k: 2, wks: 8, feat: true },
];
export const remixCost = r => Math.round(r.cost * 3e4 * Math.sqrt(scale()));
export function startRemix(s, rid) {
  const st = S(), r = REMIXES.find(x => x.id === rid), c = remixCost(r); if (st.money < c) return null;
  st.money -= c;
  let who = null; if (r.feat) { const o = featureOptions(s)[0]; who = o && o.name; }
  (st.remixes = st.remixes || []).push({ sid: s.id, date: G.D.add(st.date, 14), r: rid, who });
  return { date: G.D.add(st.date, 14), who };
}

// ---------- deluxe edition ----------
// A few new songs added to an album already out. Billboard counts it with the original, so the album climbs again.
export const canDeluxe = p => p.status === 'released' && p.type !== 'single' && p.type !== 'deluxe' && !p.deluxe && G.D.diff(p.relDate, S().date) >= 28 && G.D.diff(p.relDate, S().date) <= 730 && !S().projects.some(x => x.parent === p.id);
export function startDeluxe(p, n = 3) {
  const st = S();
  const q = G.createProject({ type: 'deluxe', title: `${p.title} (Deluxe)`, songs: n, release: G.D.add(st.date, 42), due: G.D.add(st.date, 35), parent: p.id, extra: true, genre: p.genre });
  p.deluxe = q.id; G.news(`${st.name} announces ${q.title} with ${n} new songs`);
  return q;
}

// ---------- the week's song multiplier: features, remixes and a deluxe re-release ----------
export function songBoost(s) {
  const st = S(); let k = 1;
  if (s.feat) k *= s.feat.k;
  if (s.rmx && s.rmx.until >= st.date) k *= 1 + (s.rmx.k - 1) * clamp(G.D.diff(st.date, s.rmx.until) / (s.rmx.wks * 7), .25, 1);
  if (s.pid) { const p = st.projects.find(x => x.id === s.pid); if (p && p.revive && p.revive >= st.date) k *= 1.5; }
  return k;
}

// ---------- leaks ----------
// Weeks before a release, finished songs can leak. You decide what to do.
export function weekly(out) {
  const st = S();
  for (const p of st.projects) {
    if (p.status !== 'open' || p.type === 'single' || p.leaked || !p.release) continue;
    const left = G.D.diff(st.date, p.release); if (left < 10 || left > 50) continue;
    const ok = G.projSongs(p).filter(s => s.m >= 100 && !s.single && !s.cut); if (!ok.length) continue;
    if (R() < (st.mode === 'legend' ? .02 : .035)) { p.leaked = true; const s = ok.sort((a, b) => b.q - a.q)[0]; out.push({ leak: { p, s } }); }
  }
}
export function leakOptions(p) {
  return [
    { id: 'drop', name: 'Put it out tonight', desc: 'Release the leaked song as a surprise single. Fans get it officially, hype jumps.' },
    { id: 'scrap', name: 'Scrap it and write a new one', desc: 'The song is gone for good. You have to write, record and mix a replacement before the deadline.' },
    ...(S().mode === 'rise' && G.D.diff(S().date, p.release) > 17 ? [{ id: 'early', name: 'Move the album up a week', desc: 'Beat the leak to the punch. Less time to finish.' }] : []),
    { id: 'ignore', name: 'Say nothing', desc: 'Some fans hear it early. The first week takes a small hit.' },
  ];
}
export function handleLeak(p, s, id) {
  const st = S();
  FB.react('leak', s.title || 'the song', 2);
  if (id === 'drop') { s.single = true; s.released = true; s.relDate = st.date; st.hype = clamp(st.hype + 10, 0, 100); p.leakHit = .98; G.news(`${st.name} drops "${s.title}" after it leaks`); return `"${s.title}" is out now. Fans are thrilled.`; }
  if (id === 'scrap') { const t = s.title; Object.assign(s, { title: '', w: 0, r: 0, m: 0, qw: 0, qr: 0, qm: 0, q: 0, stage: 'idea', feat: null }); G.news(`${st.name} scraps a leaked song`); return `"${t}" is scrapped. A fresh song slot is waiting in the Studio.`; }
  if (id === 'early') { G.moveRelease(p, -7); return `${p.title} now comes out ${G.D.fmt(p.release)}.`; }
  p.leakHit = .93; st.hype = clamp(st.hype + 3, 0, 100); return 'You let it ride. People are talking, at least.';
}

// ---------- daily: remixes come out ----------
export function daily(out) {
  const st = S(); if (!st.remixes || !st.remixes.length) return;
  st.remixes = st.remixes.filter(x => {
    if (x.date > st.date) return true;
    const s = st.songs.find(z => z.id === x.sid), r = REMIXES.find(z => z.id === x.r); if (!s || !r) return false;
    s.rmx = { k: r.k, wks: r.wks, until: G.D.add(st.date, r.wks * 7), kind: r.id, who: x.who }; st.hype = clamp(st.hype + 5, 0, 100);
    const t = r.id === 'dj' ? `club remix of "${s.title}"` : r.id === 'acoustic' ? `acoustic version of "${s.title}"` : `"${s.title}" remix${x.who ? ` with ${x.who}` : ''}`;
    G.news(`The ${t} is out`); out.push({ toast: `🎛️ The ${t} is out. Watch it climb.`, good: true });
    return false;
  });
}
