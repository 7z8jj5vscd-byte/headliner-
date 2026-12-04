// Game engine: state, the daily simulation, deadlines, releases, tours, mail. No DOM here.
import { LEGENDS, LEGEND_ORDER } from './legends.js';
import { TOUR_LOOKS } from './tourlooks.js';
import * as CH from './charts.js';
import * as AW from './awards.js';
import * as EX from './extras.js';
import * as FB from './fanbase.js';
import * as CR from './crew.js';
import * as BZ from './business.js';
import * as TK from './tickets.js';
import { ACTS, FESTIVALS, AWARD_SHOWS, BRANDS, FILMS, TV_SHOWS, FAN_LINES, CRITIC_LINES, apps, platforms, HIST_GENRE, genreTrend, genreParent, genresIn, genreName } from './world.js';

// The active Legend. CHAPTERS is a live binding, so importers always see the current artist's chapters.
let LEG = LEGENDS.taylor;
export let CHAPTERS = LEG.chapters;
export function setLegend(id) { LEG = LEGENDS[id] || LEGENDS.taylor; CHAPTERS = LEG.chapters; return LEG; }
export const legend = () => LEG;
export { LEGENDS, LEGEND_ORDER };
// Rise artists hire from a generic pool rather than a real artist's collaborators.
const RISE_PRODUCERS = [
  { id: 'self', name: 'Produce it yourself', cost: 0, q: 0, speed: 1 },
  { id: 'local', name: 'A local studio engineer', cost: 3000, q: 5, speed: 1.15 },
  { id: 'hit', name: 'A hit-making producer', cost: 60000, q: 12, speed: 1.3 },
  { id: 'star', name: 'A superstar producer', cost: 250000, q: 18, speed: 1.35 },
];
const producers = () => S && S.mode === 'rise' ? RISE_PRODUCERS : LEG.producers;
const cowriters = () => LEG.cowriters;
const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];

// ---------- dates ----------
export const D = {
  parse: s => new Date(s + 'T12:00:00Z'),
  iso: d => d.toISOString().slice(0, 10),
  add: (s, n) => { const d = D.parse(s); d.setUTCDate(d.getUTCDate() + n); return D.iso(d); },
  diff: (a, b) => Math.round((D.parse(b) - D.parse(a)) / 864e5),
  dow: s => D.parse(s).getUTCDay(), // 0 Sun
  monday: s => D.add(s, -((D.dow(s) + 6) % 7)),
  fmt: (s, o = { month: 'short', day: 'numeric' }) => D.parse(s).toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC' }, o)),
  long: s => D.parse(s).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
  year: s => +s.slice(0, 4), month: s => +s.slice(5, 7),
};
export const fmtN = n => { n = Math.round(n); const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e4 ? Math.round(n / 1e3) + 'K' : a >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : '' + n; };
export const fmtM = n => (n < 0 ? '−$' : '$') + fmtN(Math.abs(n));

function curve(date) {
  const t = D.parse(date).getTime();
  const FAN_CURVE = LEG.curve;
  for (let i = 1; i < FAN_CURVE.length; i++) {
    const [d1, v1] = FAN_CURVE[i];
    if (t <= D.parse(d1).getTime()) {
      const [d0, v0] = FAN_CURVE[i - 1], t0 = D.parse(d0).getTime(), t1 = D.parse(d1).getTime(), k = clamp((t - t0) / (t1 - t0), 0, 1);
      return Math.exp(Math.log(v0) + (Math.log(v1) - Math.log(v0)) * k);
    }
  }
  return FAN_CURVE[FAN_CURVE.length - 1][1];
}

let S = null;
export const state = () => S;
// engine helpers shared with charts.js and awards.js
export const _x = { sc: (n, c) => sc(n, c), addFans: n => addFans(n), swingFans: g => swingFans(g), freeDay: d => freeDay(d), id: p => id(p) };
let uid = 1; const id = p => p + (uid++) + '_' + (R() * 1e6 | 0);

function blankState(o) {
  return Object.assign({
    v: 1, mode: 'legend', ch: 1, date: '2006-01-02', name: 'Taylor Swift', genre: 'country', look: {},
    money: 5000, energy: 100, mood: 70, hype: 10, fanMult: 1, fans: 0, followers: 1000, score: 0,
    chScore: null, skills: { write: 40, vocal: 40, guitar: 30, stage: 30, media: 30, produce: 10 },
    songs: [], projects: [], singles: [], goals: [], tours: [], plan: {}, counts: {}, mail: [], posts: [], news: [], log: [],
    movies: [], done: {}, flags: {}, unlocked: { rise: false, ch: 1 }, trophies: [], history: [], focus: null, label: null,
    totals: { shows: 0, units: 0, earned: 0 }, settings: { minigames: true, speed: 1 }, wk: 0, catalogPlays: 0,
  }, o);
}

// ---------- fans ----------
export function fans() { return S.mode === 'legend' ? curve(S.date) * S.fanMult : S.fans; }
export function histFans() { return curve(S.date); }
function addFans(n, why) {
  if (S.mode === 'legend') S.fanMult = clamp(S.fanMult + n / curve(S.date), .15, 4);
  else { if (n > 0) n *= Math.max(.02, 1 - S.fans / FAN_CAP); S.fans = Math.max(0, S.fans + n); } // growth slows as you near the whole audience
  return n;
}
const FAN_CAP = 3.5e8;
function fansPct(p) { const n = fans() * p / 100; addFans(n); return n; }
const scG = (n, cat) => sc(n, cat);
function sc(n, cat) { S.score += n; if (S.chScore) { S.chScore[cat] = (S.chScore[cat] || 0) + n; } return n; }

// ---------- fan momentum ----------
// Every week fans swing on top of what you did: a viral moment that compounds for a few weeks,
// a big or small rise, a flat week, or a small or big loss. Good recent songs, hype and staying
// active tilt the odds up; going quiet, low mood and weak releases tilt them down.
function clipPlace(y) { return y < 1985 ? 'radio' : y < 2005 ? 'music TV' : y < 2016 ? 'video sites' : apps(y).video || apps(y).social; }
function recentSong() { const r = S.songs.filter(s => s.released).sort((a, b) => (b.relDate || '') < (a.relDate || '') ? -1 : 1); return r[0] && r[0].title; }
function swingFans(g) { // g is a fraction: .05 = +5%
  if (S.mode === 'legend') { const before = fans(); if (g > 0) g /= Math.pow(Math.max(1, S.fanMult), 2); S.fanMult = clamp(S.fanMult * (1 + g), .15, 4); return fans() - before; } // far ahead of history, gains come harder
  if (g > 0) return addFans(Math.max(S.fans, 3000) * g);
  const n = S.fans * g; S.fans = Math.max(0, S.fans + n); return n;
}
const between = (a, b) => a + R() * (b - a);
function momentum() {
  const recentQ = S.songs.filter(s => s.released && s.relDate && D.diff(s.relDate, S.date) < 60);
  const q = recentQ.length ? recentQ.reduce((a, s) => a + s.q, 0) / recentQ.length : null;
  const busy = S.history.slice(-7).filter(h => ['social', 'gig', 'radio', 'tv', 'video', 'show', 'opener', 'festival', 'side'].includes(h.a)).length;
  const lastRel = S.songs.filter(s => s.released && s.relDate).reduce((a, s) => s.relDate > a ? s.relDate : a, '');
  const quiet = lastRel ? D.diff(lastRel, S.date) / 7 : 0;
  return { q, quiet, m: (S.hype - (S.mode === 'rise' ? 25 : 50)) / 80 + (q != null ? (q - (S.mode === 'rise' ? 60 : 72)) / 30 : -.1) + Math.min(3, busy) * .06 - (quiet > 30 ? .4 : quiet > 16 ? .15 : 0) - (S.mood < 30 ? .25 : 0) + (S.loyal > 0 ? .15 : 0) };
}
function fanSwing(out) {
  const y = D.year(S.date), song = recentSong(), soc = apps(y).social, place = clipPlace(y);
  let g = 0, tier = 'flat', why = '';
  const v = S.viral;
  if (v && v.left > 0) { // a viral moment compounds: each week bigger than the last until it burns out
    g = Math.min(.2, v.g); v.g *= 1.4; v.left--; v.wk++;
    tier = 'viral'; why = `${v.what}: week ${v.wk} and still growing`;
    if (!v.left) { S.viral = null; S.viralCd = 10; news(`${S.name}'s viral moment cools off`); }
  } else {
    const mo = momentum(); S.mom = mo.m; const r = mo.m * .7 + (R() - .5) * 1.6;
    if (S.viralCd > 0) S.viralCd--;
    if (!(S.viralCd > 0) && R() < clamp(.012 + .03 * Math.max(0, mo.m), .012, .07)) { // rare: a few times in a career, likelier when everything is clicking
      const what = pick(song ? [`A fan clip of "${song}" blows up on ${place}`, `"${song}" turns into a dance trend on ${place}`, `Everyone on ${soc} is quoting "${song}"`] : [`A clip of you performing blows up on ${place}`, `Your interview goes viral on ${soc}`]);
      S.viral = { what, g: between(.02, .035) * 1.4, left: 1 + (R() * 4 | 0), wk: 1 };
      g = S.viral.g / 1.4; tier = 'viral'; why = what; news(`${S.name} is going viral: ${what.toLowerCase()}`);
    } else if (r > .6) { g = between(.02, .045); tier = 'up2'; why = pick(song ? [`Critics rave about "${song}"`, `A big playlist adds "${song}"`, `"${song}" is all over ${place}`] : ['Word of mouth after your shows', `Your posts are catching on with ${soc}`]); }
    else if (r > .15) { g = between(.004, .016); tier = 'up'; why = 'New listeners are finding your music'; }
    else if (r > -.2) { g = between(-.003, .003); tier = 'flat'; }
    else if (r > -.68) { g = -between(.004, .016) * FB.loyalty(); tier = 'down'; why = mo.quiet > 16 ? 'Fans drift off while things are quiet' : S.mood < 30 ? 'You seem worn out, and fans notice' : pick([song ? `A lukewarm review of "${song}"` : 'A lukewarm review', 'Fans move on to a new act this week']); }
    else { g = -between(.025, .06) * (S.loyal > 0 ? .5 : 1) * FB.loyalty(); tier = 'down2'; why = mo.quiet > 40 ? 'Fans think you\'ve disappeared' : pick([`An old interview resurfaces and fans are upset`, `A rumor spreads on ${soc}`, song ? `"${song}" gets panned` : 'A bad review spreads', `A messy moment on ${place} goes around`]); news(`Bad week for ${S.name}: ${why.toLowerCase()}`); }
  }
  if (S.loyal > 0) S.loyal--;
  const n = swingFans(g);
  if (tier === 'viral' || tier === 'up2' || tier === 'down2') { // small ups and downs show in the fan counter and the Fans chart
    const pct = (g * 100).toFixed(1).replace('-', '−');
    out.push({ toast: `${tier === 'viral' ? '🔥 ' : ''}${why}. ${g >= 0 ? '+' : ''}${pct}% fans (${n >= 0 ? '+' : '−'}${fmtN(Math.abs(n))})`, good: g > 0, bad: g < 0 });
  }
  return { g, tier, why };
}
// The week's total fan change (shows, releases and swings together), for the HUD and the Career chart.
function logFans(sw) {
  const now = fans(), prev = S.fansPrev || now;
  S.fanWk = prev ? now / prev - 1 : 0; S.fansPrev = now;
  S.fanLog = (S.fanLog || []).concat([{ d: S.date, pct: S.fanWk, tier: sw.tier, why: sw.why }]).slice(-26);
}

// ---------- opportunities: optional things to do between deadlines ----------
// Each takes a day on your calendar (booked on the next free day) or is decided on the spot,
// and most can turn out great, fine or badly.
const ARTISTS = ['Nova Reyes', 'The Midnight Kites', 'DJ Halcyon', 'Juno Park', 'Marlo Grey', 'Sol & the Tides', 'Kaia Blue', 'Rookie Saint', 'Velvet Static', 'Ash Monroe'];
const OPPS = {
  collab: { title: () => 'Feature request', body: o => `${o.who} wants you on their next single. One studio day.`, set: 'studio', anim: 'record', book: true, energy: 14, ok: () => true,
    choices: [['Record the feature', [[.25, .03, .07, 'The feature is a hit', true], [.55, .005, .02, 'The feature does fine'], [.2, -.012, -.003, 'The feature flops']]]] },
  popup: { title: () => 'Pop-up show', body: o => `A free show in ${o.city}, announced the day before. Small crowd, big chance someone films it.`, set: 'bar', anim: 'guitar', book: true, energy: 14, ok: () => true,
    choices: [['Play the pop-up', [[.15, .02, .04, 'A video of the pop-up show goes viral', true], [.7, .004, .015, 'The pop-up crowd loves it'], [.15, -.008, -.002, 'Barely anyone shows up']]]] },
  charity: { title: () => 'Charity concert', body: () => 'A benefit show for a children\'s hospital. No pay, but it means a lot.', set: 'theater', anim: 'sing', book: true, energy: 12, mood: 10, ok: () => true,
    choices: [['Play for free', [[1, .006, .02, 'The benefit raises a lot, and fans love you for it']]]] },
  podcast: { title: () => 'Big interview', body: o => `${o.outlet} wants a long sit-down interview.`, set: 'radio', anim: 'talk', book: true, energy: 8, skill: 'media', ok: () => true,
    choices: [['Do the interview', [[.3, .015, .035, 'The interview is honest and funny. People share it everywhere'], [.5, .003, .012, 'A good, calm interview'], [.2, -.035, -.01, 'A quote gets taken out of context']]]] },
  latenight: { title: () => 'Late-night TV game', body: o => `${o.show} wants you for a comedy game segment, not just a song.`, set: 'tv', anim: 'cheer', book: true, energy: 10, ok: () => fans() > 2e5,
    choices: [['Go on the show', [[.2, .02, .04, 'Your game segment is the clip of the week', true], [.65, .006, .02, 'A fun segment'], [.15, -.015, -.004, 'The bit falls flat']]]] },
  meetup: { title: () => 'Fan meet-up', body: () => 'Spend an afternoon meeting fans, signing things and taking photos.', set: 'home', anim: 'wave', book: true, energy: 16, loyal: 8, ok: () => true,
    choices: [['Meet the fans', [[1, .003, .01, 'Fans leave with stories to tell. They\'ll stick with you through a bad week']]]] },
  camp: { title: () => 'Songwriting camp', body: o => `${o.who} invites you to a two-session writing camp.`, set: 'bedroom', anim: 'write', book: true, energy: 12, skillUp: ['write', 2.5], ok: () => true,
    choices: [['Join the camp', [[1, 0, .004, 'You come back writing better']]]] },
  live: { title: o => o.y < 2008 ? 'Radio call-in show' : 'Livestream Q&A', body: o => o.y < 2008 ? 'A station invites you to take fan calls live on air tonight.' : `Go live on ${o.soc} tonight and answer fan questions.`, energy: 4, ok: () => !blackout(),
    choices: [['Go live', [[.15, .02, .045, 'A moment from the stream goes viral', true], [.7, .003, .01, 'A warm, fun hour with fans'], [.15, -.02, -.005, 'An awkward answer gets clipped']]], ['Not tonight', [[1, 0, 0, 'You skip it']]]] },
  diss: { title: () => 'A rival calls you out', body: o => `${o.who} takes a shot at you in an interview. Everyone is waiting to see what you do.`, energy: 2, skill: 'media', ok: () => fans() > 1e5,
    choices: [['Clap back', [[.4, .03, .07, 'Your clap-back wins the internet'], [.6, -.065, -.02, 'The feud makes you look petty']]], ['Take the high road', [[.75, .004, .015, 'Fans respect the class'], [.25, -.008, -.002, 'Some fans wanted you to fight back']]], ['Say nothing', [[1, -.008, 0, 'The story fades']]]] },
  leak: { title: () => 'A demo leaked', body: o => `An unfinished demo of "${o.song}" is going around online.`, energy: 2, ok: o => !!o.song,
    choices: [['Put out the demo officially', [[.5, .02, .05, 'Fans love hearing the raw version'], [.5, -.03, -.008, 'It sounds unfinished, and fans say so']]], ['Ask fans not to share it', [[.6, .002, .008, 'Fans rally around you'], [.4, -.012, -.003, 'It spreads anyway']]]] },
  remix: { title: () => 'Fan remix contest', body: o => `Open the stems of "${o.rel}" and let fans remix it.`, energy: 4, hype: 8, ok: o => !!o.rel,
    choices: [['Launch the contest', [[.2, .015, .035, 'A fan remix takes off', true], [.8, .003, .012, 'Thousands of remixes come in']]], ['Not now', [[1, 0, 0, 'Maybe later']]]] },
};
function oppCtx() {
  const y = D.year(S.date), open = S.songs.find(s => !s.released && s.w >= 100 && !s.cut), rel = S.songs.filter(s => s.released).slice(-1)[0];
  let who = pick(ARTISTS); try { const a = CH.rivals().ar.filter(x => !x.gone && x.a1 >= y); if (a.length) who = pick(a.slice(-30)).n; } catch (e) { }
  return { y, soc: apps(y).social, who, city: pick(['Austin', 'Brooklyn', 'Chicago', 'Seattle', 'Atlanta', 'Denver', 'Toronto', 'London']), outlet: pick(y < 2010 ? ['A music magazine', 'A morning radio show', 'A late-night radio host'] : ['A huge podcast', 'A music magazine', 'A morning radio show']), show: pick(TV_SHOWS), song: open && open.title, rel: rel && rel.title };
}
function weeklyOpps(out) {
  S.opps = (S.opps || []).filter(o => !o.done && o.exp >= S.date);
  const d = nextDeadline(), free = !d || d.days > 21;
  let n = (R() < (free ? .7 : .3) ? 1 : 0) + (free && R() < .2 ? 1 : 0);
  if (S.mode === 'legend' && S.chapterDone) n = 0;
  while (n-- > 0 && S.opps.length < 4) {
    const ctx = oppCtx(), keys = Object.keys(OPPS).filter(k => OPPS[k].ok(ctx) && !S.opps.some(o => o.type === k));
    if (!keys.length) break;
    const type = pick(keys), T = OPPS[type];
    const o = { id: id('o'), type, ctx, title: T.title(ctx), body: T.body(ctx), exp: D.add(S.date, 10 + (R() * 5 | 0)), book: !!T.book, choices: T.choices.map(c => c[0]) };
    S.opps.push(o);
    out.push({ toast: `New opportunity: ${o.title}. Open Week to see it.`, good: true });
  }
}
export function opportunities() { return (S.opps || []).filter(o => !o.done && o.exp >= S.date); }
export function oppDate(o) { const d = freeRun(D.add(S.date, 1), 1); return d <= o.exp ? d : null; }
// Pick a choice. Booked ones go on the calendar and play out that day; the rest happen now.
export function takeOpp(o, ci = 0) {
  const T = OPPS[o.type];
  if (T.book && ci === 0) {
    const d = oppDate(o); if (!d) return { msg: 'No free day before it expires.', bad: true };
    o.done = true; o.booked = d; S.gigs = S.gigs || [];
    S.gigs.push({ date: d, kind: 'side', label: o.title, data: { type: 'side', opp: o, set: T.set, anim: T.anim } });
    return { msg: `Booked for ${D.fmt(d)}.` };
  }
  o.done = true; return resolveOpp(o, ci);
}
function resolveOpp(o, ci = 0) {
  const T = OPPS[o.type], list = T.choices[ci][1];
  S.energy = clamp(S.energy - (T.energy || 0), 0, 100);
  if (T.mood) S.mood = clamp(S.mood + T.mood, 0, 100);
  if (T.hype) S.hype = clamp(S.hype + T.hype, 0, 100);
  if (T.loyal) { S.loyal = Math.max(S.loyal || 0, T.loyal); FB.event('meetup', 5); }
  if (T.skillUp) S.skills[T.skillUp[0]] = Math.min(100, S.skills[T.skillUp[0]] + T.skillUp[1]);
  // skills tilt the odds: a strong skill makes the good outcomes likelier
  const tilt = T.skill ? (S.skills[T.skill] - 50) / 100 : 0;
  const w = list.map(([p, lo, hi]) => Math.max(.02, p * (1 + tilt * Math.sign(lo + hi))));
  let r = R() * w.reduce((a, b) => a + b, 0), k = 0; while (r > w[k] && k < w.length - 1) r -= w[k++];
  const [, lo, hi, txt, viral] = list[k];
  const g = lo === hi ? lo : between(lo, hi);
  let n = 0; if (g) n = swingFans(g);
  if (viral && !(S.viral && S.viral.left) && !(S.viralCd > 0)) { S.viral = { what: txt, g: between(.02, .03) * 1.4, left: 1 + (R() * 3 | 0), wk: 1 }; news(`${S.name} is going viral: ${txt.toLowerCase()}`); }
  S.counts.opps = (S.counts.opps || 0) + 1;
  if (Math.abs(g) >= .02) news(`${S.name}: ${txt.toLowerCase()}`);
  const msg = `${txt}.${g ? ` ${g > 0 ? '+' : '−'}${fmtN(Math.abs(n))} fans.` : ''}${viral ? ' It\'s going viral!' : ''}`;
  o.result = msg;
  return { msg, good: g > 0, bad: g < 0 };
}

