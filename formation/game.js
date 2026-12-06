/* Formation: a choreographer career. Build 8-count phrases, place dancers on a stage grid,
   rehearse, and watch the routine play out in 3D. Real artists appear by name; every job is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: take jobs from pop stars, build routines phrase by phrase from formations and a move library, place dancers on the stage grid yourself, rehearse your crew, then watch the performance play out in 3D to the beat. Viral dance challenges, a crew to hire and train, and Best Choreography at the VMAs.']];
const { pick, int, chance, clamp, sample, esc, money, num } = HL;
const SL = HL.slots('fm-');
const COLS = 7, ROWS = 5;

// ------------------------------------------------------------------ data
const VIBES = { hype: 'Hype', sultry: 'Sultry', emotional: 'Emotional', quirky: 'Quirky', fierce: 'Fierce', retro: 'Retro' };
const MOVES = [
  { t: 'Groove', e: 2, d: 1, v: ['hype', 'retro', 'quirky'], catchy: .3, act: 'dance' },
  { t: 'Sharp hits', e: 4, d: 3, v: ['fierce', 'hype'], catchy: .2, act: 'point' },
  { t: 'Body roll', e: 2, d: 2, v: ['sultry'], catchy: .3, act: 'dance' },
  { t: 'Floorwork', e: 3, d: 4, v: ['sultry', 'emotional', 'fierce'], catchy: 0, act: 'sit' },
  { t: 'Contemporary reach', e: 2, d: 3, v: ['emotional'], catchy: 0, act: 'wave' },
  { t: 'Kick line', e: 4, d: 2, v: ['retro', 'hype'], catchy: .2, act: 'dance' },
  { t: 'Tutting', e: 3, d: 4, v: ['quirky', 'fierce'], catchy: .3, act: 'point' },
  { t: 'Voguing', e: 4, d: 3, v: ['fierce', 'sultry'], catchy: .3, act: 'pose' },
  { t: 'Ripple', e: 3, d: 2, v: ['emotional', 'hype'], catchy: .1, act: 'wave', wowWith: 'Column' },
  { t: 'Lift', e: 5, d: 5, v: ['emotional', 'fierce'], catchy: 0, act: 'cheer' },
  { t: 'Freeze', e: 1, d: 1, v: [], catchy: 0, act: 'pose' },
  { t: 'Flips and tricks', e: 5, d: 5, v: ['hype'], catchy: 0, act: 'cheer' },
  { t: 'Hand choreo', e: 2, d: 1, v: ['quirky', 'sultry'], catchy: .7, act: 'clap' },
  { t: 'Popping', e: 3, d: 3, v: ['retro', 'quirky'], catchy: .3, act: 'dance' },
  { t: 'Stomp', e: 5, d: 2, v: ['fierce', 'hype'], catchy: .4, act: 'dance' }
];
// 9 spots each; the first is always the star
const FORMS = {
  'V': { sym: 1, wow: 2, pts: [[3, 4], [2, 3], [4, 3], [1, 2], [5, 2], [0, 1], [6, 1], [2, 1], [4, 1]] },
  'Line': { sym: 1, wow: 1, pts: [[3, 3], [2, 3], [4, 3], [1, 3], [5, 3], [0, 3], [6, 3], [2, 1], [4, 1]] },
  'Arrow': { sym: 1, wow: 2, pts: [[3, 1], [2, 2], [4, 2], [1, 3], [5, 3], [0, 4], [6, 4], [3, 3], [3, 2]] },
  'Diamond': { sym: 1, wow: 3, pts: [[3, 4], [2, 3], [4, 3], [3, 2], [1, 2], [5, 2], [2, 1], [4, 1], [3, 0]] },
  'Two lines': { sym: 1, wow: 1, pts: [[3, 4], [1, 2], [5, 2], [3, 2], [0, 1], [2, 1], [4, 1], [6, 1], [3, 0]] },
  'Checker': { sym: 1, wow: 2, pts: [[3, 3], [1, 3], [5, 3], [2, 2], [4, 2], [0, 2], [6, 2], [1, 1], [5, 1]] },
  'Circle': { sym: 1, wow: 3, pts: [[3, 2], [2, 1], [4, 1], [1, 2], [5, 2], [2, 3], [4, 3], [3, 0], [3, 4]] },
  'Huddle': { sym: 1, wow: 1, pts: [[3, 3], [2, 2], [4, 2], [2, 3], [4, 3], [3, 2], [2, 1], [4, 1], [3, 1]] },
  'Scatter': { sym: 0, wow: 2, pts: [[3, 4], [0, 1], [6, 0], [1, 3], [5, 2], [2, 0], [4, 1], [6, 3], [0, 4]] },
  'Column': { sym: 1, wow: 3, pts: [[3, 4], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [4, 0], [2, 1], [4, 1]] },
  'Diagonal': { sym: 0, wow: 2, pts: [[3, 4], [2, 3], [4, 4], [1, 2], [5, 4], [0, 1], [6, 3], [1, 0], [5, 2]] }
};
const ARTISTS = ['Beyoncé', 'Taylor Swift', 'Dua Lipa', 'Doja Cat', 'Tate McRae', 'Sabrina Carpenter', 'Chappell Roan', 'Rosé', 'Usher', 'Janet Jackson', 'Bruno Mars', 'Lady Gaga', 'Ariana Grande', 'Lisa', 'Jung Kook', 'Tyla', 'Megan Thee Stallion', 'Olivia Rodrigo', 'Jennifer Lopez', 'Missy Elliott'];
const SONG_W = ['Mirror', 'Velvet', 'Heat', 'Gravity', 'Overdrive', 'Honey', 'Satellite', 'Neon', 'Ricochet', 'Dangerous', 'Slow Motion', 'Karma', 'Glitter', 'Pressure', 'Electric', 'Afterglow', 'Bad Habit', 'Fever'];
const KINDS = [
  { id: 'creator', t: 'Creator video', rep: 0, n: [3, 4], dancers: [2, 4], days: [1, 2], pay: [800, 2500], reach: .5, diff: 45 },
  { id: 'video', t: 'Music video', rep: 10, n: [4, 5], dancers: [4, 6], days: [2, 4], pay: [8000, 25000], reach: 1.2, diff: 60 },
  { id: 'tv', t: 'TV performance', rep: 25, n: [4, 5], dancers: [5, 7], days: [2, 3], pay: [15000, 40000], reach: 1.5, diff: 68 },
  { id: 'tour', t: 'World tour number', rep: 40, n: [5, 6], dancers: [6, 8], days: [4, 6], pay: [40000, 90000], reach: 1.8, diff: 75 },
  { id: 'awards', t: 'Awards show opener', rep: 55, n: [5, 6], dancers: [7, 8], days: [3, 4], pay: [60000, 120000], reach: 2.6, diff: 80 },
  { id: 'halftime', t: 'Super Bowl halftime', rep: 75, n: [6, 6], dancers: [8, 8], days: [5, 6], pay: [200000, 350000], reach: 5, diff: 88 }
];
const FN = ['Kai', 'Imani', 'Luca', 'Zara', 'Mateo', 'Nia', 'Jules', 'Rio', 'Sasha', 'Theo', 'Amara', 'Dante', 'Mina', 'Ezra', 'Paz', 'Kenji', 'Lola', 'Andre', 'Yara', 'Felix'];
const STYLES = ['hip-hop', 'jazz', 'contemporary', 'ballet', 'krump', 'house', 'commercial', 'waacking'];
const HANDLES = ['dancetok', 'choreonerd', 'stanaccount', 'popculturekid', 'stagelefty', 'eightcount'];

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'week', selCell = null;
const save = () => S && SL.save(slot, S, `${S.player} · ${S.year} wk ${S.week} · rep ${Math.round(S.rep)}`);
function dancer(lo = 45, hi = 75) { const sk = int(lo, hi); const n = pick(FN); return { name: n + ' ' + String.fromCharCode(65 + int(0, 25)) + '.', skill: sk, style: pick(STYLES), fee: Math.round(sk * sk / 14 / 10) * 10, look: S3.randomLook({ age: int(19, 30), top: pick(['tee', 'tank']), bottom: pick(['pants', 'shorts', 'pants']) }) }; }
function newGame(name) {
  S = { player: name, year: 2026, week: 1, money: 6000, rep: 0, followers: 1200, crew: [dancer(), dancer(), dancer(), dancer()], job: null, offers: [], reel: [], feed: [], awards: 0, best: 0, phase: 'week', viral: 0 };
  makeOffers();
  HL.uni.register('formation', { newRun: true, summary: `${name} started choreographing` });
}
function makeOffers() {
  const ok = KINDS.filter(k => k.rep <= S.rep && (k.id !== 'halftime' || (S.week <= 4 && !S.hadHalftime)));
  S.offers = Array.from({ length: 3 }, () => {
    const k = ok.length > 1 && chance(.6) ? ok[ok.length - 1 - int(0, Math.min(1, ok.length - 1))] : pick(ok);
    const vibe = pick(Object.keys(VIBES));
    return { id: HL.uid(), kind: k.id, artist: k.id === 'creator' ? '@' + pick(['jaydancez', 'mikamoves', 'thefitqueen', 'tiktoktwins', 'dancewithdre']) : pick(ARTISTS), song: { t: pick(SONG_W), vibe, bpm: int(88, 132) }, n: int(...k.n), dancers: int(...k.dancers), days: int(...k.days), pay: Math.round(int(...k.pay) * (1 + S.rep / 200) / 100) * 100, reach: k.reach, diff: k.diff };
  });
}
const kindOf = j => KINDS.find(k => k.id === j.kind);

// ------------------------------------------------------------------ positions + scoring
function phrasePos(j, i) { const p = j.plan[i]; return (p.pos || FORMS[p.f].pts).slice(0, j.dancers); }
const dist = (a, b) => HL.avg(a.map((p, i) => Math.abs(p[0] - b[i][0]) + Math.abs(p[1] - b[i][1])));
function crewFor(j) { const c = S.crew.slice().sort((a, b) => b.skill - a.skill).slice(0, j.dancers - 1); while (c.length < j.dancers - 1) c.push({ name: 'Freelancer', skill: 55, free: true, look: S3.randomLook({ top: 'tee' }) }); return c; }
function scorePhrase(j, i, crewSkill) {
  const p = j.plan[i], m = MOVES.find(x => x.t === p.m), F = FORMS[p.f], n = j.plan.length, out = {};
  out.fit = m.v.includes(j.song.vibe) ? 12 : m.t === 'Freeze' ? 3 : -5;
  const target = 1.6 + 3.4 * (i / Math.max(1, n - 1));
  out.arc = -Math.round(Math.abs(m.e - target) * 3.5);
  const used = j.plan.slice(0, i).filter(x => x.m === p.m).length; out.variety = -used * 8 - (i && j.plan[i - 1].f === p.f && !p.pos ? 6 : 0);
  const pos = phrasePos(j, i); out.star = Math.round((pos[0][1] / (ROWS - 1)) * 6 - (Math.abs(pos[0][0] - 3) * 1.5));
  out.wow = Math.round(m.d * 3.5 + F.wow * 2 + (m.wowWith === p.f ? 8 : 0) + (p.pos ? 3 : 0));
  const tr = i ? dist(phrasePos(j, i - 1), pos) : 0;
  out.clean = Math.round(clamp(crewSkill * .8 + j.reh * 6 - m.d * 8 - Math.max(0, tr - 2.5) * 5 - j.fat * 4 + 22, 15, 100));
  if (m.t === 'Lift' && j.dancers < 3) out.clean -= 25;
  // two dancers on one spot
  const keys = pos.map(q => q.join(',')); if (new Set(keys).size < keys.length) { out.clash = -12; }
  out.total = clamp(Math.round(40 + out.fit + out.arc + out.variety + out.star + out.wow * .7 + (out.clean - 60) * .55 + (out.clash || 0)), 0, 100);
  return out;
}
function scoreRoutine(j) { const crew = crewFor(j); const sk = HL.avg(crew.map(c => c.skill)); const ps = j.plan.map((_, i) => scorePhrase(j, i, sk)); return { ps, total: Math.round(HL.avg(ps.map(p => p.total))) }; }

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !S); app.classList.toggle('notabs', !S);
  if (!S) return;
  HL.$('#hudT').textContent = S.player;
  HL.$('#hudS').textContent = `${S.year} · week ${S.week} · ${num(S.followers)} followers`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${money(S.money)}</b><span>Cash</span></div><div class="st"><b>${Math.round(S.rep)}</b><span>Rep</span></div>`;
  const tabs = [['week', '📅', 'Week'], ['studio', '🪩', 'Studio'], ['crew', '👟', 'Crew'], ['reel', '🎬', 'Reel'], ['feed', '📱', 'Feed']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="fmSave">Save now</button><button class="btn sm ghost" id="fmQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'fmSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'fmQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() { hud(); if (!S) return title(); ({ week: viewWeek, studio: viewStudio, crew: viewCrew, reel: viewReel, feed: viewFeed })[tab](); }

let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>Formation</h1><p class="muted">Choreograph for the biggest stars in pop. Build the routine eight counts at a time, place every dancer, rehearse, then watch it come alive.</p>
  <div class="stage3d" id="tst"></div>
  <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New choreographer · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
  <p class="tiny muted">Real artists appear by name. Every job, song and storyline is made up.</p><a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'dance', { cast: Array.from({ length: 7 }, () => S3.randomLook({ top: 'tank' })), positions: FORMS.V.pts });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; const p = HL.uni.profile(); HL.modal({ title: 'Your name', body: `<input type="text" id="pn" maxlength="24" value="${esc(p && p.name || '')}">`, choices: [{ t: 'Start dancing', btn: true, cls: 'primary', fn: h => { newGame(h.el.querySelector('#pn').value.trim() || 'You'); tStage.dispose(); tab = 'week'; save(); render(); } }], noFocus: true }); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = S.job ? 'studio' : 'week'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}

// ------------------------------------------------------------------ week
function viewWeek() {
  if (S.job) { app.innerHTML = `<div class="card"><h3>You're mid-job</h3><p>${esc(S.job.artist)} · "${esc(S.job.song.t)}"</p><button class="btn primary block" id="go">Back to the studio</button></div>`; HL.$('#go').onclick = () => { tab = 'studio'; render(); }; return; }
  app.innerHTML = `<h1>Week ${S.week}</h1><p class="muted">Pick a job, or use the week to grow.</p>
  <div class="card"><h3>Offers</h3><div class="choices">${S.offers.map((o, i) => `<button class="choice" data-o="${i}"><b>${kindOf(o).t} · ${esc(o.artist)}</b><span>"${esc(o.song.t)}" · ${VIBES[o.song.vibe]} · ${o.song.bpm} bpm · ${o.n} phrases · ${o.dancers} dancers · ${o.days} rehearsal day${o.days > 1 ? 's' : ''} · ${money(o.pay)}</span></button>`).join('')}</div></div>
  <div class="card"><h3>Other plans</h3><div class="choices">
    <button class="choice" data-a="class"><b>Teach a masterclass</b><span>Earn ${money(400 + Math.min(S.followers, 3e6) / 300)} and a few followers</span></button>
    <button class="choice" data-a="train" ${S.money < 1500 ? 'disabled' : ''}><b>Train the crew</b><span>${money(1500)} · every dancer gets better</span></button>
    <button class="choice" data-a="audition"><b>Hold auditions</b><span>Meet new dancers for your crew</span></button>
    <button class="choice" data-a="post"><b>Post a freestyle</b><span>A chance to pick up followers</span></button>
  </div></div>`;
  HL.on(app, '[data-o]', 'click', (e, b) => takeJob(S.offers[+b.dataset.o]));
  HL.on(app, '[data-a]', 'click', (e, b) => weekAction(b.dataset.a));
}
function weekAction(a) {
  if (a === 'class') { S.money += Math.round(400 + Math.min(S.followers, 3e6) / 300); S.followers += int(50, 300); HL.toast('Class taught', 'good'); return endWeek(); }
  if (a === 'train') { S.money -= 1500; S.crew.forEach(c => c.skill = clamp(c.skill + (c.skill < 80 ? int(1, 3) : int(0, 1)), 0, 99)); HL.toast('The crew is sharper', 'good'); return endWeek(); }
  if (a === 'post') { const v = chance(.15 + S.rep / 400); const g = v ? int(5000, 40000) : int(100, 900); S.followers += g; S.feed.unshift({ who: pick(HANDLES), txt: v ? `${S.player}'s freestyle is everywhere today` : `nice freestyle from ${S.player}`, likes: g }); HL.toast(v ? `Your freestyle blew up: +${num(g)} followers` : `+${num(g)} followers`, v ? 'good' : ''); return endWeek(); }
  if (a === 'audition') {
    const pool = [dancer(50, 90), dancer(50, 85), dancer(40, 80)];
    HL.modal({ title: 'Auditions', body: `<p class="small muted">Dancers are paid per job. You can have up to 9.</p>`, choices: pool.map(d => ({ t: `${d.name} · ${d.style}`, sub: `Skill ${d.skill} · ${money(d.fee)} a job`, disabled: S.crew.length >= 9, fn: () => { S.crew.push(d); HL.toast(`${d.name} joined the crew`, 'good'); endWeek(); } })).concat([{ t: 'Nobody this time', fn: endWeek }]) });
  }
}
function takeJob(o) {
  const j = Object.assign({}, o, { plan: [], reh: 0, fat: 0, daysLeft: o.days });
  const fs = Object.keys(FORMS), ms = MOVES.map(m => m.t);
  for (let i = 0; i < j.n; i++) j.plan.push({ f: fs[i % 3], m: ms[0], pos: null });
  S.job = j; S.phase = 'choreo'; tab = 'studio'; selCell = null; save(); render();
  HL.toast('Build the routine, then rehearse', 'good');
}
function endWeek() {
  S.week++; if (S.week > 52) { S.week = 1; S.year++; S.hadHalftime = false; S.yearBest = 0; }
  if (S.week === 36) vmas();
  // the crew wants paying for idle weeks only if big
  S.rep = clamp(S.rep - .15, 0, 100);
  makeOffers(); save(); render();
}

// ------------------------------------------------------------------ studio (choreography + rehearsal)
function floorHTML(pos, n, small, idx) {
  const map = {}; pos.forEach((p, k) => { map[p.join(',')] = k; });
  let h = `<div class="floor ${small ? 'small' : ''}" ${idx != null ? `data-floor="${idx}"` : ''}>`;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k = map[c + ',' + r]; const sel = selCell && selCell.i === idx && selCell.k === k && k != null; h += `<button class="c ${sel ? 'sel' : ''}" data-cell="${idx}:${c}:${r}" aria-label="Spot ${c + 1}, row ${r + 1}">${k != null ? `<span class="d ${k === 0 ? 'star' : ''}">${k === 0 ? '★' : k}</span>` : ''}</button>`; }
  return h + '</div>';
}
function viewStudio() {
  const j = S.job;
  if (!j) { app.innerHTML = `<h1>Studio</h1><p class="muted">No routine in progress. Take a job from the Week tab.</p>`; return; }
  const sc = scoreRoutine(j);
  if (S.phase === 'choreo') {
    app.innerHTML = `<div class="card"><div class="eyebrow">${kindOf(j).t} · ${esc(j.artist)}</div><h2 style="margin:4px 0">"${esc(j.song.t)}"</h2><div class="small muted">${VIBES[j.song.vibe]} · ${j.song.bpm} bpm · ${j.dancers} dancers (★ is ${esc(j.artist)}) · front of stage is the bottom of each grid</div></div>
    ${j.plan.map((p, i) => `<div class="card"><div class="phrase"><div><h3 style="margin:0">Phrase ${i + 1} <span class="small muted">counts ${i * 8 + 1}–${i * 8 + 8}</span></h3>
      <select data-f="${i}">${Object.keys(FORMS).map(f => `<option ${p.f === f && !p.pos ? 'selected' : ''}>${f}</option>`).join('')}${p.pos ? '<option selected>Custom</option>' : ''}</select>
      <select data-m="${i}">${MOVES.map(m => `<option value="${m.t}" ${p.m === m.t ? 'selected' : ''}>${m.t} · energy ${m.e} · difficulty ${m.d}</option>`).join('')}</select>
      <div class="counts">${Array.from({ length: 8 }, (_, k) => `<i class="${k < MOVES.find(m => m.t === p.m).e * 1.6 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tiny muted" style="margin-top:6px">${tipFor(j, i, sc.ps[i])}</div></div>
      ${floorHTML(phrasePos(j, i), j.dancers, true, i)}</div></div>`).join('')}
    <p class="small muted">Tap a dancer on a grid, then tap an empty spot to move them. Energy should build to the last phrase. Use moves that suit a ${VIBES[j.song.vibe].toLowerCase()} song, and don't repeat yourself.</p>
    <div class="row"><button class="btn grow" id="prev">▶ Preview in 3D</button><button class="btn primary grow" id="reh">To rehearsal</button></div>`;
    HL.on(app, '[data-f]', 'change', (e, s) => { const p = j.plan[+s.dataset.f]; if (s.value !== 'Custom') { p.f = s.value; p.pos = null; } save(); keepScroll(viewStudio); });
    HL.on(app, '[data-m]', 'change', (e, s) => { j.plan[+s.dataset.m].m = s.value; save(); keepScroll(viewStudio); });
    HL.on(app, '[data-cell]', 'click', (e, b) => {
      const [i, c, r] = b.dataset.cell.split(':').map(Number); const pos = phrasePos(j, i).map(x => x.slice()); const k = pos.findIndex(x => x[0] === c && x[1] === r);
      if (k >= 0) selCell = { i, k };
      else if (selCell && selCell.i === i) { pos[selCell.k] = [c, r]; j.plan[i].pos = pos; selCell = null; save(); }
      keepScroll(viewStudio);
    });
    HL.$('#prev').onclick = () => perform(true);
    HL.$('#reh').onclick = () => { S.phase = 'rehearse'; save(); render(); window.scrollTo(0, 0); };
  } else {
    app.innerHTML = `<div class="card"><div class="eyebrow">Rehearsal · ${j.daysLeft} day${j.daysLeft === 1 ? '' : 's'} left</div><h2 style="margin:4px 0">"${esc(j.song.t)}"</h2>${HL.meter('Predicted score', sc.total, 100, sc.total >= 75 ? 'good' : '')}${HL.meter('Crew fatigue', j.fat, 5, j.fat >= 3 ? 'bad' : '')}</div>
    <div class="card"><h3>Phrase by phrase</h3><table class="tbl"><tr><th>#</th><th>Move</th><th>Clean</th><th>Score</th></tr>${sc.ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(j.plan[i].m)}</td><td class="${p.clean < 55 ? 'bad' : ''}">${p.clean}</td><td><b>${p.total}</b></td></tr>`).join('')}</table></div>
    <div class="card"><h3>Your crew for this</h3>${crewFor(j).map(c => `<div class="small">${esc(c.name)} · skill ${c.skill}${c.free ? ` · ${money(1200)}` : ''}</div>`).join('')}</div>
    <div class="row"><button class="btn grow" id="back">Change choreo</button>${j.daysLeft > 0 ? `<button class="btn grow" id="rest">Rest day</button><button class="btn primary grow" id="drill">Drill it</button>` : `<button class="btn primary grow" id="show">Showtime</button>`}</div>`;
    HL.$('#back').onclick = () => { S.phase = 'choreo'; save(); render(); };
    const dr = HL.$('#drill'); if (dr) dr.onclick = () => { j.reh++; j.fat++; j.daysLeft--; if (j.fat >= 4 && chance(.3)) injury(); HL.sfx('beat'); save(); render(); };
    const rs = HL.$('#rest'); if (rs) rs.onclick = () => { j.fat = Math.max(0, j.fat - 2); j.daysLeft--; save(); render(); };
    const sh = HL.$('#show'); if (sh) sh.onclick = () => perform(false);
  }
}
function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
function tipFor(j, i, p) {
  const t = [];
  if (p.fit < 0) t.push(`doesn't suit a ${VIBES[j.song.vibe].toLowerCase()} song`); else if (p.fit > 0) t.push('suits the song');
  if (p.arc <= -7) t.push(i < j.plan.length / 2 ? 'too much energy this early' : 'needs more energy here');
  if (p.variety < 0) t.push('repeats an earlier idea');
  if (p.star < 0) t.push(`${j.artist} is hidden`);
  if (p.clash) t.push('two dancers on one spot');
  return `Score ${p.total}${t.length ? ' · ' + t.join(' · ') : ''}`;
}
function injury() { const c = pick(S.crew); if (!c) return; c.skill = clamp(c.skill - 8, 20, 99); HL.toast(`${c.name} tweaked an ankle (skill down)`, 'bad'); }

// ------------------------------------------------------------------ performance
function perform(preview) {
  const j = S.job; const sc = scoreRoutine(j); const crew = crewFor(j);
  const looks = [S3.randomLook({ top: 'sparkle', bottom: pick(['skirt', 'pants']), hair: pick(['long', 'waves', 'bob', 'pony']) })].concat(crew.map(c => c.look));
  let h = null, alive = true, timers = [];
  const beatMs = Math.max(240, 60000 / j.song.bpm) * (preview ? .7 : 1);
  const run = el => {
    h = S3.mount(el, 'dance', { cast: looks, positions: phrasePos(j, 0), act: 'idle', tint: j.song.vibe === 'emotional' ? '#3d6bff' : j.song.vibe === 'sultry' ? '#b0306b' : '#ff3d8b' });
    const tk = document.querySelector('.modal .ticker');
    j.plan.forEach((p, i) => {
      const t0 = 600 + i * beatMs * 8;
      timers.push(setTimeout(() => { if (!alive) return; h.api.setPositions && h.api.setPositions(phrasePos(j, i), Math.min(1.2, beatMs * 2 / 1000)); const m = MOVES.find(x => x.t === p.m); looks.forEach((_, k) => h.setAct(k, m.act)); if (tk) tk.innerHTML = `${esc(p.m)}<small>Phrase ${i + 1} · ${esc(p.pos ? 'custom formation' : p.f)}${preview ? '' : ' · ' + sc.ps[i].total}</small>`; }, t0));
      for (let b = 0; b < 8; b++) timers.push(setTimeout(() => { if (alive) HL.sfx('beat'); }, t0 + b * beatMs));
    });
    timers.push(setTimeout(() => { if (!alive) return; looks.forEach((_, k) => h.setAct(k, 'pose')); if (tk) tk.innerHTML = preview ? 'End of preview' : 'And… pose!'; }, 600 + j.plan.length * beatMs * 8));
    return { dispose() { alive = false; timers.forEach(clearTimeout); h.dispose(); } };
  };
  HL.modal({ stageHTML: S3.box(), stage: run, title: preview ? 'Preview' : `${esc(j.artist)} · "${esc(j.song.t)}"`, body: '<div class="ticker">Five, six, seven, eight…</div>', close: preview,
    choices: preview ? [{ t: 'Back to the studio', btn: true }] : [{ t: 'See the reaction', btn: true, cls: 'primary', fn: () => results(sc, crew) }] });
}
function results(sc, crew) {
  const j = S.job; const k = kindOf(j);
  const score = clamp(Math.round(sc.total + int(-4, 4) - Math.max(0, k.diff - 70) / 6 + 4), 0, 100);
  const crewCost = HL.sum(crew.map(c => c.free ? 1200 : c.fee));
  const pay = Math.round(j.pay * (score >= 85 ? 1.2 : score >= 60 ? 1 : .8));
  S.money += pay - crewCost;
  if (S.money < 0) S.money = Math.round(S.money * .9);
  const repGain = (score - 54) / 5 * k.reach;
  S.rep = clamp(S.rep + repGain, 0, 100);
  let fol = Math.round((score / 100) ** 2 * 8000 * k.reach * (1 + Math.min(S.followers, 5e6) / 1e6));
  // viral challenge
  const catchy = j.plan.map((p, i) => ({ m: MOVES.find(x => x.t === p.m), s: sc.ps[i].total })).sort((a, b) => b.m.catchy * b.s - a.m.catchy * a.s)[0];
  const viral = catchy.m.catchy > .25 && catchy.s >= 65 && chance(catchy.m.catchy * .45 + Math.min(.12, S.followers / 2e7));
  if (viral) { fol += Math.round(int(60000, 300000) * k.reach); S.viral++; HL.uni.ach('formation', 'viral', 'Started a viral dance challenge'); HL.uni.news('formation', `The "${j.song.t}" ${catchy.m.t.toLowerCase()} challenge by ${S.player} has taken over every feed`); }
  S.followers += fol;
  S.crew.forEach(c => { if (crew.includes(c)) c.skill = clamp(c.skill + (chance(c.skill < 80 ? .35 : .12) ? 1 : 0), 0, 99); });
  S.reel.unshift({ artist: j.artist, song: j.song.t, kind: k.t, score, year: S.year, week: S.week, viral, plan: j.plan.map(p => p.f).slice(0, 3) });
  S.reel = S.reel.slice(0, 80); S.done = (S.done || 0) + 1;
  S.best = Math.max(S.best, score); S.yearBest = Math.max(S.yearBest || 0, score);
  if (j.kind === 'halftime') { S.hadHalftime = true; HL.uni.ach('formation', 'halftime', 'Choreographed the Super Bowl halftime show'); }
  if (score >= 90) HL.uni.ach('formation', 'ninety', 'Scored 90+ on a routine');
  const posts = score >= 80 ? [`the choreo in ${j.artist}'s "${j.song.t}" is insane`, `${S.player} understood the assignment`, `phrase ${int(1, j.n)} of "${j.song.t}" lives in my head`] : score >= 60 ? [`"${j.song.t}" choreo was cute`, `the dancers ate in ${j.artist}'s performance`] : [`why did the "${j.song.t}" dancers look lost`, `${j.artist} deserved better choreo tbh`];
  sample(posts, 2).forEach(t => S.feed.unshift({ who: pick(HANDLES), txt: t, likes: int(200, 50000) })); S.feed = S.feed.slice(0, 60);
  HL.uni.register('formation', { summary: `${S.player}: ${S.done} routines, best ${S.best}, ${num(S.followers)} followers`, stats: { routines: S.done, best: S.best, followers: S.followers },
    chars: S.crew.filter(c => c.skill >= 85).slice(0, 3).map(c => ({ name: c.name, role: `Lead dancer in ${S.player}'s crew`, look: c.look, fame: 35 })),
    hof: S.reel.filter(r => r.score >= 80).slice(0, 3).map(r => ({ name: `"${r.song}"`, title: `${r.kind} for ${r.artist}, ${r.year}`, score: r.score })) });
  HL.sfx(score >= 75 ? 'cheer' : score >= 55 ? 'good' : 'bad');
  S.job = null; S.phase = 'week'; tab = 'week';
  HL.modal({ title: score >= 90 ? 'Iconic.' : score >= 75 ? 'They loved it' : score >= 55 ? 'Solid work' : 'It didn\'t land', close: false,
    body: `<div class="big" style="text-align:center">${score}<span class="small muted">/100</span></div><dl class="kv"><dt>Fee</dt><dd>${money(pay)}</dd><dt>Crew paid</dt><dd>−${money(crewCost)}</dd><dt>Rep</dt><dd>${repGain >= 0 ? '+' : ''}${repGain.toFixed(1)}</dd><dt>New followers</dt><dd>+${num(fol)}</dd></dl>${viral ? `<p class="acc"><b>Your ${esc(catchy.m.t.toLowerCase())} went viral as a dance challenge!</b></p>` : ''}`,
    choices: [{ t: 'Next week', btn: true, cls: 'primary', fn: endWeek }] });
}
function vmas() {
  const yb = S.yearBest || 0; const nom = yb >= 78 && chance(.4 + (yb - 78) / 30 + S.rep / 300); const win = nom && chance(.35 + (yb - 85) / 25);
  if (!nom) return;
  if (win) { S.awards++; S.rep = clamp(S.rep + 6, 0, 100); HL.uni.ach('formation', 'vma', 'Won Best Choreography at the VMAs'); HL.uni.news('formation', `${S.player} won Best Choreography at the VMAs`); }
  setTimeout(() => HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'awards', { title: 'BEST CHOREOGRAPHY', cast: [S3.randomLook({ top: 'suit' })], act: win ? 'cheer' : 'clap' }), title: win ? 'You won Best Choreography!' : 'Nominated for Best Choreography', body: `<p>${win ? 'You thanked your crew first. The internet noticed.' : 'Not this year, but the whole industry knows your name now.'}</p>`, choices: [{ t: 'Continue', btn: true, cls: 'primary' }] }), 50);
}

// ------------------------------------------------------------------ other tabs
function viewCrew() {
  app.innerHTML = `<h1>Your crew</h1><p class="muted">The best dancers are picked for each job. Freelancers fill gaps at ${money(1200)} each.</p><div class="card">${S.crew.map((c, i) => `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}</b><span>${c.style} · skill ${c.skill} · ${money(c.fee)} a job</span></div><button class="btn sm ghost" data-cut="${i}">Let go</button></div>`).join('') || '<p class="small muted">No dancers. Hold auditions.</p>'}</div>`;
  HL.on(app, '[data-cut]', 'click', (e, b) => HL.confirm('Let them go?', '', () => { S.crew.splice(+b.dataset.cut, 1); save(); render(); }, null, 'Let go'));
}
function viewReel() {
  app.innerHTML = `<h1>Your reel</h1><p class="muted">${S.done || S.reel.length} routines · best ${S.best} · ${S.viral} viral challenge${S.viral === 1 ? '' : 's'} · ${S.awards} VMA${S.awards === 1 ? '' : 's'}</p>${S.reel.map(r => `<div class="li"><div class="main"><b>"${esc(r.song)}" · ${esc(r.artist)}${r.viral ? ' <span class="pill acc">viral</span>' : ''}</b><span>${r.kind} · ${r.year} week ${r.week}</span></div><b>${r.score}</b></div>`).join('') || '<p class="muted">No routines yet.</p>'}`;
}
function viewFeed() {
  app.innerHTML = `<h1>Feed</h1>${S.feed.map(p => `<div class="post"><div class="who">@${esc(p.who)}</div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${num(p.likes)}</div></div>`).join('') || '<p class="muted">Nobody is talking about you yet.</p>'}`;
}

window.__FM = { get S() { return S; } };
HL.version({ id: 'formation', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
