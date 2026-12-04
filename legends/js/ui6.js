// Release extras: editions, features, remixes, deluxe editions and leaks.
import * as G from './game.js';
import * as EX from './extras.js';
import * as FB from './fanbase.js';
import { genreName } from './world.js';
import { esc, toast, render } from './ui.js';
import * as SFX from './sfx.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; document.body.appendChild(n); return n; };
const modal = html => { const old = $('modal'); if (old) old.remove(); return el(`<div id="modal"><div class="box">${html}</div></div>`); };
const close = () => { const m = $('modal'); if (m) m.remove(); };
const done = () => { close(); render(); };

export function editionsPicker(p) {
  const cur = p.ed || 0;
  const m = modal(`<div class="muted small">${esc(p.title)}</div><h2>Editions & merch</h2>
    <div class="muted small" style="margin-bottom:8px">More versions mean more copies sold in week one. Push it too far and fans call it a cash grab.</div>
    <div style="display:flex;flex-direction:column;gap:6px">${EX.editions().map(e => `<button class="opt edp${cur === e.k ? ' on' : ''}" data-k="${e.k}" style="text-align:left"><b>${esc(e.name)}</b><small>${e.k ? `First week +${Math.round((e.mult - 1) * 100)}% · ${e.risk >= .3 ? 'high' : e.risk >= .1 ? 'some' : 'low'} backlash risk · ${G.fmtM(e.cost)}` : 'Just the album'}</small></button>`).join('')}</div>
    <button class="btn ghost" id="edX" style="width:100%;margin-top:10px">Done</button>`);
  m.querySelectorAll('.edp').forEach(b => b.onclick = () => { if (!EX.setEditions(p, +b.dataset.k)) return toast('Not enough money for that.', 'bad'); editionsPicker(p); render(); });
  $('edX').onclick = done;
}

export function featurePicker(s) {
  const S = G.state(), opts = EX.featureOptions(s);
  const m = modal(`<div class="muted small">${esc(s.title || 'Untitled song')}</div><h2>Add a featured artist</h2>
    <div class="muted small" style="margin-bottom:8px">Their fans hear the song too. An artist from another genre reaches new people, but the chemistry is less certain.</div>
    <div style="display:flex;flex-direction:column;gap:6px">${opts.map((o, i) => `<button class="opt ftp" data-i="${i}" style="text-align:left"><b>${esc(o.name)}</b> <span class="pill ${o.cross ? 'warn' : 'ice'}">${esc(genreName(o.g))}</span><small>+${Math.round((o.reach - 1) * 100)}% plays · quality ${o.qd[0]} to +${o.qd[1]} · ${G.fmtM(o.fee)}</small></button>`).join('')}</div>
    <button class="btn ghost" id="ftX" style="width:100%;margin-top:10px">Keep it solo</button>`);
  m.querySelectorAll('.ftp').forEach(b => b.onclick = () => { const o = opts[+b.dataset.i], qd = EX.addFeature(s, o); if (qd == null) return toast('Not enough money for that feature.', 'bad'); SFX.play('good'); toast(`${o.name} is on the song. Quality ${qd >= 0 ? '+' : ''}${qd}.`, qd >= 0 ? 'good' : 'bad'); done(); });
  $('ftX').onclick = done;
}

export function remixPicker(p) {
  const S = G.state(), ss = G.projSongs(p).filter(s => s.released && !s.rmx && !(S.remixes || []).some(r => r.sid === s.id)).sort((a, b) => (b.week || 0) - (a.week || 0));
  let sel = ss[0] && ss[0].id;
  const draw = () => {
    const m = modal(`<div class="muted small">${esc(p.title)}</div><h2>Remix a song</h2>
      ${ss.length ? `<div class="lbl">Which song</div><div class="opts">${ss.slice(0, 8).map(s => `<button class="opt rms${sel === s.id ? ' on' : ''}" data-s="${s.id}">${esc(s.title)}<small>${G.fmtN(s.week || 0)} this week${s.rank ? ' · #' + s.rank : ''}</small></button>`).join('')}</div>
      <div class="lbl">What kind</div><div style="display:flex;flex-direction:column;gap:6px">${EX.REMIXES.map(r => `<button class="opt rmk" data-k="${r.id}" style="text-align:left"><b>${esc(r.name)}</b><small>${esc(r.desc)} +${Math.round((r.k - 1) * 100)}% for ${r.wks} weeks · ${G.fmtM(EX.remixCost(r))}</small></button>`).join('')}</div>
      <div class="muted small" style="margin-top:6px">Remixes come out two weeks after you order them, and count toward the original on the charts.</div>` : '<div class="muted">Every song here already has a remix.</div>'}
      <button class="btn ghost" id="rmX" style="width:100%;margin-top:10px">Close</button>`);
    m.querySelectorAll('.rms').forEach(b => b.onclick = () => { sel = b.dataset.s; draw(); });
    m.querySelectorAll('.rmk').forEach(b => b.onclick = () => { const s = S.songs.find(x => x.id === sel); const r = EX.startRemix(s, b.dataset.k); if (!r) return toast('Not enough money for that remix.', 'bad'); toast(`The remix of "${s.title}" comes out ${G.D.fmt(r.date)}${r.who ? `, with ${r.who}` : ''}.`, 'good'); done(); });
    $('rmX').onclick = done;
  };
  draw();
}