// ---------- new games ----------
export function newLegend(n = 1, carry, lid) {
  setLegend(lid || (carry && carry.legend) || LEG.id);
  const ch = CHAPTERS[n - 1];
  const prev = carry || null;
  S = blankState(prev ? {
    money: prev.money, fanMult: prev.fanMult, followers: prev.followers, score: prev.score, skills: prev.skills,
    songs: prev.songs.filter(s => s.released), trophies: prev.trophies, unlocked: prev.unlocked, history: prev.history, totals: prev.totals,
    settings: prev.settings, flags: prev.flags, rv: prev.rv, cs: prev.cs, aw: prev.aw, team: prev.team, burn: prev.burn, seg: prev.seg, posts: prev.posts.slice(0, 40), mail: prev.mail.filter(m => !m.done).slice(0, 10),
  } : {});
  S.mode = 'legend'; S.legend = LEG.id; S.ch = n; S.date = ch.start; S.name = LEG.name; S.genre = LEG.genre(n);
  S.look = Object.assign({}, LEG.looks[n]);
  if (!prev && ch.start_state) { S.money = ch.start_state.money; S.skills = Object.assign({}, ch.start_state.skills); S.followers = ch.start_state.followers; }
  if (!prev && ch.start_state && ch.start_state.catalog) for (const c of ch.start_state.catalog) for (let i = 0; i < c.n; i++)
    S.songs.push({ id: id('s'), pid: 'old_' + i, slot: i + 1, title: `${c.title} · song ${i + 1}`, w: 100, r: 100, m: 100, qw: 80, qr: 80, qm: 80, q: Math.round(76 + R() * 10), stage: 'mixed', theme: '', released: true, relDate: c.date, plays: 0, week: 0, peak: 0 });
  if (!prev && n > 1) { // jumping in: give a reasonable profile
    S.skills = { write: 70 + n * 2, vocal: 55 + n * 3, guitar: 60, stage: 45 + n * 5, media: 50 + n * 4, produce: 20 + n * 5 };
    S.money = LEG.money[n] || Math.round(curve(ch.start) * 2); S.followers = curve(ch.start) * .6;
    for (const c of CHAPTERS.slice(0, n - 1)) for (const p of c.projects) if (p.type !== 'single') for (let i = 0; i < Math.min(6, p.songs); i++) // a back catalog for setlists
      S.songs.push({ id: id('s'), pid: 'old_' + p.id, slot: i + 1, title: `${p.title} · song ${i + 1}`, w: 100, r: 100, m: 100, qw: 78, qr: 78, qm: 78, q: Math.round(74 + R() * 10), stage: 'mixed', theme: '', released: true, relDate: p.release, plays: 0, week: 0, peak: 0 });
  }
  S.chScore = { deadlines: 0, releases: 0, quality: 0, shows: 0, fans: 0, events: 0, penalties: 0 };
  S.projects = ch.projects.map(p => Object.assign({ status: 'open', producer: 'self', cut: 0, delay: 0 }, p, { songsN: p.songs + (p.vault || 0) }));
  for (const p of S.projects) makeSlots(p);
  S.singles = ch.singles.map((x, i) => Object.assign({ id: 'sg' + i, status: 'open' }, x));
  S.goals = ch.goals.map(g => Object.assign({ status: 'open' }, g));
  S.tours = ch.tours.filter(t => !t.needEvent).map(t => buildTour(t));
  S.counts = {}; S.plan = {}; S.done = {}; S.movies = [];
  addMail('Your manager', `Welcome to ${ch.title}`, ch.intro.join(' ') + (ch.rule ? ' Rule: ' + ch.rule.text : ''), 'story');
  for (const p of S.projects) if (!p.surprise) addMail(labelName(), `${p.title}: the plan`, `${p.title} comes out ${D.fmt(p.release, { month: 'long', day: 'numeric', year: 'numeric' })}. Masters (all ${p.songsN} songs mixed) are due ${D.fmt(p.due, { month: 'long', day: 'numeric' })}.`, 'label');
  if (n === 1 && !prev) S.flags.prologue = true;
  news(`${ch.years}: ${ch.title} era begins`);
  return S;
}
function labelName() { return LEG.label(S); }
function makeSlots(p) {
  if (p.slotted) return; p.slotted = true; if (/holiday|christmas/i.test(p.title)) p.holiday = true;
  const n = p.songs + (p.vault || 0);
  for (let i = 0; i < n; i++) {
    const rr = p.type === 'rerecord' && i < p.songs;
    S.songs.push({ id: id('s'), pid: p.id, slot: i + 1, title: rr ? `Track ${i + 1} (${p.rrName || "Taylor's Version"})` : '', vault: p.vault && i >= p.songs,
      w: rr ? 100 : 0, r: 0, m: 0, qw: rr ? 78 + R() * 10 : 0, qr: 0, qm: 0, q: 0, stage: rr ? 'written' : 'idea', theme: '', released: false, plays: 0, week: 0, peak: 0, rr, holiday: !!p.holiday });
  }
}

export function newRise(o) {
  const prevUnlock = S && S.unlocked ? S.unlocked : { rise: true, ch: 1 };
  S = blankState({ mode: 'rise', date: '2026-01-05', name: o.name, genre: genreParent(o.genre), subgenre: o.genre, look: o.look, home: o.home, money: 5000, fans: 120, followers: 300,
    skills: { write: 35, vocal: 38, guitar: 30, stage: 25, media: 25, produce: 15 }, unlocked: prevUnlock });
  S.chScore = { deadlines: 0, releases: 0, quality: 0, shows: 0, fans: 0, events: 0, penalties: 0 };
  S.careerStart = S.date; S.ach = {}; S.years = [];
  addMail('You', 'Day one', `${o.name} from ${o.home}. No label, no manager, a few songs in a notebook. Write, play gigs, post, and get noticed.`, 'story');
  news(`New artist ${o.name} starts playing around ${o.home}`);
  createProject({ type: 'ep', title: 'First EP', songs: 4, release: D.add(S.date, 119), due: D.add(S.date, 105), self: true });
  return S;
}

// ---------- projects & songs ----------
// Choose which song in a project gets written next (null clears it).
export function pickSong(song) { const p = S.projects.find(x => x.id === song.pid); if (!p) return; p.pick = p.pick === song.id ? null : song.id; S.focus = p.pick ? p.id : S.focus; }
export const projSongs = p => S.songs.filter(s => s.pid === p.id);
export function projProgress(p) {
  const ss = projSongs(p), n = ss.length || 1;
  return { n: ss.length, w: ss.filter(s => s.w >= 100).length, r: ss.filter(s => s.r >= 100).length, m: ss.filter(s => s.m >= 100).length, q: ss.length ? ss.reduce((a, s) => a + songQ(s), 0) / n : 0 };
}
export function songQ(s) { return s.m >= 100 ? s.q : Math.round(.55 * s.qw + .3 * (s.qr || s.qw * .7) + .15 * (s.qm || 40)); }
function finalQ(s) { s.q = Math.round(clamp(.5 * s.qw + .28 * s.qr + .22 * s.qm, 1, 100)); }
export function openProjects() { return S.projects.filter(p => p.status === 'open' && (!p.surprise || S.date >= p.surprise)).sort((a, b) => a.due < b.due ? -1 : 1); }
function nextSong(stage) {
  const ps = openProjects();
  if (S.focus) { const f = S.projects.find(p => p.id === S.focus && p.status === 'open'); if (f) ps.unshift(f); }
  for (const p of ps) {
    const ss = projSongs(p);
    const picked = stage === 'w' && p.pick && ss.find(s => s.id === p.pick && s.w < 100 && !s.cut); // the song you chose to write next
    if (picked) return picked;
    const s = stage === 'w' ? ss.find(s => s.w < 100 && !s.cut) : stage === 'r' ? ss.find(s => s.w >= 100 && s.r < 100) : ss.find(s => s.r >= 100 && s.m < 100);
    if (s) return s;
  }
  return null;
}
export function producerFor(p) { return producers().find(x => x.id === (p && p.producer)) || producers()[0]; }
export function availableProducers() { return producers().filter(p => S.mode === 'rise' ? true : (S.ch >= p.from && (!p.to || S.ch <= p.to)) || S.flags['prod_' + p.id]); }
export function availableCowriters() {
  if (S.mode === 'legend' && CHAPTERS[S.ch - 1].rule && CHAPTERS[S.ch - 1].rule.solo) return cowriters().slice(0, 1);
  if (S.mode === 'rise') return [LEGENDS.taylor.cowriters[0], { id: 'session', name: 'A session writer', q: 4, speed: 1.3 }, { id: 'producer', name: 'Your producer', q: 6, speed: 1.15 }];
  return cowriters().filter(c => S.ch >= c.from && (!c.to || S.ch <= c.to));
}
function eFactor() { return (S.energy < 20 ? .55 : S.energy < 40 ? .8 : 1) * CR.workFactor(); }

// Song writing completion is finished in the UI (title, theme, angle, structure, co-writer)
export function finishWriting(song, o) {
  const cw = availableCowriters().find(c => c.id === o.cowriter) || cowriters()[0];
  const st = o.structure || { q: 0 };
  const angleQ = o.angleQ || 60;
  song.title = (o.title || '').trim() || song.title || 'Untitled ' + song.slot;
  song.theme = o.theme; song.angle = o.angle; song.cowriter = cw.id;
  song.qw = Math.round(clamp(S.skills.write * .55 + angleQ * .35 + st.q + cw.q + (S.mood - 60) * .1 + (R() - .5) * 8, 10, 100));
  song.stage = 'written';
  S.skills.write = Math.min(100, S.skills.write + .6);
  return song.qw;
}
export function finishRecording(song, acc) { // acc 0..1 from the take minigame
  song.qr = Math.round(clamp(S.skills.vocal * .55 + acc * 40 + (S.energy - 50) * .08 + 5, 10, 100)); song.stage = 'recorded';
  S.skills.vocal = Math.min(100, S.skills.vocal + .4); return song.qr;
}

