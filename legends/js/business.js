// The business side, Rise mode only: your own label and the artists you sign to it,
// long-term endorsement deals, and your own product lines (fragrance, fashion, beauty).
import * as G from './game.js';
import * as CH from './charts.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
const S = () => G.state();
const yr = () => G.D.year(S().date);
export const on = () => S().mode === 'rise';
export function biz() { const s = S(); if (!s.biz) s.biz = { roster: [], deals: [], lines: [] }; return s.biz; }

// ---------- your own label ----------
export const LABEL_MIN = 2e6;
export const labelCost = () => Math.round(2e6 + G.fans() * .02);
export function canStartLabel() { const s = S(); return on() && !s.ownLabel && !s.label && G.fans() >= LABEL_MIN; }
export function startLabel(name) {
  const s = S(), c = labelCost(); if (!canStartLabel()) return 'no'; if (s.money < c) return 'money';
  s.money -= c; s.ownLabel = { name: name || `${s.name.split(' ')[0]} Records`, since: s.date };
  G.news(`${s.name} launches ${s.ownLabel.name}`); return 'ok';
}
const GENRES = ['pop', 'pop', 'hiphop', 'rnb', 'country', 'rock', 'indie', 'latin', 'edm'];
const POT = ['', 'Long shot', 'Promising', 'Real talent', 'Future star', 'Generational'];
export { POT };
// New acts looking for a deal. Bigger labels attract better ones.
export function prospects() {
  const s = S(), b = biz(), y = yr();
  if (b.pros && b.pros.wk === s.wk) return b.pros.list;
  const best = clamp(Math.floor(Math.log10(Math.max(10, G.fans())) - 3), 2, 5), list = [];
  for (let i = 0; i < 3; i++) {
    const g = pick(GENRES), pot = clamp(best - (R() * 3 | 0), 1, 5), fans = Math.round(2e3 * Math.pow(4, pot - 1) * (.5 + R()));
    list.push({ n: CH.artistName(g, y), g, pot, fans, adv: Math.round(fans * 3 + 5e4 * pot) });
  }
  b.pros = { wk: s.wk, list }; return list;
}
export function sign(x) {
  const s = S(), b = biz(); if (!s.ownLabel || b.roster.length >= 6) return 'full'; if (s.money < x.adv) return 'money';
  s.money -= x.adv; b.roster.push({ n: x.n, g: x.g, pot: x.pot, fans: x.fans, since: s.date, earned: 0, hits: 0, best: 0 });
  b.pros.list = b.pros.list.filter(y => y !== x);
  G.news(`${s.ownLabel.name} signs ${x.n}`); return 'ok';
}
export function drop(i) { const b = biz(), a = b.roster.splice(i, 1)[0]; if (a) G.news(`${S().ownLabel.name} parts ways with ${a.n}`); return a; }
// Signed acts can open your tours for free.
export function openers(t) {
  if (!on() || !S().ownLabel) return [];
  return biz().roster.slice(0, 3).map(a => ({ name: `${a.n} (your label)`, draw: clamp(.02 + a.fans / Math.max(1, t.cap * t.shows.length) * .5, .02, .16), fee: 0, desc: 'Signed to your label. Free, and they win new fans', lab: a.n }));
}
export function openerNight(n, att) { const a = biz().roster.find(x => x.n === n); if (a) a.fans += Math.round(att * .02);
}

// ---------- endorsements ----------
const BRANDS = [
  { cat: 'Beauty', names: ['Lumen Cosmetics', 'Glow Theory', 'Petal & Co'] }, { cat: 'Soda', names: ['Northstar Soda', 'Fizzbee', 'Crest Cola'] },
  { cat: 'Sneakers', names: ['Velo Sneakers', 'Stride Lab', 'Apex Kicks'] }, { cat: 'Phones', names: ['Kite Phones', 'Nimbus Mobile'] },
  { cat: 'Denim', names: ['Harbor Denim', 'Indigo Row'] }, { cat: 'Headphones', names: ['Pulse Headphones', 'Echo Audio'] },
  { cat: 'Coffee', names: ['Saffron Coffee', 'Morning Ritual'] }, { cat: 'Jewelry', names: ['Glint Jewelry', 'Auric'] },
  { cat: 'Cars', names: ['Orbit Cars', 'Meridian Motors'] }, { cat: 'Fashion house', names: ['Maison Verre', 'Atelier Sable'] },
];
export const DEAL_MIN = 1e5, MAX_DEALS = 3;
export function dealOffers() {
  const s = S(), b = biz();
  if (b.offers && b.offers.wk >= s.wk - 3) return b.offers.list;
  const taken = new Set(b.deals.map(d => d.cat)), cats = BRANDS.filter(x => !taken.has(x.cat)).sort(() => R() - .5).slice(0, 3);
  b.offers = { wk: s.wk, list: cats.map(c => { const yrs = 1 + (R() * 3 | 0), k = .6 + R() * .8; return { brand: pick(c.names), cat: c.cat, yrs, wk: Math.round(G.fans() * .0012 * k + 2000), sign: Math.round(G.fans() * .02 * k * yrs), fit: k }; }) };
  return b.offers.list;
}
export function takeDeal(o) {
  const s = S(), b = biz(); if (b.deals.length >= MAX_DEALS) return 'full';
  b.deals.push({ brand: o.brand, cat: o.cat, wk: o.wk, until: G.D.add(s.date, o.yrs * 365), since: s.date, earned: o.sign });
  s.money += o.sign; b.offers.list = b.offers.list.filter(x => x !== o);
  G.news(`${s.name} signs a ${o.yrs}-year deal with ${o.brand}`); return 'ok';
}
export function endDeal(i) { const b = biz(), d = b.deals.splice(i, 1)[0]; if (d) { S().money -= d.wk * 8; G.news(`${S().name} and ${d.brand} part ways early`); } return d; }

