// The year calendar (Career → Year), the Business panel (Rise only), and the first-time tutorial.
import * as G from './game.js';
import * as AW from './awards.js';
import * as BZ from './business.js';
import { esc, toast, render } from './ui.js';
import * as SFX from './sfx.js';
import { ACTS } from './world.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = e => { e.stopPropagation(); fn(el, e); render(); });
const pad = n => String(n).padStart(2, '0');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ---------- the year at a glance ----------
const KINDS = {
  release: { c: 'var(--gold)', n: 'Release' }, show: { c: 'var(--ice)', n: 'Show' }, due: { c: 'var(--bad)', n: 'Deadline' },
  award: { c: '#c8a8f0', n: 'Award show' }, gig: { c: 'var(--good)', n: 'Gig, festival or shoot' }, story: { c: '#ff8a3a', n: 'Real milestone' },
  work: { c: 'rgba(255,255,255,.32)', n: 'Work day' }, rest: { c: 'rgba(255,255,255,.1)', n: 'Day off' }, holiday: { c: '#e84a5f', n: 'Holiday' },
};
function yearMap(y) {
  const S = G.state(), m = {}, add = (d, k, t) => { if (d && d.startsWith(y + '-')) (m[d] = m[d] || []).push({ k, t }); };
  for (const h of S.history) if (h.d.startsWith(y + '-')) add(h.d, h.a === 'rest' ? 'rest' : h.a === 'show' || h.a === 'opener' ? 'show' : h.a === 'release' ? 'release' : 'work', ACTS[h.a] ? ACTS[h.a].name : null);
  const from = S.date > `${y}-01-01` ? S.date : `${y}-01-01`;
  for (let d = from; d <= `${y}-12-31`; d = G.D.add(d, 1)) {
    const f = G.fixedFor(d);
    if (f) add(d, f.act === 'show' || f.act === 'opener' ? 'show' : f.act === 'release' ? 'release' : f.act === 'ceremony' ? 'award' : 'gig', f.label);
    else { const p = G.planned(d); if (p) add(d, p === 'rest' ? 'rest' : 'work', p === 'rest' ? 'Day off' : (ACTS[p] ? ACTS[p].name : p)); }
  }
  for (const p of S.projects) { if (p.status === 'released') add(p.relDate, 'release', `${p.title} came out`); else if (!p.surprise || S.date >= p.surprise) add(p.release, 'release', `${p.title} release day`); }
  for (const d of G.deadlines()) if (!d.done) add(d.date, 'due', d.label);
  for (const s of AW.SHOWS) if (y >= s.from) add(s.date(y), 'award', s.name);
  for (const t of S.tours) for (const sh of t.shows) add(sh.date, 'show', `${t.name} · ${sh.city}`);
  if (S.mode === 'legend') for (const ev of G.CHAPTERS[S.ch - 1].events) if (ev.title && S.done[ev.id]) add(ev.date, 'story', ev.title);
  add(`${y}-12-25`, 'holiday', 'Christmas'); add(`${y}-01-01`, 'holiday', 'New Year\'s Day');
  return m;
}
const PRI = ['release', 'due', 'award', 'story', 'show', 'gig', 'holiday', 'work', 'rest'];
export function year(body, st) {
  const S = G.state(), y = st.yy || G.D.year(S.date), map = yearMap(y);
  const mo = st.ym == null ? (G.D.year(S.date) === y ? G.D.month(S.date) - 1 : 0) : st.ym;
  let h = `<div class="card"><div class="row sb"><button class="btn ghost small" id="yPrev">‹ ${y - 1}</button><h3>${y}</h3><button class="btn ghost small" id="yNext">${y + 1} ›</button></div>
    <div class="row" style="flex-wrap:wrap;gap:4px 10px;margin-top:6px">${Object.entries(KINDS).map(([k, v]) => `<span class="small"><i class="ydot" style="background:${v.c}"></i>${v.n}</span>`).join('')}</div></div>
    <div class="ygrid">`;
  for (let mi = 0; mi < 12; mi++) {
    const first = `${y}-${pad(mi + 1)}-01`, off = (G.D.dow(first) + 6) % 7, days = new Date(y, mi + 1, 0).getDate();
    h += `<button class="ymon${mi === mo ? ' on' : ''}" data-m="${mi}"><b>${MONTHS[mi].slice(0, 3)}</b><div class="ycal">${'<i></i>'.repeat(off)}`;
    for (let d = 1; d <= days; d++) {
      const ds = `${y}-${pad(mi + 1)}-${pad(d)}`, ev = map[ds] || [], top = PRI.find(k => ev.some(e => e.k === k));
      h += `<i style="${top ? `background:${KINDS[top].c}` : ''}${ds === S.date ? ';outline:2px solid #fff' : ''}"></i>`;
    }
    h += '</div></button>';
  }
  h += '</div>';
  const big = e => e.k !== 'work' && e.k !== 'rest';
  const list = Object.entries(map).filter(([d]) => d.slice(5, 7) === pad(mo + 1)).sort(([a], [b]) => a < b ? -1 : 1).map(([d, ev]) => [d, ev.filter(big)]).filter(([, ev]) => ev.length);
  h += `<div class="card"><h3>${MONTHS[mo]} ${y}</h3>${list.length ? list.map(([d, ev]) => ev.map(e => `<div class="kv small"><span><i class="ydot" style="background:${KINDS[e.k].c}"></i>${esc(e.t || KINDS[e.k].n)}</span><b>${G.D.fmt(d)}</b></div>`).join('')).join('') : '<div class="muted small">Nothing big this month.</div>'}</div>`;
  body.innerHTML = h;
  $('yPrev').onclick = () => { st.yy = y - 1; st.ym = 0; render(); };
  $('yNext').onclick = () => { st.yy = y + 1; st.ym = 0; render(); };
  on('.ymon', el => { st.ym = +el.dataset.m; });
}