// ---------- tours ----------
// A headline tour is planned in steps: venues for each city, stage design, choreography,
// costumes, an opening act, a setlist in a good order, and enough rehearsal days for all of it.
// Nightly cost of band and dancers scales with the size of the room.
export function crewCost(t, cap = t.cap) { const per = 150 + cap * .12; return t.band * per + t.dancers * per * .6; }
const hashStr = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function buildTour(t) {
  const tour = Object.assign({ status: 'planning', band: t.kind === 'opener' ? 3 : 0, dancers: 0, stage: t.kind === 'opener' ? 1 : 0, setlist: [], rehDone: 0, price: t.price || 0, revenue: 0, ratingSum: 0,
    venues: {}, extras: [], theme: null, choreo: 0, costumes: 0 }, JSON.parse(JSON.stringify(t)));
  tour.shows = [];
  let d = tour.open, i = 0; const every = t.every || (t.kind === 'opener' ? 3 : 2);
  while (d <= tour.end) {
    tour.shows.push({ date: d, city: tour.cities[i % tour.cities.length], done: false });
    i++; d = D.add(d, every + (i % 4 === 0 ? 2 : 0));
    if (tour.shows.length > 140) break;
  }
  if (t.half) tour.shows = tour.shows.filter((_, k) => k % 2 === 0);
  if (tour.kind !== 'opener' && S.mode === 'legend' && TOUR_LOOKS[tour.id] && !t.costumes) { tour.costumes = Math.min(10, TOUR_LOOKS[tour.id].length - 1); tour.realLooks = true; } // the real tour's costume plan comes with it
  if (!tour.bookBy) { // venues are due four weeks out, or a week from now on a short lead
    let b = D.add(tour.open, -28); const soon = D.add(S.date, 7);
    if (b < soon) b = soon < D.add(tour.open, -3) ? soon : D.add(tour.open, -3);
    tour.bookBy = b;
  }
  return tour;
}
export const tourCities = t => [...new Set(t.shows.map(x => x.city))];
// Venue sizes. A tour's own size is the middle choice; one size down is safer, one size up is a gamble.
export const VENUE_TIERS = [
  { id: 'club', name: 'Club', cap: 400, words: ['Ballroom', 'Club', 'Room', 'Lounge'] },
  { id: 'theater', name: 'Theater', cap: 2500, words: ['Theatre', 'Music Hall', 'Palace', 'Auditorium'] },
  { id: 'arena', name: 'Arena', cap: 15000, words: ['Arena', 'Center', 'Garden', 'Coliseum'] },
  { id: 'stadium', name: 'Stadium', cap: 50000, words: ['Stadium', 'Field', 'Dome', 'Park'] },
];
const baseTier = t => t.club ? 0 : t.cap >= 35000 ? 3 : t.cap >= 7000 ? 2 : t.cap >= 1200 ? 1 : 0;
// How many tickets a city wants per night: big cities and your hometown want more.
export function cityDemand(t, city) {
  const m = .7 + (hashStr(city) % 61) / 100 + (S.home && city === S.home ? .5 : 0);
  const op = t.opener >= 0 && openerOptions(t)[t.opener];
  const perShow = Math.min(fans() / 40, fans() * .3 / Math.max(1, t.shows.length)); // a long tour spreads the same fans over more nights
  return perShow * m * (1 + (op ? op.draw : 0));
}
export function venueOptions(t, city) {
  const b = baseTier(t), out = [];
  for (const k of [b - 1, b, b + 1]) {
    if (k < 0 || k >= VENUE_TIERS.length) continue;
    const T = VENUE_TIERS[k], cap = k === b ? t.cap : T.cap;
    out.push({ tier: k, cap, name: `${city} ${T.words[hashStr(city + k) % T.words.length]}`, kind: T.name, demand: Math.round(cityDemand(t, city)), rent: Math.round(cap * t.price * .06), fill: clamp(cityDemand(t, city) / cap, .25, 1) });
  }
  return out;
}
export function bookVenue(t, city, tier) { const o = venueOptions(t, city).find(v => v.tier === tier); if (o) t.venues[city] = { tier, cap: o.cap, name: o.name }; }
export function bookAllVenues(t) { for (const c of tourCities(t)) if (!t.venues[c]) bookVenue(t, c, baseTier(t)); }
const venuesBooked = t => { const cs = tourCities(t); return cs.filter(c => t.venues[c]).length / cs.length; };
// Stage design: a base production plus extra pieces and a theme.
export const STAGES = [
  { name: 'Bare stage', cost: 0, q: 0 },
  { name: 'Lights & screens', cost: 1, q: 8 },
  { name: 'Themed set', cost: 4, q: 16 },
  { name: 'Spectacle', cost: 12, q: 26 },
];
export const STAGE_EXTRAS = [
  { id: 'catwalk', name: 'Catwalk', cost: .5, q: 3 },
  { id: 'bstage', name: 'B-stage in the crowd', cost: .6, q: 3 },
  { id: 'pyro', name: 'Pyro & fireworks', cost: 1, q: 4 },
  { id: 'lifts', name: 'Hydraulic lifts', cost: 1.2, q: 4, need: 1 },
  { id: 'ledfloor', name: 'LED floor', cost: 1.5, q: 5, need: 1 },
  { id: 'flying', name: 'Flying rig', cost: 2.5, q: 6, need: 2 },
];
export const STAGE_THEMES = ['Era by era', 'Runway', 'In the round', 'Cinematic', 'Stripped back', 'Future world'];
const prodScale = t => t.club ? 5e3 : t.venue === 'stadium' ? 1e6 : t.venue === 'arena' ? 2.5e5 : 5e4;
export function stageCost(t, k) { return STAGES[k].cost * prodScale(t); }
export function extraCost(t, x) { return Math.round(x.cost * prodScale(t)); }
export function toggleExtra(t, xid) {
  const x = STAGE_EXTRAS.find(e => e.id === xid); if (!x) return 'none';
  const i = t.extras.indexOf(xid);
  if (i >= 0) { t.extras.splice(i, 1); S.money += extraCost(t, x) * .5; return 'off'; } // half back when you cancel an order
  if ((x.need || 0) > t.stage) return 'stage';
  if (extraCost(t, x) > S.money) return 'money';
  S.money -= extraCost(t, x); t.extras.push(xid); return 'on';
}
// Choreography: bigger routines look better but need dancers and rehearsal days.
export const CHOREO = [
  { name: 'Freestyle', cost: 0, q: 0, days: 0, dancers: 0 },
  { name: 'Simple moves', cost: .2, q: 4, days: 2, dancers: 2 },
  { name: 'Full routines', cost: .6, q: 9, days: 4, dancers: 4 },
  { name: 'Iconic set pieces', cost: 1.5, q: 15, days: 7, dancers: 8 },
];
export const choreoCost = (t, k) => Math.round(CHOREO[k].cost * prodScale(t));
export function setChoreo(t, k) { const diff = choreoCost(t, k) - choreoCost(t, t.choreo); if (diff > S.money) return false; S.money -= diff; t.choreo = k; return true; }
export const costumeCost = t => Math.round(prodScale(t) * .25);
export function setCostumes(t, n) { n = clamp(n, 0, 10); const diff = (n - t.costumes) * costumeCost(t); if (diff > S.money) return false; S.money -= Math.max(0, diff); t.costumes = n; return true; }
// Openers: three acts offer to open, or you go on alone.
export function openerOptions(t) {
  const h = hashStr(t.id || t.name);
  return [0, 1, 2].map(i => {
    const draw = [.04, .08, .14][i], who = ARTISTS[(h + i * 3) % ARTISTS.length];
    return { name: who, draw, fee: Math.round(t.cap * t.price * [.004, .01, .02][i]), desc: ['A rising act with a loyal following', 'A buzzy act with a hit on the radio', 'A big name who sells tickets on their own'][i] };
  }).concat(BZ.openers(t));
}
// Rehearsal days: the band first, then choreography, then tech run-throughs for the stage.
export const techDays = t => t.kind === 'opener' ? 0 : Math.ceil((t.stage + t.extras.length) / 2);
export function rehNeed(t) { return t.rehearse + (t.kind === 'opener' ? 0 : CHOREO[t.choreo].days + techDays(t)); }
export function rehParts(t) {
  const d = t.rehDone, cd = t.kind === 'opener' ? 0 : CHOREO[t.choreo].days;
  return { band: [Math.min(d, t.rehearse), t.rehearse], choreo: [clamp(d - t.rehearse, 0, cd), cd], tech: [clamp(d - t.rehearse - cd, 0, techDays(t)), techDays(t)] };
}
function rehCaption(t) {
  const p = rehParts(t);
  const what = p.band[0] < p.band[1] || (!p.choreo[1] && !p.tech[1]) ? 'Band rehearsal' : p.choreo[0] < p.choreo[1] ? 'Choreography' : p.tech[0] < p.tech[1] ? 'Tech run-through' : 'Full dress rehearsal';
  return `${what} for ${t.name} · ${t.rehDone}/${rehNeed(t)} days`;
}
// Put rehearsal days on the plan: the free days just before opening night.
export function scheduleRehearsals(t) {
  let need = rehNeed(t) - t.rehDone - planRehearsals(t).length, d = D.add(t.open, -1), n = 0;
  const first = S.date > D.add(t.open, -120) ? S.date : D.add(t.open, -120);
  while (need > 0 && d >= first) {
    if (!fixedFor(d) && S.plan[d] !== 'rehearse' && D.dow(d) !== 0) { S.plan[d] = 'rehearse'; need--; n++; }
    d = D.add(d, -1);
  }
  return n;
}
export const planRehearsals = t => Object.keys(S.plan).filter(d => S.plan[d] === 'rehearse' && d >= S.date && d < t.open && d >= D.add(t.open, -120)).sort();
// Setlist flow: a strong opener, your biggest song last, enough from the new album, a full-length show.
export function setFlow(t) {
  const songs = t.setlist.map(i => S.songs.find(s => s.id === i)).filter(Boolean), notes = [];
  if (!songs.length) return { score: 0, notes: ['Pick songs for the show.'] };
  const qs = songs.map(s => s.q).sort((a, b) => b - a); let sc = 0;
  if (songs[0].q >= qs[Math.min(qs.length - 1, Math.floor(qs.length * .3))]) sc += .25; else notes.push('Open with one of your stronger songs.');
  if (songs.length > 1 && songs[songs.length - 1].q >= qs[1]) sc += .3; else notes.push('Close with your biggest song.');
  const last = S.projects.filter(p => p.status === 'released' && p.type !== 'single').sort((a, b) => a.relDate < b.relDate ? -1 : 1).pop();
  if (!last || songs.filter(s => s.pid === last.id).length >= Math.min(4, songs.length * .3)) sc += .25; else notes.push(`Play more from ${last.title}.`);
  const lo = t.kind === 'opener' ? 5 : 14, hi = t.kind === 'opener' ? 9 : 26;
  if (songs.length >= lo && songs.length <= hi) sc += .2; else notes.push(songs.length < lo ? `A full show needs about ${lo} songs.` : 'The show runs long. Cut a few songs.');
  return { score: sc, notes };
}
export function moveSong(t, sid, dir) { const i = t.setlist.indexOf(sid), j = i + dir; if (i < 0 || j < 0 || j >= t.setlist.length) return; [t.setlist[i], t.setlist[j]] = [t.setlist[j], t.setlist[i]]; }
// Best songs, in a good running order: second best opens, the best closes.
export function arrangeSet(t, n) {
  const ids = new Set(t.setlist), pool = S.songs.filter(s => s.released).sort((a, b) => b.q - a.q);
  const last = S.projects.filter(p => p.status === 'released' && p.type !== 'single').sort((a, b) => a.relDate < b.relDate ? -1 : 1).pop();
  if (last) for (const s of pool.filter(s => s.pid === last.id).slice(0, 4)) if (ids.size < n) ids.add(s.id);
  for (const s of pool) if (ids.size < n) ids.add(s.id);
  const songs = [...ids].map(i => S.songs.find(s => s.id === i)).filter(Boolean).sort((a, b) => b.q - a.q);
  if (songs.length < 3) { t.setlist = songs.map(s => s.id); return; }
  const best = songs.shift(), second = songs.shift(), mid = songs.sort(() => R() - .5);
  t.setlist = [second, ...mid, best].map(s => s.id);
}
export function tourReady(t) {
  const needSet = t.kind === 'opener' ? 5 : 12, op = t.kind === 'opener';
  const items = {
    rehearsal: Math.min(1, t.rehDone / rehNeed(t)),
    band: op ? 1 : Math.min(1, t.band / 6),
    stage: op ? 1 : (t.stage > 0 ? 1 : 0),
    setlist: Math.min(1, t.setlist.length / needSet),
    venues: op ? 1 : venuesBooked(t),
    opener: op ? 1 : t.opener !== undefined && t.opener !== null ? 1 : 0,
  };
  const overall = op ? items.rehearsal * .7 + items.setlist * .3 : items.rehearsal * .4 + items.band * .15 + items.stage * .1 + items.setlist * .2 + items.venues * .1 + items.opener * .05;
  return { items, overall, needSet };
}
// The extra show quality from production choices.
export function prodQ(t) {
  if (t.kind === 'opener') return 0;
  const p = rehParts(t), ch = CHOREO[t.choreo];
  const choreoOk = ch.days ? p.choreo[0] / ch.days : 1, crew = ch.dancers ? Math.min(1, t.dancers / ch.dancers) : 1;
  const ex = t.extras.reduce((a, x) => a + (STAGE_EXTRAS.find(e => e.id === x) || { q: 0 }).q, 0) * (techDays(t) ? .5 + .5 * p.tech[0] / techDays(t) : 1);
  const theme = t.theme ? 2 + (t.theme === 'Era by era' && t.costumes >= 3 ? 3 : 0) : 0;
  return ex + theme + ch.q * choreoOk * crew - (ch.q && choreoOk < .5 ? 4 : 0) + Math.min(t.costumes, 6) * 1.5 + setFlow(t).score * 8;
}
export function stageCostAll(t) { return stageCost(t, t.stage) + t.extras.reduce((a, x) => a + extraCost(t, STAGE_EXTRAS.find(e => e.id === x)), 0) + choreoCost(t, t.choreo) + t.costumes * costumeCost(t); }
export function autoTour(t, full) {
  if (!t.band) t.band = t.club ? 3 : full ? 7 : 4; if (t.kind !== 'opener' && !t.stage) t.stage = t.club ? 1 : full ? 2 : 1; if (full && !t.dancers && t.venue === 'stadium') t.dancers = 8;
  const need = t.kind === 'opener' ? 5 : 16;
  if (t.setlist.length < need) arrangeSet(t, need);
  if (t.kind !== 'opener') {
    bookAllVenues(t);
    if (t.opener === undefined || t.opener === null) t.opener = full ? 0 : -1;
    if (full && !t.theme) t.theme = STAGE_THEMES[hashStr(t.id) % STAGE_THEMES.length];
    if (full && !t.costumes) t.costumes = 2;
  }
}
// ---------- tour costumes and surprise songs ----------
// A tour's costume acts: the real tour's when we have it, otherwise built from your era looks.
export function tourActs(t) {
  const base = Object.assign({}, S.look);
  if (S.mode === 'legend' && TOUR_LOOKS[t.id]) return TOUR_LOOKS[t.id].map(a => ({ name: a.name, real: true, variants: a.variants.map(v => ({ name: v.name, look: Object.assign({}, base, a.look, v.look) })) }));
  const src = [];
  if (S.mode === 'legend') for (let n = 1; n <= S.ch; n++) if (LEG.looks[n]) src.push({ name: `${CHAPTERS[n - 1].title} look`, look: Object.assign({}, base, LEG.looks[n]) });
  for (const w of wardrobe()) src.push({ name: w.name.replace(/ era$/, '') + ' look', look: w.look });
  if (!src.length) src.push({ name: 'Signature look', look: base });
  const h = hashStr(t.id);
  return src.slice(-8).map((a, i) => {
    const alt = (k) => { const c = ERA_COLORS[(h + i * 5 + k * 3) % ERA_COLORS.length]; return Object.assign({}, a.look, { topCol: c[0], botCol: c[1], shoeCol: c[2] }); };
    return { name: a.name, variants: [{ name: 'Original', look: a.look }, { name: 'Sequin', look: Object.assign({}, a.look, { topFin: 'sequin' }) }, { name: 'Color swap', look: alt(1) }, { name: 'Tour edition', look: alt(2) }] };
  });
}
// The acts in tonight's show: one per costume change, plus the first outfit.
export function showActs(t) { const a = tourActs(t); return t.kind === 'opener' ? a.slice(-1) : a.slice(0, Math.max(1, Math.min(a.length, t.costumes + 1))); }
export const surpriseSlots = t => t.kind === 'opener' ? 0 : 2;
// Songs that could be a surprise tonight: released, not in the main set. Ones not yet played this tour come first.
export function surprisePool(t) {
  const played = new Set(t.played || []);
  return S.songs.filter(s => s.released && !t.setlist.includes(s.id)).sort((a, b) => (played.has(a.id) - played.has(b.id)) || b.q - a.q);
}
function autoTonight(t, sh) {
  const acts = showActs(t), pool = surprisePool(t), played = new Set(t.played || []);
  const fresh = pool.filter(s => !played.has(s.id)), from = fresh.length >= 2 ? fresh : pool;
  const sur = []; while (sur.length < surpriseSlots(t) && from.length) sur.push(from.splice(R() * Math.min(from.length, 12) | 0, 1)[0].id);
  return { date: sh.date, vars: acts.map(a => R() * a.variants.length | 0), surprise: sur, perf: null };
}
// Tonight's plan: the manager's pick, then anything you planned ahead for this date (Live → Shows), then today's changes.
export function planTonight(t, sh, o) { t.tonight = Object.assign(autoTonight(t, sh), sh.plan ? JSON.parse(JSON.stringify(sh.plan)) : {}, o || {}, { date: sh.date }); return t.tonight; }
function tonightFor(t, sh) { return t.tonight && t.tonight.date === sh.date ? t.tonight : planTonight(t, sh); }
export const baseTierOf = t => baseTier(t);
// How the night's choices land: new surprise songs and costume variants the fans haven't seen yet.
function applyTonight(t, sh, rating) {
  const tn = tonightFor(t, sh);
  t.played = t.played || []; t.varSeen = t.varSeen || [];
  let bonus = 0; const news = [];
  for (const id of tn.surprise) { if (!t.played.includes(id)) { bonus += 1.5; t.played.push(id); const s = S.songs.find(x => x.id === id); if (s) news.push(s.title); } else bonus -= .5; }
  tn.vars.forEach((v, i) => { const k = i + ':' + v; if (!t.varSeen.includes(k)) { t.varSeen.push(k); if (sh !== t.shows[0]) bonus += .7; } });
  let r = tn.perf != null ? rating * .5 + tn.perf * .5 : rating;
  sh.surprise = tn.surprise.slice(); sh.vars = tn.vars.slice(); sh.performed = tn.perf != null; delete sh.plan;
  t.tonight = null;
  return { rating: Math.round(clamp(r + bonus, 15, 100)), firsts: news, performed: tn.perf != null, perf: tn.perf };
}

// Which stage set a show night uses: the size of the room you booked in that city.
export function showSet(t, city) {
  if (t.venue === 'festival') return 'festnight';
  if (t.kind === 'opener') return t.cap >= 35000 ? 'stadium' : 'arena';
  const v = (t.venues || {})[city], tier = v ? v.tier : baseTier(t);
  return ['clubstage', 'theaterstage', 'arena', 'stadium'][tier];
}
export function nextTour() { return S.tours.filter(t => t.status !== 'done' && t.status !== 'cancelled').sort((a, b) => a.open < b.open ? -1 : 1)[0]; }

// ---------- deadlines ----------
export function deadlines() {
  const out = [];
  for (const p of S.projects) {
    if (p.surprise && S.date < p.surprise) continue;
    const pr = projProgress(p);
    out.push({ id: 'm_' + p.id, date: p.due, label: `${p.title} masters`, kind: 'masters', done: pr.m >= pr.n - p.cut, prog: `${pr.m}/${pr.n - p.cut} mixed`, pct: pr.m / Math.max(1, pr.n - p.cut), ref: p });
  }
  for (const sg of S.singles) {
    const p = S.projects.find(x => x.id === sg.project); if (!p) continue;
    const ok = projSongs(p).some(s => s.m >= 100);
    out.push({ id: 'sg_' + sg.id, date: sg.due, label: `${sg.label} master`, kind: 'single', done: ok, prog: ok ? 'ready' : 'no mixed song yet', pct: ok ? 1 : projProgress(p).r ? .5 : 0, ref: sg });
  }
  for (const g of S.goals) {
    if (g.note) continue;
    const have = g.followers ? S.followers : (S.counts[g.act] || 0), need = g.followers || g.n;
    out.push({ id: 'g_' + g.id, date: g.by, label: g.label, kind: 'goal', done: have >= need, prog: `${fmtN(have)}/${fmtN(need)}`, pct: have / need, ref: g });
  }
  for (const t of S.tours) {
    if (t.status === 'done' || t.status === 'cancelled') continue;
    const r = tourReady(t);
    const rn = rehNeed(t);
    out.push({ id: 'tr_' + t.id, date: D.add(t.open, -1), label: `${t.name}: rehearsal`, kind: 'rehearse', done: t.rehDone >= rn, prog: `${t.rehDone}/${rn} days`, pct: t.rehDone / rn, ref: t });
    if (t.kind !== 'opener') {
      const vb = venuesBooked(t), nc = tourCities(t).length;
      out.push({ id: 'tv_' + t.id, date: t.bookBy, label: `${t.name}: book venues`, kind: 'venues', done: vb >= 1, prog: `${Math.round(vb * nc)}/${nc} cities`, pct: vb, ref: t });
      const pp = (r.items.band + r.items.stage + r.items.setlist + r.items.opener) / 4;
      out.push({ id: 'tp_' + t.id, date: D.add(t.open, -14), label: `${t.name}: production plan`, kind: 'tourplan', done: pp >= 1, prog: `${Math.round(pp * 100)}%`, pct: pp, ref: t });
    }
  }
  for (const d of out) { const st = S.dl && S.dl[d.id]; d.state = st || (d.done ? 'ready' : 'open'); d.days = D.diff(S.date, d.date); }
  return out.sort((a, b) => a.date < b.date ? -1 : 1);
}
export function nextDeadline() { return deadlines().find(d => d.state === 'open' || d.state === 'ready' && d.days >= 0 && !(S.dl || {})[d.id]) || null; }
// warning: work days needed vs days left
export function behind(d) {
  if (d.kind !== 'masters') return 0;
  const p = d.ref, ss = projSongs(p);
  const need = ss.reduce((a, s) => a + (s.w < 100 ? (100 - s.w) / writeRate() : 0) + (s.r < 100 ? (100 - s.r) / recRate() : 0) + (s.m < 100 ? (100 - s.m) / mixRate(p) : 0), 0);
  return Math.round(need);
}
const writeRate = () => (26 + S.skills.write * .26);
const recRate = () => (30 + S.skills.vocal * .3);
const mixRate = p => (32 + S.skills.produce * .3) * producerFor(p).speed;

