// Ticketing: every venue size has its own seating layout. Set a price for each section and sell VIP
// packages; higher prices sell fewer seats, and fans grumble if you push it too far.
// Plus guest options for a single show night.
import * as G from './game.js';
import * as CH from './charts.js';
import * as FB from './fanbase.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const S = () => G.state();

// Sections by venue size (0 club, 1 theater, 2 arena, 3 stadium). share = part of the seats, m = how pricey by default.
export const LAYOUTS = [
  [{ id: 'ga', name: 'GA floor', share: .85, m: 1 }, { id: 'bal', name: 'Balcony', share: .15, m: 1.35 }],
  [{ id: 'orch', name: 'Orchestra', share: .5, m: 1.3 }, { id: 'mezz', name: 'Mezzanine', share: .25, m: 1 }, { id: 'bal', name: 'Balcony', share: .25, m: .65 }],
  [{ id: 'pit', name: 'GA pit', share: .1, m: 1.5 }, { id: 'floor', name: 'Floor seats', share: .15, m: 1.35 }, { id: 'lower', name: 'Lower bowl', share: .4, m: 1 }, { id: 'upper', name: 'Upper bowl', share: .35, m: .6 }],
  [{ id: 'pit', name: 'GA pit', share: .07, m: 1.7 }, { id: 'floor', name: 'Field seats', share: .18, m: 1.35 }, { id: 'lower', name: 'Lower bowl', share: .35, m: 1 }, { id: 'upper', name: 'Upper deck', share: .4, m: .6 }],
];
export const TIER_NAMES = ['Club', 'Theater', 'Arena', 'Stadium'];
// Default prices keep the tour's average ticket at its base price.
export function defaults(t, tier) {
  const L = LAYOUTS[tier], norm = L.reduce((a, x) => a + x.share * x.m, 0), o = {};
  for (const x of L) o[x.id] = Math.max(5, Math.round(t.price * x.m / norm / 5) * 5);
  return o;
}
export function priceOf(t, tier, id) { const p = t.prices && t.prices[tier] && t.prices[tier][id]; return p || defaults(t, tier)[id]; }
export function setPrice(t, tier, id, v) { t.prices = t.prices || {}; t.prices[tier] = t.prices[tier] || {}; t.prices[tier][id] = clamp(Math.round(v), 5, 2000); }
export function resetPrices(t, tier) { if (t.prices) delete t.prices[tier]; }
const EL = 1.8; // how much buyers react to price

// VIP packages: upgrades sold to superfans on top of a ticket.
export const VIP = [
  { name: 'No VIP packages', desc: 'Just tickets.' },
  { name: 'Early entry + merch bundle', desc: 'Get in first, take home an exclusive bundle.', mult: 2.2, share: .02 },
  { name: 'Front row + meet & greet', desc: 'The best seats and a photo with you. Superfans love it, but meeting everyone takes energy.', mult: 5, share: .006, energy: 3 },
];
export const vipOf = t => t.vip || { k: 0, q: 1, p: 0 };
export function vipPrice(t) { const v = vipOf(t), d = VIP[v.k]; return d.mult ? (v.p || Math.round(t.price * d.mult / 5) * 5) : 0; }
export function setVip(t, o) { t.vip = Object.assign({}, vipOf(t), o); if (o.k != null && o.p == null) t.vip.p = 0; }

// One night: how many seats sell in each section, and what it grosses.
export function sell(t, tier, cap, demand) {
  const L = LAYOUTS[tier], def = defaults(t, tier), rows = [];
  let unmet = 0;
  for (const x of L) {
    const seats = Math.round(cap * x.share), price = priceOf(t, tier, x.id), r = price / def[x.id];
    const want = demand * x.share * Math.pow(r, -EL);
    rows.push({ id: x.id, name: x.name, seats, price, r, sold: Math.min(seats, want) });
    unmet += Math.max(0, want - seats) * .5; // some who missed out buy elsewhere in the room
  }
  for (const x of rows.slice().sort((a, b) => a.price - b.price)) { if (unmet <= 0) break; const room = x.seats - x.sold, k = Math.min(room, unmet * Math.pow(x.r, -EL)); x.sold += k; unmet -= k; }
  let att = rows.reduce((a, x) => a + x.sold, 0);
  if (att < cap * .25) { const cheap = rows.slice().sort((a, b) => a.price - b.price)[0], add = cap * .25 - att; cheap.sold += add; cheap.comp = add; att = cap * .25; } // last-minute discounts
  for (const x of rows) x.sold = Math.round(x.sold);
  const gross = rows.reduce((a, x) => a + (x.sold - (x.comp || 0)) * x.price + (x.comp || 0) * x.price * .4, 0);
  const avgR = rows.reduce((a, x) => a + x.r * x.sold, 0) / Math.max(1, att);
  // VIP
  const v = vipOf(t), d = VIP[v.k]; let vip = { sold: 0, net: 0 };
  if (d.mult) {
    const n = Math.round(cap * d.share * (v.q || 1)), pr = vipPrice(t), rr = pr / (t.price * d.mult);
    const want = Math.max(demand, att) * (FB.seg().s * 4 + .05) * d.share * 6 * Math.pow(rr, -1.2);
    const sold = Math.round(Math.min(n, want)); vip = { sold, n, net: Math.round(sold * Math.max(0, pr - t.price) * .7), price: pr };
  }
  return { rows, att: Math.round(att), gross, avgR, vip };
}
// What fans think of the prices: above ~35% over the default, fewer new fans and some grumbling.
export const priceMood = avgR => avgR <= 1.35 ? 1 : clamp(Math.pow(1.35 / avgR, 2), .4, 1);
// After the show: backlash, and meet-and-greets take energy.
export function afterShow(t, night, sh) {
  const s = S(), d = VIP[vipOf(t).k];
  if (night.avgR > 1.35 && R() < .12) { s.hype = clamp(s.hype - 1, 0, 100); FB.react('prices', sh.city, 1); }
  if (d.energy && night.vip.sold) { s.energy = clamp(s.energy - d.energy, 0, 100); FB.event('meetup', .5); }
}

// ---------- tonight's guest ----------
// The artists you can call up for one night: big names from the charts, and in Rise your own label's acts.
export function guestOptions(t, sh) {
  const y = G.D.year(sh.date), ar = CH.rivals().ar.filter(a => !a.gone && a.a0 <= y && a.a1 >= y).sort((a, b) => b.pop - a.pop).slice(0, 24);
  let h = 0; for (const c of sh.date + sh.city) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [];
  for (let i = 0; i < 3 && ar.length; i++) { const a = ar.splice((h >>> (i * 5)) % ar.length, 1)[0]; out.push({ n: a.n, g: a.g, pop: a.pop, fee: Math.round(a.pop * 4000 * Math.sqrt(Math.max(1, G.fans() / 1e6))), boost: 5 + Math.min(4, Math.round(a.pop)) }); }
  if (S().mode === 'rise' && S().ownLabel && S().biz) for (const a of S().biz.roster.slice(0, 2)) out.push({ n: a.n, g: a.g, pop: 1, fee: 0, boost: 3, label: true });
  return out;
}
