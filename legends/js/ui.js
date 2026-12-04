// HUD and the right-hand panels (Option B layout).
import * as G from './game.js';
import { ACTS, apps, genreName } from './world.js';
import * as SFX from './sfx.js';
import { VERSION } from './version.js';
import { SKINS, HAIR_STYLES, TOPS, BOTTOMS, SHOES, HATS } from './avatar.js';

const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let app, panel = null, panelState = {};
export function init(a) {
  app = a;
  document.addEventListener('click', e => { if (e.target.closest('button')) SFX.play('click'); }, true);
}

// In-game replacement for confirm() and prompt(), which embedded viewers can block. Resolves true/false, or the typed text (null on cancel).
export function ask(msg, o = {}) {
  return new Promise(res => {
    const old = document.getElementById('ask'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'ask';
    d.innerHTML = `<div class="box" role="dialog" aria-modal="true"><p>${esc(msg)}</p>${o.input != null ? `<input id="askIn" maxlength="60" value="${esc(o.input)}">` : ''}<div class="row"><button class="btn ghost" id="askNo">${esc(o.no || 'Cancel')}</button><button class="btn" id="askYes">${esc(o.yes || 'OK')}</button></div></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('#askIn');
    const done = v => { d.remove(); res(v); };
    d.querySelector('#askNo').onclick = () => done(o.input != null ? null : false);
    d.querySelector('#askYes').onclick = () => done(o.input != null ? inp.value : true);
    d.onclick = e => { if (e.target === d) done(o.input != null ? null : false); };
    if (inp) { inp.focus(); inp.select(); inp.onkeydown = e => { if (e.key === 'Enter') done(inp.value); }; } else d.querySelector('#askYes').focus();
  });
}
export function toast(msg, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg;
  if (kind === 'good') SFX.play('good'); else if (kind === 'bad') SFX.play('bad');
  $('toasts').appendChild(t); setTimeout(() => { t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(() => t.remove(), 400); }, 3200);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
}
let nowLabel = '';
export function setNow(label, text) {
  if (label !== null) nowLabel = label;
  $('now').innerHTML = `<div class="k">${esc(nowLabel)}</div><div>${esc(text || ACTS[(G.state() && G.dayInfo().act)]?.desc || '')}</div>`;
}
export function showHUD(on) { $('hud').classList.toggle('hidden', !on); }

// ---------- HUD ----------
// A color grade by decade, so a 1967 TV studio does not look like a 2025 one.
export function eraFilter(y) {
  return y < 1975 ? 'sepia(.38) saturate(.8) contrast(.94) brightness(1.03)' : y < 1985 ? 'sepia(.12) saturate(1.12) contrast(1.03)'
    : y < 1995 ? 'saturate(1.3) contrast(1.06) hue-rotate(5deg)' : y < 2005 ? 'saturate(.92) contrast(1.06) brightness(1.02)' : 'none';
}
export function render() {
  const S = G.state(); if (!S) return;
  const y = G.D.year(S.date), ap = apps(y);
  { if (app && app.stage) app.stage.era = y; const cv = $('c'), f = eraFilter(y); if (cv && cv.style.filter !== f) cv.style.filter = f; document.body.dataset.era = y < 1975 ? '60s' : y < 1985 ? '70s' : y < 1995 ? '80s' : y < 2005 ? '90s' : 'now'; }
  const ch = S.mode === 'legend' ? G.CHAPTERS[S.ch - 1] : null;
  $('chapChip').innerHTML = ch ? `Ch. ${ch.n} · <b>${esc(ch.title)}</b>` : `<b>${S.slot === 'encore' ? 'Encore' : 'Rise'}</b> · ${esc(S.name)}${S.hof ? ' ★' : ''}`;
  $('eraChip').innerHTML = S.mode === 'legend' ? esc(S.name) : esc(S.label ? S.label.name : 'Independent');
  $('date').textContent = G.D.long(S.date);
  const hf = S.mode === 'legend' ? G.histFans() : 0;
  $('stats').innerHTML = [
    ['Fans', G.fmtN(G.fans()) + fanTrend(S)],
    ['Money', G.fmtM(S.money)],
    ['Score', Math.round(S.score)],
    ['Energy', `${Math.round(S.energy)}<div class="bar"><i style="width:${S.energy}%;background:${S.energy < 30 ? 'var(--bad)' : 'var(--ice)'}"></i></div>`],
    ['Hype', `${Math.round(S.hype)}<div class="bar"><i style="width:${S.hype}%;background:var(--gold)"></i></div>`],
  ].map(([k, v]) => `<div class="stat">${k}<b>${v}</b></div>`).join('');
  const d = G.nextDeadline();
  const dl = $('dl');
  if (d) {
    const late = d.days < 0, b = G.behind(d);
    const cls = late || (b && b > d.days) ? 'red' : d.days < 14 && !d.done ? 'amber' : '';
    dl.className = 'chip ' + cls;
    dl.innerHTML = `<div><div class="t">${late ? 'Late' : 'Next deadline'} · ${G.D.fmt(d.date)} · ${late ? -d.days + ' days late' : d.days + ' days'}</div><b>${esc(d.label)}</b> <span class="muted">· ${esc(d.prog)}${d.done ? ' ✓' : ''}${b && !d.done ? ` · ~${b} work days needed` : ''}</span></div>`;
    dl.onclick = () => openPanel(d.kind === 'masters' || d.kind === 'single' ? 'studio' : d.kind === 'rehearse' || d.kind === 'tourplan' || d.kind === 'venues' ? 'live' : 'career');
  } else { dl.className = 'chip'; dl.innerHTML = '<b>No deadlines right now</b>'; dl.onclick = null; }
  // ticker
  const tk = S.news.slice(0, 6).map(n => `<em>${G.D.fmt(n.d)}</em>${esc(n.t)}`).join('');
  if ($('tickText').dataset.k !== tk) { $('tickText').innerHTML = tk || '<em>NEWS</em>Your story starts here'; $('tickText').dataset.k = tk; }
  if (!$('now').textContent.trim()) setNow(G.dayInfo().label, '');
  renderMenu();
  if (panel) renderPanel();
}
function renderMenu() {
  const S = G.state(), y = G.D.year(S.date);
  const unread = S.mail.filter(m => !m.read).length;
  const op = G.openProjects()[0], pr = op && G.projProgress(op);
  const t = G.nextTour();
  const wkIdx = (G.D.dow(S.date) + 6) % 7;
  const today = G.dayInfo();
  if (!panel) {
    $('menu').innerHTML = [
      tile('week', 'This week', 'Week', `${today.fixed ? '★ ' : ''}Today: ${esc(today.label)}${G.opportunities().length ? ' · ' + G.opportunities().length + ' new opportunit' + (G.opportunities().length > 1 ? 'ies' : 'y') : ''}`, true, G.opportunities().length),
      tile('studio', 'Write · record · mix', 'Studio', op ? `${esc(op.title)}: ${pr.w}/${pr.n} written, ${pr.m} mixed` : 'No open projects'),
      tile('live', 'Tours & shows', 'Live', t ? `${esc(t.name)} · ${G.D.fmt(t.open)}` : 'No tour booked'),
      tile('charts', 'Billboard & streaming', 'Charts', (() => { const e = app.U5 && G.state().cs ? app.U5.topLine() : ''; return e || 'Hot 100, Billboard 200 and more'; })()),
      tile('career', 'Calendar & score', 'Career', `Score ${Math.round(S.score)}${S.trophies.length ? ' · ' + S.trophies.length + ' 🏆' : ''}`),
      tile('phone', apps(y).phone === 'flip' ? 'Flip phone' : apps(y).phone === 'desk' ? 'Front desk' : 'Phone', apps(y).phone === 'desk' ? 'Office' : 'Phone', `${unread ? unread + ' unread · ' : ''}${apps(y).social}, Mail, ${apps(y).stream}`, false, unread),
      tile('you', 'Skills, team & look', 'You', `Write ${Math.round(S.skills.write)} · Vocals ${Math.round(S.skills.vocal)}`),
      ...(S.mode === 'rise' ? [tile('biz', 'Label · deals · products', 'Business', S.ownLabel ? `${esc(S.ownLabel.name)} · ${(S.biz && S.biz.roster.length) || 0} artists` : `${(S.biz && S.biz.deals.length) || 0} deals`)] : []),
    ].join('');
    $('menu').querySelectorAll('.tile').forEach(el => el.onclick = () => el.dataset.p === 'phone' ? app.U2.openPhone() : openPanel(el.dataset.p));
  }
  $('playRow').innerHTML = app.busy
    ? `<button class="btn red" id="bStop">■ Stop</button>`
    : `<button class="btn ghost" id="bDay">Play day</button><button class="btn" id="bWeek">▶ Play week</button><button class="btn ghost" id="bDl" title="Auto-plan and fast-forward to the next deadline or event">⏩ Skip ahead</button>`;
  if (app.busy) $('bStop').onclick = () => app.stop();
  else { $('bDay').onclick = () => { closePanel(); app.play('day'); }; $('bWeek').onclick = () => { closePanel(); app.play('week'); }; $('bDl').onclick = () => { closePanel(); app.play('deadline'); }; }
}
// Keep the "now" card just above the menu, however tall the menu ends up.
{ const side = document.getElementById('side'); if (side && window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--sideH', side.offsetHeight + 'px')).observe(side); }
// The week's fan change next to the fan count: 🔥 while a viral moment lasts.
function fanTrend(S) {
  if (S.fanWk == null) return '';
  const p = S.fanWk * 100, up = p >= 0, v = S.viral && S.viral.left >= 0 && S.viral.wk;
  if (Math.abs(p) < .05 && !v) return ` <span class="small" style="color:var(--dim)">±0%</span>`;
  return ` <span class="small" style="color:${up ? 'var(--good)' : 'var(--bad)'}">${v ? '🔥' : up ? '▲' : '▼'}${Math.abs(p) >= 10 ? Math.round(Math.abs(p)) : Math.abs(p).toFixed(1)}%</span>`;
}
const tile = (p, ti, tn, ts, big, badge) => `<button class="tile${big ? ' big' : ''}" data-p="${p}">${badge ? `<span class="badge">${badge}</span>` : ''}<div class="ti">${ti}</div><div class="tn">${tn}</div><div class="ts">${ts}</div></button>`;

// ---------- panels ----------
export function openPanel(name, st = {}) {
  panel = name; panelState = st;
  $('menu').innerHTML = '<div id="panel"><header><button class="back" id="pBack">‹</button><h2 id="pTitle"></h2><span id="pExtra"></span></header><div class="tabs" id="pTabs"></div><div class="body" id="pBody"></div></div>';
  $('menu').style.display = 'block'; $('menu').style.position = 'relative'; $('side').classList.add('open');
  $('pBack').onclick = closePanel;
  renderPanel();
}
export function closePanel() { panel = null; $('menu').style.display = ''; $('menu').style.position = ''; $('side').classList.remove('open'); renderMenu(); }
function tabs(list, key) {
  if (!list.some(([k]) => k === panelState[key])) panelState[key] = list[0][0];
  $('pTabs').innerHTML = list.map(([k, n]) => `<button class="tab${panelState[key] === k ? ' on' : ''}" data-k="${k}">${n}</button>`).join('');
  $('pTabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { panelState[key] = b.dataset.k; renderPanel(); });
  return panelState[key];
}
function renderPanel() {
  const body = $('pBody'); if (!body) return;
  const keep = body.scrollTop;
  $('pTabs').innerHTML = ''; $('pExtra').innerHTML = '';
  ({ week: pWeek, studio: pStudio, live: pLive, career: pCareer, you: pYou, charts: b => app.U5.panel(b), biz: b => { $('pTitle').textContent = 'Business'; app.U8.business(b, panelState); } }[panel] || (() => { }))(body);
  body.scrollTop = keep;
}
const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = e => { e.stopPropagation(); fn(el, e); render(); });

// Week planner
function pWeek(body) {
  const S = G.state();
  $('pTitle').textContent = 'This week';
  const nOpp = G.opportunities().length;
  if (tabs([['plan', 'Plan'], ['opp', `Opportunities${nOpp ? ' (' + nOpp + ')' : ''}`]], 'wt') === 'opp') return pOpps(body);
  const base = G.D.monday(S.date), off = panelState.off || 0, mon = G.D.add(base, off * 7);
  $('pExtra').innerHTML = `<button class="btn ghost small" id="wPrev">‹</button> <button class="btn ghost small" id="wNext">›</button>`;
  const sel = panelState.sel || S.date;
  let h = `<div class="muted" style="margin-bottom:8px">Week of ${G.D.fmt(mon, { month: 'long', day: 'numeric', year: 'numeric' })}. Tap a day, then pick what you do. Starred days are fixed by your calendar.</div><div class="week">`;
  for (let i = 0; i < 7; i++) {
    const d = G.D.add(mon, i), f = G.fixedFor(d), p = G.planned(d), A = f ? null : ACTS[p || 'rest'];
    const past = d < S.date;
    h += `<button class="day${f ? ' fixed' : ''}${d === S.date ? ' today' : ''}${past ? ' past' : ''}${d === sel ? ' on' : ''}" data-d="${d}" style="${d === sel ? 'border-color:var(--ice)' : ''}">
      <span class="dn">${['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i]}</span><span class="dd">${+d.slice(8)}</span>
      <span class="ic">${f ? '★' : A.icon}</span><span class="an">${esc(f ? f.label : p ? A.name : 'Rest')}</span></button>`;
  }
  h += '</div>';
  const f = G.fixedFor(sel);
  if (sel < S.date) h += `<div class="card muted" style="margin-top:10px">That day has passed.</div>`;
  else if (f) h += `<div class="card" style="margin-top:10px"><h3>★ ${esc(f.label)}</h3><div class="muted">This day is fixed. It happens on its real date.</div></div>`;
  else {
    const cur = G.planned(sel) || 'rest';
    h += `<div class="acts">` + Object.entries(ACTS).filter(([k]) => S.mode === 'rise' || k !== 'gig' || true).map(([k, a]) =>
      `<button class="act${cur === k ? ' on' : ''}" data-a="${k}"><span class="ic">${a.icon}</span><b>${a.name}</b><span>${a.desc}${a.cost ? ' · ' + G.fmtM(a.cost) : ''} · ${a.energy > 0 ? '+' : ''}${a.energy} energy</span></button>`).join('') + '</div>';
  }
  h += `<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn small" id="wAuto">Auto-plan this week</button><button class="btn ghost small" id="wCopy">Copy to next week</button><button class="btn ghost small" id="wClear">Clear</button></div>`;
  // energy forecast
  let e = S.energy, fc = [];
  for (let i = 0; i < 7; i++) { const d = G.D.add(mon, i); if (d < S.date) continue; const fx = G.fixedFor(d); const a = fx ? null : ACTS[G.planned(d) || 'rest']; e = Math.max(0, Math.min(100, e + (a ? a.energy : -20) + 7)); fc.push(e); }
  if (fc.length) h += `<div class="muted small" style="margin-top:10px">Energy forecast: ${fc.map(x => `<b style="color:${x < 25 ? 'var(--bad)' : 'var(--ink)'}">${Math.round(x)}</b>`).join(' → ')}${Math.min(...fc) < 20 ? ' · <span style="color:var(--bad)">add a rest day</span>' : ''}</div>`;
  body.innerHTML = h;
  on('.day', el => { panelState.sel = el.dataset.d; });
  on('.act', el => { if (sel >= S.date && !G.fixedFor(sel)) { G.setPlan(sel, el.dataset.a); const nx = G.D.add(sel, 1); if (nx < G.D.add(mon, 7)) panelState.sel = nx; } });
  $('wAuto').onclick = () => { G.autoPlanWeek(mon); render(); };
  $('wClear').onclick = () => { for (let i = 0; i < 7; i++) G.setPlan(G.D.add(mon, i), null); render(); };
  $('wCopy').onclick = () => { for (let i = 0; i < 7; i++) { const d = G.D.add(mon, i), n = G.D.add(d, 7); if (!G.fixedFor(n) && G.planned(d)) G.setPlan(n, G.planned(d)); } panelState.off = off + 1; render(); };
  $('wPrev').onclick = () => { panelState.off = Math.max(0, off - 1); panelState.sel = G.D.add(base, panelState.off * 7); render(); };
  $('wNext').onclick = () => { panelState.off = off + 1; panelState.sel = G.D.add(base, panelState.off * 7); render(); };
}

// Optional things to do between deadlines. Booked ones take a day on your calendar.
function pOpps(body) {
  const S = G.state(), list = G.opportunities();
  const d = G.nextDeadline();
  let h = `<div class="muted" style="margin-bottom:8px">Side gigs, invitations and decisions that come up between deadlines. Most can go great, fine or badly. They expire, so don't wait too long.${d && d.days > 0 ? ` Next deadline in ${d.days} days.` : ''}</div>`;
  if (!list.length) h += `<div class="card muted">Nothing right now. New opportunities arrive most weeks, more often when your next deadline is far away.</div>`;
  for (const o of list) {
    const day = o.book ? G.oppDate(o) : null;
    h += `<div class="card opp"><div class="row sb"><h3>${esc(o.title)}</h3><span class="pill warn">${G.D.diff(S.date, o.exp)} DAYS LEFT</span></div>
      <div class="muted" style="margin:4px 0 10px">${esc(o.body)}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap">${o.choices.map((c, i) => `<button class="btn small${i ? ' ghost' : ''} oppc" data-o="${o.id}" data-i="${i}" ${o.book && i === 0 && !day ? 'disabled' : ''}>${esc(c)}${o.book && i === 0 ? (day ? ` · ${G.D.fmt(day)}` : ' · no free day') : ''}</button>`).join('')}
      ${o.book ? `<button class="btn small ghost oppx" data-o="${o.id}">Pass</button>` : ''}</div>
      ${o.book ? `<div class="muted small" style="margin-top:6px">Takes a whole day. It replaces whatever you planned that day.</div>` : ''}</div>`;
  }
  const past = (S.gigs || []).filter(g => g.kind === 'side' && !g.done);
  if (past.length) h += `<div class="lbl muted small" style="margin-top:12px">Booked</div>` + past.map(g => `<div class="card row sb"><b>${esc(g.label)}</b><span class="muted small">${G.D.fmt(g.date)}</span></div>`).join('');
  body.innerHTML = h;
  on('.oppc', el => { const o = list.find(x => x.id === el.dataset.o); if (!o) return; const r = G.takeOpp(o, +el.dataset.i); toast(r.msg, r.good ? 'good' : r.bad ? 'bad' : ''); });
  on('.oppx', el => { const o = list.find(x => x.id === el.dataset.o); if (o) { o.done = true; o.result = 'Passed'; } });
}

// Studio
function pStudio(body) {
  const S = G.state();
  $('pTitle').textContent = 'Studio';
  const tab = tabs([['proj', 'Projects'], ['cat', 'Catalog'], ...(S.mode === 'rise' ? [['new', 'New release']] : [])], 'st');
  let h = '';
  if (tab === 'proj') {
    const ps = S.projects.filter(p => p.status === 'open' && (!p.surprise || S.date >= p.surprise));
    if (!ps.length) h += `<div class="card muted">No open projects. ${S.mode === 'rise' ? 'Start one in New release.' : 'Your next deadlines will show up here.'}</div>`;
    const rule = S.mode === 'legend' && G.CHAPTERS[S.ch - 1].rule;
    if (rule) h += `<div class="card" style="border-color:rgba(243,198,79,.5)"><b style="color:var(--gold)">Era rule</b> <span class="muted">${esc(rule.text)}</span></div>`;
    for (const p of ps) {
      const pr = G.projProgress(p), dl = G.deadlines().find(d => d.id === 'm_' + p.id), b = G.behind(dl || { kind: '' }), days = G.D.diff(S.date, p.due);
      const prod = G.producerFor(p);
      h += `<div class="card"><div class="row sb"><h3>${esc(p.title)}</h3><span class="pill ${days < 0 ? 'bad' : b > days ? 'warn' : 'ice'}">${p.type === 'rerecord' ? 'Re-record' : p.type.toUpperCase()}</span></div>
        <div class="muted small">Masters due <b>${G.D.fmt(p.due)}</b> (${days >= 0 ? days + ' days' : -days + ' days late'}) · Release <b>${G.D.fmt(p.release)}</b>${p.real ? ` · Real first week: ${G.fmtN(p.real)}` : ''}</div>
        <div class="prog three"><i><b style="width:${pr.w / pr.n * 100}%"></b></i><i><b style="width:${pr.r / pr.n * 100}%;background:#b07cff"></b></i><i><b style="width:${pr.m / pr.n * 100}%;background:var(--good)"></b></i></div>
        <div class="row sb small muted"><span>Written ${pr.w}/${pr.n}</span><span>Recorded ${pr.r}/${pr.n}</span><span>Mixed ${pr.m}/${pr.n}</span><span>Avg quality <b style="color:var(--ink)">${Math.round(pr.q)}</b></span></div>
        ${b ? `<div class="small" style="margin-top:6px;color:${b > days ? 'var(--bad)' : 'var(--dim)'}">About ${b} studio days of work left${b > days ? ' — you will miss this unless you change something.' : '.'}</div>` : ''}
        ${(() => { const f = G.forecast(p), g = G.projGenre(p), gm = G.genreMult(p); return `<div class="fcast"><div class="row sb"><b>Forecast</b><span class="muted small">${Math.round(f.done * 100)}% finished · ${f.done < .5 ? 'rough guess' : f.done < .9 ? 'getting clearer' : 'confident'}</span></div>
          <div class="stats3"><div><b>${G.fmtN(f.lo)}–${G.fmtN(f.hi)}</b><small>first-week units</small></div><div><b class="${f.profit >= 0 ? 'pos' : 'neg'}">${G.fmtM(f.profit)}</b><small>first-year profit</small></div><div><b>+${G.fmtN(f.fans)}</b><small>new fans</small></div></div>
          <div class="muted small">${esc(f.outlook)}</div>
          <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn ghost small gen" data-p="${p.id}">Genre: ${esc(genreName(g))} ${gm > 1.02 ? '▲' : gm < .98 ? '▼' : ''}</button>
          ${p.type !== 'single' ? `<button class="btn ghost small roll" data-p="${p.id}">${p.rollout ? 'Rollout: ' + esc(G.ROLL_STYLES[p.rollout.style].name) : 'Plan the rollout'}</button>` : ''}
          ${p.type !== 'single' ? `<button class="btn ghost small edn" data-p="${p.id}">Editions: ${esc(app.EX.editionOf(p).name)}</button>` : ''}
          <button class="btn ghost small fcd" data-p="${p.id}">Full forecast</button></div></div>`; })()}
        <div class="lbl muted small" style="margin-top:8px">Producer</div>
        <div class="opts">${G.availableProducers().map(x => `<button class="opt prod${p.producer === x.id ? ' on' : ''}" data-p="${p.id}" data-x="${x.id}">${esc(x.name)}<small>${x.cost ? G.fmtM(x.cost * (S.mode === 'legend' ? 1 + (S.ch - 1) * .5 : 1)) + ' · ' : ''}+${x.q} mix quality · ${x.speed}x speed</small></button>`).join('')}</div>
        <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">
          <button class="btn ghost small focus" data-p="${p.id}">${S.focus === p.id ? '★ Focused' : 'Focus this project'}</button>
          ${b > days && pr.n - p.cut > Math.ceil(p.songsN * .7) ? `<button class="btn ghost small cut" data-p="${p.id}">Cut 1 song (−quality)</button>` : ''}
          ${S.mode === 'legend' && days < 21 && b > days ? `<button class="btn ghost small push" data-p="${p.id}">Ask to push release 2 weeks (−60, −6% fans)</button>` : ''}
        </div>
        <details style="margin-top:8px" ${panelState['tl_' + p.id] === false ? '' : 'open'} data-tl="${p.id}"><summary class="muted small">Tracklist · tap ✎ to name a song, Write next to choose what you write</summary>${G.projSongs(p).filter(s => !s.cut).map(songRow).join('')}</details></div>`;
    }
  } else if (tab === 'cat') {
    const rel = S.songs.filter(s => s.released).sort((a, b) => (b.streams || 0) + (b.sold || 0) * 150 - (a.streams || 0) - (a.sold || 0) * 150);
    const done = S.projects.filter(p => p.status === 'released');
    const sum = k => rel.reduce((a, x) => a + (x[k] || 0), 0);
    const tot = { sold: sum('sold') + done.reduce((a, p) => a + (p.fwSold || 0), 0), streams: sum('streams'), views: sum('views') };
    h += `<div class="card"><h3>Career numbers</h3><div class="stats3"><div><b>${G.fmtN(tot.sold)}</b><span>copies sold</span></div><div><b>${G.fmtN(tot.streams)}</b><span>streams</span></div><div><b>${G.fmtN(tot.views)}</b><span>video views</span></div></div>
      <div class="muted small" style="margin-top:6px">${rel.filter(x => x.cert).length} certified songs · ${S.songs.filter(x => x.peak === 1).length} No. 1s · ${S.songs.filter(x => x.peak && x.peak <= 10).length} top 10s</div></div>`;
    h += done.map(p => `<div class="card"><div class="row sb"><h3>${esc(p.title)}</h3><span>${p.cert ? `<span class="pill gold">${p.cert}</span> ` : ''}<span class="pill good">${p.rating}/100</span></span></div>
      <div class="muted small">Released ${G.D.fmt(p.relDate, { month: 'short', day: 'numeric', year: 'numeric' })} · First week ${G.fmtN(p.firstWeek)}${p.real ? ` vs real ${G.fmtN(p.real)}` : ''}${p.units ? ` · ${G.fmtN(p.units)} units so far` : ''}</div>
      ${p.fwSold != null ? `<div class="muted small">First week: ${G.fmtN(p.fwSold)} sold${p.fwStreams ? ` · ${G.fmtN(p.fwStreams)} streams` : ''}</div>` : ''}
      ${p.cpk && p.cpk.bb200 ? `<div class="muted small">Billboard 200: peak #${p.cpk.bb200[0]}, ${p.cpk.bb200[1]} weeks${p.bbRank ? ` · #${p.bbRank} this week` : ''}</div>` : ''}
      ${p.type !== 'single' ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${app.EX.canDeluxe(p) ? `<button class="btn ghost small dlxb" data-p="${p.id}">Deluxe edition</button>` : p.deluxe ? '<span class="pill ice">Deluxe edition planned</span>' : ''}<button class="btn ghost small rmxb" data-p="${p.id}">Remix a song</button></div>` : ''}</div>`).join('');
    h += `<div class="card"><h3>Songs (${rel.length})</h3><div class="muted small" style="margin-bottom:4px">Tap a song for its numbers on every platform.</div>${rel.map(s => `<button class="song sstat" data-s="${s.id}"><span class="ttl">${esc(s.title)}${s.holiday ? ' 🎄' : ''}${s.single ? ' <span class="pill ice">single</span>' : ''}${s.cert ? ` <span class="pill gold">${s.cert}</span>` : ''}<small class="muted">${s.streams ? G.fmtN(s.streams) + ' streams' : G.fmtN(s.sold || 0) + ' sold'}${s.views ? ' · ' + G.fmtN(s.views) + ' views' : ''}${s.peak ? ' · peak #' + s.peak : ''}</small></span><span class="q">${s.q}</span></button>`).join('') || '<div class="muted">Nothing out yet.</div>'}</div>`;
  } else if (tab === 'new') {
    const ty = panelState.nty || 'single';
    h += `<div class="card"><h3>Plan a release</h3><div class="muted small">You set the date. The masters deadline is two weeks before it.</div>
      <div class="lbl muted small" style="margin-top:8px">Type</div><div class="opts">${[['single', 'Single · 1 song'], ['ep', 'EP · 5 songs'], ['album', 'Album · 10 songs']].map(([k, n]) => `<button class="opt nty${ty === k ? ' on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
      <div class="lbl muted small" style="margin-top:8px">Title</div><input class="txt" id="nTitle" placeholder="Name it" value="${esc(panelState.ntitle || '')}">
      <div class="lbl muted small" style="margin-top:8px">Release in</div><div class="opts">${[3, 5, 8, 12, 16].map(w => `<button class="opt nw${(panelState.nw || 8) === w ? ' on' : ''}" data-w="${w}">${w} weeks</button>`).join('')}</div>
      <button class="btn" id="nGo" style="margin-top:12px;width:100%">Create</button></div>`;
  }
  body.innerHTML = h;
  on('.prod', el => { const p = S.projects.find(x => x.id === el.dataset.p), x = G.availableProducers().find(y => y.id === el.dataset.x); const cost = x.cost * (S.mode === 'legend' ? 1 + (S.ch - 1) * .5 : 1); if (p.producer !== x.id) { if (S.money < cost) return toast('Not enough money for that producer.', 'bad'); S.money -= cost; p.producer = x.id; toast(`${x.name} is on ${p.title}.`, 'good'); } });
  on('.focus', el => { S.focus = S.focus === el.dataset.p ? null : el.dataset.p; });
  on('.gen', el => app.U4.genrePicker(S.projects.find(x => x.id === el.dataset.p)));
  on('.roll', el => app.U4.rolloutMeeting(S.projects.find(x => x.id === el.dataset.p), true));
  on('.fcd', el => app.U4.forecastModal(S.projects.find(x => x.id === el.dataset.p)));
  on('.edn', el => app.U6.editionsPicker(S.projects.find(x => x.id === el.dataset.p)));
  on('.feat', el => app.U6.featurePicker(S.songs.find(x => x.id === el.dataset.s)));
  on('.dlxb', el => app.U6.deluxe(S.projects.find(x => x.id === el.dataset.p)));
  on('.rmxb', el => app.U6.remixPicker(S.projects.find(x => x.id === el.dataset.p)));
  on('.hol', el => { const s = S.songs.find(x => x.id === el.dataset.s); G.setHoliday(s, !s.holiday); toast(s.holiday ? `"${s.title || 'This song'}" is now a holiday song.` : 'No longer a holiday song.'); });
  on('.cut', el => { const p = S.projects.find(x => x.id === el.dataset.p); const s = G.projSongs(p).filter(x => !x.cut && x.m < 100).sort((a, b) => a.w + a.r - b.w - b.r)[0]; if (s) { s.cut = true; p.cut++; toast(`Cut a song from ${p.title}.`); } });
  on('.push', el => { const p = S.projects.find(x => x.id === el.dataset.p); const r = G.doRelease(p, 'delay'); p.due = G.D.add(p.due, 14); toast(`${p.title} moved to ${G.D.fmt(r.date)}.`, 'bad'); });
  on('.sstat', el => { const x = S.songs.find(y => y.id === el.dataset.s); if (x) app.U2.songStats(x); });
  on('.pick', el => { const s = S.songs.find(x => x.id === el.dataset.s); if (!s) return; G.pickSong(s); const p = S.projects.find(x => x.id === s.pid); if (p.pick) toast(`Next writing day goes to ${s.title ? '"' + s.title + '"' : 'song ' + s.slot}.`, 'good'); });
  document.querySelectorAll('details[data-tl]').forEach(d => d.ontoggle = () => { panelState['tl_' + d.dataset.tl] = d.open; });
  on('.ren', el => { const s = S.songs.find(x => x.id === el.dataset.s); ask(s.title ? 'Rename this song' : `Name song ${s.slot}`, { input: s.title, yes: 'Save' }).then(t => { if (t && t.trim()) { s.title = t.trim().slice(0, 60); render(); } }); });
  on('.nty', el => { panelState.nty = el.dataset.k; panelState.ntitle = $('nTitle').value; });
  on('.nw', el => { panelState.nw = +el.dataset.w; panelState.ntitle = $('nTitle').value; });
  if ($('nGo')) $('nGo').onclick = () => {
    const ty = panelState.nty || 'single', w = panelState.nw || 8, n = ty === 'single' ? 1 : ty === 'ep' ? 5 : 10;
    const p = G.createProject({ type: ty, title: $('nTitle').value.trim() || (ty === 'single' ? 'New single' : ty === 'ep' ? 'New EP' : 'New album'), songs: n, release: G.D.add(S.date, w * 7) });
    toast(`${p.title} is set for ${G.D.fmt(p.release)}.`, 'good'); panelState.st = 'proj'; panelState.ntitle = ''; render();
  };
}
function songRow(s) {
  const st = [s.w >= 100, s.r >= 100, s.m >= 100], p = G.state().projects.find(x => x.id === s.pid), next = p && p.pick === s.id;
  const state = s.m >= 100 ? 'mixed' : s.r >= 100 ? 'recorded' : s.w >= 100 ? 'written' : s.w > 0 ? Math.round(s.w) + '% written' : 'not started';
  return `<div class="song${next ? ' next' : ''}"><span class="n">${s.slot}</span><span class="ttl">${s.title ? esc(s.title) : `<span class="muted">${s.vault ? 'Vault track' : 'Untitled'}</span>`}<small class="muted">${state}</small></span>
    <span class="dots">${st.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span><span class="q">${s.w >= 100 ? G.songQ(s) : ''}</span>
    <button class="hol small${s.holiday ? '' : ' muted'}" data-s="${s.id}" aria-label="Holiday song" style="opacity:${s.holiday ? 1 : .35}">🎄</button>
    ${s.w >= 100 && !s.released && !s.feat ? `<button class="btn ghost small feat" data-s="${s.id}" style="padding:3px 7px">+ feat.</button>` : ''}
    <button class="ren muted small" data-s="${s.id}" aria-label="Name this song">✎</button>
    ${s.w < 100 && p && p.status === 'open' ? `<button class="btn small ${next ? '' : 'ghost'} pick" data-s="${s.id}">${next ? '★ Next' : 'Write next'}</button>` : ''}</div>`;
}

// Live: plan each tour step by step
function pLive(body) {
  const S = G.state();
  $('pTitle').textContent = 'Live';
  const tours = S.tours.filter(t => t.status !== 'done' && t.status !== 'cancelled').sort((a, b) => a.open < b.open ? -1 : 1);
  if (!tours.find(t => t.id === panelState.lt)) panelState.lt = tours[0] && tours[0].id;
  const t = tours.find(x => x.id === panelState.lt), head = t && t.kind !== 'opener';
  const tab = tabs(t ? [['plan', 'Overview'], ...(head ? [['venues', 'Venues'], ['stage', 'Stage'], ['show', 'Choreo & crew']] : []), ['setlist', 'Setlist'], ['reh', 'Rehearsals'], ...(head ? [['open', 'Opener'], ['tickets', 'Tickets'], ['extra', 'Merch & guests'], ['shows', 'Shows']] : [])] : [['plan', 'Overview']], 'lv');
  let h = '';
  if (tours.length > 1) h += `<div class="opts" style="margin-bottom:8px">${tours.map(x => `<button class="opt ltour${x === t ? ' on' : ''}" data-t="${x.id}">${esc(x.name)}<small>${G.D.fmt(x.open)}</small></button>`).join('')}</div>`;
  const money = v => G.fmtM(v);
  if (!t) h += `<div class="card muted">No tour on the calendar.${S.mode === 'legend' ? ' Tours appear when your chapter reaches them.' : ''}</div>`;
  else {
    const r = G.tourReady(t), days = G.D.diff(S.date, t.open), cities = G.tourCities(t);
    h += `<div class="card"><div class="row sb"><h3>${esc(t.name)}</h3><span class="pill ${t.status === 'active' ? 'good' : 'ice'}">${t.status === 'active' ? 'ON TOUR' : days + ' days'}</span></div>
      <div class="muted small">Opening night <b>${G.D.fmt(t.open, { month: 'short', day: 'numeric', year: 'numeric' })}</b> in ${esc(t.shows[0].city)} · ${t.shows.length} shows in ${cities.length} cities · ${t.kind === 'opener' ? 'opening slot' : t.venue + 's'}</div>
      <div class="row sb" style="margin-top:6px"><span>Ready</span><b>${Math.round(r.overall * 100)}%</b></div><div class="prog"><i style="width:${r.overall * 100}%;background:${r.overall > .8 ? 'var(--good)' : r.overall > .5 ? 'var(--warn)' : 'var(--bad)'}"></i></div></div>`;
    if (tab === 'plan') {
      const step = (k, lbl, ok, note) => `<button class="tstep${ok ? ' ok' : ''}" data-k="${k}"><b>${ok ? '✓' : '○'}</b><span>${lbl}<small>${note}</small></span><i>›</i></button>`;
      const p = G.rehParts(t), fl = G.setFlow(t), nb = cities.filter(c => t.venues[c]).length;
      h += `<div class="card"><h3>Tour checklist</h3>
        ${head ? step('venues', 'Book venues', nb === cities.length, `${nb}/${cities.length} cities · due ${G.D.fmt(t.bookBy)}`) : ''}
        ${head ? step('stage', 'Stage design', t.stage > 0, `${G.STAGES[t.stage].name}${t.theme ? ' · ' + t.theme : ''}${t.extras.length ? ' · ' + t.extras.length + ' extras' : ''}`) : ''}
        ${head ? step('show', 'Choreography, band & costumes', t.band >= 6, `${G.CHOREO[t.choreo].name} · band of ${t.band} · ${t.dancers} dancers · ${t.costumes} costume changes`) : ''}
        ${step('setlist', 'Setlist', t.setlist.length >= r.needSet, `${t.setlist.length} songs · flow ${Math.round(fl.score * 100)}%`)}
        ${step('reh', 'Rehearsal schedule', t.rehDone + G.planRehearsals(t).length >= G.rehNeed(t), `${t.rehDone}/${G.rehNeed(t)} done · ${G.planRehearsals(t).length} on the calendar`)}
        ${head ? step('open', 'Opening act', t.opener !== undefined && t.opener !== null, t.opener >= 0 ? (G.openerOptions(t)[t.opener] || { name: 'No opener' }).name : t.opener === -1 ? 'No opener' : 'Not chosen') : ''}
        ${head ? step('tickets', 'Ticket prices & VIP', true, `Seating map · base $${t.price}${app.TK.vipOf(t).k ? ' · ' + app.TK.VIP[app.TK.vipOf(t).k].name.toLowerCase() : ''}`) : ''}
        ${head ? step('shows', 'Show by show', true, `${t.shows.filter(x => x.plan && !x.done).length} of ${t.shows.filter(x => !x.done).length} shows planned ahead`) : ''}
        ${head ? step('extra', 'Merch & guest stars', true, `${app.CR.MERCH[app.CR.merchOf(t)].name} · ${app.CR.GUESTS[t.guests || 0].name.toLowerCase()}`) : ''}</div>`;
      h += `<div class="card"><div class="kv"><span>Play each show yourself</span><button class="btn ghost small" id="lvPerf">${S.settings.perform !== false && !t.autoRest ? 'On' : 'Off'}</button></div><div class="muted small">Before every show you pick costume variants${G.surpriseSlots(t) ? ' and surprise songs' : ''}, then perform it or let it play out.</div></div>`;
      if (head) h += `<div class="card"><h3>Money</h3><div class="kv"><span>Production spent</span><b>${money(G.stageCostAll(t))}</b></div><div class="kv"><span>Ticket price</span><span><button class="btn ghost small st" data-k="price" data-d="-10">−</button> <b>$${t.price}</b> <button class="btn ghost small st" data-k="price" data-d="10">+</button></span></div>
        ${t.revenue ? `<div class="kv"><span>Earned so far</span><b>${money(t.revenue)}</b></div>` : ''}</div>`;
      h += `<details class="card"><summary class="muted small">All ${t.shows.length} dates</summary>${t.shows.slice(0, 140).map(x => `<div class="kv small"><span>${G.D.fmt(x.date)} · ${esc(x.city)}${x.venue ? ' · ' + esc(x.venue) : ''}</span><b>${x.done ? x.rating + '%' : ''}</b></div>`).join('')}</details>`;
    } else if (tab === 'venues') {
      h += `<div class="card"><div class="muted small">Pick a room in each city. Bigger rooms earn more when full, but empty seats still cost rent. Book by <b>${G.D.fmt(t.bookBy, { month: 'short', day: 'numeric' })}</b>, or your manager books what's left at a rush fee.</div>
        <button class="btn small" id="vAll" style="margin-top:8px">Book the usual size everywhere</button></div>`;
      for (const c of cities) {
        const v = t.venues[c], n = t.shows.filter(x => x.city === c).length;
        h += `<div class="card vcity"><div class="row sb"><b>${esc(c)}</b><span class="muted small">${n} show${n > 1 ? 's' : ''} · ~${G.fmtN(G.cityDemand(t, c))} tickets a night</span></div><div class="small" style="margin:2px 0 4px;color:${v ? 'var(--good)' : 'var(--warn)'}">${v ? '✓ ' + esc(v.name) : 'Not booked'}</div><div class="opts">${G.venueOptions(t, c).map(o => `<button class="opt ven${v && v.tier === o.tier ? ' on' : ''}" data-c="${esc(c)}" data-v="${o.tier}">${o.kind} ${G.fmtN(o.cap)}<small>${Math.round(o.fill * 100)}% full</small><small>${money(o.rent)}/night</small></button>`).join('')}</div></div>`;
      }
    } else if (tab === 'stage') {
      h += `<div class="card"><h3>Production</h3><div class="opts">${G.STAGES.map((s, k) => `<button class="opt stg${t.stage === k ? ' on' : ''}" data-k="${k}">${s.name}<small>${money(G.stageCost(t, k))} · +${s.q}</small></button>`).join('')}</div></div>
        <div class="card"><h3>Theme</h3><div class="opts">${G.STAGE_THEMES.map(x => `<button class="opt thm${t.theme === x ? ' on' : ''}" data-v="${x}">${x}</button>`).join('')}</div><div class="muted small" style="margin-top:6px">"Era by era" pays off with 3 or more costume changes.</div></div>
        <div class="card"><h3>Extras</h3><div class="muted small">Each piece adds tech rehearsal time.</div><div class="opts" style="margin-top:6px">${G.STAGE_EXTRAS.map(x => `<button class="opt ext${t.extras.includes(x.id) ? ' on' : ''}" data-v="${x.id}">${x.name}<small>${money(G.extraCost(t, x))} · +${x.q}${x.need > t.stage ? ' · needs a bigger stage' : ''}</small></button>`).join('')}</div></div>`;
    } else if (tab === 'show') {
      const ch = G.CHOREO[t.choreo];
      h += `<div class="card"><h3>Choreography</h3><div class="opts">${G.CHOREO.map((c, k) => `<button class="opt chr${t.choreo === k ? ' on' : ''}" data-k="${k}">${c.name}<small>${money(G.choreoCost(t, k))} · ${c.days} rehearsal days${c.dancers ? ' · ' + c.dancers + '+ dancers' : ''}</small></button>`).join('')}</div>
        ${ch.dancers > t.dancers ? `<div class="small" style="color:var(--warn);margin-top:6px">${ch.name} needs ${ch.dancers} dancers. You have ${t.dancers}.</div>` : ''}</div>
        <div class="card"><h3>Crew</h3>
        <div class="kv"><span>Band</span><span><button class="btn ghost small st" data-k="band" data-d="-1">−</button> <b>${t.band}</b> <button class="btn ghost small st" data-k="band" data-d="1">+</button></span></div>
        <div class="kv"><span>Dancers</span><span><button class="btn ghost small st" data-k="dancers" data-d="-1">−</button> <b>${t.dancers}</b> <button class="btn ghost small st" data-k="dancers" data-d="1">+</button></span></div>
        <div class="muted small">Crew costs ${money(G.crewCost(t))} a night.</div></div>
        <div class="card"><h3>Costumes</h3><div class="kv"><span>Costume changes</span><span><button class="btn ghost small cos" data-d="-1">−</button> <b>${t.costumes}</b> <button class="btn ghost small cos" data-d="1">+</button></span></div>
        <div class="muted small">${t.realLooks ? 'The costume plan from the real tour is included. ' : ''}${money(G.costumeCost(t))} per extra change. Before each show you pick a variant for every act.</div>
        ${G.tourActs(t).map((a, i) => `<div class="kv small" style="opacity:${i <= t.costumes ? 1 : .4}"><span>${i + 1}. ${esc(a.name)}</span><b>${a.variants.map(v => `<i class="sw2" style="background:${v.look.topCol}" title="${esc(v.name)}"></i>`).join('')}</b></div>`).join('')}</div>`;
    } else if (tab === 'setlist') {
      const fl = G.setFlow(t), set = t.setlist.map(i => S.songs.find(s => s.id === i)).filter(Boolean), rel = S.songs.filter(s => s.released && !t.setlist.includes(s.id)).sort((a, b) => b.q - a.q);
      h += `<div class="card"><div class="row sb"><h3>Running order · ${set.length}</h3><button class="btn ghost small autoset">Build for me</button></div>
        <div class="row sb small"><span>Flow</span><b>${Math.round(fl.score * 100)}%</b></div><div class="prog"><i style="width:${fl.score * 100}%;background:var(--ice)"></i></div>
        ${fl.notes.map(n => `<div class="small muted">• ${esc(n)}</div>`).join('')}
        ${set.length ? set.map((s, i) => `<div class="srow"><span class="n">${i + 1}</span><span class="t">${esc(s.title)}${i === set.length - 1 && set.length > 3 ? ' <span class="pill gold">closer</span>' : i === 0 ? ' <span class="pill ice">opener</span>' : ''}</span><small>${Math.round(s.q)}</small><button class="btn ghost small mv" data-s="${s.id}" data-d="-1">↑</button><button class="btn ghost small mv" data-s="${s.id}" data-d="1">↓</button><button class="btn ghost small sl" data-s="${s.id}">✕</button></div>`).join('') : '<div class="muted small" style="margin-top:6px">No songs yet.</div>'}</div>
        <div class="card"><h3>Add songs</h3>${rel.length ? rel.slice(0, 40).map(s => `<button class="opt sl" data-s="${s.id}" style="margin:2px">${esc(s.title)} <small>${Math.round(s.q)}</small></button>`).join('') : '<div class="muted small">Release songs to build a setlist.</div>'}</div>`;
    } else if (tab === 'reh') {
      const p = G.rehParts(t), sch = G.planRehearsals(t), need = G.rehNeed(t);
      const bar = (lbl, [a, b]) => b ? `<div class="row sb small" style="margin-top:6px"><span>${lbl}</span><b>${a}/${b} days</b></div><div class="prog"><i style="width:${a / b * 100}%;background:var(--good)"></i></div>` : '';
      h += `<div class="card"><h3>Rehearsals · ${t.rehDone}/${need} days</h3><div class="muted small">The band learns the set first, then the dancers learn the choreography, then the crew runs the stage.</div>
        ${bar('Band', p.band)}${bar('Choreography', p.choreo)}${bar('Tech run-throughs', p.tech)}</div>
        <div class="card"><h3>On the calendar</h3>
        ${sch.length ? `<div class="small">${sch.slice(0, 40).map(d => G.D.fmt(d)).join(' · ')}</div>` : '<div class="muted small">No rehearsal days planned yet.</div>'}
        ${t.rehDone + sch.length < need ? `<div class="small" style="color:var(--warn);margin-top:6px">${need - t.rehDone - sch.length} more days needed before ${G.D.fmt(t.open)}.</div>` : '<div class="small" style="color:var(--good);margin-top:6px">Enough days are booked.</div>'}
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn small" id="rSched">Book rehearsal days</button>${sch.length ? '<button class="btn ghost small" id="rClear">Clear them</button>' : ''}</div></div>`;
    } else if (tab === 'extra') {
      h += app.U7.liveExtras(t);
    } else if (tab === 'tickets') {
      h += app.U9.ticketsTab(t, panelState);
    } else if (tab === 'shows') {
      h += app.U9.showsTab(t);
    } else if (tab === 'open') {
      const ops = G.openerOptions(t);
      h += `<div class="card"><div class="muted small">An opener brings their own fans, so more seats sell. They are paid every night.</div>
        <div class="opts" style="margin-top:8px;flex-direction:column">${ops.map((o, i) => `<button class="opt opn${t.opener === i ? ' on' : ''}" data-i="${i}">${esc(o.name)}<small>${o.desc} · +${Math.round(o.draw * 100)}% ticket demand · ${money(o.fee)}/night</small></button>`).join('')}
        <button class="opt opn${t.opener === -1 ? ' on' : ''}" data-i="-1">No opener<small>Keep the fee. Play a longer set.</small></button></div></div>`;
    }
  }
  if (tab === 'plan') {
    const past = S.tours.filter(x => x.status === 'done');
    if (past.length) h += app.U7.finished(past.slice(-6));
    if (S.mode === 'rise') {
      const lv = G.fans() > 5e6 ? 'stadium' : G.fans() > 4e5 ? 'arena' : G.fans() > 3e4 ? 'theater' : 'club';
      h += `<div class="card"><h3>Book a tour</h3><div class="muted small">With ${G.fmtN(G.fans())} fans you can fill ${lv}s. After booking, plan venues, stage, setlist and rehearsals here.</div>
        <div class="opts" style="margin-top:8px">${[8, 16, 30, 50].map(n => `<button class="opt ntour" data-n="${n}">${n} shows</button>`).join('')}</div></div>`;
      const gigs = (S.gigs || []).filter(g => !g.done);
      if (gigs.length) h += `<div class="card"><h3>Booked</h3>${gigs.map(g => `<div class="kv"><span>${esc(g.label)}</span><b>${G.D.fmt(g.date)}</b></div>`).join('')}</div>`;
    }
  }
  body.innerHTML = h;
  const go = k => { panelState.lv = k; renderPanel(); };
  on('.ltour', el => { panelState.lt = el.dataset.t; });
  on('.tstep', el => go(el.dataset.k));
  on('.st', el => { const k = el.dataset.k, d = +el.dataset.d; t[k] = Math.max(k === 'price' ? 10 : 0, Math.min(k === 'band' ? 9 : k === 'dancers' ? 16 : 400, t[k] + d)); });
  on('.stg', el => { const k = +el.dataset.k; const diff = G.stageCost(t, k) - G.stageCost(t, t.stage); if (diff > S.money) return toast('Not enough money for that stage.', 'bad'); S.money -= diff; t.stage = k; });
  on('.thm', el => { t.theme = t.theme === el.dataset.v ? null : el.dataset.v; });
  on('.ext', el => { const r = G.toggleExtra(t, el.dataset.v); if (r === 'money') toast('Not enough money for that.', 'bad'); else if (r === 'stage') toast('Pick a bigger stage production first.', 'bad'); });
  on('.chr', el => { if (!G.setChoreo(t, +el.dataset.k)) toast('Not enough money for that choreographer.', 'bad'); });
  on('.cos', el => { if (!G.setCostumes(t, t.costumes + +el.dataset.d)) toast('Not enough money for more costumes.', 'bad'); });
  on('.ven', el => G.bookVenue(t, el.dataset.c, +el.dataset.v));
  if ($('vAll')) $('vAll').onclick = () => { G.bookAllVenues(t); toast('Every city is booked.', 'good'); render(); };
  on('.opn', el => { t.opener = +el.dataset.i; });
  if (t && tab === 'extra') app.U7.wireLive(t);
  if (t && tab === 'tickets') app.U9.wireTickets(t, panelState);
  if (t && tab === 'shows') app.U9.wireShows(t);
  if (tab === 'plan') app.U7.wireFinished();
  if ($('lvPerf')) $('lvPerf').onclick = () => { const onNow = S.settings.perform !== false && !t.autoRest; if (onNow) S.settings.perform = false; else { S.settings.perform = true; t.autoRest = false; } render(); };
  on('.mv', el => G.moveSong(t, el.dataset.s, +el.dataset.d));
  on('.sl', el => { const id = el.dataset.s; const i = t.setlist.indexOf(id); if (i >= 0) t.setlist.splice(i, 1); else if (t.setlist.length < 26) t.setlist.push(id); });
  on('.autoset', () => G.arrangeSet(t, t.kind === 'opener' ? 6 : Math.max(16, Math.min(22, t.setlist.length))));
  if ($('rSched')) $('rSched').onclick = () => { const n = G.scheduleRehearsals(t); toast(n ? `${n} rehearsal days added to your calendar.` : 'No free days left before opening night.', n ? 'good' : 'bad'); render(); };
  if ($('rClear')) $('rClear').onclick = () => { for (const d of G.planRehearsals(t)) G.setPlan(d, null); render(); };
  on('.ntour', el => {
    const nt = G.bookRiseTour(+el.dataset.n); panelState.lt = nt.id;
    toast(`${nt.name} booked. Opens ${G.D.fmt(nt.open)}. Now plan it: venues, stage, setlist and rehearsals.`, 'good');
  });
}

// Career: side-by-side calendar, deadlines, score, trophies
function pCareer(body) {
  const S = G.state();
  $('pTitle').textContent = 'Career';
  const tab = tabs([['cal', 'Calendar'], ['year', 'Year'], ['fans', 'Fans'], ['dl', 'Deadlines'], ['score', 'Score'], ['trophy', 'Trophies'], ...(S.mode === 'rise' ? [['legacy', 'Legacy']] : []), ['news', 'News']], 'ct');
  if (tab === 'year') return app.U8.year(body, panelState);
  let h = '';
  if (tab === 'cal') {
    const ch = S.mode === 'legend' ? G.CHAPTERS[S.ch - 1] : null;
    const start = ch ? ch.start : G.D.add(S.date, -60), end = ch ? ch.end : G.D.add(S.date, 300);
    const total = G.D.diff(start, end), px = Math.max(900, total * 2.2);
    const X = d => Math.max(0, Math.min(1, G.D.diff(start, d) / total)) * px;
    let months = '';
    for (let d = start.slice(0, 8) + '01'; d <= end; d = G.D.add(d, 32).slice(0, 8) + '01') if (d >= start) months += `<div class="mo" style="left:${X(d)}px">${G.D.fmt(d, { month: 'short' })}${d.slice(5, 7) === '01' ? ' ' + d.slice(0, 4) : ''}</div>`;
    const lane = (name, items) => `<div class="lane"><span class="lab">${name}</span>${items}</div>`;
    const hist = [];
    if (ch) {
      for (const p of ch.projects) hist.push(`<div class="pin" style="left:${X(p.release)}px;background:var(--gold)" title="${esc(p.title)}"></div><div class="bar2" style="left:${X(p.release) + 5}px;top:10px;background:none;color:var(--gold)">${esc(p.title)}</div>`);
      for (const t of ch.tours) hist.push(`<div class="bar2" style="left:${X(t.open)}px;width:${Math.max(30, X(t.end) - X(t.open))}px;background:rgba(243,198,79,.6)">${esc(t.name)}</div>`);
      for (const e of ch.events) hist.push(`<div class="pin" style="left:${X(e.date)}px;background:rgba(255,255,255,.5)" title="${esc(e.title)}"></div>`);
    }
    const mine = [], dls = [];
    for (const p of S.projects) mine.push(`<div class="bar2" style="left:${X(G.D.add(p.due, -120))}px;width:${X(p.due) - X(G.D.add(p.due, -120))}px;background:rgba(143,216,255,.55)">${esc(p.title)} work</div>`);
    for (const t of S.tours) if (t.status !== 'cancelled') mine.push(`<div class="bar2" style="left:${X(t.open)}px;width:${Math.max(30, X(t.shows[t.shows.length - 1].date) - X(t.open))}px;background:rgba(94,230,160,.6)">${esc(t.name)}</div>`);
    for (const m of S.movies) mine.push(`<div class="bar2" style="left:${X(m.shoot)}px;width:30px;background:#ff9ad5">${esc(m.title)}</div>`);
    for (const d of G.deadlines()) { const st = (S.dl || {})[d.id]; dls.push(`<div class="pin" style="left:${X(d.date)}px;background:${st === 'met' ? 'var(--good)' : st === 'late' || (d.days < 0 && !d.done) ? 'var(--bad)' : 'var(--warn)'}" title="${esc(d.label)} · ${G.D.fmt(d.date)}"></div>`); }
    h += `<div class="muted small" style="margin-bottom:8px">${ch ? 'Top: what really happened. Below: your plan and your deadlines, worked out from the real dates.' : 'Your plan for the next months.'} Scroll sideways.</div>
      <div class="gantt"><div class="inner" style="width:${px}px">${months}<div class="nowline" style="left:${X(S.date)}px"></div>
      ${ch ? lane('THE REAL TIMELINE', hist.join('')) : ''}${lane('YOUR PLAN', mine.join(''))}${lane('DEADLINES', dls.join(''))}</div></div>`;
    if (ch) h += `<div class="card" style="margin-top:10px"><h3>Real milestones</h3>${[...ch.projects.map(p => [p.release, p.title + ' release']), ...ch.tours.map(t => [t.open, t.name + ' opens']), ...ch.events.map(e => [e.date, e.title])].sort().map(([d, t]) => `<div class="kv small"><span>${esc(t)}</span><b style="color:${d < S.date ? 'var(--dim)' : 'var(--ink)'}">${G.D.fmt(d, { month: 'short', day: 'numeric', year: 'numeric' })}</b></div>`).join('')}</div>`;
  } else if (tab === 'dl') {
    for (const d of G.deadlines()) {
      const st = (S.dl || {})[d.id], late = !d.done && d.days < 0;
      h += `<div class="card"><div class="row sb"><b>${esc(d.label)}</b><span class="pill ${st === 'met' ? 'good' : st === 'late' || late ? 'bad' : d.done ? 'good' : 'warn'}">${st === 'met' ? 'MET' : st === 'late' ? 'LATE' : st === 'lateDone' ? 'DONE LATE' : d.done ? 'READY' : d.days + ' DAYS'}</span></div>
        <div class="muted small">${G.D.fmt(d.date, { month: 'short', day: 'numeric', year: 'numeric' })} · ${esc(d.prog)}</div><div class="prog"><i style="width:${Math.min(1, d.pct) * 100}%"></i></div></div>`;
    }
  } else if (tab === 'fans') {
    const L = S.fanLog || [], max = Math.max(.02, ...L.map(l => Math.abs(l.pct)));
    const m = S.mom ?? 0, mood = S.viral ? ['🔥 Going viral', 'var(--gold)'] : m > .6 ? ['Heating up', 'var(--good)'] : m > .15 ? ['Warm', 'var(--good)'] : m > -.25 ? ['Steady', 'var(--ink)'] : m > -.6 ? ['Cooling off', 'var(--warn)'] : ['Cold', 'var(--bad)'];
    { const sg = app.FB.segCounts(), g = app.FB.seg(), tot = Math.max(1, sg.casual + sg.devoted + sg.super), bar = (n, v, c, d) => `<div class="pbar"><span>${n}</span><i><b style="width:${Math.max(2, v / tot * 100)}%;background:${c}"></b></i><em>${G.fmtN(v)}</em></div><div class="muted small" style="margin:-2px 0 6px">${d}</div>`;
      h += `<div class="card"><h3>Your fanbase</h3>${bar('Casual', sg.casual, 'var(--dim)', 'Stream the hits. Come and go with the trends.')}${bar('Devoted', sg.devoted, 'var(--ice)', 'Buy the albums and come to the shows.')}${bar('Superfans', sg.super, 'var(--gold)', `Buy every version, decode every clue, stay through bad weeks. First week ${app.FB.firstWeekMult() >= 1 ? '+' : ''}${Math.round((app.FB.firstWeekMult() - 1) * 100)}%.`)}</div>`;
      const fd = (S.feed || []).filter(f => f.k).slice(0, 6); if (fd.length) h += `<div class="card"><h3>What fans are saying</h3>${fd.map(f => `<div class="post"><div class="who">${esc(f.who)} <span class="muted small">· ${G.D.fmt(f.d)}</span></div>${esc(f.text)}</div>`).join('')}</div>`; }
    h += `<div class="card"><div class="row sb"><h3>Fan pulse</h3><b style="color:${mood[1]}">${mood[0]}</b></div>
      <div class="muted small">How your fans changed each week (the last ${L.length || 0} weeks). Taller bars are bigger swings.</div>
      <div class="pulse">${L.map(l => `<i class="${l.pct >= 0 ? 'up' : 'dn'}${l.tier === 'viral' ? ' vir' : ''}" style="height:${Math.max(3, Math.abs(l.pct) / max * 50)}px" title="${G.D.fmt(l.d)}: ${(l.pct * 100).toFixed(1)}%"></i>`).join('') || '<span class="muted small">Play a week to see it.</span>'}</div></div>
      ${(() => { const P = G.fanProjection(), mx = Math.max(P.now, ...P.points.map(x => x.fans)); const up = S.projects.filter(p => p.status === 'open' && p.release && p.type !== 'single');
        return `<div class="card"><h3>Projections</h3><div class="muted small">Where your fans are heading at this pace${up.length ? ', counting your upcoming releases' : ''}. Average week lately: <b class="${P.weekly >= 0 ? 'pos' : 'neg'}">${P.weekly >= 0 ? '+' : ''}${(P.weekly * 100).toFixed(2)}%</b></div>
        <div class="proj">${[{ months: 0, fans: P.now }, ...P.points].map(x => `<div><i style="height:${Math.max(6, x.fans / mx * 70)}px" class="${x.months ? '' : 'now'}"></i><b>${G.fmtN(x.fans)}</b><small>${x.months ? 'in ' + x.months + ' mo' : 'now'}</small></div>`).join('')}</div>
        ${up.map(p => { const f = G.forecast(p); return `<div class="kv small"><span>${esc(p.title)} · ${G.D.fmt(p.release)}</span><b>${G.fmtN(f.units)} units · ${G.fmtM(f.profit)} · +${G.fmtN(f.fans)} fans</b></div>`; }).join('')}</div>`; })()}
      <div class="card"><h3>What moves your fans</h3><div class="muted small" style="line-height:1.5">Strong recent songs, high hype and staying busy (posts, shows, interviews, opportunities) make good weeks likelier, and sometimes a viral moment that grows bigger every week. Long quiet stretches, low mood and weak songs bring losses. Meeting fans softens bad weeks.</div></div>
      ${L.filter(l => l.why).slice(-8).reverse().map(l => `<div class="card row sb"><div><b>${esc(l.why)}</b><div class="muted small">Week of ${G.D.fmt(l.d)}</div></div><b class="${l.pct >= 0 ? 'pos' : 'neg'}">${l.pct >= 0 ? '+' : '−'}${Math.abs(l.pct * 100).toFixed(1)}%</b></div>`).join('')}`;
  } else if (tab === 'score') {
    const b = S.chScore || {};
    h += `<div class="card"><div class="row sb"><h3>Career score</h3><b style="font-size:26px">${Math.round(S.score)}</b></div>
      ${[['Deadlines met', b.deadlines], ['Releases vs history', b.releases], ['Song quality', b.quality], ['Shows', b.shows], ['Fans vs history', b.fans], ['Events & awards', b.events], ['Penalties', b.penalties]].map(([k, v]) => `<div class="kv"><span>${k}</span><b class="${(v || 0) >= 0 ? 'pos' : 'neg'}">${(v || 0) >= 0 ? '+' : ''}${Math.round(v || 0)}</b></div>`).join('')}</div>`;
    if (S.mode === 'legend') h += `<div class="card"><h3>You vs history</h3><div class="kv"><span>Your fans</span><b>${G.fmtN(G.fans())}</b></div><div class="kv"><span>Real fans on this date (est.)</span><b>${G.fmtN(G.histFans())}</b></div><div class="kv"><span>Ratio</span><b>${Math.round(S.fanMult * 100)}%</b></div></div>`;
    if (S.results) h += `<div class="card"><h3>Chapter grades</h3>${Object.values(S.results).map(r => `<div class="kv"><span>Ch. ${r.ch} · ${esc(r.title)}</span><b style="color:var(--gold)">${r.grade}</b></div>`).join('')}</div>`;
  } else if (tab === 'trophy') {
    const by = {}; for (const t of S.trophies) by[t.show] = (by[t.show] || 0) + 1;
    h += S.trophies.length ? `<div class="card"><h3>${S.trophies.length} award${S.trophies.length > 1 ? 's' : ''}</h3>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${v} 🏆</b></div>`).join('')}</div>` + S.trophies.slice().reverse().slice(0, 60).map(t => `<div class="card row"><span style="font-size:28px">🏆</span><div><b>${esc(t.name)}</b><div class="muted small">${esc(t.show)} · ${G.D.fmt(t.date, { month: 'short', year: 'numeric' })}</div></div></div>`).join('') : '<div class="card muted">No awards yet. Nominations come from your releases, charts, videos and tours.</div>';
  } else if (tab === 'legacy') {
    const yrs = G.careerYears(), got = S.ach || {};
    h += `<div class="card"><div class="row sb"><h3>Legacy</h3><b style="font-size:26px;color:var(--gold)">${G.fmtN(S.legacy || G.legacyScore())}</b></div>
      <div class="muted small">${S.hof ? 'Hall of Famer since ' + G.D.fmt(S.hof, { month: 'short', year: 'numeric' }) : `Hall of Fame: ${G.fmtN(G.HOF_LEGACY)} legacy and ${G.HOF_YEARS} years in. You're ${Math.floor(yrs)} years in.`}</div>
      ${S.hof ? '' : `<div class="prog"><i style="width:${Math.min(1, (S.legacy || 0) / G.HOF_LEGACY) * 100}%"></i></div>`}
      <div class="kv"><span>Career</span><b>${yrs.toFixed(1)} years</b></div><div class="kv"><span>Label</span><b>${esc(S.ownLabel ? S.ownLabel.name + ' (yours)' : S.label ? S.label.name : 'Free agent')}</b></div></div>`;
    h += `<div class="card"><h3>Achievements · ${Object.keys(got).length} of ${G.ACHIEVEMENTS.length}</h3>${G.ACHIEVEMENTS.map(([id, n, d]) => `<div class="kv small" style="opacity:${got[id] ? 1 : .45}"><span>${got[id] ? '★' : '☆'} <b>${esc(n)}</b> · ${esc(d)}</span><b class="muted">${got[id] ? G.D.fmt(got[id], { month: 'short', year: 'numeric' }) : ''}</b></div>`).join('')}</div>`;
    if ((S.years || []).length) h += `<div class="card"><h3>Year by year</h3>${S.years.slice().reverse().map(y => `<div class="kv small"><span><b>${y.y}</b> · ${y.rel} release${y.rel === 1 ? '' : 's'} · ${y.shows} shows${y.best ? ' · best #' + y.best : ''}${y.awards ? ' · ' + y.awards + ' awards' : ''}</span><b class="${y.dFans >= 0 ? 'pos' : 'neg'}">${y.dFans >= 0 ? '+' : ''}${G.fmtN(y.dFans)} fans</b></div>`).join('')}</div>`;
  } else {
    h += S.news.map(n => `<div class="kv small"><span>${esc(n.t)}</span><b class="muted">${G.D.fmt(n.d)}</b></div>`).join('');
  }
  body.innerHTML = h;
}

// You: skills, look, settings
function pYou(body) {
  const S = G.state(), L = S.look;
  $('pTitle').textContent = S.name;
  const tab = tabs([['skills', 'Skills'], ['team', 'Team'], ['look', 'Look'], ['set', 'Settings']], 'yt');
  if (tab === 'team') return app.U7.team(body);
  let h = '';
  if (tab === 'skills') {
    h += `<div class="card">${[['write', 'Songwriting'], ['vocal', 'Vocals'], ['guitar', 'Guitar'], ['stage', 'Stage presence'], ['media', 'Media'], ['produce', 'Production']].map(([k, n]) => `<div class="row sb"><span>${n}</span><b>${Math.round(S.skills[k])}</b></div><div class="prog"><i style="width:${S.skills[k]}%"></i></div>`).join('')}</div>
      <div class="card"><div class="kv"><span>Mood</span><b>${Math.round(S.mood)}</b></div><div class="kv"><span>Followers</span><b>${G.fmtN(S.followers)}</b></div><div class="kv"><span>Shows played</span><b>${S.totals.shows}</b></div><div class="kv"><span>Units sold</span><b>${G.fmtN(S.totals.units)}</b></div></div>`;
  } else if (tab === 'look') {
    const row = (lbl, key, list) => `<div class="lbl muted small" style="margin-top:8px">${lbl}</div><div class="opts">${list.map(v => `<button class="opt lk${L[key] === v ? ' on' : ''}" data-k="${key}" data-v="${v}">${v}</button>`).join('')}</div>`;
    const cols = ['#ffffff', '#1a1a1a', '#e84a5f', '#ff8a3a', '#f2c14a', '#5ee6a0', '#4ab6ff', '#7a5aff', '#ff7aa2', '#c8a8f0', '#8a5a34', '#e8c46a'];
    const cRow = (lbl, key, list = cols) => `<div class="lbl muted small" style="margin-top:8px">${lbl}</div><div class="row" style="flex-wrap:wrap;gap:6px">${list.map(c => `<button class="sw lc${L[key] === c ? ' on' : ''}" data-k="${key}" data-v="${c}" style="background:${c}"></button>`).join('')}</div>`;
    const wr = G.wardrobe();
    h += `<div class="card"><div class="row sb"><b>Era wardrobe</b><button class="btn ghost small" id="eraAuto">New look each era: ${S.settings.eraLooks !== false ? 'On' : 'Off'}</button></div>
      <div class="muted small">Every album starts a new era with an outfit styled for its decade. Tap one to wear it.</div>
      <div class="opts" style="margin-top:6px">${S.mode === 'legend' ? Object.keys(G.legend().looks).filter(n => +n <= S.ch).map(n => `<button class="opt era" data-n="${n}">${esc(G.CHAPTERS[n - 1].title)}<small>chapter look</small></button>`).join('') : ''}
      ${wr.map((w, i) => `<button class="opt wr" data-i="${i}">${esc(w.name)}<small>${G.D.year(w.date)}</small></button>`).join('')}
      ${!wr.length && S.mode !== 'legend' ? '<span class="muted small">Release an album to start your first era.</span>' : ''}</div></div>`;
    h += `<div class="card">${row('Hair', 'hair', HAIR_STYLES)}${cRow('Hair color', 'hairCol', ['#1a1410', '#3a2618', '#7a3b1b', '#a06a3a', '#e8c46a', '#f0e0b0', '#c8c0b0', '#e84a5f', '#7a5aff', '#4ab6ff'])}
      ${row('Top', 'top', TOPS)}${cRow('Top color', 'topCol')}${row('Finish', 'topFin', ['gloss', 'satin', 'matte', 'sequin', 'leather'])}
      ${row('Bottom', 'bottom', BOTTOMS)}${cRow('Bottom color', 'botCol')}${row('Shoes', 'shoes', SHOES)}${cRow('Shoe color', 'shoeCol')}${row('Hat', 'hat', HATS)}
      <div class="lbl muted small" style="margin-top:8px">Extras</div><div class="opts"><button class="opt lt${L.glasses ? ' on' : ''}" data-k="glasses">Sunglasses</button><button class="opt lt${L.phones ? ' on' : ''}" data-k="phones">Headphones</button><button class="opt lt${L.bangs ? ' on' : ''}" data-k="bangs">Bangs</button><button class="opt lt${L.necklace ? ' on' : ''}" data-k="necklace">Necklace</button></div></div>`;
  } else {
    h += `<div class="card"><div class="kv"><span>Studio minigames</span><button class="btn ghost small" id="sMini">${S.settings.minigames ? 'On' : 'Off'}</button></div>
      <div class="kv"><span>Chart day pop-ups</span><button class="btn ghost small" id="sChart">${S.settings.chartDay === false ? 'Off' : 'On'}</button></div>
      <div class="kv"><span>Sound effects</span><span><button class="btn ${SFX.soundOn() ? '' : 'ghost'} small" id="sSnd">${SFX.soundOn() ? 'On' : 'Off'}</button></span></div>
      <div class="kv"><span>Play speed</span><span>${[1, 2, 3].map(v => `<button class="btn ${S.settings.speed === v ? '' : 'ghost'} small spd" data-v="${v}">${v}x</button>`).join(' ')}</span></div></div>
      <div class="card"><div class="kv"><span>Version ${VERSION}</span><button class="btn ghost small" id="sVer">What's new</button></div></div>
      <div class="card"><button class="btn ghost" id="sHelp" style="width:100%;margin-bottom:8px">How to play</button><button class="btn ghost" id="sTut" style="width:100%;margin-bottom:8px">Show the tour of the screen</button><button class="btn ghost" id="sSave" style="width:100%">Save</button><button class="btn ghost" id="sTitle" style="width:100%;margin-top:8px">Save & back to title</button>
      ${S.mode === 'legend' ? `<button class="btn red" id="sRestart" style="width:100%;margin-top:8px">Restart this chapter</button>` : ''}</div>
      ${S.mode === 'rise' ? `<div class="card"><h3>The end of the road</h3><div class="muted small" style="margin-bottom:8px">Go out with a farewell tour (retire when it ends), or retire now. Your career goes into the Hall of Legends on the title screen.</div>
        <button class="btn ghost" id="sFare" style="width:100%" ${S.farewell ? 'disabled' : ''}>${S.farewell ? 'Farewell tour booked' : 'Book a farewell tour'}</button><button class="btn red" id="sRetire" style="width:100%;margin-top:8px">Retire now</button></div>` : ''}`;
  }
  body.innerHTML = h;
  const relook = () => app.applyLook();
  on('.lk', el => { L[el.dataset.k] = el.dataset.v; relook(); });
  on('.lc', el => { L[el.dataset.k] = el.dataset.v; relook(); });
  on('.lt', el => { L[el.dataset.k] = !L[el.dataset.k]; relook(); });
  on('.era', el => { S.look = Object.assign({}, S.look, G.legend().looks[el.dataset.n]); relook(); });
  on('.wr', el => { S.look = Object.assign({}, G.wardrobe()[+el.dataset.i].look); relook(); });
  if ($('eraAuto')) $('eraAuto').onclick = () => { S.settings.eraLooks = S.settings.eraLooks === false; render(); };
  on('.spd', el => { S.settings.speed = +el.dataset.v; });
  if ($('sSnd')) $('sSnd').onclick = () => { SFX.setSound(!SFX.soundOn()); render(); };
  if ($('sMini')) {
    $('sVer').onclick = () => app.U2.whatsNew();
    $('sMini').onclick = () => { S.settings.minigames = !S.settings.minigames; render(); };
    $('sChart').onclick = () => { S.settings.chartDay = S.settings.chartDay === false; render(); };
    $('sSave').onclick = () => { G.save(); toast('Saved.', 'good'); };
    $('sTitle').onclick = () => { G.save(); closePanel(); app.U2.titleScreen(); };
    $('sHelp').onclick = () => app.U2.howToPlay();
    $('sTut').onclick = () => { closePanel(); app.U8.tutorial(true); };
    if ($('sFare')) $('sFare').onclick = () => { if (S.tours.some(t => t.status !== 'done' && t.status !== 'cancelled')) return toast('Finish your current tour first.', 'bad'); ask('Book a farewell tour? You retire when it ends.', { yes: 'Book it' }).then(ok => { if (!ok) return; const t = G.farewell(); toast(`${t.name} opens ${G.D.fmt(t.open)}.`, 'good'); render(); }); };
    if ($('sRetire')) $('sRetire').onclick = () => { ask('Retire now? This ends this career for good.', { yes: 'Retire' }).then(ok => { if (ok) { closePanel(); app.U2.retireFlow(); } }); };
    if ($('sRestart')) $('sRestart').onclick = () => { ask('Restart this chapter from the beginning?', { yes: 'Restart' }).then(ok => { if (ok) { const s = G.state(); G.newLegend(s.ch); closePanel(); app.applyLook(); render(); app.idleScene(); } }); };
  }
}