function checkDeadlines(out) {
  S.dl = S.dl || {};
  for (const d of deadlines()) {
    const st = S.dl[d.id];
    const ex = d.ref && d.ref.extra && S.mode === 'legend', sc = (n, c) => ex ? (S.score += n, n) : scG(n, c);
    if (!st && d.done) { S.dl[d.id] = 'met'; const pts = sc(50, 'deadlines'); out.push({ toast: `✓ On time: ${d.label}  +${pts}`, good: true }); continue; }
    if (!st && !d.done && S.date > d.date) {
      S.dl[d.id] = 'late'; sc(-40, 'penalties'); const lost = fansPct(-4);
      out.push({ toast: `✗ Missed: ${d.label}  −40 score, ${fmtN(lost)} fans`, bad: true });
      addMail(S.mode === 'legend' ? labelName() : 'Your manager', `Missed: ${d.label}`, `This was due ${D.fmt(d.date)}. Every week it stays late costs fans and career score.`, 'label');
    } else if (st === 'late' && d.done) { S.dl[d.id] = 'lateDone'; out.push({ toast: `Finally done: ${d.label}` }); }
    else if (st === 'late' && D.dow(S.date) === 1 && (S.lateW = S.lateW || {}, (S.lateW[d.id] = (S.lateW[d.id] || 0) + 1) <= 6)) { sc(-15, 'penalties'); fansPct(-1); }
  }
}

// ---------- the day ----------
export function fixedFor(date) {
  for (const t of S.tours) if (t.status === 'active' || t.status === 'planning') { const sh = t.shows.find(x => x.date === date); if (sh) return { act: t.kind === 'opener' ? 'opener' : 'show', tour: t, show: sh, label: `${t.kind === 'opener' ? 'Opening set' : 'Show'} · ${sh.city}` }; }
  for (const m of S.movies) if (m.status === 'shooting' || m.status === 'signed') { const k = D.diff(m.shoot, date); if (k >= 0 && k < m.days) return { act: 'shoot', movie: m, label: `Filming ${m.title}` }; }
  for (const f of (S.gigs || [])) if (f.date === date && !f.done) return { act: f.kind || 'festival', gig: f, label: f.label };
  const rel = S.projects.find(p => p.release === date && p.status === 'open' && (!p.surprise || date >= p.surprise));
  if (rel) return { act: 'release', project: rel, label: `${rel.title} release day` };
  return null;
}
export function planned(date) { return S.plan[date] || null; }
export function setPlan(date, act) { if (act) S.plan[date] = act; else delete S.plan[date]; }
export function autoPlanWeek(mon) {
  for (let i = 0; i < 7; i++) { const d = D.add(mon, i); if (d < S.date || fixedFor(d)) continue; S.plan[d] = suggest(d, i); }
}
function backlog() {
  const b = { w: 0, r: 0, m: 0 };
  for (const p of openProjects()) for (const s of projSongs(p)) { if (s.w < 100) b.w++; else if (s.r < 100) b.r++; else if (s.m < 100) b.m++; }
  return b;
}
function suggest(d, i) {
  if (S.energy < 35 && i % 3 === 2) return 'rest';
  if (i === 6 || (i === 5 && CR.burn() >= 55) || (i === 2 && CR.burn() >= 80)) return 'rest'; // worn down: an extra day or two off
  const t = nextTour();
  if (t && D.diff(d, t.open) > 0 && t.rehDone < rehNeed(t)) { const left = rehNeed(t) - t.rehDone, days = D.diff(d, t.open); if (days <= left * 2.2 + 7 && (i % 2 === 0 || days <= left * 1.3 + 3)) return 'rehearse'; }
  const dl = deadlines().filter(x => !x.done && x.days >= -30);
  for (const x of dl) if (x.kind === 'goal' && x.ref.act && x.days < 40 && x.ref.act !== 'video' || (x.kind === 'goal' && x.ref.act === 'video' && i === 3)) return x.ref.act;
  if (dl.find(x => x.kind === 'goal' && x.ref.followers) && i === 5 && !blackout()) return 'social';
  const back = backlog();
  if (back.m >= 2 || (back.m && !back.r && !back.w)) return 'mix';
  if (back.r >= 2 || (back.r && !back.w)) return 'record';
  if (back.w) return 'write';
  if (back.r) return 'record';
  if (back.m) return 'mix';
  return S.mode === 'rise' ? pick(S.money > 1500 ? ['gig', 'gig', 'gig', 'social', 'social', 'practice'] : ['gig', 'gig', 'social']) : pick(blackout() ? ['practice', 'rest', 'gig'] : ['radio', 'social', 'practice', 'rest']);
}

export function dayInfo(date = S.date) {
  const f = fixedFor(date);
  if (f) return Object.assign({ fixed: true }, f);
  if (CR.onHiatus(date)) return { act: 'rest', label: 'On a break', fixed: false, hiatus: true };
  const a = planned(date) || 'rest';
  return { act: a, label: (ACTS[a] || ACTS.rest).name, fixed: false };
}

// Runs the current day and advances one day. Returns a list of beats for the UI.
export function runDay() {
  const out = [], date = S.date, info = dayInfo(date);
  const a = info.act, A = ACTS[a];
  out.push({ day: info });
  // story events dated today (or overdue)
  if (S.mode === 'legend') {
    for (const ev of CHAPTERS[S.ch - 1].events) if (!S.done[ev.id] && ev.date <= date) { S.done[ev.id] = true; out.push({ story: ev }); }
    for (const p of S.projects) if (p.surprise === date) out.push({ toast: `New secret project: ${p.title} (${p.songs} songs, out ${D.fmt(p.release)})`, good: true });
    for (const t of S.tours) if (t.cancel === date && t.status !== 'cancelled') { t.status = 'cancelled'; out.push({ toast: `${t.name} is cancelled. The world has shut down.`, bad: true }); addMail('Your manager', `${t.name} cancelled`, 'Every date is off. Nobody is touring this year.', 'story'); }
  }
  releaseCalendar(date, out);
  // the activity
  const e0 = S.energy;
  if (A) {
    if (A.cost) S.money -= A.cost * eraCost() * costMult(a);
    S.energy = clamp(S.energy + A.energy, 0, 100);
    if (a !== 'rest') S.mood = clamp(S.mood - 1.2, 0, 100); else S.mood = clamp(S.mood + 8, 0, 100);
    doAct(a, out);
  } else doFixed(info, out);
  S.energy = clamp(S.energy + 7, 0, 100); // overnight recovery
  if (S.energy <= 0) { out.push({ toast: 'You\'re exhausted. Tomorrow is a forced rest day.', bad: true }); S.plan[D.add(date, 1)] = 'rest'; }
  // releases / singles
  for (const sg of S.singles) if (sg.release === date && sg.status === 'open') releaseSingle(sg, out);
  if (info.act === 'release') out.push({ release: info.project });
  else { // a release day that a show, shoot or gig took over still happens
    const due = S.projects.find(p => p.status === 'open' && p.release <= date && (!p.surprise || date >= p.surprise));
    if (due) out.push({ release: due });
  }
  // movies
  for (const m of S.movies) {
    if (m.status === 'signed' && date >= m.shoot) m.status = 'shooting';
    if (m.status === 'shooting' && D.diff(m.shoot, date) >= m.days - 1) { m.status = 'wrapped'; S.money += m.pay; out.push({ toast: `That's a wrap on ${m.title}. +${fmtM(m.pay)}`, good: true }); }
    if (m.status === 'wrapped' && date >= m.release) { m.status = 'out'; const f = addFans(fans() * .03 + 5000); out.push({ toast: `${m.title} is in theaters. +${fmtN(f)} fans`, good: true }); news(`${m.title} opens in theaters, with ${S.name} in the cast`); }
  }
  CR.daily(a, out); CR.txDaily(out);
  checkDeadlines(out);
  AW.daily(out);
  EX.daily(out);
  S.history.push({ d: date, a });
  if (S.history.length > 400) S.history.shift();
  // advance
  S.date = D.add(date, 1);
  if (D.dow(S.date) === 1) weekly(out);
  if (S.mode === 'legend' && S.date >= CHAPTERS[S.ch - 1].end && !S.chapterDone) { S.chapterDone = true; out.push({ chapterEnd: finishChapter() }); }
  if (S.mode === 'rise') riseDaily(out);
  return out;
}
// Who pays: in Legends the label covers studio bills; in Rise a signed artist's label does too,
// and an unsigned artist works out of a cheap home setup.
function costMult(a) {
  const studio = ['record', 'mix', 'video'].includes(a);
  if (S.mode === 'legend') return studio ? 0 : 1;
  if (studio) return S.label ? 0 : a === 'video' ? .15 : .25;
  return a === 'practice' ? .25 : 1;
}
const eraCost = () => S.mode === 'legend' ? (1 + (D.year(S.date) - 2006) * .25) : 1;

function doAct(a, out) {
  const ef = eFactor();
  if (a === 'write') {
    const s = nextSong('w');
    if (!s) { out.push({ toast: 'Nothing left to write. You fill a notebook with ideas.' }); S.skills.write += .3; return; }
    const p = S.projects.find(x => x.id === s.pid);
    s.w = Math.min(100, s.w + writeRate() * ef * (.85 + R() * .3) * (p.fast || (p.surprise ? 1.7 : 1))); s.stage = s.w >= 100 ? s.stage : 'writing';
    out.push({ caption: `Writing ${s.title ? `"${s.title}"` : 'song ' + s.slot} for ${p.title} · ${Math.round(s.w)}%` });
    if (s.w >= 100) { if (p.pick === s.id) p.pick = null; out.push({ songWritten: s }); }
  } else if (a === 'record') {
    const s = nextSong('r');
    if (!s) { out.push({ toast: nextSong('w') ? 'No finished songs to record yet. Write first.' : 'Nothing to record.' }); return; }
    const pp = S.projects.find(x => x.id === s.pid); s.r = Math.min(100, s.r + recRate() * ef * (.85 + R() * .3) * (s.rr ? 1.8 : pp && (pp.fast || pp.surprise) ? Math.max(1.5, (pp.fast || 1) * .9) : 1));
    out.push({ caption: `Recording "${s.title}" · ${Math.round(s.r)}%` });
    if (s.r >= 100) out.push({ songRecorded: s });
  } else if (a === 'mix') {
    const s = nextSong('m');
    if (!s) { out.push({ toast: 'Nothing recorded yet to mix.' }); return; }
    const p = S.projects.find(x => x.id === s.pid), pr = producerFor(p);
    s.m = Math.min(100, s.m + mixRate(p) * ef * (.85 + R() * .3) * (s.rr ? 1.6 : (p.fast || p.surprise) ? Math.max(1.5, (p.fast || 1) * .9) : 1));
    out.push({ caption: `Mixing "${s.title}" with ${pr.id === 'self' ? 'the house engineer' : pr.name} · ${Math.round(s.m)}%` });
    if (s.m >= 100) { s.qm = Math.round(clamp(S.skills.produce * .45 + pr.q * 2 + 35 + R() * 10 + CR.mixBonus(), 10, 100)); finalQ(s); s.stage = 'mixed'; S.skills.produce += .3; out.push({ toast: `"${s.title}" is mixed. Quality ${s.q}`, good: s.q >= 70 }); }
  } else if (a === 'rehearse') {
    const t = nextTour();
    S.skills.stage = Math.min(100, S.skills.stage + .5); S.counts.rehearse = (S.counts.rehearse || 0) + 1;
    if (t && D.diff(S.date, t.open) <= 120) { t.rehDone++; out.push({ caption: rehCaption(t) }); }
    else out.push({ caption: 'Rehearsing the live set' });
  } else if (a === 'radio') {
    S.counts.radio = (S.counts.radio || 0) + 1; S.hype = clamp(S.hype + 4 + S.skills.media * .04, 0, 100);
    const f = addFans(Math.max(80, fans() * .0006) * ef); S.skills.media += .3;
    out.push({ caption: `Radio visit ${S.counts.radio}. +${fmtN(f)} fans` });
  } else if (a === 'tv') {
    S.counts.tv = (S.counts.tv || 0) + 1; S.hype = clamp(S.hype + 7, 0, 100);
    const f = addFans(Math.max(300, fans() * .0015) * ef); S.skills.media += .4;
    out.push({ caption: `On ${pick(TV_SHOWS)}. +${fmtN(f)} fans` });
  } else if (a === 'video') {
    S.counts.video = (S.counts.video || 0) + 1; S.hype = clamp(S.hype + 9, 0, 100);
    const f = addFans(fans() * .002 + 200);
    out.push({ caption: `Music video shoot ${S.counts.video}. +${fmtN(f)} fans` });
  } else if (a === 'social') {
    if (blackout()) { sc(-10, 'penalties'); out.push({ toast: 'You posted during your social media blackout. −10', bad: true }); }
    const g = Math.round((S.followers * .012 + 150) * (1 + S.hype / 100) * ef);
    S.followers += g; S.counts.social = (S.counts.social || 0) + 1; S.hype = clamp(S.hype + 2, 0, 100); addFans(g * .08);
    out.push({ caption: `Posted and answered fans. +${fmtN(g)} followers`, post: true });
  } else if (a === 'gig') {
    const pay = Math.round((S.mode === 'legend' ? 450 + fans() * .03 : 220 + fans() * .03));
    S.money += pay; const f = addFans(30 + S.skills.stage * 2 + fans() * .002); S.skills.stage += .4; S.counts.gig = (S.counts.gig || 0) + 1;
    out.push({ caption: `Played a small show. +${fmtM(pay)}, +${fmtN(f)} fans` });
  } else if (a === 'practice') {
    S.skills.vocal = Math.min(100, S.skills.vocal + .9); S.skills.guitar = Math.min(100, S.skills.guitar + .7);
    out.push({ caption: 'Vocal and guitar lessons. Vocals and guitar up.' });
  } else if (a === 'rest') {
    out.push({ caption: 'A day off. Energy and mood recover.' });
  }
}
function blackout() { if (S.mode !== 'legend') return false; const r = CHAPTERS[S.ch - 1].rule; return r && r.blackout && S.date >= r.blackout[0] && S.date < r.blackout[1]; }

