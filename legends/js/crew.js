// Your team (manager, producer, stylist, choreographer), burnout and breaks, and tour extras:
// the merch booth, guest stars, concert films and live albums.
import * as G from './game.js';
import * as CH from './charts.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const S = () => G.state();
const yr = () => G.D.year(S().date);

// ---------- your team ----------
export const ROLES = [
  { id: 'manager', name: 'Manager', icon: '💼', desc: 'Gets you better deals: more money from every show.', fx: lv => `+${lv * 3}% show money` },
  { id: 'producer', name: 'Producer', icon: '🎚️', desc: 'Works on every mix with you. Songs come out better.', fx: lv => `+${lv} quality on every mix` },
  { id: 'stylist', name: 'Stylist', icon: '👗', desc: 'Dresses you for red carpets and new eras.', fx: lv => `best-dressed lists ${lv * 4}% likelier · +${lv} hype each era` },
  { id: 'choreo', name: 'Choreographer', icon: '💃', desc: 'Sharpens every show on tour.', fx: lv => `+${(lv * 1.5).toFixed(1).replace('.0', '')} show rating` },
];
const FIRST = ['Sam', 'Jordan', 'Alex', 'Riley', 'Morgan', 'Casey', 'Dana', 'Jamie', 'Robin', 'Avery', 'Quinn', 'Toni', 'Rae', 'Max', 'Lou', 'Drew', 'Kai', 'Nico'];
const LAST = ['Reyes', 'Kim', 'Okafor', 'Novak', 'Bell', 'Hart', 'Lindqvist', 'Moreau', 'Shaw', 'Patel', 'Ruiz', 'Brooks', 'Sato', 'Fischer', 'Diaz', 'Cole'];
export const LV_NAMES = ['', 'Rookie', 'Solid', 'Experienced', 'Top tier', 'Legendary'];
export function team() { const s = S(); if (!s.team) s.team = {}; return s.team; }
export const lvOf = role => (team()[role] || {}).lv || 0;
// The best people only work with bigger names.
export const lvCap = () => clamp(Math.floor(Math.log10(Math.max(10, G.fans()))) - 1, 1, 5);
export const salary = lv => Math.round((150 + 90 * Math.pow(lv, 1.6)) * Math.sqrt(Math.max(1, G.fans() / 2e4)) / 10) * 10;
export const payroll = () => Object.values(team()).reduce((a, m) => a + salary(m.lv), 0);
export function candidates(role) {
  const s = S(), k = 'cand_' + role; s.cands = s.cands || {};
  const c = s.cands[k];
  if (c && c.wk === s.wk) return c.list;
  const cap = lvCap(), list = [];
  for (let i = 0; i < 3; i++) list.push({ name: pick(FIRST) + ' ' + pick(LAST), lv: clamp(cap - i, 1, 5) });
  s.cands[k] = { wk: s.wk, list };
  return list;
}
export const hireCost = lv => salary(lv) * 2;
export function hire(role, c) {
  const s = S(), cost = hireCost(c.lv); if (s.money < cost) return false;
  s.money -= cost; team()[role] = { name: c.name, lv: c.lv, since: s.date };
  delete s.cands['cand_' + role];
  G.news(`${s.name} hires ${c.name} as ${ROLES.find(r => r.id === role).name.toLowerCase()}`);
  return true;
}
export function fire(role) {
  const s = S(), m = team()[role]; if (!m) return null;
  s.money -= salary(m.lv) * 2; s.mood = clamp(s.mood - 3, 0, 100); delete team()[role];
  return m;
}
export const raiseCost = m => salary(m.lv + 1) * 4;
export function levelUp(role) {
  const s = S(), m = team()[role]; if (!m || m.lv >= lvCap()) return 'cap';
  const c = raiseCost(m); if (s.money < c) return 'money';
  s.money -= c; m.lv++; return 'ok';
}
// What the team does for you.
export const showMoneyMult = () => 1 + lvOf('manager') * .03;
export const mixBonus = () => lvOf('producer');
export const carpetBonus = () => lvOf('stylist') * .04;
export const eraHype = () => lvOf('stylist');
export const showBonus = () => lvOf('choreo') * 1.5;