export function deluxe(p) {
  const m = modal(`<div class="muted small">${esc(p.title)}</div><h2>Deluxe edition</h2>
    <div class="muted small">Write and record a few new songs and put the album out again in six weeks. The charts count it with the original, so ${esc(p.title)} climbs back up, and its old songs get a second wind.</div>
    <div class="opts" style="margin-top:10px">${[2, 3, 5].map(n => `<button class="opt dlx" data-n="${n}">${n} new songs<small>masters due in 5 weeks</small></button>`).join('')}</div>
    <button class="btn ghost" id="dlX" style="width:100%;margin-top:10px">Not now</button>`);
  m.querySelectorAll('.dlx').forEach(b => b.onclick = () => { const q = EX.startDeluxe(p, +b.dataset.n); toast(`${q.title} is on the schedule: out ${G.D.fmt(q.release)}. Find it in Projects.`, 'good'); done(); });
  $('dlX').onclick = done;
}

export function leak(info) {
  const { p, s } = info; SFX.play('bad');
  return new Promise(res => {
    const opts = EX.leakOptions(p);
    const m = modal(`<div class="muted small">${esc(p.title)} · out ${G.D.fmt(p.release)}</div><h2>"${esc(s.title || 'A song')}" leaked</h2>
      <div class="muted small" style="margin-bottom:8px">A finished song from ${esc(p.title)} is all over the internet. What do you do?</div>
      <div style="display:flex;flex-direction:column;gap:6px">${opts.map(o => `<button class="opt lko" data-k="${o.id}" style="text-align:left"><b>${esc(o.name)}</b><small>${esc(o.desc)}</small></button>`).join('')}</div>`);
    m.querySelectorAll('.lko').forEach(b => b.onclick = () => { const msg = EX.handleLeak(p, s, b.dataset.k); close(); toast(msg, b.dataset.k === 'drop' ? 'good' : ''); render(); res(); });
  });
}

// Plant an Easter egg during a tease rollout.
export function egg(p) {
  const y = G.D.year(G.state().date), spots = FB.EGG_SPOTS.filter(x => x.ok(y));
  let spot = spots[0].id;
  return new Promise(res => {
    const draw = () => {
      const m = modal(`<div class="muted small">${esc(p.title)} · out ${G.D.fmt(p.release)}</div><h2>🥚 Plant an Easter egg</h2>
        <div class="muted small" style="margin-bottom:8px">You're teasing the album. Hide a clue and see if fans crack it. Superfans make it likelier.</div>
        <div class="lbl">Where</div><div class="opts">${spots.map(x => `<button class="opt egs${spot === x.id ? ' on' : ''}" data-k="${x.id}">${esc(x.name)}</button>`).join('')}</div>
        <div class="lbl">How hard</div><div style="display:flex;flex-direction:column;gap:6px">${FB.EGG_LEVELS.map(l => `<button class="opt egl" data-k="${l.id}" style="text-align:left"><b>${esc(l.name)}</b><small>${esc(l.desc)} About ${Math.round(Math.min(.97, l.p + FB.seg().s) * 100)}% chance · +${l.hype} hype</small></button>`).join('')}</div>
        <button class="btn ghost" id="egX" style="width:100%;margin-top:10px">Not this time</button>`);
      m.querySelectorAll('.egs').forEach(b => b.onclick = () => { spot = b.dataset.k; draw(); });
      m.querySelectorAll('.egl').forEach(b => b.onclick = () => { FB.plantEgg(p, spot, b.dataset.k); close(); toast('Planted. Now wait and watch the fan theories roll in.', 'good'); render(); res(); });
      $('egX').onclick = () => { close(); res(); };
    };
    draw();
  });
}