function doFixed(info, out) {
  if (info.act === 'show' || info.act === 'opener') {
    const t = info.tour, sh = info.show;
    if (t.status === 'planning') {
      t.status = 'active'; out.push({ toast: `${t.name} opens tonight in ${sh.city}!`, good: true });
      if (t.kind !== 'opener' && tourCities(t).some(c => !t.venues[c])) { for (const c of tourCities(t)) if (!t.venues[c]) { bookVenue(t, c, baseTier(t)); t.venues[c].rush = true; } out.push({ toast: 'Some venues were never booked. Your manager grabbed what was left, at a rush fee.', bad: true }); }
      if (t.kind !== 'opener' && (!t.band || !t.stage || t.setlist.length < 8)) { autoTour(t); out.push({ toast: 'Your manager filled in the missing tour plan at the last minute.', bad: true }); }
      if (t.kind !== 'opener' && (t.opener === undefined || t.opener === null)) t.opener = -1;
      if (t.kind === 'opener' && !t.setlist.length) autoTour(t);
    }
    const r = tourReady(t), tn0 = tonightFor(t, sh), setIds = tn0.set && tn0.set.length ? tn0.set : t.setlist;
    const setQ = setIds.length ? setIds.reduce((a, sid) => a + songQ(S.songs.find(s => s.id === sid) || { q: 50, qw: 50 }), 0) / setIds.length : 40;
    const stageQ = t.kind === 'opener' ? 10 : STAGES[t.stage].q;
    const rating0 = Math.round(clamp(r.overall * 45 + S.skills.stage * .25 + setQ * .2 + stageQ * .5 + prodQ(t) * .35 + (S.energy - 50) * .1 + (R() - .5) * 10, 15, 100));
    const ven = t.venues[sh.city], cap = ven ? ven.cap : t.cap, op = t.opener >= 0 && openerOptions(t)[t.opener];
    const tk = t.kind === 'opener' ? null : TK.sell(t, ven ? ven.tier : baseTier(t), cap, cityDemand(t, sh.city)); // tickets by section, plus VIP
    const att = tk ? tk.att : Math.round(cap * .85);
    const cx = CR.showNight(t, sh, att, tn0.guest);
    const night = applyTonight(t, sh, Math.round(clamp(rating0 + cx.rating, 15, 100))); const rating = night.rating;
    let money;
    if (t.kind === 'opener') money = 2500 + fans() * .002;
    else money = tk.gross * .46 + tk.vip.net - cap * t.price * .06 * (ven && ven.rush ? 1.25 : 1) - crewCost(t, cap) - (op ? op.fee : 0);
    if (tk) { TK.afterShow(t, tk, sh); sh.vip = tk.vip.sold || undefined; }
    sh.venue = ven ? ven.name : '';
    if (op && op.lab) BZ.openerNight(op.lab, att);
    money = (money > 0 ? money * CR.showMoneyMult() : money) + cx.money; if (cx.guest) sh.guest = cx.guest;
    S.money += money; t.revenue += money; t.ratingSum += rating; sh.done = true; sh.rating = rating; sh.att = att;
    S.energy = clamp(S.energy - 22, 0, 100); S.skills.stage = Math.min(100, S.skills.stage + .25); S.totals.shows++;
    const f = addFans(att * (t.kind === 'opener' ? .015 : .03) * (rating / 70) * (tk ? TK.priceMood(tk.avgR) : 1));
    S.hype = clamp(S.hype + .8, 0, 100); FB.event('show', rating / 80); if (R() < .25) FB.react('show', sh.city, 1);
    if (night.firsts.length) addFans(att * .004 * night.firsts.length);
    out.push({ show: { tour: t, sh, city: sh.city, venue: sh.venue, rating, att, cap, money, fans: f, firsts: night.firsts, performed: night.performed, perf: night.perf, guest: cx.guest, merch: cx.merch, vip: tk && tk.vip.sold, gross: tk && Math.round(tk.gross) } });
    if (t.shows.every(x => x.done) && t.farewell) out.push({ farewellDone: true });
    if (t.shows.every(x => x.done)) { t.status = 'done'; const avg = Math.round(t.ratingSum / t.shows.length); const pts = sc(Math.round(avg * 1.6), 'shows'); out.push({ toast: `${t.name} is over. ${t.shows.length} shows, ${avg}% average rating. +${pts}`, good: true }); news(`${S.name} wraps ${t.name} after ${t.shows.length} shows`); }
  } else if (info.act === 'side') {
    const r = resolveOpp(info.gig.data.opp); info.gig.done = true;
    out.push({ caption: `${info.gig.label}` }); out.push({ toast: r.msg, good: r.good, bad: r.bad });
  } else if (info.act === 'shoot') {
    S.energy = clamp(S.energy - 15, 0, 100); out.push({ caption: `On set: ${info.movie.title}, as ${info.movie.role}` });
  } else if (info.act === 'festival' || info.act === 'awardshow' || info.act === 'tvgig') {
    out.push({ gig: info.gig }); info.gig.done = true;
  } else if (info.act === 'ceremony') {
    out.push({ ceremony: info.gig.data.key }); info.gig.done = true;
  } else if (info.act === 'release') {
    out.push({ caption: `Release day: ${info.project.title}` });
  }
}

// ---------- releases ----------
function releaseSingle(sg, out) {
  const p = S.projects.find(x => x.id === sg.project); if (!p) return;
  const pk = sg.pick && projSongs(p).find(s => s.id === sg.pick && s.m >= 100 && !s.single);
  const cand = pk || projSongs(p).filter(s => s.m >= 100 && !s.single).sort((a, b) => b.q - a.q)[0];
  if (!cand) { sg.status = 'missed'; out.push({ toast: `${sg.label} release day, but nothing is mixed. The slot is lost.`, bad: true }); fansPct(-2); sc(-30, 'penalties'); return; }
  cand.single = true; cand.released = true; cand.relDate = S.date; sg.status = 'out'; sg.song = cand.id;
  S.hype = clamp(S.hype + 12, 0, 100);
  out.push({ toast: `"${cand.title}" is out as the ${sg.label.toLowerCase()}!`, good: true });
  news(`${S.name} releases new single "${cand.title}"`);
  schedulePremiere(cand, 1);
  if (sg.real) addMail('History', 'What really happened', sg.real, 'fact');
}
// returns options for release day when not ready
export function releaseCheck(p) {
  const pr = projProgress(p), need = pr.n - p.cut;
  return { ready: pr.m >= need, mixed: pr.m, need, total: pr.n, canCut: pr.m >= Math.max(6, Math.ceil(pr.n * .6)) };
}
export function doRelease(p, how) { // how: 'full' | 'cut' | 'delay'
  const rc = releaseCheck(p);
  if (how === 'delay') {
    p.release = D.add(p.release, 14); p.delay += 2; sc(-60, 'penalties'); fansPct(-6);
    news(`${p.title} pushed back two weeks`); return { delayed: true, date: p.release };
  }
  const ss = projSongs(p).filter(s => s.m >= 100);
  if (how === 'cut') { const dropped = projSongs(p).filter(s => s.m < 100); dropped.forEach(s => { s.cut = true; }); p.cut = dropped.length; }
  ss.forEach(s => { s.released = true; s.relDate = S.date; });
  p.status = 'released'; p.relDate = S.date;
  if (S.mode === 'rise' && S.label && p.label === S.label.name) {
    S.label.done = (S.label.done || 0) + 1;
    if (S.label.done < S.label.albums) riseLabelProject(S.label.done + 1);
    else { addMail(S.label.name, 'Contract complete', `That's every album we signed you for. You're a free agent now.`, 'label'); S.label = null; }
  }
  else if (S.mode === 'rise' && !openProjects().length) addMail('Your manager', 'What comes next?', `${p.title} is out. Keep playing gigs and posting while you plan the next one: open Studio and tap New release to set its size and date.`, 'story');
  const avgQ = ss.reduce((a, s) => a + s.q, 0) / Math.max(1, ss.length);
  const short = how === 'cut' ? .85 : 1;
  let units, perf;
  if (S.mode === 'legend' && p.real) {
    const exp = histFans();
    perf = (.45 + .55 * avgQ / 75) * (.7 + .3 * S.hype / 60) * (.6 + .4 * clamp(fans() / exp, .3, 2)) * short * (.95 + R() * .1);
    units = Math.round(p.real * perf);
  } else {
    units = Math.round(fans() * .035 * (avgQ / 70) * (.6 + S.hype / 100) * short * (p.type === 'single' ? .25 : 1) * (.9 + R() * .2));
    perf = 1;
  }
  if (p.promoBoost) { units = Math.round(units * p.promoBoost); perf *= p.promoBoost; } // the promo push you chose
  { const gm = genreMult(p) * rolloutMult(p); units = Math.round(units * gm); perf *= gm; } // genre and rollout plan
  if (p.type === 'deluxe') { units = Math.round(units * .3); const par = S.projects.find(x => x.id === p.parent); if (par) par.revive = D.add(S.date, 35); }
  if (p.leakHit) { units = Math.round(units * p.leakHit); perf *= p.leakHit; }
  if (p.type !== 'single') { const k = FB.firstWeekMult(); units = Math.round(units * k); perf *= k; } // superfans show up in week one
  if (p.type !== 'deluxe') { const k = CR.comebackMult(); if (k > 1) { units = Math.round(units * k); perf *= k; news(`${S.name}'s comeback: ${p.title} lands after a long break`); } }
  let edNote = null; if (p.type !== 'single') { const e = EX.editionsAtRelease(p, units); perf *= e.units / Math.max(1, units); units = e.units; edNote = e.note && { toast: e.note, bad: e.bad }; }
  { const c = S.mode === 'rise' && CH.clashFor(p); if (c) { units = Math.round(units * (c.size > 4 ? .85 : .92)); news(`${p.title} goes head to head with ${c.artist}'s ${c.title}`); } }
  const prevG = S.subgenre || S.genre; p.genre = projGenre(p); S.subgenre = p.genre; S.genre = genreParent(p.genre);
  if (p.type !== 'single' && prevG && genreFit(prevG, p.genre) <= .9) { FB.event('genreSwitch'); FB.react('genre', genreName(p.genre).toLowerCase(), 2); }
  if (p.quietDrop) S.hype = clamp(S.hype + 25, 0, 100);
  const rating = Math.round(clamp(avgQ + (R() - .5) * 10 - (how === 'cut' ? 6 : 0), 20, 99));
  p.firstWeek = units; p.rating = rating; p.perf = perf;
  const scx = (n, c) => p.extra && S.mode === 'legend' ? (S.score += n, n) : sc(n, c); // extras you add in Legends don't change the chapter grade
  const ptsFW = scx(Math.round(160 * Math.min(perf, 2)), 'releases');
  { // first-week breakdown: copies sold vs streams, by service
    const y = D.year(S.date), big = clamp(units / 3e6, 0, 1), sh = y < 2011 ? (y < 2008 ? 1 : .92) : y < 2016 ? .65 + .2 * big : .3 + .5 * big; // huge debuts lean on physical sales
    p.fwSold = Math.round(units * sh); p.fwStreams = Math.round(units * (1 - sh) * 1500); p.fwPlat = {}; if (p.fwStreams) splitStreams(p.fwStreams, y, p.fwPlat);
    const lead = ss.slice().sort((a, b) => b.q - a.q).find(x => !x.video);
    schedulePremiere(lead, p.type === 'single' ? 1 : 2);
    (S.recaps = S.recaps || []).push({ date: D.add(S.date, 7), pid: p.id });
  }
  const ptsQ = scx(Math.round(avgQ * 2), 'quality');
  const money = units * (S.date < '2015' ? 6 : 3);
  S.money += money; S.totals.units += units;
  const f = addFans(units * (S.mode === 'legend' ? .6 : 1.2) * (rating / 75));
  S.hype = clamp(S.hype + 25, 0, 100);
  const tier = rating >= 85 ? 'great' : rating >= 72 ? 'good' : rating >= 58 ? 'meh' : 'bad';
  if (p.type !== 'single') { if (rating >= 85) FB.event('greatRelease'); else if (rating < 60) FB.event('weakRelease'); FB.react(rating >= 70 ? 'release' : 'releaseMeh', p.title, 3); }
  news(`${p.title} debuts with ${fmtN(units)} first-week units. Critics: "${pick(CRITIC_LINES[tier])}"`);
  const era = startEra(p);
  return { units, real: p.real, perf, rating, avgQ: Math.round(avgQ), ptsFW, ptsQ, money, fans: f, cut: p.cut, era, review: pick(CRITIC_LINES[tier]), edNote };
}

// ---------- era outfits ----------
// Every album starts a new era with its own look, styled for the decade it comes out in.
const ERA_COLORS = [['#e84a5f', '#1a1a1a', '#e84a5f'], ['#f2c14a', '#ffffff', '#f2c14a'], ['#7a5aff', '#c8a8f0', '#1a1a1a'], ['#4ab6ff', '#1a2a4a', '#ffffff'],
  ['#5ee6a0', '#1a3a2a', '#f0f0f0'], ['#ff8a3a', '#3a2010', '#ff8a3a'], ['#ff7aa2', '#ffffff', '#ff7aa2'], ['#1a1a1a', '#1a1a1a', '#c8102e'],
  ['#ffffff', '#f4efe2', '#e8c46a'], ['#c8a050', '#2a2a2a', '#c8a050'], ['#8a1a2a', '#1a1a1a', '#1a1a1a'], ['#a8c8f0', '#f0f0f0', '#ffffff']];
const DECADE_STYLE = {
  1960: { f: [['dress', 'gown', 'blouse'], ['skirt', 'slacks'], ['heels', 'boots'], ['none']], m: [['suit', 'blouse'], ['slacks'], ['boots'], ['none', 'fedora']], fin: ['satin', 'matte'] },
  1970: { f: [['gown', 'blouse', 'jacket', 'bodysuit'], ['slacks', 'jeans'], ['boots', 'heels'], ['none', 'fedora']], m: [['suit', 'jacket', 'blouse'], ['slacks', 'jeans'], ['boots'], ['none', 'fedora']], fin: ['satin', 'sequin', 'matte'] },
  1980: { f: [['jacket', 'bodysuit', 'crop', 'dress'], ['skirt', 'slacks'], ['boots', 'heels', 'sneakers'], ['none', 'fedora']], m: [['jacket', 'suit', 'tee'], ['slacks', 'jeans'], ['boots', 'sneakers'], ['none', 'fedora']], fin: ['leather', 'sequin', 'gloss'] },
  1990: { f: [['crop', 'tank', 'jacket', 'dress'], ['baggy', 'jeans', 'skirt'], ['sneakers', 'boots'], ['none', 'cap', 'beanie']], m: [['hoodie', 'jacket', 'tee', 'tank'], ['baggy', 'jeans'], ['sneakers', 'boots'], ['none', 'cap', 'beanie']], fin: ['matte', 'satin', 'gloss'] },
  2000: { f: [['tank', 'crop', 'tee', 'jacket', 'dress'], ['jeans', 'skirt', 'shorts'], ['heels', 'boots', 'sneakers'], ['none', 'cap', 'fedora']], m: [['tee', 'hoodie', 'jacket'], ['jeans', 'baggy'], ['sneakers'], ['none', 'cap', 'fedora', 'beanie']], fin: ['gloss', 'satin', 'matte'] },
  2010: { f: [['crop', 'bodysuit', 'dress', 'jacket', 'blouse'], ['skirt', 'shorts', 'jeans'], ['heels', 'boots'], ['none']], m: [['jacket', 'tee', 'suit', 'hoodie'], ['jeans', 'slacks'], ['sneakers', 'boots'], ['none', 'cap']], fin: ['gloss', 'leather', 'sequin', 'matte'] },
  2020: { f: [['bodysuit', 'crop', 'jacket', 'suit', 'gown'], ['baggy', 'slacks', 'skirt'], ['boots', 'heels', 'sneakers'], ['none']], m: [['jacket', 'suit', 'hoodie', 'tank', 'blouse'], ['baggy', 'slacks', 'shorts'], ['sneakers', 'boots'], ['none', 'cap']], fin: ['leather', 'satin', 'matte', 'gloss'] },
};
const COUNTRY = { boots: 'cowboy', hat: 'cowboy' };
// A new look for a project, built on the artist's face, hair and build.
export function eraLook(p, base = S.look) {
  const y = D.year(p.relDate || p.release || S.date), dec = clamp(Math.floor(y / 10) * 10, 1960, 2020);
  const h = hashStr(p.id + p.title), at = k => (h >>> (k * 3)) % 997;
  const st = DECADE_STYLE[dec], sx = base.body === 'm' ? st.m : st.f, col = ERA_COLORS[at(1) % ERA_COLORS.length];
  const top = sx[0][at(2) % sx[0].length], L = Object.assign({}, base, { top, topCol: col[0], topFin: st.fin[at(3) % st.fin.length], bottom: sx[1][at(4) % sx[1].length], botCol: col[1], botFin: 'gloss', shoes: sx[2][at(5) % sx[2].length], shoeCol: col[2], hat: sx[3][at(6) % sx[3].length], hatCol: col[1] });
  if (['dress', 'gown', 'bodysuit'].includes(top)) L.bottom = 'none';
  if (L.bottom === 'jeans') L.botFin = 'denim';
  if (S.genre === 'country' && at(7) % 2) { if (L.shoes === 'boots') L.shoes = COUNTRY.boots; if (at(8) % 2) L.hat = COUNTRY.hat; }
  if (at(9) % 3 === 0) L.hairCol = pickHairCol(base.hairCol, at(10));
  return L;
}
function pickHairCol(c, k) { const l = ['#1a1410', '#3a2618', '#7a3b1b', '#a06a3a', '#e8c46a', '#f0e0b0', '#e84a5f', '#7a5aff']; return k % 4 === 0 ? l[k % l.length] : c; }
// On release: a Legend's first album of a chapter wears the chapter's real look; later ones get a fresh variant.
function startEra(p) {
  if (p.type === 'single' || p.type === 'deluxe') return null;
  S.wardrobe = S.wardrobe || [];
  let look;
  if (S.mode === 'legend') {
    const first = S.projects.filter(x => x.type !== 'single' && x.status === 'released').length <= 1;
    const chLook = Object.assign({}, S.look, LEG.looks[S.ch]);
    look = first ? chLook : eraLook(p, chLook);
  } else look = eraLook(p);
  const era = { name: `${p.title} era`, look, date: S.date };
  S.wardrobe.push(era); if (S.wardrobe.length > 24) S.wardrobe.shift();
  S.hype = clamp(S.hype + CR.eraHype(), 0, 100);
  if (S.settings.eraLooks !== false) S.look = Object.assign({}, look);
  return era;
}
export function wardrobe() { return S.wardrobe || []; }