// ---------- business (Rise only) ----------
export function business(body, st) {
  const S = G.state(), b = BZ.biz();
  const tabsEl = $('pTabs'), tab = st.bt || 'label';
  tabsEl.innerHTML = [['label', 'Your label'], ['deals', 'Endorsements'], ['lines', 'Products']].map(([k, n]) => `<button class="tab${tab === k ? ' on' : ''}" data-k="${k}">${n}</button>`).join('');
  tabsEl.querySelectorAll('.tab').forEach(x => x.onclick = () => { st.bt = x.dataset.k; render(); });
  const inc = BZ.weeklyIncome();
  let h = `<div class="card"><div class="kv"><span>Business income</span><b style="color:var(--good)">${G.fmtM(inc.label + inc.deals)}/week</b></div><div class="muted small">Plus product sales. Money in the bank: ${G.fmtM(S.money)}.</div></div>`;
  if (tab === 'label') {
    if (!S.ownLabel) {
      h += `<div class="card"><h3>Start your own label</h3><div class="muted small">Keep far more of every stream, set your own release dates, and sign new artists. ${S.label ? `You're signed to ${esc(S.label.name)} until your deal ends.` : G.fans() < BZ.LABEL_MIN ? `You need ${G.fmtN(BZ.LABEL_MIN)} fans first (you have ${G.fmtN(G.fans())}).` : `It costs ${G.fmtM(BZ.labelCost())} to set up.`}</div>
        ${BZ.canStartLabel() ? `<input id="lbName" class="inp" style="width:100%;margin-top:8px" maxlength="32" value="${esc(S.name.split(' ')[0])} Records"><button class="btn" id="lbGo" style="width:100%;margin-top:8px">Start it · ${G.fmtM(BZ.labelCost())}</button>` : ''}</div>`;
    } else {
      h += `<div class="card"><div class="row sb"><h3>${esc(S.ownLabel.name)}</h3><span class="muted small">since ${G.D.year(S.ownLabel.since)}</span></div><div class="muted small">Your artists earn the label money every week. Some break out with hits. They can open your tours for free.</div></div>`;
      if (b.roster.length) h += `<div class="card"><h3>Roster · ${b.roster.length}/6</h3>${b.roster.map((a, i) => `<div class="kv"><span><b>${esc(a.n)}</b> <span class="muted small">${esc(a.g)} · ${esc(BZ.POT[a.pot])}</span><br><span class="small muted">${G.fmtN(a.fans)} fans · earned ${G.fmtM(a.earned)}${a.hits ? ` · ${a.hits} hit${a.hits > 1 ? 's' : ''}, best No. ${a.best}` : ''}</span></span><button class="btn ghost small bdrop" data-i="${i}">Drop</button></div>`).join('')}</div>`;
      if (b.roster.length < 6) h += `<div class="card"><h3>Looking for a deal</h3><div class="muted small" style="margin-bottom:6px">New names every week.</div><div style="display:flex;flex-direction:column;gap:6px">${BZ.prospects().map((x, i) => `<button class="opt bsign" data-i="${i}" style="text-align:left"><b>${esc(x.n)}</b> <span class="pill">${esc(BZ.POT[x.pot])}</span><small>${esc(x.g)} · ${G.fmtN(x.fans)} fans · ${G.fmtM(x.adv)} advance</small></button>`).join('')}</div></div>`;
    }
  } else if (tab === 'deals') {
    h += `<div class="card"><h3>Your deals · ${b.deals.length}/${BZ.MAX_DEALS}</h3>${b.deals.length ? b.deals.map((d, i) => `<div class="kv"><span><b>${esc(d.brand)}</b> <span class="muted small">${esc(d.cat)}</span><br><span class="small muted">${G.fmtM(d.wk)}/week until ${G.D.fmt(d.until)} · earned ${G.fmtM(d.earned)}</span></span><button class="btn ghost small bend" data-i="${i}">End</button></div>`).join('') : '<div class="muted small">No deals yet.</div>'}
      <div class="muted small" style="margin-top:6px">A deal pays every week. Now and then there's a shoot day that tires you out. One brand per category. Ending early costs 8 weeks of pay.</div></div>`;
    if (G.fans() < BZ.DEAL_MIN) h += `<div class="card muted small">Brands start calling at ${G.fmtN(BZ.DEAL_MIN)} fans.</div>`;
    else if (b.deals.length < BZ.MAX_DEALS) h += `<div class="card"><h3>Offers</h3><div style="display:flex;flex-direction:column;gap:6px">${BZ.dealOffers().map((o, i) => `<button class="opt bdeal" data-i="${i}" style="text-align:left"><b>${esc(o.brand)}</b> <span class="pill">${esc(o.cat)}</span><small>${o.yrs} year${o.yrs > 1 ? 's' : ''} · ${G.fmtM(o.sign)} to sign · ${G.fmtM(o.wk)}/week</small></button>`).join('')}</div></div>`;
  } else {
    if (b.lines.length) h += `<div class="card"><h3>Your products</h3>${b.lines.map(l => `<div class="kv"><span><b>${esc(l.name)}</b> <span class="muted small">${esc(l.kname)}</span><br><span class="small muted">${l.live ? `${G.fmtN(l.units)} sold · ${G.fmtM(l.earned)}` : `launches ${G.D.fmt(l.launch)}`}</span></span></div>`).join('')}</div>`;
    if (G.fans() < BZ.LINE_MIN) h += `<div class="card muted small">You can launch your own products at ${G.fmtN(BZ.LINE_MIN)} fans (you have ${G.fmtN(G.fans())}).</div>`;
    else h += `<div class="card"><h3>Launch something</h3><div class="muted small" style="margin-bottom:6px">A big launch week, then sales that fade over the months. More hype means a bigger launch. One of each kind every 18 months.</div>
      <input id="lnName" class="inp" style="width:100%;margin-bottom:8px" maxlength="32" placeholder="Name it (or leave blank)">
      <div style="display:flex;flex-direction:column;gap:6px">${BZ.lineKinds().map((k, i) => `<button class="opt bline" data-i="${i}" style="text-align:left" ${BZ.canLaunch(k) ? '' : 'disabled'}><b>${esc(k.name)}</b><small>${BZ.canLaunch(k) ? `${G.fmtM(BZ.lineCost(k))} · out in 12 weeks · e.g. "${esc(BZ.suggestName(k))}"` : 'You launched one recently'}</small></button>`).join('')}</div></div>`;
  }
  body.innerHTML = h;
  if ($('lbGo')) $('lbGo').onclick = () => { const r = BZ.startLabel($('lbName').value.trim()); if (r === 'money') return toast('Not enough money yet.', 'bad'); SFX.play('fanfare'); toast(`${S.ownLabel.name} is open for business.`, 'good'); render(); };
  on('.bsign', el => { const x = BZ.prospects()[+el.dataset.i], r = BZ.sign(x); if (r === 'money') toast('Not enough money for that advance.', 'bad'); else if (r === 'ok') toast(`${x.n} signs to ${S.ownLabel.name}.`, 'good'); });
  on('.bdrop', el => { const a = BZ.drop(+el.dataset.i); if (a) toast(`${a.n} is off the label.`); });
  on('.bdeal', el => { const o = BZ.dealOffers()[+el.dataset.i], r = BZ.takeDeal(o); if (r === 'ok') { SFX.play('good'); toast(`Signed with ${o.brand}. +${G.fmtM(o.sign)}`, 'good'); } });
  on('.bend', el => { const d = BZ.endDeal(+el.dataset.i); if (d) toast(`The ${d.brand} deal is over.`); });
  on('.bline', el => { const k = BZ.lineKinds()[+el.dataset.i], n = ($('lnName') || {}).value || '', r = BZ.launch(k, n.trim()); if (r === 'money') toast('Not enough money for that launch.', 'bad'); else if (r === 'wait') toast('You launched one of those recently.', 'bad'); else toast(`${BZ.biz().lines[0].name} launches ${G.D.fmt(r)}.`, 'good'); });
}

// ---------- first-time tutorial ----------
const TUT = [
  { sel: '#stats', t: 'Your career at a glance', b: 'Fans, money and score. The little arrow is how your fans moved this week.' },
  { sel: '#dl', t: 'Your next deadline', b: 'Albums, singles and tours all have due dates. Tap this to jump to what needs doing.' },
  { sel: '.tile[data-p=week]', t: 'Plan your week', b: 'Choose what you do each day: write, record, mix, rehearse, promote or rest. Rest matters: working nonstop burns you out.' },
  { sel: '.tile[data-p=studio]', t: 'The studio', b: 'Every song is yours: write it, record it, mix it. Then plan the rollout and release it.' },
  { sel: '#playRow', t: 'Play', b: 'Play a day, a week, or skip ahead to the next big moment. The game stops for anything that needs you.' },
  { sel: '.tile[data-p=career]', t: 'Calendar and more', b: 'Career has your year calendar, fans, deadlines and trophies. Charts, Live and Phone are next to it. Have fun!' },
];
export function tutorialSeen() { try { return localStorage.getItem('legends-tut') === '1'; } catch (e) { return true; } }
export function tutorial(force) {
  if (!force && tutorialSeen()) return Promise.resolve();
  try { localStorage.setItem('legends-tut', '1'); } catch (e) { /* ignore */ }
  return new Promise(res => {
    let i = 0;
    const ov = document.createElement('div'); ov.id = 'tut'; document.body.appendChild(ov);
    const end = () => { ov.remove(); res(); };
    const draw = () => {
      const s = TUT[i], target = document.querySelector(s.sel), r = target ? target.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight / 2 - 30, width: 120, height: 60 };
      const below = r.top + r.height / 2 < innerHeight / 2;
      ov.innerHTML = `<div class="tutHole" style="left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px"></div>
        <div class="tutBox" style="${below ? `top:${Math.min(innerHeight - 190, r.bottom + 14)}px` : `bottom:${Math.min(innerHeight - 190, innerHeight - r.top + 14)}px`}">
        <div class="muted small">${i + 1} of ${TUT.length}</div><h3>${esc(s.t)}</h3><div class="small">${esc(s.b)}</div>
        <div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost small" id="tutX">Skip</button><button class="btn small" id="tutN" style="flex:1">${i === TUT.length - 1 ? 'Got it' : 'Next'}</button></div></div>`;
      $('tutX').onclick = end; $('tutN').onclick = () => { i++; if (i >= TUT.length) end(); else draw(); };
    };
    draw();
  });
}