// ---------- product lines ----------
export const LINE_MIN = 1e6;
export function lineKinds(y = yr()) {
  return [
    { id: 'scent', name: 'Fragrance', from: 1980, cost: .25, k: 1, names: ['Wonder', 'Midnight', 'Glow', 'Velvet Hour', 'Bloom', 'Encore'] },
    { id: 'fashion', name: 'Fashion line', from: 1990, cost: .4, k: 1.3, names: ['House of', 'Studio', 'Atelier', 'Club'] },
    { id: 'beauty', name: 'Beauty brand', from: 2014, cost: .35, k: 1.5, names: ['Beauty', 'Skin', 'Glow Lab', 'Cosmetics'] },
    { id: 'drink', name: 'Drinks brand', from: 2005, cost: .3, k: .9, names: ['Tequila', 'Rosé', 'Spritz', 'Cold Brew'] },
  ].filter(x => y >= x.from);
}
export const lineCost = k => Math.round(Math.max(3e5, G.fans() * k.cost));
export function suggestName(k) { const s = S(), first = s.name.split(' ')[0], n = pick(k.names); return k.id === 'scent' ? `${n} by ${first}` : k.id === 'fashion' && /of|Studio|Atelier|Club/.test(n) ? `${n} ${first}` : `${first} ${n}`; }
export const canLaunch = k => on() && G.fans() >= LINE_MIN && !biz().lines.some(l => l.kind === k.id && G.D.diff(l.launch, S().date) < 540);
export function launch(k, name) {
  const s = S(), c = lineCost(k); if (!canLaunch(k)) return 'wait'; if (s.money < c) return 'money';
  s.money -= c; const launchD = G.D.add(s.date, 84);
  biz().lines.unshift({ kind: k.id, kname: k.name, name: name || suggestName(k), launch: launchD, k: k.k, earned: 0, units: 0, live: false });
  if (biz().lines.length > 12) biz().lines.pop();
  G.news(`${s.name} announces ${name || 'a new ' + k.name.toLowerCase()}`); return launchD;
}

// ---------- every week ----------
export function weekly(out) {
  if (!on()) return;
  const s = S(), b = biz();
  // label acts grow, earn, and sometimes break out
  if (s.ownLabel) for (const a of b.roster) {
    const g = (.004 + a.pot * .003) * (.4 + R() * 1.2) - (G.D.diff(a.since, s.date) > 1500 ? .006 : 0);
    a.fans = Math.max(500, Math.round(a.fans * (1 + g)));
    const pay = Math.round(a.fans * .03); s.money += pay; a.earned += pay;
    if (R() < .004 * a.pot + (a.fans > 1e5 ? .006 : 0) + (a.fans > 1e6 ? .01 : 0)) {
      const rank = clamp(Math.round(122 - 16 * Math.log10(a.fans) + (R() - .5) * 30), 1, 100), bonus = Math.round(a.fans * (rank <= 10 ? 3 : 1));
      a.fans = Math.round(a.fans * (rank <= 10 ? 1.4 : 1.15)); a.hits++; a.best = a.best ? Math.min(a.best, rank) : rank; s.money += bonus; a.earned += bonus;
      G.news(`${a.n} (${s.ownLabel.name}) hits No. ${rank} on the Hot 100`);
      out.push({ toast: `🏷️ Your signee ${a.n} has a hit: No. ${rank} on the Hot 100. +${G.fmtM(bonus)}`, good: true });
    }
  }
  // endorsements pay weekly, and every so often there's a shoot day
  for (const d of b.deals.slice()) {
    if (d.until <= s.date) { b.deals.splice(b.deals.indexOf(d), 1); out.push({ toast: `Your ${d.brand} deal has ended. New offers are in Business.` }); continue; }
    s.money += d.wk; d.earned += d.wk;
    if (R() < .04) { s.burn = Math.min(100, (s.burn || 0) + 3); s.energy = clamp(s.energy - 8, 0, 100); }
    if (R() < .0015) { b.deals.splice(b.deals.indexOf(d), 1); s.hype = clamp(s.hype - 5, 0, 100); G.news(`${d.brand} in hot water; ${s.name} cuts ties`); out.push({ toast: `${d.brand} is in a scandal. You walked away from the deal.`, bad: true }); }
  }
  // product lines: a big launch, then steady sales that fade
  for (const l of b.lines) {
    if (!l.live && l.launch <= s.date) {
      l.live = true; l.wk0 = s.date; l.hype0 = s.hype;
      const sold = Math.round(G.fans() * (.01 + s.hype / 4000) * l.k * (.7 + R() * .6)), rev = sold * 8;
      l.units += sold; l.earned += rev; s.money += rev; s.hype = clamp(s.hype + 6, 0, 100);
      G.news(`${l.name} sells ${G.fmtN(sold)} in its launch week`); FB.react('product', l.name, 1);
      out.push({ toast: `🛍️ ${l.name} launched: ${G.fmtN(sold)} sold in week one. +${G.fmtM(rev)}`, good: true });
    } else if (l.live) {
      const w = G.D.diff(l.wk0, s.date) / 7, sold = Math.round(G.fans() * .0009 * l.k * (Math.exp(-w / 26) + .08) * (.8 + R() * .4) * (1 + s.hype / 200)), rev = sold * 8;
      l.units += sold; l.earned += rev; s.money += rev;
    }
  }
}
export const weeklyIncome = () => {
  const b = biz(), s = S();
  return { label: s.ownLabel ? b.roster.reduce((a, x) => a + x.fans * .03, 0) : 0, deals: b.deals.reduce((a, d) => a + d.wk, 0) };
};