// ---------- genres ----------
// Each project has a genre. Switching away from what your fans know costs a little; riding a hot genre pays.
export function histGenre(p) {
  if (S.mode !== 'legend') return null;
  if (HIST_GENRE[p.id]) return HIST_GENRE[p.id];
  const tv = /\((.*)Taylor's Version\)/.test(p.title) && /Fearless|Speak Now|Red/.test(p.title) ? 'country' : /1989/.test(p.title) ? 'synthpop' : null;
  return tv || LEG.genre(S.ch);
}
export function lastGenre() { const last = S.projects.filter(p => p.status === 'released' && p.type !== 'single').sort((a, b) => a.relDate < b.relDate ? -1 : 1).pop(); return last ? projGenre(last) : S.subgenre || S.genre; }
export function projGenre(p) { return p.genre || histGenre(p) || (p.status === 'released' ? S.subgenre || S.genre : lastGenre()); }
export function genreFit(from, to) { if (!from || from === to) return 1; return genreParent(from) === genreParent(to) || genreParent(from) === to || from === genreParent(to) ? .97 : .9; }
export function genreMult(p, g = projGenre(p)) {
  const y = D.year(p.release || S.date), prev = lastGenre();
  const m = genreTrend(g, y) * genreFit(prev, g);
  if (S.mode === 'legend') { const h = histGenre(p); return clamp(m / (genreTrend(h, y) * genreFit(prev, h)), .8, 1.05); }
  return m;
}
export function setGenre(p, g) { p.genre = g; }
// Rise: move a release date (to dodge a big rival album). Masters move with it.
export function moveRelease(p, days) { if (S.mode !== 'rise' || p.status !== 'open') return false; p.release = D.add(p.release, days); p.due = D.add(p.due, days); p.clashW = false; news(`${p.title} moves to ${D.fmt(p.release)}`); return true; }
export function genreOptions(p) { const y = D.year(p.release || S.date); return genresIn(y).map(g => ({ id: g.id, name: g.name, trend: genreTrend(g.id, y), fit: genreFit(lastGenre(), g.id), mult: genreMult(p, g.id), hist: histGenre(p) === g.id })); }

// ---------- holiday songs ----------
// Holiday songs come back every season, however old they are. Out of season almost nobody plays them.
export function holidayFactor(date = S.date) {
  const md = date.slice(5);
  if (md >= '11-15' && md <= '12-25') { const k = D.diff(date.slice(0, 4) + '-11-15', date) / 40; return .35 + .65 * k; }
  if (md > '12-25') return .3;
  return 0;
}
export function setHoliday(s, on) { s.holiday = !!on; }

// ---------- forecasts ----------
const estQ = s => s.m >= 100 ? s.q : s.w >= 100 ? songQ(s) : Math.round(clamp(38 + S.skills.write * .42, 30, 85));
export const ROLL_STYLES = {
  tease: { name: 'Long tease with Easter eggs', desc: 'Clues in videos and posts for weeks. Fans love solving them.', boost: 1.1, hype: 10, cost: 0, from: 2009 },
  announce: { name: 'Big announcement', desc: 'One huge reveal: date, cover, tracklist, pre-orders.', boost: 1.06, hype: 14, cost: .5, from: 1950 },
  surprise: { name: 'Surprise drop', desc: 'No singles, no warning. Out at midnight. A gamble.', boost: 1.03, hype: 0, cost: 0, from: 2013, risky: true },
  quiet: { name: 'Let the music speak', desc: 'No big campaign. Cheap, but easy to miss.', boost: .94, hype: 0, cost: 0, from: 1950 },
};
export const ROLL_VIDEO = [{ name: 'No video', cost: 0, boost: 1 }, { name: 'Simple video', cost: .3, boost: 1.04 }, { name: 'Big-budget video', cost: 1.2, boost: 1.09 }];
const rollScale = () => Math.max(2e4, fans() * .015) * (S.mode === 'legend' ? eraCost() : 1);
export function rollStyles() { const y = D.year(S.date); return Object.entries(ROLL_STYLES).filter(([, x]) => y >= x.from).map(([k, x]) => ({ k, ...x })); }
// How much a rollout plan adds to the first week (1 = no plan).
export function rolloutMult(p, plan = p.rollout) {
  if (!plan) return 1;
  const ss = projSongs(p).filter(s => !s.cut), qs = ss.map(estQ), avg = qs.reduce((a, b) => a + b, 0) / Math.max(1, qs.length), best = Math.max(...qs, 1);
  const st = ROLL_STYLES[plan.style] || ROLL_STYLES.announce, surprise = plan.style === 'surprise';
  let m = st.boost * ROLL_VIDEO[plan.video || 0].boost;
  if (!surprise) {
    const lead = ss.find(s => s.id === plan.lead), lq = lead ? estQ(lead) : avg;
    m *= clamp(.9 + (lq - avg) / 120 + (lq >= best - 1 ? .06 : 0), .85, 1.18); // your strongest song as the lead single is the classic move
    const sec = ss.find(s => s.id === plan.second && s.id !== plan.lead);
    if (sec) m *= estQ(sec) >= avg ? 1.04 : 1.0;
    if (S.mode === 'rise') m *= ({ 2: 1.0, 4: 1.05, 6: 1.08, 8: 1.06, 10: 1.02 })[plan.weeks] || 1;
    if (plan.style === 'tease' && S.mode === 'rise' && (plan.weeks || 0) < 4) m *= .95; // a tease needs time
  } else m *= clamp(.7 + avg / 300 + S.hype / 300 + (fans() > 2e6 ? .12 : 0), .75, 1.15); // only stars can pull off a surprise drop
  return m;
}
export function rolloutCost(p, plan = p.rollout) { if (!plan) return 0; return Math.round(((ROLL_STYLES[plan.style] || {}).cost + ROLL_VIDEO[plan.video || 0].cost) * rollScale()); }
// What a project should do in its first week, before it comes out. Wider ranges when less is finished.
export function forecast(p, plan = p.rollout) {
  const ss = projSongs(p).filter(s => !s.cut), qs = ss.map(estQ), avgQ = qs.reduce((a, b) => a + b, 0) / Math.max(1, qs.length);
  const done = ss.filter(s => s.m >= 100).length / Math.max(1, ss.length);
  const weeks = Math.max(0, D.diff(S.date, p.release) / 7), hype = clamp(Math.max(S.hype * Math.pow(.9, weeks), 25) + (plan && ROLL_STYLES[plan.style] ? ROLL_STYLES[plan.style].hype : 0) + (p.promo ? PROMOS[p.promo].hype : 0), 0, 100);
  let units;
  if (S.mode === 'legend' && p.real) units = p.real * (.45 + .55 * avgQ / 75) * (.7 + .3 * hype / 60) * (.6 + .4 * clamp(fans() / histFans(), .3, 2));
  else units = fans() * .035 * (avgQ / 70) * (.6 + hype / 100) * (p.type === 'single' ? .25 : 1);
  units *= genreMult(p) * rolloutMult(p, plan) * (p.promoBoost || 1) * (p.type === 'deluxe' ? .3 : 1) * (p.type !== 'single' ? EX.editionOf(p).mult * FB.firstWeekMult() : 1);
  const price = S.date < '2015' ? 6 : 3, revenue = units * price, firstYear = units * price * 2.2;
  const costs = { producer: Math.round(producerFor(p).cost * (S.mode === 'legend' ? 1 + (S.ch - 1) * .5 : 1)), rollout: rolloutCost(p, plan), promo: p.promo && PROMOS[p.promo].cost ? promoCost(p) : 0 };
  const cost = costs.producer + costs.rollout + costs.promo, spread = .3 - done * .18;
  const fansGain = units * (S.mode === 'legend' ? .6 : 1.2) * (avgQ / 75);
  const rel = units / Math.max(1, S.mode === 'legend' && p.real ? p.real : fans() * .035);
  return { units: Math.round(units), lo: Math.round(units * (1 - spread)), hi: Math.round(units * (1 + spread)), avgQ: Math.round(avgQ), done, hype: Math.round(hype),
    revenue: Math.round(revenue), firstYear: Math.round(firstYear), costs, cost, profit: Math.round(firstYear - cost), fans: Math.round(fansGain),
    outlook: rel > 1.15 ? 'Record-breaking debut likely' : rel > .95 ? 'Strong debut expected' : rel > .75 ? 'A solid start' : 'A soft start. Fans may not notice it' };
}
// Every reasonable plan, scored by profit over the first year. Used to rank yours.
export function rolloutOptions(p) {
  const ss = projSongs(p).filter(s => !s.cut).sort((a, b) => estQ(b) - estQ(a)), leads = ss.slice(0, 4), out = [];
  for (const st of rollStyles()) for (let v = 0; v < 3; v++) {
    if (st.k === 'surprise') { const plan = { style: 'surprise', video: v }; out.push({ plan, f: forecast(p, plan) }); continue; }
    for (const l of leads) for (const sec of [null, ss.find(x => x !== l)]) for (const w of S.mode === 'rise' ? [2, 4, 6, 8] : [0]) {
      const plan = { style: st.k, video: v, lead: l.id, second: sec && sec.id, weeks: w }; out.push({ plan, f: forecast(p, plan) });
    }
  }
  return out.sort((a, b) => b.f.profit - a.f.profit);
}
export function rolloutRank(p, plan) { const all = rolloutOptions(p), mine = forecast(p, plan).profit; return { rank: all.filter(o => o.f.profit > mine + 1).length + 1, of: all.length, best: all[0] }; }
// Lock in the plan: pay for it, and set up the singles.
export function setRollout(p, plan) {
  const rk = rolloutRank(p, plan), near = forecast(p, plan).profit >= rk.best.f.profit - Math.abs(rk.best.f.profit) * .03;
  const old = rolloutCost(p); S.money -= rolloutCost(p, plan) - (p.rollout ? old : 0);
  // Finding the best plan (or close to it) fires up the team, once per project.
  if (near && !p.rollBonus) { p.rollBonus = true; S.hype = clamp(S.hype + 6, 0, 100); sc(25, 'events'); }
  const out = near ? 1 : rk.rank;
  p.rollout = Object.assign({}, plan); p.rolloutAsked = true;
  const mine = S.singles.filter(sg => sg.project === p.id && sg.status === 'open');
  if (plan.style === 'surprise') { if (S.mode === 'rise') S.singles = S.singles.filter(sg => !(sg.project === p.id && sg.status === 'open' && sg.rise)); p.quietDrop = true; return out; }
  p.quietDrop = false;
  if (S.mode === 'rise') {
    S.singles = S.singles.filter(sg => !(sg.project === p.id && sg.status === 'open' && sg.rise));
    const lead = D.add(p.release, -7 * plan.weeks), first = D.add(S.date, 7), mk = (label, date, pick) => { date = date < first ? first : date; if (date >= p.release) return; S.singles.push({ id: id('sg'), project: p.id, label, release: date, due: D.add(date, -5) < S.date ? S.date : D.add(date, -5), status: 'open', pick, rise: true }); };
    mk('Lead single', lead, plan.lead);
    if (plan.second) mk('Second single', D.add(p.release, -7 * Math.max(1, Math.round(plan.weeks / 2))), plan.second);
  } else { const s = mine.sort((a, b) => a.release < b.release ? -1 : 1); if (s[0]) s[0].pick = plan.lead; if (s[1]) s[1].pick = plan.second; }
  return out;
}
// Projected fan growth: where your fan count is heading.
export function fanProjection() {
  const now = fans(), log = (S.fanLog || []).slice(-8), wk = log.length ? log.reduce((a, x) => a + (x.pct || 0), 0) / log.length / 100 : .002;
  const out = [];
  for (const m of [3, 6, 12]) {
    const days = m * 30;
    let f = S.mode === 'legend' ? histFans() === 0 ? now : now * curve(D.add(S.date, days)) / curve(S.date) * Math.pow(1 + wk * .3, days / 7 * .5) : now * Math.pow(1 + clamp(wk, -.02, .03) * .6, days / 7);
    for (const p of S.projects) if (p.status === 'open' && p.release && D.diff(S.date, p.release) <= days && D.diff(S.date, p.release) >= 0) f += forecast(p).fans;
    out.push({ months: m, fans: Math.round(f) });
  }
  return { now: Math.round(now), weekly: wk, points: out };
}

// ---------- sales, streams and views ----------
// Each week a song's plays split into copies sold, streams on each service and video views, by era.
const CERTS = [[1e7, 'Diamond'], [5e6, '5× Platinum'], [4e6, '4× Platinum'], [3e6, '3× Platinum'], [2e6, '2× Platinum'], [1e6, 'Platinum'], [5e5, 'Gold']];
const certFor = u => (CERTS.find(([t]) => u >= t) || [0, null])[1];
function splitStreams(n, y, into) { for (const [k, sh] of platforms(y).streams) into[k] = (into[k] || 0) + Math.round(n * sh * (.9 + R() * .2)); }
function songStats(s, metric, y, out) {
  const w = s.week || 0, pf = platforms(y);
  const sold = Math.round(metric === 'sales' ? w * .012 : w / (y < 2015 ? 300 : 1500));
  const streams = metric === 'sales' ? (y >= 2008 ? Math.round(w * 6 * (y - 2007)) : 0) : w;
  const views = Array.isArray(pf.video) ? Math.round((metric === 'sales' ? w * 20 : w * .45) * (s.video ? 1 : .2)) : 0;
  s.sold = (s.sold || 0) + sold; s.streams = (s.streams || 0) + streams; s.views = (s.views || 0) + views;
  if (streams) { s.plat = s.plat || {}; splitStreams(streams, y, s.plat); }
  if (views) { s.vplat = s.vplat || {}; for (const [k, sh] of pf.video) s.vplat[k] = (s.vplat[k] || 0) + Math.round(views * sh); }
  // milestones
  const units = s.sold + s.streams / 150, c = certFor(units);
  const note = t => (S._wkNotes = S._wkNotes || []).push(t); // gathered so a big week shows one summary
  if (c && c !== s.cert) { s.cert = c; note(`"${s.title}" is certified ${c}`); news(`"${s.title}" by ${S.name} is certified ${c}`); }
  for (const m of [1e8, 5e8, 1e9, 2e9, 3e9]) if (s.streams >= m && (s.ms || 0) < m) { s.ms = m; note(`"${s.title}" passes ${fmtN(m)} streams`); news(`"${s.title}" passes ${fmtN(m)} streams`); }
  for (const m of [1e8, 1e9]) if (s.views >= m && (s.mv || 0) < m) { s.mv = m; note(`The "${s.title}" video passes ${fmtN(m)} views`); }
}
// Album units: copies sold plus streams counted as album sales (1,500 streams = 1 album).
function projectStats(out) {
  for (const p of S.projects) if (p.status === 'released' && p.type !== 'single') {
    const ss = projSongs(p).filter(x => x.released), n = Math.max(1, ss.length);
    const sold = ss.reduce((a, x) => a + (x.sold || 0), 0) / n * 3, str = ss.reduce((a, x) => a + (x.streams || 0), 0) / 1500;
    p.units = Math.round((p.firstWeek || 0) + sold + str);
    const c = certFor(p.units);
    if (c && c !== p.cert) { p.cert = c; out.push({ toast: `${p.title} is certified ${c}!`, good: true }); news(`${p.title} is certified ${c}`); }
  }
}
// Promo before a release: one push in the week before it comes out.
export const PROMOS = {
  tv: { name: 'Late-night TV performance', desc: 'Play the lead single on a big talk show.', energy: 12, hype: 10, boost: 1.06 },
  radio: { name: 'Radio tour', desc: 'A week of station visits and morning shows.', energy: 18, hype: 8, boost: 1.08 },
  teasers: { name: 'Countdown and teasers', desc: 'Snippets, a countdown and a tracklist reveal on social.', energy: 3, hype: 6, boost: 1.04, followers: .04 },
  billboards: { name: 'Billboards in big cities', desc: 'Your cover art on screens in ten cities.', energy: 0, hype: 12, boost: 1.07, cost: true },
  party: { name: 'Secret listening party', desc: 'Play the album early for a room of superfans.', energy: 8, hype: 5, boost: 1.03, loyal: 6 },
};
export function promoCost(p) { return Math.round(Math.max(2e4, fans() * .02) * eraCost()); }
export function choosePromo(p, k) {
  p.promoAsked = true; if (!k) return 'No extra promo.';
  const P = PROMOS[k]; p.promo = k; p.promoBoost = P.boost;
  S.energy = clamp(S.energy - P.energy, 0, 100); S.hype = clamp(S.hype + P.hype, 0, 100);
  if (P.cost) S.money -= promoCost(p);
  if (P.followers) S.followers += Math.round(S.followers * P.followers);
  if (P.loyal) S.loyal = Math.max(S.loyal || 0, P.loyal);
  news(`${S.name} promotes ${p.title}: ${P.name.toLowerCase()}`);
  return `${P.name} booked. +${P.hype} hype going into release week.`;
}
// The release calendar around a project: pre-orders, promo, video premiere and the first-week report.
function releaseCalendar(date, out) {
  for (const p of S.projects) {
    if (p.status !== 'open' || !p.release || (p.surprise && date < p.surprise)) continue;
    const left = D.diff(date, p.release);
    if (p.type !== 'single' && !p.rolloutAsked && !p.rollout && left <= 70 && left > 10) { p.rolloutAsked = true; out.push({ rollout: p }); }
    if (left === 14 && !p.surprise && !p.quietDrop && !p.ann) { p.ann = true; out.push({ toast: `${p.title} is up for pre-order. Out ${D.fmt(p.release)}.`, good: true }); news(`${p.title} by ${S.name}: pre-orders open, out ${D.fmt(p.release)}`); }
    if (left === 7 && !p.promoAsked && p.type !== 'single') out.push({ promo: p });
  }
  for (const sg of S.singles) if (sg.status === 'open' && D.diff(date, sg.release) === 3) out.push({ toast: `Teasers are up: the ${sg.label.toLowerCase()} drops in 3 days.` });
  S.premieres = (S.premieres || []).filter(pr => { if (pr.date > date) return true; const s = S.songs.find(x => x.id === pr.sid); if (s) out.push({ premiere: premiereResult(s, pr) }); return false; });
  S.recaps = (S.recaps || []).filter(rc => { if (rc.date > date) return true; firstWeekReport(rc, out); return false; });
}
function schedulePremiere(s, days) {
  if (!s || !platforms(D.year(S.date)).video || s.video || (S.premieres || []).some(x => x.sid === s.id)) return;
  (S.premieres = S.premieres || []).push({ date: D.add(S.date, days), sid: s.id });
}
function premiereResult(s, pr) {
  const y = D.year(S.date), pf = platforms(y);
  s.video = true; S.hype = clamp(S.hype + 6, 0, 100);
  const vb = (S.projects.find(p => p.id === s.pid) || {}).rollout, vk = vb && vb.lead === s.id ? [1, 1.4, 2.2][vb.video || 0] : 1;
  const day1 = Array.isArray(pf.video) ? Math.round(fans() * (.15 + R() * .35) * (s.q / 70) * (1 + S.hype / 100) * vk) : 0;
  s.views = (s.views || 0) + day1; if (day1) { s.vplat = s.vplat || {}; for (const [k, sh] of pf.video) s.vplat[k] = (s.vplat[k] || 0) + Math.round(day1 * sh); }
  const f = swingFans(between(.003, .012) * (s.q / 70));
  news(`The "${s.title}" music video premieres${day1 ? ` with ${fmtN(day1)} views in a day` : ''}`);
  return { song: s, day1, fans: f, where: Array.isArray(pf.video) ? pf.video[0][0] : pf.video };
}
function firstWeekReport(rc, out) {
  const p = S.projects.find(x => x.id === rc.pid); if (!p) return;
  const ss = projSongs(p).filter(x => x.released), best = ss.slice().sort((a, b) => (a.rank || 999) - (b.rank || 999))[0];
  const y = D.year(S.date), pl = Object.entries(p.fwPlat || {}).sort((a, b) => b[1] - a[1]);
  const lines = [`${fmtN(p.firstWeek)} units in the first week.`, `${fmtN(p.fwSold)} copies sold (${platforms(y).sales}).`];
  if (p.fwStreams) lines.push(`${fmtN(p.fwStreams)} streams: ${pl.map(([k, v]) => `${k} ${fmtN(v)}`).join(', ')}.`);
  if (best && best.rank) lines.push(`Highest song on the chart: "${best.title}" at No. ${best.rank}.`);
  addMail(S.label ? S.label.name : S.mode === 'legend' ? labelName() : 'Your manager', `First-week numbers: ${p.title}`, lines.join(' '), 'info');
  out.push({ toast: `${p.title} first-week report is in Mail: ${fmtN(p.firstWeek)} units${best && best.rank ? `, "${best.title}" at No. ${best.rank}` : ''}.`, good: true });
}

// ---------- events ----------
export function applyFx(fx = {}, ev) {
  const res = [];
  if (fx.score) res.push((fx.score > 0 ? '+' : '') + sc(fx.score, fx.score < 0 ? 'penalties' : 'events') + ' score');
  if (fx.fans) { const n = fansPct(fx.fans); res.push((n >= 0 ? '+' : '') + fmtN(n) + ' fans'); }
  if (fx.money) { S.money += fx.money; res.push((fx.money > 0 ? '+' : '') + fmtM(fx.money)); }
  if (fx.hype) { S.hype = clamp(S.hype + fx.hype, 0, 100); res.push((fx.hype > 0 ? '+' : '') + fx.hype + ' hype'); }
  if (fx.mood) S.mood = clamp(S.mood + fx.mood, 0, 100);
  if (fx.energy) S.energy = clamp(S.energy + fx.energy, 0, 100);
  if (fx.flag) S.flags[fx.flag] = true;
  if (fx.unlockProducer) S.flags['prod_' + fx.unlockProducer] = true;
  if (fx.tour) {
    const t = CHAPTERS[S.ch - 1].tours.find(x => x.id === fx.tour);
    if (t && !S.tours.find(x => x.id === t.id)) { const tt = buildTour(Object.assign({}, t, { half: fx.half })); S.tours.push(tt); res.push(`${t.name} added`); }
  }
  if (fx.movie && ev && ev.movie) { S.movies.push(Object.assign({ status: 'signed' }, ev.movie)); res.push(`Shooting ${D.fmt(ev.movie.shoot)}`); }
  return res;
}
export function resolveAward(ev) {
  const a = ev.award; let p = a.base;
  const proj = a.album && S.projects.find(x => x.id === a.album);
  if (proj && proj.rating) p += (proj.rating - 75) / 60;
  p += (S.mode === 'legend' ? (S.fanMult - 1) * .15 : 0) + (S.skills.media - 50) / 400;
  const won = R() < clamp(p, .05, .92);
  if (won) { sc(60, 'events'); S.trophies.push({ name: a.name, show: ev.title.split('·')[0].trim(), date: S.date }); addFans(fans() * .03); news(`${S.name} wins ${a.name}`); }
  else sc(5, 'events');
  return won;
}

// ---------- weekly ----------
function weekly(out) {
  S.wk++;
  // housekeeping so long careers keep small saves
  for (const k of Object.keys(S.plan)) if (k < D.add(S.date, -14)) delete S.plan[k];
  if (S.gigs) S.gigs = S.gigs.filter(x => !x.done || x.date >= D.add(S.date, -30));
  const y = D.year(S.date), metric = apps(y).metric;
  let total = 0;
  const rel = S.songs.filter(s => s.released);
  const recent = rel.filter(s => D.diff(s.relDate || S.date, S.date) < 730 && !s.holiday).length, hf = holidayFactor();
  if (hf && !S['hol' + S.date.slice(0, 4)]) { const hs = rel.filter(s => s.holiday); if (hs.length) { S['hol' + S.date.slice(0, 4)] = 1; out.push({ toast: `🎄 Holiday season: ${hs.length === 1 ? `"${hs[0].title}" is` : `${hs.length} of your holiday songs are`} back in rotation.`, good: true }); } } // only recent songs compete for attention
  for (const s of rel) {
    const age = Math.max(0, D.diff(s.relDate || S.date, S.date) / 7);
    let decay = s.single ? Math.exp(-age / 14) + .08 : Math.exp(-age / 6) + .04;
    if (s.holiday) decay = hf ? Math.max(decay, .15 + hf * (s.single ? 1.1 : .5)) : decay * .2; // holiday songs return every season
    const base = fans() * (metric === 'sales' ? .05 : .9);
    s.week = Math.round(base * Math.pow(s.q / 70, 2) * decay * (s.single ? 3 : 1) * (1 + S.hype / 80) / Math.max(4, recent * .35) * (.9 + R() * .2) * EX.songBoost(s));
    s.plays += s.week; total += s.week;
    songStats(s, metric, y, out);
  }
  { const n = S._wkNotes || []; delete S._wkNotes; if (n.length === 1) out.push({ toast: n[0] + '!', good: true }); else if (n.length > 1) out.push({ toast: `${n[0]}, plus ${n.length - 1} more milestone${n.length > 2 ? 's' : ''} this week. See Studio → Catalog.`, good: true }); }
  projectStats(out);
  // the charts: your songs against the rival field. In Rise the competition changes every week:
  // some weeks another star drops a monster hit.
  const comp = S.mode === 'rise' ? .85 * (.8 + R() * 1.4) * (R() < .3 ? 2.2 : 1) * (1 + Math.min(1.5, careerYears() * .05)) : 1;
  CH.chartWeek((metric === 'sales' ? (S.mode === 'rise' ? 1.5e6 : 2.5e5) : 3e7) * comp, out);
  for (const p of S.projects) if (p.status === 'open' && p.type !== 'single' && !p.clashW && p.release && D.diff(S.date, p.release) <= 56 && D.diff(S.date, p.release) > 3) { const c = CH.clashFor(p); if (c) { p.clashW = true; out.push({ clash: { p, c } }); } }
  AW.weekly(out);
  EX.weekly(out);
  FB.weekly(); FB.eggWeekly(out);
  CR.weekly(out);
  BZ.weekly(out);
  S.catalogPlays = total;
  const T = metric === 'sales' ? 6e5 : 3e8, paid = total <= T ? total : T + (total - T) * (metric === 'sales' ? .08 : .2); // huge catalogs: most of it is old songs at low rates
  const royalty = paid * (metric === 'sales' ? .9 : .004) * (S.mode === 'rise' ? (S.label ? .7 : S.ownLabel ? 1.25 : 1) : 1);
  const living = (S.mode === 'legend' ? 450 * eraCost() * Math.max(1, Math.log10(fans() / 1e4)) : 250 + fans() * .0015);
  S.money += royalty - living; S.totals.earned += royalty;
  S.weekRoyalty = royalty;
  S.hype = clamp(S.hype * .9, 0, 100);
  if (S.mode === 'legend') S.fanMult += (1 - S.fanMult) * .015; // history pulls you back toward the real curve
  // followers drift toward a share of fans
  const target = fans() * (y < 2009 ? .25 : .7);
  S.followers += (target - S.followers) * .05;
  const sw = fanSwing(out); logFans(sw);
  weeklyOpps(out);
  if (S.mode === 'rise') {
    addFans(total * .0006 + S.followers * .002);
    // fans drift away slowly, faster when you go quiet for a long time
    const lastRel = S.projects.filter(p => p.status === 'released').reduce((a, p) => p.relDate > a ? p.relDate : a, S.careerStart || S.date);
    const gap = D.diff(lastRel, S.date) / 365;
    S.fans *= 1 - (.0004 + Math.min(.0015, careerYears() * .00006) + (gap > 1 ? .002 : 0) + (gap > 3 ? .004 : 0)); // the weekly fan swing covers ordinary ups and downs
  }
  // fan comments on posts / feed
  if (R() < .7) S.feed = [{ who: '@' + pick(['swiftie', 'musiclover', 'jess', 'marco', 'ana', 'tk', 'luna', 'sam']) + (R() * 999 | 0), text: pick(FAN_LINES), d: S.date }, ...(S.feed || [])].slice(0, 30);
  // mail and offers
  weeklyMail(out);
  if (S.mode === 'rise') careerWeekly(out);
  if (S.money < 0 && S.mode === 'rise') out.push({ toast: 'You\'re in debt. Play gigs or take a deal.', bad: true });
  const d = nextDeadline();
  if (d && d.state === 'open' && d.days <= 21 && d.days >= 0) { const b = behind(d); if (b > d.days * .7) out.push({ toast: `Warning: ${d.label} due in ${d.days} days. You need about ${b} work days.`, bad: true }); }
}

export function addMail(from, subj, body, kind = 'info', data = null) {
  const m = { id: id('m'), date: S.date, from, subj, body, kind, data, read: false, done: false };
  S.mail.unshift(m); if (S.mail.length > 80) S.mail.pop(); return m;
}
export function news(t) { S.news.unshift({ d: S.date, t }); if (S.news.length > 60) S.news.pop(); }

function weeklyMail(out) {
  const f = fans(), y = D.year(S.date);
  if (R() < .22 && f > 3e4) { const b = pick(BRANDS), pay = Math.round(Math.min(f * (.05 + R() * .1), 2e6 + f * .01)); const m = addMail(b, `Partnership offer: ${b}`, `${b} wants you for a campaign. One shoot day. Pays ${fmtM(pay)}.`, 'offer', { type: 'brand', pay, brand: b }); out.push({ toast: `New offer in Mail: ${b}` }); }
  if (R() < .12 && f > 5e4) { const show = pick(TV_SHOWS); addMail(show, `Booking request: ${show}`, `They want you as a musical guest. It counts as a TV appearance and a big hype boost.`, 'offer', { type: 'tvgig', show }); }
  if (S.mode === 'rise') riseMail(out);
  else if (R() < .06 && f > 1e6) { const fl = pick(FILMS); const pay = Math.round(2e5 + f * .02); addMail('Talent agency', `Film offer: ${fl.title}`, `A ${fl.genre} wants you as ${fl.role}. About 5 shoot days. Pays ${fmtM(pay)}. (Not part of the real story.)`, 'offer', { type: 'movie', title: fl.title, role: fl.role, pay, days: 5 }); }
}
// accept/decline offers from mail
export function answerOffer(m, yes) {
  m.done = true; m.read = true; const d = m.data; if (!yes) { m.answer = 'Declined'; return 'Declined.'; }
  m.answer = 'Accepted';
  if (d.type === 'brand') { S.money += d.pay; S.energy = clamp(S.energy - 10, 0, 100); addFans(fans() * .005); return `Done. +${fmtM(d.pay)}`; }
  if (d.type === 'tvgig') { S.counts.tv = (S.counts.tv || 0) + 1; S.hype = clamp(S.hype + 10, 0, 100); const n = addFans(fans() * .012 + 500); return `Great performance on ${d.show}. +${fmtN(n)} fans`; }
  if (d.type === 'movie') { const shoot = freeRun(D.add(S.date, 21), d.days); S.movies.push({ title: d.title, role: d.role, shoot, days: d.days, release: D.add(shoot, 200), pay: d.pay, status: 'signed' }); return `Signed. Shooting starts ${D.fmt(shoot)}.`; }
  if (d.type === 'festival' || d.type === 'awardshow') { S.gigs = S.gigs || []; S.gigs.push({ date: d.date, kind: d.type === 'festival' ? 'festival' : 'awardshow', label: d.label, data: d }); return `Booked for ${D.fmt(d.date)}.`; }
  if (d.type === 'ownlabel') { S.money -= d.cost; S.ownLabel = { name: d.name, since: S.date }; S.ach = S.ach || {}; news(`${S.name} launches ${d.name}`); return `${d.name} is open. You keep more of every stream, and you set your own release dates.`; }
  if (d.type === 'label') { S.label = { name: d.name, advance: d.advance, royalty: d.royalty, albums: d.albums, signed: S.date }; S.money += d.advance; riseLabelProject(); return `Signed to ${d.name}. +${fmtM(d.advance)} advance.`; }
  return 'Done.';
}
function freeRun(from, n) { let d = from; for (let k = 0; k < 60; k++) { let ok = true; for (let i = 0; i < n; i++) if (fixedFor(D.add(d, i))) ok = false; if (ok) return d; d = D.add(d, 1); } return from; }

// ---------- chapter end ----------
function finishChapter() {
  const ch = CHAPTERS[S.ch - 1];
  const fv = Math.round(100 * Math.min(S.fanMult, 2)); sc(fv, 'fans');
  const dl = deadlines(), met = dl.filter(d => S.dl && (S.dl[d.id] === 'met')).length;
  const par = dl.length * 50 + S.projects.filter(p => p.real).length * 310 + S.tours.filter(t => t.status !== 'cancelled').length * 130 + ch.events.length * 25 + 100;
  const earned = Object.entries(S.chScore).reduce((a, [k, v]) => a + v, 0);
  const pct = earned / par;
  const grade = pct >= 1.15 ? 'A+' : pct >= 1 ? 'A' : pct >= .85 ? 'B' : pct >= .7 ? 'C' : pct >= .55 ? 'D' : 'F';
  S.unlocked.rise = true; S.unlocked.lg = S.unlocked.lg || {}; S.unlocked.lg[LEG.id] = Math.min(CHAPTERS.length, Math.max(S.unlocked.lg[LEG.id] || 1, S.ch + 1));
  if (S.ch >= CHAPTERS.length) { S.unlocked.done = S.unlocked.done || {}; S.unlocked.done[LEG.id] = true; }
  const res = { ch: S.ch, title: ch.title, grade, earned, par, met, total: dl.length, breakdown: Object.assign({}, S.chScore), fansVs: S.fanMult, projects: S.projects.map(p => ({ title: p.title, units: p.firstWeek, real: p.real, rating: p.rating })) };
  S.results = S.results || {}; S.results[S.ch] = res;
  return res;
}
export function nextChapter() { const n = S.ch + 1; if (n > CHAPTERS.length) return null; return newLegend(n, S); }

// ---------- rise mode ----------
function riseDaily(out) {
  const f = S.fans;
  const ms = [[1e3, 'First 1,000 fans'], [1e4, '10K fans'], [1e5, '100K fans'], [1e6, 'One million fans'], [1e7, '10 million fans'], [5e7, '50 million fans']];
  S.miles = S.miles || {};
  for (const [n, t] of ms) if (f >= n && !S.miles[t]) { S.miles[t] = S.date; sc(50, 'fans'); out.push({ toast: `Milestone: ${t}! +50`, good: true }); news(`${S.name} passes ${t.toLowerCase()}`); }
  for (const p of S.projects) if (p.release === S.date && p.status === 'open') { /* handled via fixedFor */ }
}
function riseMail(out) {
  const f = S.fans, y = D.year(S.date), m = D.month(S.date);
  if (!S.label && !S.ownLabel && f > 5e6 && R() < .08 && !S.mail.find(x => x.data && x.data.type === 'ownlabel' && !x.done)) {
    const name = `${S.name.split(' ')[0]} Records`, cost = Math.round(2e6 + f * .02);
    addMail('Your lawyer', 'Start your own label?', `You're big enough to run your own label, ${name}. It costs ${fmtM(cost)} to set up. You'd keep far more of every stream and set your own release dates, with no label deadlines.`, 'offer', { type: 'ownlabel', name, cost });
    out.push({ toast: 'Your lawyer has an idea: your own label' });
  }
  if (!S.label && !S.ownLabel && f > 8000 && R() < .18 && !S.mail.find(x => x.data && x.data.type === 'label' && !x.done)) {
    const big = f > 2e5;
    const name = pick(big ? ['Atlas Records', 'Crown Music Group', 'Meridian Records'] : ['Lantern Records', 'Small Hours Music', 'Bright Static', 'Northline Records']);
    const advance = Math.round((big ? 2e5 : 2e4) + f * (big ? .5 : .8)), royalty = big ? 18 : 22, albums = big ? 3 : 2;
    addMail(name, `Record deal offer: ${name}`, `${name} offers a ${albums}-album deal: ${fmtM(advance)} advance, ${royalty}% royalty. Your first album would be due in about 5 months, with a release date set by the label. Missing it costs fans and score.`, 'offer', { type: 'label', name, advance, royalty, albums });
    out.push({ toast: `A record label emailed you: ${name}` });
  }
  // festival invites ~6 weeks ahead
  for (const fe of FESTIVALS) {
    const date = `${y}-${String(fe.month).padStart(2, '0')}-${String(fe.day).padStart(2, '0')}`;
    const lead = D.diff(S.date, date);
    if (lead > 35 && lead <= 42 && f >= fe.min * .08 && (fe.genres.includes(S.genre) || R() < .3)) {
      const slot = f >= fe.min * 2 ? 'Headliner' : f >= fe.min ? 'Main stage' : 'Afternoon slot';
      const pay = Math.round(Math.min(f * (slot === 'Headliner' ? .6 : slot === 'Main stage' ? .25 : .08), slot === 'Headliner' ? 4e6 : slot === 'Main stage' ? 1.5e6 : 2e5) + 5000);
      addMail(fe.name, `${fe.name} ${y}: ${slot}`, `${fe.name} in ${fe.place} wants you for a ${slot.toLowerCase()} on ${D.fmt(date)}. Pays ${fmtM(pay)}.`, 'offer', { type: 'festival', name: fe.name, date: freeDay(date), slot, pay, set: fe.set, label: `${fe.name} · ${slot}` });
      out.push({ toast: `Festival invite: ${fe.name}` });
    }
  }
  // award shows: see awards.js
  if (R() < .05 && f > 3e5) { const fl = pick(FILMS); const pay = Math.round(1e5 + f * .03); addMail('Talent agency', `Film offer: ${fl.title}`, `A ${fl.genre} wants you as ${fl.role}. 5 shoot days, pays ${fmtM(pay)}.`, 'offer', { type: 'movie', title: fl.title, role: fl.role, pay, days: 5 }); }
}
function freeDay(d) { return fixedFor(d) ? D.add(d, 1) : d; }
function riseLabelProject(k = 1) {
  const due = D.add(S.date, k > 1 ? 240 : 150), rel = D.add(due, 56);
  const p = createProject({ type: 'album', title: k > 1 ? `Album ${k}` : 'Debut album', songs: k > 1 ? 12 : 10, release: rel, due, label: S.label.name });
  addMail(S.label.name, 'Your album schedule', `Masters for your album are due ${D.fmt(due)}. Release day is ${D.fmt(rel)}. Name it whatever you want in the Studio.`, 'label');
  return p;
}
export function createProject(o) {
  const p = Object.assign({ id: id('p'), status: 'open', producer: 'self', cut: 0, delay: 0, real: 0, vault: 0 }, o);
  if (!p.due) p.due = D.add(p.release, -14);
  p.songsN = p.songs; S.projects.push(p); makeSlots(p); return p;
}
// Rise: book a tour sized to your fan base. Venues grow from clubs to arenas to stadiums.
export function riseVenue(f = fans()) { return f > 5e6 ? 'stadium' : f > 4e5 ? 'arena' : 'club'; }
const TOUR_NAMES = ['First Light', 'Big Dreams', 'Neon Nights', 'Hometown Heroes', 'Golden Hour', 'Worldwide', 'Afterglow', 'Midnight Run', 'Wildflower', 'Electric Hearts', 'Stardust', 'Victory Lap'];
export function bookRiseTour(n) {
  const f = fans(), venue = riseVenue(f);
  const cap = venue === 'stadium' ? 50000 : venue === 'arena' ? 15000 : f > 3e4 ? 2500 : 400;
  const open = D.add(S.date, n > 20 ? 56 : 28);
  const cities = (S.home ? [S.home] : []).concat(['Nashville', 'Atlanta', 'Chicago', 'New York', 'Los Angeles', 'Toronto', 'London', 'Paris', 'Berlin', 'Tokyo', 'Sydney', 'Mexico City', 'São Paulo', 'Seoul', 'Dallas', 'Seattle', 'Boston', 'Miami', 'Denver', 'Amsterdam']);
  const t = createTour({ name: '', open, end: D.add(open, n * 2 + 6), cities, cap, price: venue === 'stadium' ? 120 : venue === 'arena' ? 70 : 25, venue: venue === 'club' ? 'arena' : venue, club: venue === 'club', rehearse: n > 20 ? 14 : 6 });
  t.name = `${S.name}: ${TOUR_NAMES[S.tours.length % TOUR_NAMES.length]} Tour`;
  return t;
}
export function createTour(o) {
  const t = buildTour(Object.assign({ id: id('t'), kind: 'headline', rehearse: o.shows > 20 ? 14 : 6, every: 2 }, o));
  S.tours.push(t); return t;
}
// gig days (festival / awards) in rise mode
export function playGig(g) {
  const d = g.data;
  if (d.type === 'festival') {
    const rating = Math.round(clamp(S.skills.stage * .45 + S.hype * .2 + 25 + (R() - .5) * 16, 20, 100));
    S.money += d.pay; const f = addFans(S.fans * .06 * rating / 70 + 2000); sc(Math.round(rating / 2), 'shows');
    news(`${S.name} plays ${d.name}: "${rating >= 80 ? 'a set people will talk about for years' : rating >= 60 ? 'a solid set' : 'a shaky set'}"`);
    return { rating, fans: f, pay: d.pay };
  }
  if (d.type === 'awardshow') {
    const won = R() < clamp((d.q - 60) / 50, .05, .8);
    if (won) { S.trophies.push({ name: 'Award', show: d.name, date: S.date }); sc(60, 'events'); addFans(S.fans * .04); news(`${S.name} wins at the ${d.name}`); }
    return { won };
  }
}

// ---------- long careers: achievements, legacy, year in review, Hall of Fame, retirement ----------
export function careerYears() { return S.careerStart ? D.diff(S.careerStart, S.date) / 365.25 : 0; }
const nRel = () => S.projects.filter(p => p.status === 'released').length;
const bestPeak = () => S.songs.reduce((a, s) => s.peak ? Math.min(a, s.peak) : a, 999);
const nPeak = k => S.songs.filter(s => s.peak && s.peak <= k).length;
const toursDone = v => S.tours.filter(t => t.status === 'done' && t.kind !== 'opener' && (!v || (v === 'club' ? t.club : t.venue === v && !t.club))).length;
export const ACHIEVEMENTS = [
  ['firstsong', 'First song', 'Finish writing a song', () => S.songs.some(s => s.w >= 100)],
  ['firstrel', 'Out in the world', 'Put out your first release', () => nRel() >= 1],
  ['firsttour', 'On the road', 'Finish your first tour', () => toursDone() >= 1],
  ['signed', 'Signed', 'Sign a record deal', () => !!S.label || (S.labelsSigned || 0) > 0],
  ['top40', 'Top 40', 'A song reaches the top 40', () => bestPeak() <= 40],
  ['top10', 'Top 10', 'A song reaches the top 10', () => bestPeak() <= 10],
  ['no1', 'Number one', 'A song hits No. 1', () => bestPeak() <= 1],
  ['five1', 'Hit machine', 'Five songs in the top 10', () => nPeak(10) >= 5],
  ['ten1', 'Greatest hits', 'Ten No. 1 songs', () => nPeak(1) >= 10],
  ['f100k', '100K fans', 'Reach 100,000 fans', () => fans() >= 1e5],
  ['f1m', 'A million fans', 'Reach one million fans', () => fans() >= 1e6],
  ['f10m', '10 million fans', 'Reach 10 million fans', () => fans() >= 1e7],
  ['f100m', '100 million fans', 'Reach 100 million fans', () => fans() >= 1e8],
  ['arena', 'Arena act', 'Finish an arena tour', () => toursDone('arena') >= 1],
  ['stadium', 'Stadium act', 'Finish a stadium tour', () => toursDone('stadium') >= 1],
  ['stad3', 'Stadium legend', 'Finish three stadium tours', () => toursDone('stadium') >= 3],
  ['s100', '100 shows', 'Play 100 shows', () => S.totals.shows >= 100],
  ['s500', '500 shows', 'Play 500 shows', () => S.totals.shows >= 500],
  ['s1000', '1,000 shows', 'Play 1,000 shows', () => S.totals.shows >= 1000],
  ['headline', 'Festival headliner', 'Headline a festival', () => (S.counts.headline || 0) >= 1],
  ['award1', 'First award', 'Win an award', () => S.trophies.length >= 1],
  ['award10', 'Trophy shelf', 'Win 10 awards', () => S.trophies.length >= 10],
  ['award25', 'Trophy room', 'Win 25 awards', () => S.trophies.length >= 25],
  ['rel10', 'Ten releases', 'Put out 10 releases', () => nRel() >= 10],
  ['rel25', 'Prolific', 'Put out 25 releases', () => nRel() >= 25],
  ['movie', 'On the big screen', 'Act in a film', () => S.movies.some(m => m.status === 'wrapped' || m.status === 'released')],
  ['ownlabel', 'The boss', 'Start your own label', () => !!S.ownLabel],
  ['y10', 'Ten years in', 'Ten years of your career', () => careerYears() >= 10],
  ['y20', 'Twenty years in', 'Twenty years of your career', () => careerYears() >= 20],
  ['y30', 'Thirty years in', 'Thirty years of your career', () => careerYears() >= 30],
  ['hof', 'Hall of Fame', 'Get into the Hall of Fame', () => !!S.hof],
];
export function legacyScore() {
  const hits = S.songs.reduce((a, s) => a + (s.peak === 1 ? 30 : s.peak && s.peak <= 10 ? 12 : s.peak && s.peak <= 40 ? 3 : 0), 0);
  return Math.round(hits + S.trophies.length * 15 + nRel() * 6 + S.totals.shows * .15 + Math.min(300, fans() / 1e6) + careerYears() * 6
    + Object.keys(S.ach || {}).length * 4 + toursDone('stadium') * 25);
}
export const HOF_LEGACY = 1200, HOF_YEARS = 15;
function careerWeekly(out) {
  S.ach = S.ach || {}; S.years = S.years || [];
  if (S.money > 2e7) { const up = Math.round((S.money - 2e7) * .006); S.money -= up; S.totals.upkeep = (S.totals.upkeep || 0) + up; } // staff, homes, investments: wealth costs money to keep
  if (!S.careerStart) S.careerStart = S.date;
  for (const [id, name, desc, test] of ACHIEVEMENTS) if (!S.ach[id] && test()) { S.ach[id] = S.date; sc(25, 'events'); out.push({ toast: `Achievement: ${name}`, good: true }); news(`${S.name}: ${desc.toLowerCase()}`); }
  S.legacy = legacyScore();
  if (!S.hof && careerYears() >= HOF_YEARS && S.legacy >= HOF_LEGACY) {
    S.hof = S.date; S.ach.hof = S.date; addMail('Hall of Fame', 'You\'re in', `${S.name} will be inducted into the Hall of Fame this year.`, 'story'); news(`${S.name} voted into the Hall of Fame`);
    out.push({ story: { id: 'hof', date: S.date, set: 'awards', title: 'The Hall of Fame', lines: [`${Math.floor(careerYears())} years after it all started, you're being inducted into the Hall of Fame.`, 'Who gives your induction speech?'],
      choices: [{ t: 'An artist you inspired', fx: { score: 80, fans: 2 } }, { t: 'The friend who was there from day one', fx: { score: 80, mood: 20 } }] } });
  }
  // year in review, on the first week of a new year
  const y = D.year(S.date);
  if (!S.lastReview) S.lastReview = { y, fans: fans(), money: S.money, shows: S.totals.shows, rel: nRel(), awards: S.trophies.length, earned: S.totals.earned };
  if (y > S.lastReview.y) {
    const L = S.lastReview, yr = { y: L.y, fans: Math.round(fans()), dFans: Math.round(fans() - L.fans), rel: nRel() - L.rel, shows: S.totals.shows - L.shows, awards: S.trophies.length - L.awards, money: Math.round(S.money - L.money), best: S.songs.filter(s => s.relDate && D.year(s.relDate) === L.y).reduce((a, s) => s.peak ? Math.min(a, s.peak) : a, 0) || null, legacy: S.legacy };
    S.years.push(yr); if (S.years.length > 60) S.years.shift();
    S.lastReview = { y, fans: fans(), money: S.money, shows: S.totals.shows, rel: nRel(), awards: S.trophies.length, earned: S.totals.earned };
    out.push({ yearReview: yr });
  }
}
export function farewell() { // book a final tour; retirement follows when it ends
  const t = bookRiseTour(fans() > 5e6 ? 50 : 30); t.farewell = true; t.name = `${S.name}: The Farewell Tour`; S.farewell = true; news(`${S.name} announces a farewell tour`); return t;
}
export function retire() {
  S.legacy = legacyScore(); S.retired = S.date;
  const card = { name: S.name, from: S.encoreOf ? LEGENDS[S.encoreOf].name + ' (Encore)' : 'Rise', start: S.careerStart, end: S.date, years: Math.round(careerYears()), fans: Math.round(fans()), releases: nRel(), no1: nPeak(1), top10: nPeak(10), awards: S.trophies.length, shows: S.totals.shows, legacy: S.legacy, hof: !!S.hof, look: S.look };
  try { const all = loadAll(); all.hall = (all.hall || []).concat([card]).sort((a, b) => b.legacy - a.legacy).slice(0, 20); delete all[S.slot || S.mode]; localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { }
  return card;
}
// Encore: after a Legend's last chapter, the same career continues without a script.
export function startEncore() {
  const f = fans(), lid = LEG.id;
  S.mode = 'rise'; S.slot = 'encore'; S.encoreOf = lid; S.fans = f; S.home = LEG.home; S.label = null; S.chapterDone = false;
  S.careerStart = LEG.chapters[0].start; S.ach = {}; S.years = [];
  S.projects = S.projects.filter(p => p.status === 'released'); S.songs = S.songs.filter(s => s.released);
  S.singles = []; S.goals = []; S.tours = S.tours.filter(t => t.status === 'done'); S.dl = {}; S.plan = {}; S.gigs = [];
  S.chScore = { deadlines: 0, releases: 0, quality: 0, shows: 0, fans: 0, events: 0, penalties: 0 };
  createProject({ type: 'album', title: 'Next album', songs: 12, release: D.add(S.date, 210) });
  addMail('Your manager', 'Encore', `The story you know is over. From here, ${S.name}'s career is yours: plan releases in the Studio, book tours in Live, take the offers you like, and chase the Hall of Fame. Retire whenever you want from You, Settings.`, 'story');
  news(`${S.name}: what comes next?`);
  return S;
}

// ---------- save ----------
const KEY = 'legends-save-v1';
// Saves: one per Legend (all.lg[id]), plus Rise and Encore slots. all.last remembers the latest Legend.
function migrate(all) {
  if (all.legend && !all.lg) { all.legend.legend = all.legend.legend || 'taylor'; all.lg = { [all.legend.legend]: all.legend }; all.last = all.legend.legend; }
  delete all.legend;
  const un = all.unlocked;
  if (un && !un.lg) { un.lg = { taylor: un.ch || 1 }; }
  return all;
}
function slimForSave(s) { // keep saves small over long careers
  if (s.posts.length > 60) s.posts = s.posts.slice(0, 60); // lists are newest-first
  for (const k of Object.keys(s.plan)) if (k < D.add(s.date, -14)) delete s.plan[k];
  for (const t of s.tours) if (t.status === 'done' && (t.venues || t.played)) { delete t.venues; delete t.played; delete t.varSeen; for (const x of t.shows) { delete x.venue; delete x.surprise; delete x.vars; delete x.performed; } }
}
export function save() {
  if (S && S.retired) return;
  try {
    slimForSave(S);
    const all = loadAll();
    if (S.mode === 'legend') { all.lg = all.lg || {}; all.lg[S.legend || 'taylor'] = S; all.last = S.legend || 'taylor'; }
    else all[S.slot || S.mode] = S;
    all.unlocked = Object.assign(all.unlocked || {}, S.unlocked, { lg: Object.assign({}, (all.unlocked || {}).lg, S.unlocked.lg), done: Object.assign({}, (all.unlocked || {}).done, S.unlocked.done) });
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch (e) { }
}
export function loadAll() { try { return migrate(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return {}; } }
export function load(mode, lid) {
  const all = loadAll();
  const s = mode === 'legend' ? (all.lg || {})[lid || all.last] : all[mode];
  if (!s) return null;
  S = s; S.legend = S.legend || (S.mode === 'legend' ? 'taylor' : S.legend);
  setLegend(S.mode === 'legend' ? S.legend : (S.legend || 'taylor'));
  if (all.unlocked) S.unlocked = Object.assign(S.unlocked || {}, all.unlocked);
  { const RN = { Pulse: 'Spotify', Wavelength: 'Apple Music', 'Harbor Radio': 'Pandora', 'Harbor Music': 'Pandora', Groove: 'Amazon Music', Reel: 'YouTube' }; // streaming services got their real names in 1.13
    const fix = o => { if (!o) return o; const n = {}; for (const [k, v] of Object.entries(o)) n[RN[k] || k] = (n[RN[k] || k] || 0) + v; return n; };
    for (const x of S.songs || []) { if (x.q % 1) x.q = Math.round(x.q); if (x.plat) x.plat = fix(x.plat); if (x.vplat) x.vplat = fix(x.vplat); }
    for (const p of S.projects || []) if (p.fwPlat) p.fwPlat = fix(p.fwPlat); }
  for (const t of S.tours || []) { // tours saved before tour planning had steps
    t.venues = t.venues || {}; t.extras = t.extras || []; t.choreo = t.choreo || 0; t.costumes = t.costumes || 0;
    if (!t.bookBy) t.bookBy = t.status === 'planning' && D.add(t.open, -28) < S.date ? D.add(S.date, Math.min(7, Math.max(0, D.diff(S.date, t.open) - 3))) : D.add(t.open, -28);
    if (t.status === 'active') { if (t.opener === undefined) t.opener = -1; for (const c of tourCities(t)) if (!t.venues[c]) bookVenue(t, c, baseTier(t)); }
  }
  return S;
}
export function unlockedInfo() { const all = loadAll(); return all.unlocked || (S && S.unlocked) || { rise: false, lg: { taylor: 1 } }; }
export function wipe(mode) { try { const all = loadAll(); delete all[mode]; localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { } }
export function setState(s) { S = s; if (s && s.mode === 'legend') setLegend(s.legend || 'taylor'); }
export { CHAPTERS as CHAPTER_LIST };
