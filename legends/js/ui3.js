// Show nights: the pre-show plan (costume variants, surprise songs) and the show you perform yourself.
import * as G from './game.js';
import { defaultLook } from './avatar.js';
import { esc, toast, render, showHUD, closePanel } from './ui.js';
import * as SFX from './sfx.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; document.body.appendChild(n); return n; };
const song = id => G.state().songs.find(s => s.id === id);

// ---------- before the show ----------
// Returns 'perform' or 'sim'. The choices are stored with G.planTonight.
export function preShow(t, sh) {
  return new Promise(done => {
    const S = G.state(), acts = G.showActs(t), slots = G.surpriseSlots(t), pool = G.surprisePool(t).slice(0, 18);
    const played = new Set(t.played || []), seen = new Set(t.varSeen || []);
    const tn = G.planTonight(t, sh); // the manager's suggestion; you can change it
    const n = t.shows.indexOf(sh) + 1, ven = (t.venues || {})[sh.city], cap = ven ? ven.cap : t.cap;
    const demand = t.kind === 'opener' ? cap * .85 : Math.min(cap, G.cityDemand(t, sh.city));
    const draw = () => {
      const m = $('modal') || el('<div id="modal"><div class="box"></div></div>');
      m.querySelector('.box').innerHTML = `<div class="muted small">Tonight · show ${n} of ${t.shows.length} · ${esc(t.name)}</div>
        <h2>${esc(ven ? ven.name : sh.city)}</h2>
        <div class="muted small">${esc(sh.city)} · about ${G.fmtN(demand)} of ${G.fmtN(cap)} tickets sold</div>
        ${acts.length ? `<div class="lbl">Costumes${acts[0].real ? ' · from the real tour' : ''}</div>
        ${acts.map((a, i) => `<div class="pact"><b>${i + 1}. ${esc(a.name)}</b><div class="opts">${a.variants.map((v, k) => `<button class="opt pvar${tn.vars[i] === k ? ' on' : ''}" data-a="${i}" data-k="${k}"><i class="sw2" style="background:${v.look.topCol}"></i>${esc(v.name)}${seen.has(i + ':' + k) ? '' : ' <span class="pill gold">new</span>'}</button>`).join('')}</div></div>`).join('')}` : ''}
        ${slots ? `<div class="lbl">Surprise songs · pick ${slots}</div><div class="muted small" style="margin-bottom:6px">Fans go wild for a song you haven't played on this tour yet.</div>
        <div class="opts">${pool.length ? pool.map(s => `<button class="opt psur${tn.surprise.includes(s.id) ? ' on' : ''}" data-s="${s.id}">${tn.surprise.indexOf(s.id) >= 0 ? (tn.surprise.indexOf(s.id) ? '🎹 ' : '🎸 ') : ''}${esc(s.title)}${played.has(s.id) ? ' <small>played</small>' : ' <span class="pill gold">★</span>'}</button>`).join('') : '<span class="muted small">Every song you have is already in the setlist.</span>'}</div>` : ''}
        <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:16px">
          <button class="btn" id="psGo">🎤 Perform the show</button>
          <button class="btn ghost" id="psSim">Simulate tonight</button>
          <button class="btn ghost small" id="psAuto">Simulate the rest of this tour</button></div>`;
      m.querySelectorAll('.pvar').forEach(b => b.onclick = () => { tn.vars[+b.dataset.a] = +b.dataset.k; draw(); });
      m.querySelectorAll('.psur').forEach(b => b.onclick = () => { const id = b.dataset.s, i = tn.surprise.indexOf(id); if (i >= 0) tn.surprise.splice(i, 1); else { if (tn.surprise.length >= slots) tn.surprise.shift(); tn.surprise.push(id); } draw(); });
      $('psGo').onclick = () => { m.remove(); done('perform'); };
      $('psSim').onclick = () => { m.remove(); done('sim'); };
      $('psAuto').onclick = () => { t.autoRest = true; m.remove(); toast('The rest of the tour will play out on its own. Turn shows back on in Live.'); done('sim'); };
    };
    draw();
  });
}

