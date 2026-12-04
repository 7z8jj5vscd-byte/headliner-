// Your team, burnout and breaks (You → Team), and tour extras (Live → Merch & guests, finished tours).
import * as G from './game.js';
import * as CR from './crew.js';
import { esc, toast, render } from './ui.js';
import * as SFX from './sfx.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.onclick = e => { e.stopPropagation(); fn(el, e); render(); });
const bar = (v, col) => `<div class="prog"><i style="width:${v}%;background:${col}"></i></div>`;

export function team(body) {
  const S = G.state(), b = CR.burn(), h = S.hiatus, onBreak = CR.onHiatus();
  const col = b >= 85 ? 'var(--bad)' : b >= 60 ? 'var(--warn)' : 'var(--good)';
  let x = `<div class="card"><div class="row sb"><h3>How you're doing</h3><b style="color:${col}">${CR.burnLabel()}</b></div>
    <div class="row sb small"><span>Burnout</span><b>${Math.round(b)}</b></div>${bar(b, col)}
    <div class="muted small" style="margin-top:6px">Every working day and every show adds a little. Days off take it away, and two in a row help more.${b >= 60 ? ' Right now work is slower and shows are flatter.' : ''}</div></div>`;
  if (onBreak) x += `<div class="card"><h3>On a break</h3><div class="muted small">Back on ${G.D.fmt(h.to)}. Hype fades while you're away, but your next release gets a comeback boost.</div></div>`;
  else {
    x += `<div class="card"><h3>Take a break</h3><div class="muted small" style="margin-bottom:8px">Step away for a while. Hype drops and some fans drift, but burnout clears and your next release gets a comeback boost. Nothing can be booked or due during it.</div>
      <div class="opts">${[4, 8, 16, 26].map(w => { const c = CR.hiatusCheck(w); return `<button class="opt hia" data-w="${w}" ${c.ok ? '' : 'disabled style="opacity:.45"'}>${w} weeks<small>+${Math.round(Math.min(.3, w * .015) * 100)}% comeback</small></button>`; }).join('')}</div>
      ${(() => { const c = CR.hiatusCheck(4); return c.ok ? '' : `<div class="small" style="color:var(--warn);margin-top:6px">Not now: ${esc(c.why)}</div>`; })()}</div>`;
  }
  if (S.comeback) x += `<div class="card"><div class="kv"><span>Comeback boost ready</span><b style="color:var(--good)">+${Math.round((S.comeback.k - 1) * 100)}%</b></div><div class="muted small">For your next release, until ${G.D.fmt(S.comeback.until)}.</div></div>`;
  const pay = CR.payroll();
  x += `<div class="card"><div class="row sb"><h3>Your team</h3><span class="muted small">${pay ? G.fmtM(pay) + '/week' : 'nobody yet'}</span></div><div class="muted small">The best people only work with bigger names. Right now you can hire up to ${esc(CR.LV_NAMES[CR.lvCap()].toLowerCase())}.</div></div>`;
  for (const r of CR.ROLES) {
    const m = CR.team()[r.id];
    x += `<div class="card"><div class="row sb"><b>${r.icon} ${r.name}</b>${m ? `<span class="pill ice">${esc(CR.LV_NAMES[m.lv])}</span>` : ''}</div><div class="muted small">${r.desc}</div>`;
    if (m) x += `<div class="kv" style="margin-top:6px"><span>${esc(m.name)}</span><b>${esc(r.fx(m.lv))}</b></div><div class="kv small"><span>Pay</span><span>${G.fmtM(CR.salary(m.lv))}/week</span></div>
      <div class="row" style="gap:8px;margin-top:6px">${m.lv < CR.lvCap() ? `<button class="btn small tlv" data-r="${r.id}">Level up · ${G.fmtM(CR.raiseCost(m))}</button>` : ''}<button class="btn ghost small tfi" data-r="${r.id}">Let go</button></div>`;
    else x += `<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${CR.candidates(r.id).map((c, i) => `<button class="opt thi" data-r="${r.id}" data-i="${i}" style="text-align:left"><b>${esc(c.name)}</b> <span class="pill">${esc(CR.LV_NAMES[c.lv])}</span><small>${esc(r.fx(c.lv))} · ${G.fmtM(CR.salary(c.lv))}/week · ${G.fmtM(CR.hireCost(c.lv))} to sign</small></button>`).join('')}</div>`;
    x += '</div>';
  }
  body.innerHTML = x;
  on('.hia', el => { const w = +el.dataset.w, c = CR.takeHiatus(w); if (!c.ok) return toast(c.why, 'bad'); SFX.play('good'); toast(`You're on a break until ${G.D.fmt(c.to)}. Rest up.`, 'good'); });
  on('.thi', el => { const r = el.dataset.r, c = CR.candidates(r)[+el.dataset.i]; if (!CR.hire(r, c)) return toast('Not enough money to sign them.', 'bad'); SFX.play('good'); toast(`${c.name} is on your team.`, 'good'); });
  on('.tlv', el => { const k = CR.levelUp(el.dataset.r); if (k === 'money') toast('Not enough money for that.', 'bad'); else if (k === 'cap') toast('They\'re as good as your career allows right now.', 'bad'); else toast('Level up! They\'re better at their job now.', 'good'); });
  on('.tfi', el => { const m = CR.fire(el.dataset.r); if (m) toast(`${m.name} is off the team. Two weeks' severance paid.`); });
}

