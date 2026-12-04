// Your fanbase: casual listeners, devoted fans and superfans. Plus what fans say about what you do,
// and the Easter eggs you plant during a tease rollout for fans to decode.
import * as G from './game.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const S = () => G.state();

// ---------- segments ----------
// Shares of your fans. Casual fans stream the hits, devoted fans buy the albums, superfans do everything.
export function seg() { const s = S(); if (!s.seg) s.seg = { c: .8, d: .16, s: .04 }; return s.seg; }
function move(from, to, f) { const g = seg(), n = g[from] * clamp(f, 0, 1); g[from] -= n; g[to] += n; return n; }
export function segCounts() { const g = seg(), f = G.fans(); return { casual: f * g.c, devoted: f * g.d, super: f * g.s }; }
const BASE_S = .04;
// Superfans show up in week one.
export const firstWeekMult = () => clamp(1 + (seg().s - BASE_S) * 2.5, .93, 1.15);
// ...and stick around through a bad week.
export const loyalty = () => clamp(1 - seg().s * 3, .55, 1);
// Every week fans drift between the groups, depending on how things are going.
export function weekly(st) {
  const s = S(), g = seg();
  const recent = s.songs.filter(x => x.released && x.relDate && G.D.diff(x.relDate, s.date) < 90), q = recent.length ? recent.reduce((a, x) => a + x.q, 0) / recent.length : 60;
  const last = s.songs.filter(x => x.released && x.relDate).reduce((a, x) => x.relDate > a ? x.relDate : a, ''), quiet = last ? G.D.diff(last, s.date) / 7 : 0;
  const shows = s.history.slice(-7).filter(h => h.a === 'show' || h.a === 'social' || h.a === 'gig').length;
  move('c', 'd', .003 + (q - 65) / 4000 + shows * .0008 + s.hype / 25000);
  move('d', 's', .0012 + (q - 70) / 9000 + shows * .0005 + (s.loyal > 0 ? .002 : 0));
  move('d', 'c', .002 + (quiet > 26 ? .004 : 0));
  move('s', 'd', .0008 + (quiet > 52 ? .003 : 0) + (s.mood < 25 ? .002 : 0));
  if (g.s > .2) move('s', 'd', (g.s - .2) * .1); // a ceiling: not everyone becomes a superfan
}
// Big moments shift people right away.
export function event(kind, k = 1) {
  if (kind === 'greatRelease') { move('c', 'd', .04 * k); move('d', 's', .01 * k); }
  if (kind === 'weakRelease') move('d', 'c', .03 * k);
  if (kind === 'genreSwitch') { move('d', 'c', .05 * k); move('s', 'd', .015 * k); }
  if (kind === 'cashGrab') move('s', 'd', .03 * k);
  if (kind === 'egg') move('d', 's', .02 * k);
  if (kind === 'award') move('c', 'd', .01 * k);
  if (kind === 'hiatus') { move('d', 'c', .006 * k); move('s', 'd', .002 * k); }
  if (kind === 'meetup' || kind === 'show') move('d', 's', .003 * k);
}

