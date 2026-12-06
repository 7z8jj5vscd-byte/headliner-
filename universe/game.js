/* Headliner Universe: the hub that ties every Headliner game together.
   Your shared star profile, every game, cross-game achievements, the news wire and a 3D Hall of Fame. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: one place for all 22 Headliner games. Make a star profile in 3D that the newer games use for cameos, track achievements across games, read the news wire from every save, meet the people your games created, and walk through a 3D Hall of Fame.']];
const { esc, num } = HL;
const PK = 'hl-profile';

const ACH = {
  showrunner: [['five', 'Five seasons of one show'], ['ten', 'Ten seasons: a TV institution'], ['emmy', 'Emmy winner'], ['spinoff', 'Launched a spin-off']],
  redcarpet: [['best', 'Number one on the Best Dressed list'], ['met', 'Top three at the Met Gala'], ['soty', 'Stylist of the Year'], ['ten', 'Ten clients at once'], ['label', 'Launched a fashion label']],
  theedit: [['finale', 'Produced a full series of a dating show'], ['fair', 'A fair edit: finished a series with fairness 70+']],
  openingnight: [['recoup', 'Recouped a Broadway musical'], ['bestmusical', 'Won Best Musical at the Tonys'], ['album', 'Released a cast album'], ['westend', 'Transferred a show to the West End']],
  backlot: [['top', 'Biggest studio of the year'], ['bestpic', 'Won Best Picture'], ['lot', 'Built a full studio lot'], ['century', 'Ran a studio for 100 years']],
  formation: [['viral', 'Started a viral dance challenge'], ['ninety', 'Scored 90+ on a routine'], ['vma', 'Won Best Choreography at the VMAs'], ['halftime', 'Choreographed the Super Bowl halftime show']],
  childstar: [['slimed', 'Won a kids\' choice award'], ['famous', 'Became a household name'], ['trust', 'Found out where the money went'], ['award', 'Won an acting award'], ['comeback', 'Pulled off a comeback']],
  universe: [['profile', 'Made your Universe star'], ['five', 'Played five Headliner games'], ['ten', 'Played ten Headliner games'], ['all', 'Played every Headliner game']]
};
const ICON = { showrunner: '📺', redcarpet: '👗', theedit: '🌴', openingnight: '🎭', backlot: '🎬', formation: '🪩', childstar: '⭐', universe: '◎' };
const TOPS = ['tee', 'tank', 'suit', 'tux', 'sparkle'], BOTTOMS = ['pants', 'shorts', 'skirt', 'dress', 'gown'];
const COLS = ['#111111', '#f4f4f4', '#d6304f', '#ff8fb1', '#ffb627', '#3fae6a', '#2f6fdb', '#7a4fd6', '#8a5a3c', '#c9a227'];

let tab = 'home', prof = HL.uni.profile(), stage = null;
const app = HL.$('#app');
const gameById = id => HL.GAMES.find(g => g.id === id);
const href = g => '../' + g.url;
const iconOf = g => g.id === 'legends' ? '../legends/img/apple-touch-icon.png' : g.url ? `../${g.url}apple-touch-icon.png` : '../apple-touch-icon.png';
function playedList() { return HL.GAMES.filter(g => HL.uni.played(g)); }
function checkMeta() {
  const n = playedList().length;
  if (prof && prof.name) HL.uni.ach('universe', 'profile', 'Made your Universe star');
  if (n >= 5) HL.uni.ach('universe', 'five', 'Played five Headliner games');
  if (n >= 10) HL.uni.ach('universe', 'ten', 'Played ten Headliner games');
  if (n >= HL.GAMES.length) HL.uni.ach('universe', 'all', 'Played every Headliner game');
}
function hud() {
  HL.$('#hud').classList.remove('hide'); HL.$('#tabs').classList.remove('hide');
  HL.$('#hudT').textContent = 'Headliner Universe';
  HL.$('#hudS').textContent = prof && prof.name ? prof.name : 'Make your star';
  const u = HL.uni.all();
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${playedList().length}/${HL.GAMES.length}</b><span>Played</span></div><div class="st"><b>${Object.keys(u.ach).length}</b><span>Awards</span></div>`;
  const tabs = [['home', '◎', 'Home'], ['games', '🎮', 'Games'], ['star', '🧑‍🎤', 'Your star'], ['hall', '🏛️', 'Hall'], ['awards', '🏆', 'Awards']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; edit = null; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(`<div class="row" style="margin-top:12px"><button class="btn sm ghost" id="uniReset">Clear Universe data</button></div>`);
document.addEventListener('click', e => { if (e.target.id === 'uniReset') HL.confirm('Clear the Universe?', 'This clears the shared news, achievements, Hall of Fame and cast. Your game saves are not touched.', () => { HL.uni.save({ games: {}, news: [], ach: {} }); HL.closeModals(); render(); }, null, 'Clear'); });
function render() { if (stage) { stage.dispose(); stage = null; } checkMeta(); hud(); ({ home: viewHome, games: viewGames, star: viewStar, hall: viewHall, awards: viewAwards })[tab](); }

// ------------------------------------------------------------------ home
function viewHome() {
  const u = HL.uni.all(); const pl = playedList(); const pct = Math.round(pl.length / HL.GAMES.length * 100);
  const cast = HL.uni.cameos('universe').filter(c => c.from !== 'universe');
  const recent = Object.entries(u.games).sort((a, b) => (b[1].last || 0) - (a[1].last || 0)).slice(0, 4);
  app.innerHTML = `<div class="stage3d" id="hst"></div>
  <div class="card orbit"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><div><h2 style="margin:0">${prof && prof.name ? esc(prof.name) : 'Welcome, star'}</h2><div class="small muted">${pl.length} of ${HL.GAMES.length} games played · ${Object.keys(u.ach).length} achievements · ${cast.length} characters made</div>${prof && prof.name ? '' : '<button class="btn sm primary" id="mk" style="margin-top:8px">Make your star</button>'}</div></div>
  ${recent.length ? `<div class="card"><h3>Lately</h3>${recent.map(([id, g]) => { const gm = gameById(id); return gm ? `<a class="li" href="${href(gm)}" style="text-decoration:none;color:inherit"><div class="av" style="background:var(--card2)">${ICON[id] || '🎮'}</div><div class="main"><b>${esc(gm.name)}</b><span>${esc(g.summary || '')}</span></div><span class="small acc">Play ›</span></a>` : ''; }).join('')}</div>` : ''}
  <div class="card"><h3>News wire</h3>${u.news.length ? u.news.slice(0, 25).map(n => `<div class="post"><div class="who">${ICON[n.id] || '◎'} ${esc((gameById(n.id) || {}).name || n.id)} <span class="muted">· ${HL.when ? HL.when(n.when) : ''}</span></div><div class="txt">${esc(n.text)}</div></div>`).join('') : '<p class="small muted">Headlines from every game land here. Go play something.</p>'}</div>
  ${cast.length ? `<div class="card"><h3>The Universe cast</h3><p class="small muted">People your games created. The newer games can cast them in cameos.</p>${cast.slice(0, 30).map(c => `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}</b><span>${esc(c.role || '')} · from ${esc(c.fromName)}</span></div></div>`).join('')}</div>` : ''}`;
  stage = S3.mount(HL.$('#hst'), 'premiere', { title: prof && prof.name ? prof.name : 'Headliner', year: 2026, cast: [prof && prof.look || S3.randomLook({ top: 'sparkle', bottom: 'gown' })].concat(cast.filter(c => c.look).slice(0, 2).map(c => c.look)) });
  const mk = HL.$('#mk'); if (mk) mk.onclick = () => { tab = 'star'; render(); };
}

// ------------------------------------------------------------------ games
function viewGames() {
  const u = HL.uni.all();
  app.innerHTML = `<h1>Every game</h1><p class="muted">Gold flags are games you've played. Purple flags are the newest ones, which share your star and this hub.</p>
  <div class="games">${HL.GAMES.map(g => { const p = HL.uni.played(g); const d = u.games[g.id]; return `<a class="gm ${p ? '' : 'unplayed'}" href="${href(g)}"><img src="${iconOf(g)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">${p ? '<span class="flag">PLAYED</span>' : g.isNew ? '<span class="flag new">NEW</span>' : ''}<b>${esc(g.name)}</b><span>${esc(d && d.summary || g.blurb)}</span></a>`; }).join('')}</div>`;
}

// ------------------------------------------------------------------ your star
function viewStar() {
  if (!edit) edit = prof ? JSON.parse(JSON.stringify(prof)) : { name: '', look: S3.randomLook({ top: 'sparkle' }) };
  const d = edit;
  const L = d.look;
  const sw = (key, list) => `<div class="opts">${list.map(c => `<button class="swatch" data-k="${key}" data-v="${c}" style="background:${c}" aria-pressed="${L[key] === c}" aria-label="${key}"></button>`).join('')}</div>`;
  const op = (key, list) => `<div class="opts">${list.map(v => `<button class="opt" data-k="${key}" data-v="${v}" aria-pressed="${L[key] === v}">${v}</button>`).join('')}</div>`;
  app.innerHTML = `<h1>Your star</h1><p class="muted">One look for the whole Universe. The newer games use your name and look when you start, and can cast you in cameos.</p>
  <div class="stage3d" id="sst"></div>
  <div class="card"><label class="small muted">Stage name</label><input type="text" id="nm" maxlength="24" value="${esc(d.name)}" placeholder="Your name"></div>
  <div class="card"><h3>Hair</h3>${op('hair', S3.HAIRS)}<div style="height:6px"></div>${sw('hairColor', S3.HAIRCOL)}</div>
  <div class="card"><h3>Skin</h3>${sw('skin', S3.SKINS)}</div>
  <div class="card"><h3>Top</h3>${op('top', TOPS)}<div style="height:6px"></div>${sw('topColor', COLS)}</div>
  <div class="card"><h3>Bottom</h3>${op('bottom', BOTTOMS)}<div style="height:6px"></div>${sw('bottomColor', COLS)}</div>
  <div class="card"><h3>Extras</h3><div class="opts"><button class="opt" data-t="glasses" aria-pressed="${!!L.glasses}">Sunglasses</button><button class="opt" data-t="hat" aria-pressed="${L.hat === 'crown'}">Crown</button></div></div>
  <div class="row"><button class="btn grow" id="rr">🎲 Random</button><button class="btn primary grow" id="sv">Save my star</button></div>`;
  stage = S3.mount(HL.$('#sst'), 'fitting', { cast: [L], act: 'pose' });
  const redo = () => { const y = window.scrollY; if (stage) { stage.dispose(); stage = null; } viewStar(); window.scrollTo(0, y); };
  HL.$('#nm').oninput = e => { d.name = e.target.value; };
  HL.on(app, '[data-k]', 'click', (e, b) => { L[b.dataset.k] = b.dataset.v; redo(); });
  HL.on(app, '[data-t]', 'click', (e, b) => { if (b.dataset.t === 'glasses') L.glasses = !L.glasses; else L.hat = L.hat === 'crown' ? null : 'crown'; redo(); });
  HL.$('#rr').onclick = () => { d.look = S3.randomLook(); redo(); };
  HL.$('#sv').onclick = () => { d.name = d.name.trim(); if (!d.name) { HL.toast('Give your star a name', 'bad'); return; } prof = JSON.parse(JSON.stringify(d)); edit = null; HL.store.set(PK, prof); HL.sfx('good'); HL.toast('Saved. Every new game will know you.', 'good'); render(); };
}
// unsaved edits in the customizer
let edit = null;

// ------------------------------------------------------------------ hall of fame
function viewHall() {
  const u = HL.uni.all();
  const all = []; Object.entries(u.games).forEach(([id, g]) => (g.hof || []).forEach(h => all.push(Object.assign({ game: id }, h))));
  all.sort((a, b) => (b.when || 0) - (a.when || 0));
  const statues = all.filter(h => h.look).slice(0, 7);
  app.innerHTML = `<h1>Hall of Fame</h1><div class="stage3d" id="hl"></div><p class="small muted">The greatest shows, films, routines and lives from every game. Statues are the most recent with a star attached.</p>
  ${Object.keys(ACH).filter(id => id !== 'universe').map(id => { const list = (u.games[id] && u.games[id].hof || []).slice().sort((a, b) => (b.score || 0) - (a.score || 0)); const gm = gameById(id); return `<div class="card"><h3>${ICON[id]} ${esc(gm.name)}</h3>${list.length ? list.slice(0, 6).map(h => `<div class="li"><div class="main"><b>${esc(h.name)}</b><span>${esc(h.title || '')}</span></div>${h.score != null ? `<b class="acc">${num(h.score)}</b>` : ''}</div>`).join('') : `<p class="small muted">Nothing yet. <a href="${href(gm)}">Play ${esc(gm.name)}</a>.</p>`}</div>`; }).join('')}`;
  stage = S3.mount(HL.$('#hl'), 'hall', { title: 'HALL OF FAME', cast: statues.length ? statues.map(h => h.look) : [prof && prof.look || S3.randomLook()] });
}

// ------------------------------------------------------------------ achievements
function viewAwards() {
  const u = HL.uni.all(); const got = u.ach; const total = HL.sum(Object.values(ACH).map(a => a.length));
  const known = new Set(); Object.entries(ACH).forEach(([id, l]) => l.forEach(([k]) => known.add(id + ':' + k)));
  const extra = Object.entries(got).filter(([k]) => !known.has(k));
  app.innerHTML = `<h1>Achievements</h1><div class="card orbit"><div class="ring" style="--p:${Math.round(Object.keys(got).filter(k => known.has(k)).length / total * 100)}"><b>${Object.keys(got).filter(k => known.has(k)).length}</b></div><div class="small muted">of ${total} unlocked across the Universe${extra.length ? `, plus ${extra.length} ending${extra.length > 1 ? 's' : ''} and secrets` : ''}.</div></div>
  ${Object.entries(ACH).map(([id, list]) => `<div class="card"><h3>${ICON[id]} ${esc((gameById(id) || { name: 'Universe' }).name)}</h3>${list.map(([k, l]) => { const g = got[id + ':' + k]; return `<div class="ach ${g ? '' : 'locked'}"><div class="i">${g ? '🏆' : '🔒'}</div><div><b>${esc(l)}</b>${g && HL.when ? `<div class="tiny muted">${HL.when(g.when)}</div>` : ''}</div></div>`; }).join('')}${extra.filter(([k]) => k.startsWith(id + ':')).map(([, g]) => `<div class="ach"><div class="i">✨</div><div><b>${esc(g.label)}</b></div></div>`).join('')}</div>`).join('')}`;
}

HL.version({ id: 'universe', v: VERSION, notes: NOTES });
HL.load3D(() => render());
})();