// ---------- the show ----------
const SHOTS = [
  { yaw: Math.PI * .92, h: 2.2, dist: 3.7 }, // from behind you, out over the crowd
  { yaw: 0, h: 2.8, dist: 10 },               // front of house, over the crowd's heads
  { yaw: .9, h: 1.5, dist: 5 },               // side of stage
  { yaw: Math.PI * .96, h: 3.6, dist: 3.8 },  // high over your shoulder, the whole room
  { yaw: -.8, h: 1.6, dist: 5.5 },
];
function program(t, tn) {
  const acts = G.showActs(t), set = t.setlist.map(song).filter(Boolean), out = [];
  const per = Math.max(1, Math.ceil(set.length / acts.length)), sur = tn.surprise.map(song).filter(Boolean);
  acts.forEach((a, i) => {
    const v = a.variants[tn.vars[i] || 0] || a.variants[0];
    out.push({ type: 'act', name: a.name, variant: v.name, look: v.look, first: i === 0 });
    const chunk = set.slice(i * per, (i + 1) * per);
    if (i === acts.length - 1 && sur.length) sur.forEach((s, k) => out.push({ type: 'song', s, surprise: k ? 'piano' : 'guitar' }));
    chunk.forEach(s => out.push({ type: 'song', s }));
  });
  if (!acts.length) { sur.forEach((s, k) => out.push({ type: 'song', s, surprise: k ? 'piano' : 'guitar' })); set.forEach(s => out.push({ type: 'song', s })); }
  const songs = out.filter(x => x.type === 'song'); if (songs.length) songs[songs.length - 1].closer = true;
  return out;
}
const LINES = {
  great: ['The whole room sings every word.', 'The floor is shaking.', 'You can barely hear yourself over the crowd.', 'A sea of phone lights.'],
  good: ['The crowd is with you.', 'Big cheers at the chorus.', 'Fans dancing in the aisles.'],
  meh: ['A few people check their phones.', 'The energy dips a little.'],
};
export async function perform(t, sh, tn) {
  const S = G.state(), st = app.stage, prevSet = st.curKey, r = G.tourReady(t);
  showHUD(false); closePanel(); SFX.play('whoosh');
  st.clearNPCs(); st.setSet(G.showSet(t, sh.city)); st.blurTarget = 1.2; st.setBanner(`LIVE IN ${sh.city.toUpperCase()}`);
  st.setFrame('event', SHOTS[0]); st.dolly(.4, .4, 3); st.setCrowdEnergy(.5); st.setFX(['lights']);
  const prog = program(t, tn), nSongs = prog.filter(x => x.type === 'song').length, ven = (t.venues || {})[sh.city];
  const ui = el(`<div id="perf"><div class="ptop"><small>${esc(t.name)}</small><b>${esc(ven ? ven.name : sh.city)}</b><span id="pfSong"></span></div>
    <div class="pmeter"><i id="pfMeter"></i><small>CROWD</small></div><div id="pfPop"></div>
    <div class="pbot"><div class="plane" id="pfLane"><div class="ptarget"></div></div>
    <button id="pfTap">TAP</button><div class="row" style="gap:8px;justify-content:center"><button class="btn ghost small" id="pfSkip">Skip song</button><button class="btn ghost small" id="pfAuto">Finish automatically</button></div></div></div>`);
  let auto = false, skip = false, energy = .5, combo = 0, scores = [];
  $('pfSkip').onclick = e => { e.stopPropagation(); skip = true; };
  $('pfAuto').onclick = e => { e.stopPropagation(); auto = true; skip = true; };
  const pop = (txt, cls = '') => { const p = $('pfPop'); p.className = cls; p.innerHTML = txt; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; };
  const meter = () => { $('pfMeter').style.height = Math.round(energy * 100) + '%'; st.setCrowdEnergy(.25 + energy * .75); };
  const autoScore = () => .5 + r.overall * .3 + Math.random() * .1;
  const mj = S.legend === 'mj' && S.mode === 'legend';
  let k = 0;
  for (const seg of prog) {
    if (seg.type === 'act') {
      if (auto) { st.setArtist(defaultLook(seg.look)); continue; }
      ui.classList.add('dark'); $('pfSong').innerHTML = `<i>${seg.first ? 'Opening look' : 'Costume change'}</i>`;
      pop(`<small>${seg.first ? 'Tonight you open in' : 'Costume change'}</small>${esc(seg.name)}<small>${esc(seg.variant)}</small>`, 'act');
      await wait(seg.first ? 500 : 900); st.setArtist(defaultLook(seg.look)); st.artistYaw = Math.PI * .8; st.artist.setAnim('pose'); st.setFrame('event', { yaw: .3, h: 1.9, dist: 4.5 });
      await wait(1300); ui.classList.remove('dark'); st.artistYaw = 0;
      continue;
    }
    k++;
    if (auto) { scores.push(autoScore()); continue; }
    const s = seg.s;
    $('pfSong').innerHTML = `${seg.surprise ? `<span class="pill gold">Surprise song · ${seg.surprise}</span> ` : seg.closer ? '<span class="pill gold">Closer</span> ' : ''}${esc(s.title)} <small>${k}/${nSongs}</small>`;
    const shot = seg.surprise ? { yaw: .2, h: 1.45, dist: 4 } : SHOTS[(k + (s.title.length % 3)) % SHOTS.length];
    st.setFrame('event', shot); st.dolly(.15, .15, 2.5);
    st.artist.setAnim(seg.surprise === 'guitar' ? 'guitar' : seg.surprise ? 'sing' : seg.closer ? 'dance' : (mj && k % 3 === 0 ? 'moonwalk' : ['sing', 'dance', 'point', 'sing', 'spin'][k % 5]));
    st.setFX(seg.surprise ? ['spot'] : seg.closer && (t.extras || []).includes('pyro') ? ['confetti', 'lights'] : shot.yaw > 1.5 ? ['lights'] : []);
    skip = false;
    const sc = await rhythm(() => skip, (q) => {
      combo = q > 0 ? combo + 1 : 0; energy = Math.max(.05, Math.min(1, energy * .85 + (q === 1 ? .19 : q > 0 ? .12 : 0)));
      meter(); pop(q === 1 ? 'Perfect!' : q > 0 ? 'Good' : 'Miss', q === 1 ? 'pf' : q > 0 ? 'gd' : 'ms');
      if (combo && combo % 8 === 0) { st.artist.setAnim('cheer'); SFX.play('crowd', .7); }
    }, s.q);
    const fin = sc == null ? autoScore() : sc; scores.push(fin);
    pop(`<small>${esc(s.title)}</small>${fin > .8 ? LINES.great[k % 4] : fin > .55 ? LINES.good[k % 3] : LINES.meh[k % 2]}`, 'line');
    if (fin > .8) SFX.play('crowd', .8);
    await wait(skip ? 200 : 1100);
  }
  // encore and bow
  ui.querySelector('.pbot').style.display = 'none';
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : .6, perf = Math.round(35 + 65 * avg);
  st.setFrame('event', SHOTS[0]); st.artistYaw = Math.PI; st.artist.setAnim('bow'); st.setFX(['confetti', 'lights']); st.setCrowdEnergy(1); SFX.play('crowd', 1);
  pop(`<small>Thank you, ${esc(sh.city)}!</small>Performance ${perf}%<small>Tap to continue</small>`, 'act');
  await new Promise(res => { const go = () => { ui.removeEventListener('click', go); res(); }; setTimeout(() => ui.addEventListener('click', go), 400); });
  ui.remove(); st.setFX([]); st.setBanner(null); app.applyLook(); st.artistYaw = 0;
  showHUD(true); st.setFrame('side'); if (prevSet) st.setSet(prevSet); st.blurTarget = st.cur ? st.cur.blur : 6;
  return perf;
}
// One song: notes slide in from the right; tap as each crosses the ring. Returns 0..1, or null if skipped.
function rhythm(skipped, onHit, q) {
  return new Promise(res => {
    const lane = $('pfLane'), W = lane.clientWidth, tx = W * .16, speed = Math.max(160, W * .5);
    const n = 8, notes = []; let at = 1.1;
    for (let i = 0; i < n; i++) { notes.push({ t: at, el: Object.assign(document.createElement('i'), { className: 'pnote' }), done: false, q: 0 }); at += .5 + Math.random() * .35 - (q > 80 ? .05 : 0); }
    notes.forEach(o => lane.appendChild(o.el));
    const t0 = performance.now() / 1000, end = at + .6;
    const tap = e => {
      if (e && e.type === 'keydown' && e.code !== 'Space') return;
      if (e) e.preventDefault();
      const now = performance.now() / 1000 - t0, o = notes.find(x => !x.done && Math.abs(x.t - now) < .26);
      $('pfTap').classList.remove('hit'); void $('pfTap').offsetWidth; $('pfTap').classList.add('hit');
      if (!o) return;
      const d = Math.abs(o.t - now); o.done = true; o.q = d < .09 ? 1 : d < .18 ? .6 : 0; o.el.className = 'pnote ' + (o.q === 1 ? 'pf' : o.q ? 'gd' : 'ms'); onHit(o.q);
    };
    $('pfTap').onpointerdown = tap; addEventListener('keydown', tap);
    const loop = () => {
      const now = performance.now() / 1000 - t0;
      for (const o of notes) {
        o.el.style.transform = `translateX(${tx + (o.t - now) * speed}px)`;
        if (!o.done && now - o.t > .26) { o.done = true; o.q = 0; o.el.className = 'pnote ms'; onHit(0); }
      }
      if (skipped()) return finish(null);
      if (now > end) return finish(notes.reduce((a, o) => a + o.q, 0) / n);
      requestAnimationFrame(loop);
    };
    const finish = v => { removeEventListener('keydown', tap); $('pfTap').onpointerdown = null; notes.forEach(o => o.el.remove()); res(v); };
    requestAnimationFrame(loop);
  });
}