// ---------- what fans are saying ----------
const HANDLES = ['swiftie', 'musiclover', 'jess', 'marco', 'ana', 'tk', 'luna', 'sam', 'nightdrive', 'deluxe', 'frontrow', 'eracore', 'bridgeenjoyer', 'vinyltok', 'chartdata', 'popbase', 'stan', 'mike'];
const handle = () => '@' + pick(HANDLES) + (R() < .5 ? (R() * 999 | 0) : '');
const SAY = {
  release: [t => `${t} is a front-to-back listen. No skips.`, t => `track 5 on ${t}... I need a minute`, t => `${t} on repeat all week`, t => `the production on ${t}??`, t => `${t} grew on me after a few listens`],
  releaseMeh: [t => `${t} is fine but I wanted more`, t => `idk, ${t} feels rushed`, t => `a couple of bangers on ${t}, a lot of filler`],
  genre: [g => `a ${g} era?? I'm in`, g => `not sure about the ${g} switch tbh`, g => `the ${g} pivot is a risk and I respect it`],
  show: [c => `just got home from the ${c} show. My voice is gone`, c => `${c} you were LOUD tonight`, c => `the surprise songs in ${c}!!!`],
  award: [a => `${a}!!! deserved`, a => `crying over the ${a} speech`, a => `they finally gave ${a} to the right person`],
  snub: [a => `robbed at the ${a}. we know the truth`, a => `the ${a} are a joke this year`],
  no1: [t => `${t} at NUMBER ONE`, t => `streaming ${t} until it hits one billion`, t => `${t} No. 1 again, of course`],
  leak: [t => `I'm not listening to the leak of "${t}". ok I listened`, t => `"${t}" leaking is a crime`],
  editions: [t => `how many versions of ${t} do I need to buy`, t => `got the signed CD of ${t}!!`, t => `the ${t} variants are a lot`],
  egg: [x => `wait. ${x}`, x => `${x} — I KNEW it`, x => `the clue was there the whole time: ${x}`],
  feature: [n => `${n} on the track was NOT on my bingo card`, n => `the ${n} verse is everything`],
  back: [n => `${n} IS BACK`, n => `the ${n} comeback we deserve`, n => `${n} took a break and came back glowing`],
  product: [t => `just got ${t} and I'm obsessed`, t => `${t} sold out in an hour??`, t => `${t} is actually good, not just merch`],
  prices: [c => `$400 for the ${c} upper deck?? no thanks`, c => `ticket prices for ${c} are getting out of hand`],
  quiet: [() => 'it\'s been so quiet... new music soon please', () => 'refreshing for news every hour'],
};
export function react(kind, x, n = 2) {
  const s = S(), L = SAY[kind]; if (!L) return;
  const posts = [], fs = L.slice().sort(() => R() - .5); for (let i = 0; i < Math.min(n, fs.length); i++) posts.push({ who: handle(), text: fs[i](x), d: s.date, k: kind });
  s.feed = posts.concat(s.feed || []).slice(0, 40);
}

// ---------- Easter eggs ----------
export const EGG_SPOTS = [
  { id: 'video', name: 'A frame in a music video', ok: y => y >= 1981 },
  { id: 'post', name: 'The caption of a post', ok: y => y >= 2004 },
  { id: 'outfit', name: 'An outfit detail', ok: () => true },
  { id: 'lyric', name: 'A hidden message in the liner notes', ok: () => true },
];
export const EGG_LEVELS = [
  { id: 'easy', name: 'Easy', desc: 'Fans will get it in a day. Small buzz.', p: .92, hype: 4, wk: 1, k: .5 },
  { id: 'medium', name: 'Tricky', desc: 'A real puzzle. A good chance they crack it.', p: .65, hype: 9, wk: 2, k: 1 },
  { id: 'hard', name: 'Near impossible', desc: 'If they crack it, the internet explodes. If not, nobody notices.', p: .33, hype: 18, wk: 3, k: 2 },
];
const DECODES = p => [`the clock says ${G.D.fmt(p.release)}`, `the colors match the new album`, `there are exactly ${G.projSongs(p).length} of them`, `it spells out a song title`, `the first letters spell the album name`];
// During a tease rollout, a chance each week to plant one (up to three per album).
export function eggWeekly(out) {
  const s = S();
  for (const p of s.projects) {
    if (p.status !== 'open' || !p.rollout || p.rollout.style !== 'tease') continue;
    const left = G.D.diff(s.date, p.release); if (left < 7 || left > 70 || (p.eggs || 0) >= 3) continue;
    if (R() < .45) { p.eggs = (p.eggs || 0) + 1; out.push({ egg: p }); break; }
  }
  s.eggQ = (s.eggQ || []).filter(e => {
    if (e.date > s.date) return true;
    const p = s.projects.find(x => x.id === e.pid), L = EGG_LEVELS.find(x => x.id === e.lv);
    const ok = R() < clamp(L.p + seg().s, 0, .97);
    if (ok) { s.hype = clamp(s.hype + L.hype, 0, 100); event('egg', L.k); const d = pick(DECODES(p || { release: s.date, id: '' })); react('egg', d, 3); G.news(`Fans decode ${s.name}'s Easter egg: ${d}`); if (L.id === 'hard') G._x.swingFans(.006); out.push({ toast: `🥚 Fans cracked your ${L.name.toLowerCase()} Easter egg: ${d}. +${L.hype} hype${L.id === 'hard' ? ' and a wave of new superfans' : ''}.`, good: true }); }
    else out.push({ toast: `🥚 Nobody cracked your Easter egg${L.id === 'hard' ? ' (it was a hard one)' : ''}. Maybe next time.` });
    return false;
  });
}
export function plantEgg(p, spot, lv) {
  const s = S(), L = EGG_LEVELS.find(x => x.id === lv);
  (s.eggQ = s.eggQ || []).push({ pid: p.id, spot, lv, date: G.D.add(s.date, L.wk * 7) });
}
