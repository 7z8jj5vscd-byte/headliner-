// Live → Tickets (a seating map for each venue size, prices per section, VIP packages)
// and Live → Shows (plan each show: setlist, surprise songs, a guest and costumes). The same planner opens before each show.
import * as G from './game.js';
import * as TK from './tickets.js';
import { esc, toast, render } from './ui.js';
import * as SFX from './sfx.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = e => { e.stopPropagation(); fn(el, e); render(); });
const song = id => G.state().songs.find(s => s.id === id);

// ---------- the seating map ----------
const heat = r => r < .9 ? '#5ee6a0' : r < 1.1 ? '#4ab6ff' : r < 1.35 ? '#f2c14a' : r < 1.7 ? '#ff8a3a' : '#e84a5f';
function arc(cx, cy, r1, r2, a0, a1) {
  const p = (r, a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(cy + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  return `M${p(r1, a0)} L${p(r2, a0)} A${r2},${r2} 0 0 1 ${p(r2, a1)} L${p(r1, a1)} A${r1},${r1} 0 0 0 ${p(r1, a0)} Z`;
}
// Each section: an SVG shape and where its label goes. Drawn back to front, so the outer bands stay visible.
function shapes(tier) {
  if (tier === 0) return { stage: [120, 14, 160, 30], sec: { bal: { d: 'M24 206 H376 V250 H24 Z', l: [200, 232] }, ga: { d: 'M24 54 H376 V196 H24 Z', l: [200, 130] } } };
  if (tier === 1) return { stage: [130, 8, 140, 28], sec: { bal: { d: arc(200, 30, 172, 222, 22, 158), l: [200, 240] }, mezz: { d: arc(200, 30, 122, 166, 22, 158), l: [200, 180] }, orch: { d: arc(200, 30, 34, 116, 22, 158), l: [200, 112] } } };
  const big = tier === 3;
  return { stage: big ? [140, 14, 120, 30] : [130, 18, 140, 30], sec: {
    upper: { d: big ? 'M8 6 H392 Q394 6 394 40 V218 Q394 254 340 254 H60 Q6 254 6 218 V40 Q6 6 8 6 Z' : 'M14 10 H386 V200 Q386 252 320 252 H80 Q14 252 14 200 Z', l: [200, big ? 244 : 242] },
    lower: { d: big ? 'M34 30 H366 V200 Q366 230 320 230 H80 Q34 230 34 200 Z' : 'M44 30 H356 V186 Q356 226 300 226 H100 Q44 226 44 186 Z', l: [200, big ? 220 : 216] },
    floor: { d: big ? 'M70 48 H330 V206 H70 Z' : 'M100 52 H300 V194 H100 Z', l: [200, 135] },
    pit: { d: big ? 'M120 48 H280 V98 H120 Z' : 'M135 52 H265 V100 H135 Z', l: [200, 80] } } };
}
function seatMap(t, tier, sel, night) {
  const sh = shapes(tier), L = TK.LAYOUTS[tier], ex = t.extras || [], [sx, sy, sw, shh] = sh.stage;
  const order = Object.keys(sh.sec);
  let svg = `<svg viewBox="0 0 400 260" class="seatmap" xmlns="http://www.w3.org/2000/svg">`;
  for (const id of order) {
    const x = L.find(s => s.id === id), row = night.rows.find(r => r.id === id), r = TK.priceOf(t, tier, id) / TK.defaults(t, tier)[id];
    svg += `<path d="${sh.sec[id].d}" class="sec${sel === id ? ' on' : ''}" data-s="${id}" fill="${heat(r)}" fill-opacity="${.25 + .55 * row.sold / Math.max(1, row.seats)}"/>`;
  }
  svg += `<rect x="${sx}" y="${sy}" width="${sw}" height="${shh}" rx="5" class="stg"/><text x="${sx + sw / 2}" y="${sy + shh / 2 + 4}" class="stgl">STAGE</text>`;
  if (ex.includes('catwalk') && tier >= 1) svg += `<rect x="${sx + sw / 2 - 5}" y="${sy + shh}" width="10" height="${tier === 1 ? 40 : 60}" class="stg"/>`;
  if (ex.includes('bstage') && tier >= 2) svg += `<circle cx="200" cy="${tier === 3 ? 172 : 164}" r="11" class="stg"/><text x="232" y="${tier === 3 ? 176 : 168}" class="stgl small">B-stage</text>`;
  for (const id of order) svg += `<text x="${sh.sec[id].l[0]}" y="${sh.sec[id].l[1]}" class="secl">${esc(L.find(s => s.id === id).name)} · $${TK.priceOf(t, tier, id)}</text>`; // labels on top
  return svg + '</svg>';
}
function tiersOf(t) {
  const set = new Set(Object.values(t.venues || {}).map(v => v.tier)); if (!set.size) set.add(G.baseTierOf(t));
  return [...set].sort();
}
function typical(t, tier) {
  const cities = G.tourCities(t).filter(c => (t.venues[c] ? t.venues[c].tier : G.baseTierOf(t)) === tier);
  const list = cities.length ? cities : G.tourCities(t);
  const cap = list.length ? Math.round(list.reduce((a, c) => a + (t.venues[c] ? t.venues[c].cap : t.cap), 0) / list.length) : t.cap;
  const demand = list.reduce((a, c) => a + G.cityDemand(t, c), 0) / Math.max(1, list.length);
  return { cap, demand, n: t.shows.filter(sh => list.includes(sh.city)).length };
}
export function ticketsTab(t, st) {
  const tiers = tiersOf(t); if (!tiers.includes(st.tkT)) st.tkT = tiers[tiers.length - 1];
  const tier = st.tkT, L = TK.LAYOUTS[tier], ty = typical(t, tier), night = TK.sell(t, tier, ty.cap, ty.demand);
  const sel = L.some(x => x.id === st.tkS) ? st.tkS : L[0].id, mood = TK.priceMood(night.avgR);
  const def = TK.sell(Object.assign({}, t, { prices: {} }), tier, ty.cap, ty.demand);
  let h = `<div class="card"><h3>Tickets & seats</h3><div class="muted small">Tap a section to price it. Higher prices sell fewer seats; when a city wants more tickets than you have, prices can go up. Colors: green cheap, blue normal, gold and red pricey. Brighter means fuller.</div>
    ${tiers.length > 1 ? `<div class="opts" style="margin-top:8px">${tiers.map(k => `<button class="opt tkt${k === tier ? ' on' : ''}" data-k="${k}">${TK.TIER_NAMES[k]}s</button>`).join('')}</div>` : ''}
    ${seatMap(t, tier, sel, night)}
    <div class="muted small" style="text-align:center">${TK.TIER_NAMES[tier]} · ${ty.n} show${ty.n === 1 ? '' : 's'} · a typical night here wants about ${G.fmtN(ty.demand)} tickets for ${G.fmtN(ty.cap)} seats</div></div>
    <div class="card">${night.rows.map(r => `<div class="kv tkrow${r.id === sel ? ' on' : ''}" data-s="${r.id}"><span><b>${esc(r.name)}</b><br><small class="muted">${G.fmtN(r.seats)} seats · ${Math.round(Math.min(1, r.sold / Math.max(1, r.seats)) * 100)}% sold</small></span>
      <span><button class="btn ghost small tkp" data-s="${r.id}" data-d="-1">−</button> <b style="display:inline-block;min-width:52px;text-align:center">$${r.price}</b> <button class="btn ghost small tkp" data-s="${r.id}" data-d="1">+</button></span></div>`).join('')}
      <div class="kv" style="margin-top:6px"><span>Typical night</span><b>${G.fmtN(night.att)} sold · ${G.fmtM(night.gross)}</b></div>
      <div class="kv small"><span>At suggested prices</span><span>${G.fmtN(def.att)} sold · ${G.fmtM(def.gross)}</span></div>
      <div class="kv small"><span>What fans think</span><b style="color:${mood >= 1 ? 'var(--good)' : mood > .7 ? 'var(--warn)' : 'var(--bad)'}">${mood >= 1 ? 'Fair prices' : mood > .7 ? 'Grumbling: fewer new fans' : 'Angry: far fewer new fans'}</b></div>
      <button class="btn ghost small" id="tkReset" style="margin-top:6px">Back to suggested prices</button></div>`;
  const v = TK.vipOf(t), vd = TK.VIP[v.k];
  h += `<div class="card"><h3>VIP packages</h3><div class="muted small">Sold on top of a ticket, mostly to superfans.</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${TK.VIP.map((x, i) => `<button class="opt tkv${v.k === i ? ' on' : ''}" data-k="${i}" style="text-align:left"><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></button>`).join('')}</div>
    ${vd.mult ? `<div class="kv" style="margin-top:8px"><span>Package price</span><span><button class="btn ghost small tkvp" data-d="-1">−</button> <b>$${TK.vipPrice(t)}</b> <button class="btn ghost small tkvp" data-d="1">+</button></span></div>
      <div class="kv"><span>How many</span><span>${[[.5, 'Few'], [1, 'Some'], [2, 'Lots']].map(([q, n]) => `<button class="btn ${(v.q || 1) === q ? '' : 'ghost'} small tkvq" data-q="${q}">${n}</button>`).join(' ')}</span></div>
      <div class="kv small"><span>Typical night</span><b>${night.vip.sold} of ${night.vip.n} sold · +${G.fmtM(night.vip.net)}</b></div>` : ''}</div>`;
  return h;
}
export function wireTickets(t, st) {
  const tier = st.tkT;
  on('.tkt', el => { st.tkT = +el.dataset.k; });
  document.querySelectorAll('.seatmap .sec, .tkrow').forEach(el => el.onclick = () => { st.tkS = el.dataset.s; render(); });
  on('.tkp', el => { const id = el.dataset.s, p = TK.priceOf(t, tier, id), step = p >= 200 ? 25 : p >= 100 ? 10 : 5; TK.setPrice(t, tier, id, p + step * +el.dataset.d); st.tkS = id; });
  if ($('tkReset')) $('tkReset').onclick = () => { TK.resetPrices(t, tier); render(); };
  on('.tkv', el => TK.setVip(t, { k: +el.dataset.k }));
  on('.tkvp', el => { const p = TK.vipPrice(t); TK.setVip(t, { p: Math.max(t.price + 10, p + (p >= 300 ? 50 : 25) * +el.dataset.d) }); });
  on('.tkvq', el => TK.setVip(t, { q: +el.dataset.q }));
}

// ---------- show by show ----------
export function showsTab(t) {
  const left = t.shows.filter(x => !x.done);
  return `<div class="card"><h3>Show by show</h3><div class="muted small">Plan any date ahead: tonight's setlist, surprise songs, a special guest and costumes. Dates you don't plan are left to your manager, and you can still change everything on the night.</div></div>
    <div class="card">${left.slice(0, 80).map(sh => { const i = t.shows.indexOf(sh), p = sh.plan, v = t.venues[sh.city];
      return `<button class="tstep shw${p ? ' ok' : ''}" data-i="${i}"><b>${p ? '✓' : '○'}</b><span>${G.D.fmt(sh.date)} · ${esc(sh.city)}<small>${v ? esc(v.name) : ''}${p ? ` · ${p.surprise && p.surprise.length ? p.surprise.length + ' surprise song' + (p.surprise.length > 1 ? 's' : '') : 'planned'}${p.guest && p.guest !== 'none' ? ' · ⭐ ' + esc(p.guest.n) : ''}${p.set ? ' · custom setlist' : ''}` : ' · manager decides'}</small></span><i>›</i></button>`; }).join('') || '<div class="muted small">Every show is done.</div>'}</div>`;
}
export function wireShows(t) { on('.shw', el => { planner(t, t.shows[+el.dataset.i], 'ahead').then(() => render()); }); }

// The planner: before a show (mode 'night', returns 'perform' or 'sim') or ahead of time ('ahead').
export function planner(t, sh, mode) {
  return new Promise(done => {
    const S = G.state(), acts = G.showActs(t), slots = G.surpriseSlots(t), night = mode === 'night', head = t.kind !== 'opener';
    const seen = new Set(t.varSeen || []), played = new Set(t.played || []);
    const tn = night ? G.planTonight(t, sh) : Object.assign({ vars: acts.map(() => 0), surprise: [], guest: undefined, set: null }, sh.plan ? JSON.parse(JSON.stringify(sh.plan)) : {});
    const n = t.shows.indexOf(sh) + 1, ven = (t.venues || {})[sh.city], cap = ven ? ven.cap : t.cap;
    const tk = head ? TK.sell(t, ven ? ven.tier : G.baseTierOf(t), cap, G.cityDemand(t, sh.city)) : null;
    const gopts = head ? TK.guestOptions(t, sh) : [];
    let addOpen = false;
    const draw = () => {
      const set = (tn.set || t.setlist).map(song).filter(Boolean), inSet = new Set(set.map(s => s.id));
      const pool = S.songs.filter(s => s.released && !inSet.has(s.id)).sort((a, b) => (played.has(a.id) - played.has(b.id)) || b.q - a.q).slice(0, 18);
      const m = $('modal') || (() => { const d = document.createElement('div'); d.id = 'modal'; d.innerHTML = '<div class="box"></div>'; document.body.appendChild(d); return d; })();
      m.querySelector('.box').innerHTML = `<div class="muted small">${night ? 'Tonight' : G.D.long(sh.date)} · show ${n} of ${t.shows.length} · ${esc(t.name)}</div>
        <h2>${esc(ven ? ven.name : sh.city)}</h2>
        <div class="muted small">${esc(sh.city)}${tk ? ` · about ${G.fmtN(tk.att)} of ${G.fmtN(cap)} tickets sold${tk.vip.sold ? ` · ${tk.vip.sold} VIP` : ''}` : ''}</div>
        ${acts.length ? `<div class="lbl">Costumes${acts[0].real ? ' · from the real tour' : ''}</div>
        ${acts.map((a, i) => `<div class="pact"><b>${i + 1}. ${esc(a.name)}</b><div class="opts">${a.variants.map((v, k) => `<button class="opt pvar${(tn.vars[i] || 0) === k ? ' on' : ''}" data-a="${i}" data-k="${k}"><i class="sw2" style="background:${v.look.topCol}"></i>${esc(v.name)}${seen.has(i + ':' + k) ? '' : ' <span class="pill gold">new</span>'}</button>`).join('')}</div></div>`).join('')}` : ''}
        <div class="lbl">Setlist${tn.set ? ' · changed for this show' : ''}</div>
        <div class="muted small" style="margin-bottom:4px">Changes here are for this show only. The tour's main setlist is in Live → Setlist.</div>
        ${set.map((s, i) => `<div class="srow"><span class="n">${i + 1}</span><span class="t">${esc(s.title)}</span><small>${Math.round(s.q)}</small><button class="btn ghost small pmv" data-s="${s.id}" data-d="-1">↑</button><button class="btn ghost small pmv" data-s="${s.id}" data-d="1">↓</button><button class="btn ghost small pdel" data-s="${s.id}">✕</button></div>`).join('')}
        <div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost small" id="pAdd">${addOpen ? 'Done adding' : '+ Add a song'}</button>${tn.set ? '<button class="btn ghost small" id="pReset">Use the tour setlist</button>' : ''}</div>
        ${addOpen ? `<div class="opts" style="margin-top:6px">${pool.map(s => `<button class="opt padd" data-s="${s.id}">${esc(s.title)} <small>${Math.round(s.q)}</small></button>`).join('') || '<span class="muted small">Nothing else to add.</span>'}</div>` : ''}
        ${slots ? `<div class="lbl">Surprise songs · pick ${slots}</div><div class="muted small" style="margin-bottom:6px">Fans go wild for a song you haven't played on this tour yet.</div>
        <div class="opts">${pool.length ? pool.map(s => `<button class="opt psur${tn.surprise.includes(s.id) ? ' on' : ''}" data-s="${s.id}">${tn.surprise.indexOf(s.id) >= 0 ? (tn.surprise.indexOf(s.id) ? '🎹 ' : '🎸 ') : ''}${esc(s.title)}${played.has(s.id) ? ' <small>played</small>' : ' <span class="pill gold">★</span>'}</button>`).join('') : '<span class="muted small">Every song you have is already in the setlist.</span>'}</div>` : ''}
        ${head ? `<div class="lbl">Special guest</div><div style="display:flex;flex-direction:column;gap:6px">
          <button class="opt pgu${tn.guest === undefined ? ' on' : ''}" data-i="auto" style="text-align:left"><b>Leave it to the tour plan</b><small>${esc(app.CR.GUESTS[t.guests || 0].name)} (Live → Merch & guests)</small></button>
          <button class="opt pgu${tn.guest === 'none' ? ' on' : ''}" data-i="none" style="text-align:left"><b>No guest tonight</b></button>
          ${gopts.map((g, i) => `<button class="opt pgu${tn.guest && tn.guest.n === g.n ? ' on' : ''}" data-i="${i}" style="text-align:left"><b>⭐ ${esc(g.n)}</b>${g.label ? ' <span class="pill ice">your label</span>' : ''}<small>+${g.boost} to the show · ${g.fee ? G.fmtM(g.fee) : 'free'}</small></button>`).join('')}</div>` : ''}
        <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:16px">
          ${night ? `<button class="btn" id="psGo">🎤 Perform the show</button><button class="btn ghost" id="psSim">Simulate tonight</button><button class="btn ghost small" id="psAuto">Simulate the rest of this tour</button>`
            : `<button class="btn" id="paSave">Save this plan</button>${sh.plan ? '<button class="btn ghost" id="paClear">Clear it (manager decides)</button>' : ''}<button class="btn ghost small" id="paX">Cancel</button>`}</div>`;
      const cur = () => (tn.set || t.setlist).slice();
      m.querySelectorAll('.pvar').forEach(b => b.onclick = () => { tn.vars[+b.dataset.a] = +b.dataset.k; draw(); });
      m.querySelectorAll('.psur').forEach(b => b.onclick = () => { const id = b.dataset.s, i = tn.surprise.indexOf(id); if (i >= 0) tn.surprise.splice(i, 1); else { if (tn.surprise.length >= slots) tn.surprise.shift(); tn.surprise.push(id); } draw(); });
      m.querySelectorAll('.pdel').forEach(b => b.onclick = () => { const s = cur(); if (s.length <= 6) return toast('Keep at least 6 songs in the set.', 'bad'); s.splice(s.indexOf(b.dataset.s), 1); tn.set = s; draw(); });
      m.querySelectorAll('.pmv').forEach(b => b.onclick = () => { const s = cur(), i = s.indexOf(b.dataset.s), j = i + +b.dataset.d; if (j < 0 || j >= s.length) return; [s[i], s[j]] = [s[j], s[i]]; tn.set = s; draw(); });
      m.querySelectorAll('.padd').forEach(b => b.onclick = () => { const s = cur(); if (s.length >= 28) return toast('That\'s a long enough show.', 'bad'); s.push(b.dataset.s); tn.surprise = tn.surprise.filter(x => x !== b.dataset.s); tn.set = s; draw(); });
      m.querySelectorAll('.pgu').forEach(b => b.onclick = () => { const k = b.dataset.i; tn.guest = k === 'auto' ? undefined : k === 'none' ? 'none' : gopts[+k]; draw(); });
      if ($('pAdd')) $('pAdd').onclick = () => { addOpen = !addOpen; draw(); };
      if ($('pReset')) $('pReset').onclick = () => { tn.set = null; draw(); };
      if (night) {
        $('psGo').onclick = () => { m.remove(); done('perform'); };
        $('psSim').onclick = () => { m.remove(); done('sim'); };
        $('psAuto').onclick = () => { t.autoRest = true; m.remove(); toast('The rest of the tour will play out on its own. Turn shows back on in Live.'); done('sim'); };
      } else {
        $('paSave').onclick = () => { sh.plan = { vars: tn.vars.slice(), surprise: tn.surprise.slice(), guest: tn.guest, set: tn.set ? tn.set.slice() : null }; SFX.play('good'); toast(`Plan saved for ${sh.city}.`, 'good'); m.remove(); done(); };
        if ($('paClear')) $('paClear').onclick = () => { delete sh.plan; m.remove(); done(); };
        $('paX').onclick = () => { m.remove(); done(); };
      }
    };
    draw();
  });
}