// Live → Merch & guests
export function liveExtras(t) {
  const k = CR.merchOf(t), g = t.guests || 0;
  return `<div class="card"><h3>Merch booth</h3><div class="muted small">Fans buy shirts, hoodies and tour books every night. The more you offer, the more you make.</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${CR.MERCH.map((m, i) => `<button class="opt mer${k === i ? ' on' : ''}" data-k="${i}" style="text-align:left"><b>${esc(m.name)}</b><small>${esc(m.desc)}${m.per ? ` · about ${G.fmtM(t.cap * .85 * t.price * m.per * .55)} a night` : ''}${CR.merchSetup(t, i) ? ` · ${G.fmtM(CR.merchSetup(t, i))} to set up` : ''}</small></button>`).join('')}</div></div>
    <div class="card"><h3>Guest stars</h3><div class="muted small">Another artist walks out for a song. The crowd goes wild (+6 to the show), and their fans notice. They're paid per night.</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${CR.GUESTS.map((x, i) => `<button class="opt gst${g === i ? ' on' : ''}" data-k="${i}" style="text-align:left"><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></button>`).join('')}</div></div>`;
}
export function wireLive(t) {
  on('.mer', el => { if (!CR.setMerch(t, +el.dataset.k)) toast('Not enough money for that.', 'bad'); });
  on('.gst', el => { t.guests = +el.dataset.k; });
}
// Live → finished tours: films and live albums
export function finished(past) {
  return `<div class="card"><h3>Finished tours</h3>${past.map(x => `<div class="kv"><span>${esc(x.name)}</span><b>${Math.round(x.ratingSum / x.shows.length)}% · ${G.fmtM(x.revenue)}</b></div>
    ${CR.canFilm(x) || CR.canLive(x) || x.film || x.live ? `<div class="row" style="gap:6px;margin:4px 0 8px;flex-wrap:wrap">
      ${x.film ? `<span class="pill ice">🎬 film ${x.film > G.state().date ? 'out ' + G.D.fmt(x.film) : 'out'}</span>` : CR.canFilm(x) ? `<button class="btn ghost small tfilm" data-t="${x.id}">🎬 Concert film · ${G.fmtM(CR.filmCost(x))}</button>` : ''}
      ${x.live ? `<span class="pill ice">💿 live album ${x.live > G.state().date ? 'out ' + G.D.fmt(x.live) : 'out'}</span>` : CR.canLive(x) ? `<button class="btn ghost small tlive" data-t="${x.id}">💿 Live album · ${G.fmtM(CR.liveCost(x))}</button>` : ''}</div>` : ''}`).join('')}
    ${past.some(x => CR.canFilm(x)) ? `<div class="muted small">A ${esc(CR.filmKind().toLowerCase())} earns money and wins new fans. A live album brings the songs from the setlist back into rotation.</div>` : ''}</div>`;
}
export function wireFinished() {
  const S = G.state(), T = id => S.tours.find(x => x.id === id);
  on('.tfilm', el => { const d = CR.makeFilm(T(el.dataset.t)); if (!d) return toast('Not enough money for that.', 'bad'); toast(`The concert film comes out ${G.D.fmt(d)}.`, 'good'); });
  on('.tlive', el => { const d = CR.makeLive(T(el.dataset.t)); if (!d) return toast('Not enough money for that.', 'bad'); toast(`The live album comes out ${G.D.fmt(d)}.`, 'good'); });
}