// ---------- after a show you performed ----------
export function showResult(b) {
  return new Promise(done => {
    const m = el(`<div id="modal"><div class="box"><div class="muted small">${esc(b.tour.name)}</div><h2>${esc(b.venue || b.city)}</h2>
      <div class="stats3"><div><b>${b.rating}%</b><small>show rating</small></div><div><b>${G.fmtN(b.att)}</b><small>of ${G.fmtN(b.cap)} seats</small></div><div><b>${G.fmtM(b.money)}</b><small>tonight</small></div></div>
      <div class="kv"><span>Your performance</span><b>${b.perf}%</b></div><div class="kv"><span>New fans</span><b>+${G.fmtN(b.fans)}</b></div>
      ${b.guest ? `<div class="kv"><span>Special guest</span><b>⭐ ${esc(b.guest)}</b></div>` : ''}${b.merch ? `<div class="kv"><span>Merch sold</span><b>${G.fmtM(b.merch)}</b></div>` : ''}
      ${b.firsts.length ? `<div class="kv"><span>First time on this tour</span><b>${b.firsts.map(esc).join(', ')}</b></div>` : ''}
      <button class="btn" style="width:100%;margin-top:14px" id="srOk">Continue</button></div></div>`);
    $('srOk').onclick = () => { m.remove(); done(); };
  });
}