// ---------- burnout and breaks ----------
// Burnout builds up over weeks without a day off and eases with rest. A break clears it.
export const burn = () => S().burn || 0;
export function burnLabel(b = burn()) { return b >= 85 ? 'Burning out' : b >= 60 ? 'Worn down' : b >= 35 ? 'Busy' : 'Fresh'; }
export const workFactor = () => burn() >= 85 ? .8 : burn() >= 60 ? .9 : 1; // work goes slower
export const burnShow = () => burn() >= 60 ? -(burn() - 60) / 4 : 0;
export function onHiatus(date = S().date) { const h = S().hiatus; return !!(h && date >= h.from && date < h.to); }
export function daily(act, out) {
  const s = S();
  if (onHiatus()) s.burn = clamp(burn() - 4, 0, 100);
  else if (act === 'rest') s.burn = clamp(burn() - (s.lastAct === 'rest' ? 3 : 2), 0, 100); // two days off in a row help more
  else s.burn = clamp(burn() + (act === 'show' || act === 'opener' ? .9 : .38) + (s.energy < 20 ? .6 : 0), 0, 100);
  s.lastAct = act;
  if (burn() >= 100 && !onHiatus()) { // the body says stop
    s.burn = 80; let n = 0;
    for (let i = 1; i <= 7; i++) { const d = G.D.add(s.date, i); if (!G.fixedFor(d)) { s.plan[d] = 'rest'; n++; } }
    s.mood = clamp(s.mood - 10, 0, 100); G.news(`${s.name} cancels a week of plans, citing exhaustion`);
    out.push({ toast: `🛑 You've burned out. Your team cleared ${n} days for rest.`, bad: true });
  }
  const h = s.hiatus;
  if (h && !h.over && s.date >= h.to) { // the comeback
    h.over = true; s.hype = clamp(s.hype + 15 + h.wks, 0, 100);
    s.comeback = { k: 1 + Math.min(.3, h.wks * .015), until: G.D.add(s.date, 180) };
    G.news(`${s.name} is back after ${h.wks} weeks away`); FB.react('back', s.name, 2);
    out.push({ toast: `✨ Your break is over. Fans missed you: your next release gets a +${Math.round((s.comeback.k - 1) * 100)}% comeback boost.`, good: true });
  }
}
export function weekly(out) {
  const s = S();
  if (onHiatus()) { s.hype = clamp(s.hype * .85, 0, 100); FB.event('hiatus'); }
  else if (burn() >= 70 && (!s.burnWarn || G.D.diff(s.burnWarn, s.date) > 28)) {
    s.burnWarn = s.date;
    G.addMail(team().manager ? team().manager.name : 'Your manager', 'You need a break', 'You\'ve been working nonstop. Work is getting slower and shows are getting flatter. Book some rest days, or take a real break: You → Team.', 'info');
    out.push({ toast: '😮‍💨 You\'re worn down. Rest days or a break will help.', bad: true });
  }
  // payroll
  const pay = payroll(); if (!pay) return;
  s.money -= pay;
  if (s.mode === 'rise' && s.money < 0) {
    const ids = Object.keys(team()); const role = ids[ids.length - 1], m = team()[role]; delete team()[role];
    out.push({ toast: `${m.name} quit: you couldn't pay them.`, bad: true });
  }
}
// A break of some weeks: nothing can be on the calendar, and no album can be due.
export function hiatusCheck(wks) {
  const s = S(), from = G.D.add(s.date, 1), to = G.D.add(from, wks * 7);
  if (onHiatus()) return { ok: false, why: 'You\'re already on a break.' };
  for (let d = from; d < G.D.add(to, 7); d = G.D.add(d, 1)) { const f = G.fixedFor(d); if (f) return { ok: false, why: `${f.label || 'Something'} is booked on ${G.D.fmt(d)}.` }; }
  const p = s.projects.find(x => x.status === 'open' && (!x.surprise || s.date >= x.surprise) && (x.due < G.D.add(to, 14) || x.release < G.D.add(to, 14)));
  if (p) return { ok: false, why: `${p.title} is due ${G.D.fmt(p.due)}.` };
  const t = s.tours.find(x => x.status !== 'done' && x.status !== 'cancelled' && x.open < G.D.add(to, 28));
  if (t) return { ok: false, why: `${t.name} opens ${G.D.fmt(t.open)}.` };
  return { ok: true, from, to };
}
export function takeHiatus(wks) {
  const s = S(), c = hiatusCheck(wks); if (!c.ok) return c;
  s.hiatus = { from: c.from, to: c.to, wks }; s.burn = Math.min(burn(), 50); s.mood = clamp(s.mood + 15, 0, 100);
  for (let d = c.from; d < c.to; d = G.D.add(d, 1)) delete s.plan[d];
  G.news(`${s.name} steps away from the spotlight for ${wks} weeks`); FB.react('quiet', null, 1);
  return c;
}
export function comebackMult() {
  const s = S(), c = s.comeback; if (!c || s.date > c.until) return 1;
  delete s.comeback; return c.k;
}

// ---------- tour extras ----------
// Merch: every fan who buys a T-shirt is money in the bank.
export const MERCH = [
  { name: 'No merch', per: 0, setup: 0, desc: 'Just the music.' },
  { name: 'T-shirts and posters', per: .08, setup: 0, desc: 'The basics at every show.' },
  { name: 'Full merch booth', per: .15, setup: .4, desc: 'Hoodies, tour books and city-exclusive shirts.' },
  { name: 'Booth + exclusive bundles', per: .24, setup: 1.2, desc: 'Signed items, city-only drops and bundles. Superfans love it.' },
];
export const merchOf = t => t.merch == null ? 1 : t.merch;
export const merchSetup = (t, k) => Math.round(MERCH[k].setup * t.cap * t.price * .5);
export function setMerch(t, k) {
  const s = S(), d = merchSetup(t, k) - merchSetup(t, merchOf(t)); if (d > s.money) return false;
  s.money -= Math.max(0, d); t.merch = k; return true;
}
// Guest stars walk out for a song in some cities.
export const GUESTS = [
  { name: 'No guests', p: 0, desc: 'Your show, start to finish.' },
  { name: 'A few big nights', p: .15, desc: 'A surprise guest in some cities. Fans love it.' },
  { name: 'Guests most nights', p: .5, desc: 'A different star almost every night. The fee adds up.' },
];
function guestFor() {
  const y = yr(), ar = CH.rivals().ar.filter(a => !a.gone && a.a0 <= y && a.a1 >= y).sort((a, b) => b.pop - a.pop).slice(0, 30);
  return ar.length ? pick(ar) : null;
}
// Called on every headline show night: extra rating and money from the team, merch and guests.
export function showNight(t, sh, att, pickG) { // pickG: a guest you chose for tonight, 'none', or undefined (leave it to chance)
  const res = { rating: showBonus() + burnShow(), money: 0, guest: null, merch: 0 };
  if (t.kind === 'opener') return res;
  const m = MERCH[merchOf(t)];
  res.merch = Math.round(att * t.price * m.per * .55);
  if (merchOf(t) === 3 && R() < .3) FB.event('show', .5);
  if (pickG && pickG !== 'none') { res.guest = pickG.n; res.rating += pickG.boost || 6; res.money -= pickG.fee || 0; G._x.addFans(att * (.006 + .003 * (pickG.pop || 1))); G.news(`${pickG.n} joins ${S().name} on stage in ${sh.city}`); res.money += res.merch; return res; }
  const g = GUESTS[t.guests || 0];
  if (pickG !== 'none' && g.p && R() < g.p) { const a = guestFor(); if (a) { res.guest = a.n; res.rating += 6; res.money -= Math.round(a.pop * 4000 * Math.sqrt(Math.max(1, G.fans() / 1e6))); G._x.addFans(att * .01); if (R() < .3) G.news(`${a.n} joins ${S().name} on stage in ${sh.city}`); } }
  res.money += res.merch;
  return res;
}
// After a tour: a concert film and a live album.
export function filmKind(y = yr()) { return y < 1985 ? 'TV concert special' : y < 2005 ? 'Concert film on TV and home video' : y < 2018 ? 'Concert film in theaters' : 'Concert film in theaters and on streaming'; }
const avgRating = t => Math.round(t.ratingSum / Math.max(1, t.shows.length));
export function canFilm(t) { return t.status === 'done' && t.kind !== 'opener' && !t.film && G.D.diff(t.shows[t.shows.length - 1].date, S().date) < 400; }
export function canLive(t) { return t.status === 'done' && t.kind !== 'opener' && !t.live && G.D.diff(t.shows[t.shows.length - 1].date, S().date) < 400; }
export const filmCost = t => Math.round(Math.max(3e4, t.revenue * .04));
export const liveCost = t => Math.round(Math.max(1e4, t.revenue * .01));
export function makeFilm(t) {
  const s = S(), c = filmCost(t); if (s.money < c) return null;
  s.money -= c; t.film = G.D.add(s.date, 70);
  (s.tx = s.tx || []).push({ k: 'film', tid: t.id, date: t.film, name: `${t.name}: the concert film`, avg: avgRating(t), rev: t.revenue });
  G.news(`${s.name} announces a ${t.name} concert film`);
  return t.film;
}
export function makeLive(t) {
  const s = S(), c = liveCost(t); if (s.money < c) return null;
  s.money -= c; t.live = G.D.add(s.date, 42);
  (s.tx = s.tx || []).push({ k: 'live', tid: t.id, date: t.live, name: `${t.name} (Live)`, avg: avgRating(t), set: t.setlist.slice() });
  G.news(`${s.name} announces ${t.name} (Live)`);
  return t.live;
}
export function txDaily(out) {
  const s = S(); if (!s.tx || !s.tx.length) return;
  s.tx = s.tx.filter(x => {
    if (x.date > s.date) return true;
    const k = x.avg / 75;
    if (x.k === 'film') {
      const money = Math.round(Math.max(5e4, x.rev * .12) * k), f = G._x.addFans(G.fans() * .012 * k);
      s.money += money; s.hype = clamp(s.hype + 12, 0, 100); FB.event('show', 3);
      G.news(`${x.name} opens to ${k > 1.1 ? 'rave' : k > .9 ? 'good' : 'mixed'} reviews`);
      out.push({ toast: `🎬 ${x.name} is out (${filmKind().toLowerCase()}). +${G.fmtM(money)}, +${G.fmtN(f)} fans.`, good: true });
    } else {
      const units = Math.round(G.fans() * .006 * k), money = units * (s.date < '2015' ? 6 : 3);
      s.money += money; s.totals.units += units; s.hype = clamp(s.hype + 6, 0, 100);
      const pids = new Set(x.set.map(id => (s.songs.find(z => z.id === id) || {}).pid).filter(Boolean));
      for (const p of s.projects) if (pids.has(p.id) && p.status === 'released') p.revive = G.D.add(s.date, 21);
      G.news(`${x.name} sells ${G.fmtN(units)} copies in its first week`);
      out.push({ toast: `💿 ${x.name} is out: ${G.fmtN(units)} copies, +${G.fmtM(money)}. The songs on it are back in rotation.`, good: true });
    }
    return false;
  });
}
