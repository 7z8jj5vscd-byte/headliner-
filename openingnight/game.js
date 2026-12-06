/* Opening Night: produce a Broadway musical from its first reading to the Tonys and beyond.
   Real Broadway performers and artists' song catalogues appear by name; every show, deal and review is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: choose a source, hire a creative team, raise the money, hear the songs at a reading, cast stars, fix the show in a tryout and previews, opening night reviews, a week-by-week run with grosses, the Tonys, cast albums, tours, the West End and film rights.']];
const { pick, int, chance, clamp, sample, esc, num, money } = HL;
const SL = HL.slots('on-');

// ------------------------------------------------------------------ data
const SOURCES = [
  { type: 'jukebox', t: 'Dolly Parton songbook', sub: 'A jukebox musical about a small-town diner', appeal: 85, art: 50, rights: 9e5, songs: 'hits' },
  { type: 'jukebox', t: 'Whitney Houston songbook', sub: 'A singer\'s rise, told through the hits', appeal: 86, art: 52, rights: 1.2e6, songs: 'hits' },
  { type: 'jukebox', t: 'Fleetwood Mac songbook', sub: 'A band falls apart on a 1970s tour', appeal: 78, art: 60, rights: 1e6, songs: 'hits' },
  { type: 'jukebox', t: 'Prince songbook', sub: 'One wild night in Minneapolis', appeal: 80, art: 62, rights: 1.3e6, songs: 'hits' },
  { type: 'jukebox', t: 'Bee Gees songbook', sub: 'Three brothers, one disco summer', appeal: 82, art: 48, rights: 1.1e6, songs: 'hits' },
  { type: 'film', t: 'Film: "Midnight Diner"', sub: 'A cult 90s comedy about a 24-hour diner', appeal: 74, art: 60, rights: 6e5, songs: 'new' },
  { type: 'film', t: 'Film: "The Last Lighthouse"', sub: 'An Oscar-winning drama about a lighthouse keeper', appeal: 62, art: 82, rights: 7e5, songs: 'new' },
  { type: 'film', t: 'Film: "Prom Queens"', sub: 'A 2000s teen comedy everyone quotes', appeal: 84, art: 45, rights: 1e6, songs: 'new' },
  { type: 'film', t: 'Film: "Sky Pirates"', sub: 'A family adventure blockbuster', appeal: 88, art: 40, rights: 1.6e6, songs: 'new' },
  { type: 'original', t: 'Original: "Paper Moon Hotel"', sub: 'Strangers stuck in a hotel during a blizzard', appeal: 55, art: 85, rights: 0, songs: 'new' },
  { type: 'original', t: 'Original: "Galaxy Girl"', sub: 'A teenage astronaut and her robot', appeal: 66, art: 70, rights: 0, songs: 'new' },
  { type: 'original', t: 'Original: "The Queen of Brooklyn"', sub: 'A drag queen runs for mayor', appeal: 68, art: 78, rights: 0, songs: 'new' },
  { type: 'book', t: 'Novel: "Little Women"', sub: 'Four sisters grow up during the Civil War', appeal: 64, art: 76, rights: 0, songs: 'new' },
  { type: 'book', t: 'Myth: "Orpheus Rising"', sub: 'A Greek myth retold as a rock musical', appeal: 60, art: 84, rights: 0, songs: 'new' },
  { type: 'revival', t: 'Revival: "Oklahoma!"', sub: 'A dark, modern take on the classic', appeal: 62, art: 78, rights: 4e5, songs: 'classic' },
  { type: 'revival', t: 'Revival: "Guys and Dolls"', sub: 'A glossy, star-led revival', appeal: 74, art: 60, rights: 5e5, songs: 'classic' }
];
const SCALES = [
  { id: 'small', t: 'Intimate', sub: '1,000-seat house, modest set', cap: 7e6, seats: 1000, run: 5.6e5 },
  { id: 'medium', t: 'Big musical', sub: '1,500 seats, full orchestra', cap: 15e6, seats: 1500, run: 1.0e6 },
  { id: 'spectacle', t: 'Spectacle', sub: '1,900 seats, flying effects', cap: 26e6, seats: 1900, run: 1.4e6 }
];
const THEATRES = { small: ['Booth', 'Hayes', 'Golden', 'Belasco'], medium: ['Imperial', 'Majestic', 'Shubert', 'Broadhurst'], spectacle: ['Gershwin', 'Minskoff', 'Palace', 'Lunt-Fontanne'] };
const FN = ['Nora', 'Jonah', 'Miriam', 'Teo', 'Lucia', 'Dev', 'Ruth', 'Ezra', 'Cleo', 'Sam', 'Iris', 'Malik', 'Hana', 'Felix', 'June', 'Rafael'];
const LN = ['Abrams', 'Castellano', 'Whitfield', 'Okonkwo', 'Lindgren', 'Sato', 'Marchetti', 'Bloom', 'Delacroix', 'Haddad', 'Pryce', 'Varga', 'Kim', 'Nolan'];
const ROLES = [['director', 'Director'], ['composer', 'Composer & lyricist'], ['choreo', 'Choreographer'], ['design', 'Set & costume designer']];
const STARS = [
  ['Audra McDonald', 95, 98, 88], ['Lea Michele', 88, 92, 80], ['Ben Platt', 86, 90, 82], ['Cynthia Erivo', 92, 97, 86], ['Jonathan Groff', 88, 88, 86], ['Sutton Foster', 86, 88, 87],
  ['Leslie Odom Jr.', 87, 90, 84], ['Idina Menzel', 93, 94, 82], ['Sara Bareilles', 84, 88, 74], ['Hugh Jackman', 97, 86, 90], ['Kristin Chenoweth', 88, 92, 84], ['Josh Groban', 89, 95, 70],
  ['Renée Elise Goldsberry', 84, 92, 86], ['Darren Criss', 84, 86, 82], ['Jeremy Jordan', 80, 90, 80], ['Ariana DeBose', 85, 86, 88], ['Lin-Manuel Miranda', 92, 80, 82], ['Patti LuPone', 88, 92, 90]
].map(([name, fame, sing, act]) => ({ name, fame, sing, act, fee: Math.round(fame * fame * 4.2 / 1e3) * 1e3, real: true }));
const SONG_TYPES = ['Opening number', 'I want song', 'Comedy number', 'Love duet', 'Ensemble number', 'Act one finale', 'Entr\'acte dance', 'Villain song', 'Ballad', 'Eleven o\'clock number', 'Finale'];
const SONG_WORDS = ['Tonight', 'Midnight', 'Home', 'The Light', 'Brooklyn', 'One More Day', 'Paper Hearts', 'The Road', 'Rise', 'Somebody', 'This Town', 'Fly', 'Gold', 'Rain', 'Forever', 'Wild', 'The Letter', 'Run', 'Stay', 'Blue', 'Lucky', 'Heartbeat', 'Shine'];
const OUTLETS = ['The New York Times', 'Variety', 'Vulture', 'The Hollywood Reporter', 'Time Out New York', 'New York Post', 'Broadway News'];
const INVESTORS = [
  { t: 'Lillian Hart', sub: 'Veteran theatre angel', amt: 2e6, want: 'none' }, { t: 'Northlight Capital', sub: 'Wants a star in the lead', amt: 5e6, want: 'star' },
  { t: 'A streaming studio', sub: 'Wants the film rights', amt: 6e6, want: 'film' }, { t: 'The Abernathy family', sub: 'Wants creative notes', amt: 3e6, want: 'notes' },
  { t: 'A record label', sub: 'Wants the cast album', amt: 2.5e6, want: 'album' }, { t: 'Dentists of Long Island', sub: 'Fifty small investors', amt: 1.5e6, want: 'none' },
  { t: 'A touring company', sub: 'Wants first refusal on the tour', amt: 3.5e6, want: 'tour' }, { t: 'A pop star\'s family office', sub: 'Wants a cameo for the pop star', amt: 4e6, want: 'cameo' }
];
const HANDLES = ['broadwaybaby', 'stagedoorsally', 'theatrekid4ever', 'orchseatonly', 'rushticketrob', 'playbillcollector'];

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'show';
const save = () => S && SL.save(slot, S, S.cur ? `${S.cur.title} · ${stageName()}` : `${S.player} Productions`);
const cur = () => S.cur;
const W2D = w => { const d = new Date(Date.UTC(2026, 0, 1 + (w - 1) * 7)); return d; };
const dateStr = () => { const y = S.year, w = S.week; return `${y}, week ${w}`; };
function advance(weeks) { for (let i = 0; i < weeks; i++) { S.week++; if (S.week > 52) { S.week = 1; S.year++; } } }
const STAGES = { develop: 'Development', reading: 'The reading', cast: 'Casting', tryout: 'Out-of-town tryout', previews: 'Previews', running: 'Now playing', closed: 'Closed' };
const stageName = () => STAGES[cur().stage] || '';

function newGame(name) {
  S = { player: name, year: 2026, week: 6, money: 1.2e6, rep: 25, shows: [], cur: null, feed: [], tonys: 0 };
  newShow();
  HL.uni.register('openingnight', { newRun: true, summary: `${name} became a Broadway producer` });
}
function person(role) { const skill = int(50, 92); return { name: pick(FN) + ' ' + pick(LN), role, skill, style: pick(['bold', 'classic', 'heartfelt', 'funny', 'experimental']), fee: Math.round(skill * skill * 22 / 1e3) * 1e3 }; }
function newShow() {
  S.cur = { stage: 'develop', srcs: sample(SOURCES, 5), src: null, scale: null, title: '', team: {}, teamOpts: {}, raised: 0, investors: [], invOpts: sample(INVESTORS, 5), songs: [], book: 0, cast: {}, castOpts: null, fixes: 0, polish: 0, buzz: 20, reviews: null, weeks: 0, gross: [], profit: 0, recouped: false, price: 2, tonyNoms: [], tonyWins: [], extras: {}, theatre: null, notes: [], weekLosses: 0, starLeft: false };
}

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !S); app.classList.toggle('notabs', !S);
  if (!S) return;
  HL.$('#hudT').textContent = cur().title || `${S.player} Productions`;
  HL.$('#hudS').textContent = `${stageName()} · ${dateStr()}`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${money(S.money)}</b><span>Your bank</span></div><div class="st"><b>${Math.round(S.rep)}</b><span>Rep</span></div>`;
  const tabs = [['show', '🎭', 'Show'], ['songs', '🎼', 'Songs'], ['company', '👥', 'Company'], ['money', '💵', 'Box office'], ['press', '📰', 'Press']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="onSave">Save now</button><button class="btn sm ghost" id="onQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'onSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'onQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() {
  hud(); if (!S) return title();
  ({ show: viewShow, songs: viewSongs, company: viewCompany, money: viewMoney, press: viewPress })[tab]();
}
function viewShow() { const st = cur().stage; ({ develop: viewDevelop, reading: viewReading, cast: viewCasting, tryout: viewTryout, previews: viewPreviews, running: viewRunning, closed: viewClosed })[st](); }

// ------------------------------------------------------------------ title
let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>Opening Night</h1><p class="muted">Produce a Broadway musical from its first reading to the Tonys. Raise the money, fix it in previews, survive the reviews and pay back your investors.</p>
  <div class="stage3d" id="tst"></div>
  <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New producer · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
  <p class="tiny muted">Real performers, theatres and song catalogues appear by name. Every show, deal and review is made up.</p><a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'theatre', { cast: Array.from({ length: 5 }, () => S3.randomLook()) });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; const p = HL.uni.profile(); HL.modal({ title: 'Your name', body: `<input type="text" id="pn" maxlength="24" value="${esc(p && p.name || '')}">`, choices: [{ t: 'Start producing', btn: true, cls: 'primary', fn: h => { newGame(h.el.querySelector('#pn').value.trim() || 'You'); tStage.dispose(); tab = 'show'; save(); render(); } }], noFocus: true }); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = 'show'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}

// ------------------------------------------------------------------ development
function viewDevelop() {
  const c = cur();
  ROLES.forEach(([r]) => { if (!c.teamOpts[r]) c.teamOpts[r] = [person(r), person(r), person(r)]; });
  const sc = SCALES.find(x => x.id === c.scale);
  const target = sc ? sc.cap + (c.src ? c.src.rights : 0) : 0;
  const teamCost = HL.sum(Object.values(c.team).map(p => p.fee));
  const ready = c.src && c.scale && c.title.trim() && Object.keys(c.team).length === 4 && c.raised >= target;
  app.innerHTML = `<h1>Develop a new musical</h1><p class="muted">Pick the material, the size, the team and the money. Then hear it at a reading.</p>
  <div class="card"><h3>1. The material</h3><div class="choices">${c.srcs.map((s, i) => `<button class="choice" data-src="${i}" aria-pressed="${c.src === s}"><b>${esc(s.t)}</b><span>${esc(s.sub)} · crowd appeal ${s.appeal} · artistry ${s.art}${s.rights ? ' · rights ' + money(s.rights) : ''}</span></button>`).join('')}</div></div>
  <div class="card"><h3>2. Title</h3><input type="text" id="ttl" maxlength="30" value="${esc(c.title)}" placeholder="Name your show"></div>
  <div class="card"><h3>3. Size</h3><div class="choices">${SCALES.map(s => `<button class="choice" data-scale="${s.id}" aria-pressed="${c.scale === s.id}"><b>${s.t}</b><span>${s.sub} · raise ${money(s.cap)} · ${money(s.run)} a week to run</span></button>`).join('')}</div></div>
  <div class="card"><h3>4. Creative team</h3>${ROLES.map(([r, label]) => `<div class="grp" style="margin-top:8px;font-weight:700">${label}</div><div class="choices">${c.teamOpts[r].map((p, i) => `<button class="choice" data-team="${r}:${i}" aria-pressed="${c.team[r] && c.team[r].name === p.name}"><b>${esc(p.name)}</b><span>Skill ${p.skill} · ${p.style} · fee ${money(p.fee)}</span></button>`).join('')}</div>`).join('')}<p class="small muted">Team fees come out of the money you raise: ${money(teamCost)}.</p></div>
  <div class="card"><h3>5. Raise the money</h3>${sc ? `${HL.meter('Raised', c.raised, target, c.raised >= target ? 'good' : '', money(c.raised) + ' of ' + money(target))}
    <div class="list">${c.invOpts.map((v, i) => `<div class="li"><div class="main"><b>${esc(v.t)}</b><span>${esc(v.sub)} · ${money(v.amt)}</span></div><button class="btn sm" data-inv="${i}" ${c.investors.includes(v.t) ? 'disabled' : ''}>${c.investors.includes(v.t) ? 'In' : 'Pitch'}</button></div>`).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm" id="own" ${S.money < 2.5e5 ? 'disabled' : ''}>Put in ${money(Math.min(S.money, 1e6))} of your own</button><button class="btn sm ghost" id="moreInv">Find more investors (2 weeks)</button></div>` : '<p class="small muted">Pick a size first.</p>'}</div>
  <button class="btn primary block" id="go" ${ready ? '' : 'disabled'}>Hold the reading</button>`;
  HL.$('#ttl').oninput = e => { c.title = e.target.value; };
  HL.$('#ttl').onchange = () => { save(); render(); };
  const keep = fn => (e, b) => { const y = window.scrollY; fn(b); save(); viewDevelop(); window.scrollTo(0, y); };
  HL.on(app, '[data-src]', 'click', keep(b => { c.src = c.srcs[+b.dataset.src]; if (!c.title) c.title = c.src.t.replace(/^(Film|Original|Novel|Myth|Revival): /, '').replace(/"/g, '').replace(' songbook', ': The Musical'); }));
  HL.on(app, '[data-scale]', 'click', keep(b => { c.scale = b.dataset.scale; }));
  HL.on(app, '[data-team]', 'click', keep(b => { const [r, i] = b.dataset.team.split(':'); c.team[r] = c.teamOpts[r][+i]; }));
  HL.on(app, '[data-inv]', 'click', (e, b) => {
    const v = c.invOpts[+b.dataset.inv]; const p = clamp(.35 + S.rep / 120 + (c.src ? c.src.appeal / 300 : 0) + (Object.keys(c.team).length * .04), .1, .92);
    if (chance(p)) { c.investors.push(v.t); c.raised += v.amt; if (v.want !== 'none') c.notes.push(v.want); HL.sfx('good'); HL.toast(`${v.t} is in for ${money(v.amt)}${v.want !== 'none' ? ' (with conditions)' : ''}`, 'good'); }
    else { c.investors.push(v.t); HL.sfx('bad'); HL.toast(`${v.t} passed`, 'bad'); }
    const y = window.scrollY; save(); viewDevelop(); window.scrollTo(0, y);
  });
  const own = HL.$('#own'); if (own) own.onclick = () => { const a = Math.min(S.money, 1e6); S.money -= a; c.raised += a; c.ownIn = (c.ownIn || 0) + a; save(); render(); };
  const mi = HL.$('#moreInv'); if (mi) mi.onclick = () => { advance(2); c.invOpts = c.invOpts.concat(sample(INVESTORS.filter(v => !c.invOpts.includes(v)), 2)); if (c.invOpts.length >= INVESTORS.length) c.invOpts = c.invOpts.map(v => v); save(); render(); };
  HL.$('#go').onclick = startReading;
}
function makeSongs() {
  const c = cur(); const comp = c.team.composer.skill; const n = 11;
  const words = sample(SONG_WORDS, n);
  return SONG_TYPES.slice(0, n).map((type, i) => ({ t: (c.src.songs === 'hits' ? pick(['A hit from the catalogue: ', 'Catalogue hit: ']) : '') + `"${words[i]}"`, type, q: clamp(Math.round(comp * .55 + (c.src.songs === 'hits' ? 28 : c.src.songs === 'classic' ? 30 : 15) + int(-18, 14)), 20, 98), cut: false }));
}
function startReading() {
  const c = cur(); c.songs = makeSongs(); c.book = clamp(Math.round(c.team.director.skill * .5 + c.src.art * .3 + int(-10, 10)), 20, 95);
  c.raised -= HL.sum(Object.values(c.team).map(p => p.fee)) + c.src.rights; c.stage = 'reading'; c.fixes = 3; advance(6);
  save(); render();
  HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'table', { title: 'The reading', sub: c.title, cast: Array.from({ length: 6 }, () => S3.randomLook()) }), title: 'The first reading', body: `<p>Actors read the script around a table and sing the songs. Now you know what works.</p>`, choices: [{ t: 'See the notes', btn: true, cls: 'primary' }] });
}
function songsHTML(edit) {
  const c = cur();
  return c.songs.map((s, i) => `<div class="song" style="${s.cut ? 'opacity:.4' : ''}"><b class="num">${i + 1}</b><div><b>${esc(s.t)}</b><div class="tiny muted">${esc(s.type)}${s.cut ? ' · cut' : ''}</div></div><div class="row nowrap"><div class="q" title="${s.q}"><i style="width:${s.q}%"></i></div>${edit ? `<button class="btn sm" data-rw="${i}" ${c.fixes <= 0 || s.cut ? 'disabled' : ''}>Rewrite</button><button class="btn sm ghost" data-cut="${i}" ${c.fixes <= 0 ? 'disabled' : ''}>${s.cut ? 'Restore' : 'Cut'}</button>` : ''}</div></div>`).join('');
}
function bindSongEdits(after) {
  const c = cur();
  HL.on(app, '[data-rw]', 'click', (e, b) => { const s = c.songs[+b.dataset.rw]; c.fixes--; const gain = int(-4, 14) + (c.team.composer.skill > 80 ? 4 : 0); s.q = clamp(s.q + gain, 10, 99); HL.toast(gain > 0 ? `The new version is better (+${gain})` : 'The rewrite didn\'t land', gain > 0 ? 'good' : 'bad'); save(); after(); });
  HL.on(app, '[data-cut]', 'click', (e, b) => { const s = c.songs[+b.dataset.cut]; c.fixes--; s.cut = !s.cut; save(); after(); });
}
function viewReading() {
  const c = cur();
  app.innerHTML = `<div class="playbill"><div class="pb">${esc(c.title)}</div><div class="small muted">${esc(c.src.t)} · reading notes</div></div>
  <div class="card"><h3>Songs</h3><p class="small muted">${c.fixes} fix${c.fixes === 1 ? '' : 'es'} left before casting. Weak songs drag the whole show down; cut them or rewrite them.</p>${songsHTML(true)}</div>
  <div class="card"><h3>The book</h3>${HL.meter('Story and script', c.book, 100)}<button class="btn sm" id="bookfix" ${c.fixes <= 0 ? 'disabled' : ''}>Bring in a script doctor (${money(1.5e5)})</button></div>
  <button class="btn primary block" id="go">Cast the show</button>`;
  bindSongEdits(viewReading);
  HL.$('#bookfix').onclick = () => { c.fixes--; c.raised -= 1.5e5; c.book = clamp(c.book + int(3, 10), 0, 99); save(); viewReading(); };
  HL.$('#go').onclick = () => { c.stage = 'cast'; advance(4); save(); render(); };
}

// ------------------------------------------------------------------ casting
function castOpts() {
  const c = cur(); if (c.castOpts) return c.castOpts;
  const unknown = () => ({ name: pick(FN) + ' ' + pick(LN), fame: int(8, 30), sing: int(70, 94), act: int(60, 90), fee: int(3, 6) * 1e3, unknown: true });
  const cam = HL.uni.cameos('openingnight').slice(0, 2).map(x => ({ name: x.name, fame: clamp(x.fame || 50, 20, 85), sing: int(72, 92), act: int(70, 90), fee: 2.5e4, cameo: x.fromName, look: x.look }));
  c.castOpts = { lead: sample(STARS, 3).concat([unknown()], cam.slice(0, 1)), co: sample(STARS, 2).concat([unknown(), unknown()], cam.slice(1, 2)), featured: sample(STARS, 1).concat([unknown(), unknown(), unknown()]) };
  return c.castOpts;
}
function viewCasting() {
  const c = cur(); const o = castOpts();
  const slots = [['lead', 'Leading role'], ['co', 'Co-lead'], ['featured', 'Featured role']];
  const weekly = HL.sum(Object.values(c.cast).map(a => a.fee));
  app.innerHTML = `<h1>Casting</h1><p class="muted">Stars sell tickets before anyone has seen the show. Unknowns are cheap and can become stars. Salaries are weekly.${c.notes.includes('star') ? ' <b class="acc">Northlight Capital wants a star in the lead.</b>' : ''}</p>
  ${slots.map(([k, label]) => `<div class="card"><h3>${label}${c.cast[k] ? ` · <span class="acc">${esc(c.cast[k].name)}</span>` : ''}</h3><div class="list">${o[k].map((a, i) => { const taken = Object.entries(c.cast).some(([kk, v]) => kk !== k && v.name === a.name); return `<div class="li">${HL.av(a.name)}<div class="main"><b>${esc(a.name)}${a.unknown ? ' <span class="pill">unknown</span>' : ''}${a.cameo ? ` <span class="pill acc">from ${esc(a.cameo)}</span>` : ''}</b><span>Fame ${a.fame} · voice ${a.sing} · acting ${a.act} · ${money(a.fee)}/week</span></div><button class="btn sm ${c.cast[k] && c.cast[k].name === a.name ? 'primary' : ''}" data-c="${k}:${i}" ${taken ? 'disabled' : ''}>${c.cast[k] && c.cast[k].name === a.name ? 'Cast' : 'Offer'}</button></div>`; }).join('')}</div></div>`).join('')}
  <p class="small muted">Cast salaries: ${money(weekly)} a week on top of running costs.</p>
  <div class="card"><h3>Before Broadway</h3><p class="small muted">An out-of-town tryout in Chicago costs ${money(1.2e6)} and four extra fixes, but the show arrives on Broadway much stronger.</p></div>
  <div class="row"><button class="btn grow" id="skip" ${Object.keys(c.cast).length === 3 ? '' : 'disabled'}>Straight to previews</button><button class="btn primary grow" id="go" ${Object.keys(c.cast).length === 3 && c.raised >= 1.2e6 ? '' : 'disabled'}>Tryout in Chicago</button></div>`;
  HL.on(app, '[data-c]', 'click', (e, b) => {
    const [k, i] = b.dataset.c.split(':'); const a = o[k][+i];
    if (a.real && !chance(clamp(.3 + S.rep / 100 + (c.src.art + c.src.appeal) / 400, .2, .95))) { HL.toast(`${a.name} said no. ${pick(['Doing a film.', 'Not right for them.', 'Wants a bigger role.'])}`, 'bad'); o[k].splice(+i, 1); }
    else { c.cast[k] = Object.assign({ look: a.look || S3.randomLook({ age: 32 }) }, a); HL.sfx('good'); }
    const y = window.scrollY; save(); viewCasting(); window.scrollTo(0, y);
  });
  HL.$('#skip').onclick = () => startPreviews();
  HL.$('#go').onclick = () => { c.raised -= 1.2e6; c.stage = 'tryout'; c.fixes = 4; c.polish += 6; advance(6); save(); render(); HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'theatre', { title: 'Chicago tryout', sub: c.title, cast: castLooks(), act: 'idle', tint: '#24324a' }), title: 'Opening in Chicago', body: '<p>Real audiences, real reactions. Watch which songs land and fix what doesn\'t.</p>', choices: [{ t: 'See the reactions', btn: true, cls: 'primary' }] }); };
}
const castLooks = () => Object.values(cur().cast).map(a => a.look).concat(Array.from({ length: 3 }, () => S3.randomLook()));
const quality = () => { const c = cur(); const live = c.songs.filter(s => !s.cut); const sq = HL.avg(live.map(s => s.q)); const len = live.length; const t = c.team; const cast = Object.values(c.cast);
  return clamp(Math.round(sq * .38 + c.book * .17 + HL.avg(cast.map(a => (a.sing + a.act) / 2)) * .18 + t.director.skill * .1 + t.choreo.skill * .07 + t.design.skill * .05 + c.polish + (len < 8 ? -6 : len > 10 ? -3 : 2) + (c.src.art - 60) / 10), 15, 99); };
function reactionsHTML() { return `<div class="react">${cur().songs.filter(s => !s.cut).map(s => `<i style="height:${clamp(s.q + int(-8, 8), 5, 100)}%" title="${esc(s.t)}"></i>`).join('')}</div><p class="tiny muted">How the audience reacted to each song, in order.</p>`; }
function viewTryout() {
  const c = cur();
  app.innerHTML = `<div class="marquee"><div class="eyebrow">Chicago tryout</div><h2>${esc(c.title)}</h2><div class="small muted">Show quality so far: ${HL.grade(quality())}</div></div>
  <div class="card"><h3>Audience reaction</h3>${reactionsHTML()}</div>
  <div class="card"><h3>Fix the show</h3><p class="small muted">${c.fixes} fixes left.</p>${songsHTML(true)}</div>
  <button class="btn primary block" id="go">Move to Broadway</button>`;
  bindSongEdits(viewTryout);
  HL.$('#go').onclick = startPreviews;
}

// ------------------------------------------------------------------ previews
function startPreviews() {
  const c = cur(); c.stage = 'previews'; c.preview = 1; c.fixes = Math.max(c.fixes, 0) + 3;
  c.theatre = pick(THEATRES[c.scale]) + ' Theatre';
  const fame = HL.avg(Object.values(c.cast).map(a => a.fame));
  c.buzz = clamp(Math.round(c.src.appeal * .4 + fame * .4 + S.rep * .2), 5, 100);
  advance(2); save(); render();
}
const PREV_FIX = [
  { id: 'restage', t: 'Restage the big number', sub: 'Choreographer reworks the dance (+polish)', fn: c => { c.polish += c.team.choreo.skill > 75 ? 3 : 2; } },
  { id: 'tighten', t: 'Tighten the book', sub: 'Cut ten minutes (+book)', fn: c => { c.book = clamp(c.book + int(2, 6), 0, 99); } },
  { id: 'new', t: 'Write a new song overnight', sub: 'Replace the weakest song', fn: c => { const w = c.songs.filter(s => !s.cut).sort((a, b) => a.q - b.q)[0]; if (w) { w.q = clamp(Math.round(c.team.composer.skill * .6 + int(10, 35)), 20, 97); w.t = `"${pick(SONG_WORDS)}" (new)`; } } },
  { id: 'rest', t: 'Give the cast a night off', sub: 'Fresh voices for opening (+polish)', fn: c => { c.polish += 1; } }
];
function viewPreviews() {
  const c = cur(); const q = quality();
  app.innerHTML = `<div class="marquee"><div class="eyebrow">${esc(c.theatre)} · preview ${c.preview} of 4</div><h2>${esc(c.title)}</h2><div class="small muted">Starring ${esc(c.cast.lead.name)} and ${esc(c.cast.co.name)}</div></div>
  <div class="stage3d" id="pst"></div>
  <div class="card"><h3>Tonight's audience</h3>${reactionsHTML()}<p class="small">${q >= 80 ? 'A standing ovation. Word of mouth is great.' : q >= 65 ? 'Warm applause, a few people checked their phones.' : 'A polite crowd. Something isn\'t working yet.'}</p></div>
  <div class="card"><h3>Tonight's fix</h3><div class="choices">${PREV_FIX.map(f => `<button class="choice" data-pf="${f.id}"><b>${f.t}</b><span>${f.sub}</span></button>`).join('')}</div></div>
  <div class="card"><h3>Songs</h3><p class="small muted">${c.fixes} rewrite${c.fixes === 1 ? '' : 's'} left.</p>${songsHTML(true)}</div>`;
  S3.mount(HL.$('#pst'), 'theatre', { title: `Preview ${c.preview}`, sub: c.theatre, cast: castLooks(), act: q >= 70 ? 'bow' : 'idle' });
  bindSongEdits(viewPreviews);
  HL.on(app, '[data-pf]', 'click', (e, b) => {
    PREV_FIX.find(f => f.id === b.dataset.pf).fn(c); c.preview++; advance(0); HL.sfx('click');
    if (c.preview > 4) { save(); return openingNight(); }
    save(); render(); window.scrollTo(0, 0);
  });
}
function openingNight() {
  const c = cur(); const q = quality(); c.q = q; advance(1);
  const reviews = sample(OUTLETS, 4).map(o => { const v = clamp(q + int(-12, 10), 10, 99); return { o, v, txt: reviewLine(v, c) }; });
  c.reviews = reviews; const avg = HL.avg(reviews.map(r => r.v)); c.revAvg = Math.round(avg);
  c.buzz = clamp(Math.round(c.buzz * .5 + avg * .7), 5, 100);
  c.stage = 'running'; c.weeks = 0; c.openYear = S.year; c.openWeek = S.week;
  S.rep = clamp(S.rep + (avg - 60) / 5, 0, 100);
  HL.uni.news('openingnight', `${c.title} opened at the ${c.theatre}${avg >= 80 ? ' to rave reviews' : avg < 55 ? ' to rough reviews' : ''}`);
  makePosts(avg);
  save(); render();
  HL.sfx(avg >= 75 ? 'cheer' : avg >= 55 ? 'good' : 'bad');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'theatre', { title: 'Opening night', sub: c.theatre, cast: castLooks(), act: 'bow' }), close: false,
    title: avg >= 82 ? 'A smash hit!' : avg >= 68 ? 'Good reviews' : avg >= 55 ? 'Mixed reviews' : 'The critics hated it',
    body: reviews.map(r => `<div class="review"><b>${esc(r.o)} · ${r.v}</b>${esc(r.txt)}</div>`).join('') + `<p class="small muted">The show is now running. Set ticket prices and watch the box office every week.</p>`,
    choices: [{ t: 'To the box office', btn: true, cls: 'primary' }]
  });
}
function reviewLine(v, c) {
  const lead = c.cast.lead.name;
  if (v >= 88) return pick([`“${c.title} is the best new musical in years.”`, `“${lead} gives a performance for the ages.”`, `“Run, don't walk.”`]);
  if (v >= 75) return pick([`“A crowd-pleaser with real heart.”`, `“The second act soars.”`, `“${lead} is magnetic.”`]);
  if (v >= 60) return pick([`“Uneven, but the big numbers land.”`, `“A star vehicle in search of a story.”`, `“Fun, if forgettable.”`]);
  return pick([`“Two and a half hours I will never get back.”`, `“Even ${lead} can't save it.”`, `“The set is the best thing in it.”`]);
}
function makePosts(v) {
  const c = cur(); const lines = v >= 75 ? [`just saw ${c.title} and I'm still crying`, `${c.cast.lead.name} in ${c.title}. that's the tweet.`, `the act one finale of ${c.title}!!!`, `I'd sell a kidney for rush tickets to ${c.title}`] : v >= 55 ? [`${c.title} was fine? the songs are catchy`, `went for ${c.cast.lead.name}, stayed for the dancing`] : [`left ${c.title} at intermission`, `${c.title} is a mess but I love a mess`];
  sample(lines, 2).forEach(l => S.feed.unshift({ who: pick(HANDLES), txt: l, likes: int(100, 20000) })); S.feed = S.feed.slice(0, 50);
}

// ------------------------------------------------------------------ the run
const PRICES = [{ t: 'Affordable', avg: 85, dem: 1.18 }, { t: 'Standard', avg: 125, dem: 1 }, { t: 'High', avg: 165, dem: .84 }, { t: 'Premium', avg: 210, dem: .68 }];
function viewRunning() {
  const c = cur(); const sc = SCALES.find(x => x.id === c.scale); const last = c.gross[c.gross.length - 1];
  const capTotal = sc.cap + c.src.rights;
  app.innerHTML = `<div class="marquee"><div class="eyebrow">${esc(c.theatre)} · week ${c.weeks}</div><h2>${esc(c.title)}</h2><div class="small muted">${c.recouped ? '<span class="good">Recouped!</span>' : `${money(Math.max(0, capTotal - c.profit))} to recoup`}</div></div>
  ${last ? `<div class="grid3"><div class="card" style="margin:0"><div class="eyebrow">Last week</div><div class="big">${money(last.g)}</div></div><div class="card" style="margin:0"><div class="eyebrow">Seats sold</div><div class="big">${last.cap}%</div></div><div class="card" style="margin:0"><div class="eyebrow">Profit</div><div class="big ${last.p < 0 ? 'bad' : 'good'}">${money(last.p)}</div></div></div><div style="height:12px"></div>` : ''}
  <div class="card"><h3>Ticket prices</h3><div class="opts">${PRICES.map((p, i) => `<button class="opt" data-price="${i}" aria-pressed="${c.price === i}">${p.t} · ~$${p.avg}</button>`).join('')}</div></div>
  <div class="card"><h3>Opportunities</h3><div class="choices">
    <button class="choice" data-x="album" ${c.extras.album ? 'disabled' : ''}><b>Record the cast album</b><span>${c.extras.album ? 'Out now' : money(6e5) + ' · buzz up, earns streams for years'}</span></button>
    <button class="choice" data-x="tour" ${c.extras.tour || c.weeks < 30 || c.revAvg < 65 ? 'disabled' : ''}><b>Launch a national tour</b><span>${c.extras.tour ? 'On the road' : c.weeks < 30 ? 'After 30 weeks' : money(3e6) + ' · earns every week'}</span></button>
    <button class="choice" data-x="westend" ${c.extras.westend || c.weeks < 20 || c.revAvg < 70 ? 'disabled' : ''}><b>Transfer to the West End</b><span>${c.extras.westend ? 'Playing in London' : c.weeks < 20 ? 'After 20 weeks' : money(4e6) + ' · a London run and the Oliviers'}</span></button>
    <button class="choice" data-x="film" ${c.extras.film || c.weeks < 40 ? 'disabled' : ''}><b>Sell the film rights</b><span>${c.extras.film ? 'Sold' : c.weeks < 40 ? 'After 40 weeks' : 'A one-off payment based on how big the show is'}</span></button>
  </div></div>
  <div class="row"><button class="btn ghost grow" id="close">Close the show</button><button class="btn primary grow" id="wk">Play the week</button><button class="btn grow" id="wk4">4 weeks</button></div>`;
  HL.on(app, '[data-price]', 'click', (e, b) => { c.price = +b.dataset.price; save(); viewRunning(); });
  HL.on(app, '[data-x]', 'click', (e, b) => extra(b.dataset.x));
  HL.$('#close').onclick = () => HL.confirm('Close the show?', 'The final performance is this Sunday.', () => closeShow('You posted the closing notice.'), null, 'Close it');
  HL.$('#wk').onclick = () => playWeeks(1);
  HL.$('#wk4').onclick = () => playWeeks(4);
}
function extra(k) {
  const c = cur(); const sc = SCALES.find(x => x.id === c.scale);
  if (k === 'album') { S.money -= 6e5 * .3; c.profit -= 6e5 * .7; c.extras.album = true; c.buzz = clamp(c.buzz + 8, 0, 100); HL.uni.ach('openingnight', 'album', 'Released a cast album'); HL.toast('The cast album is out', 'good'); }
  if (k === 'tour') { c.profit -= 3e6; c.extras.tour = true; HL.toast('The tour opens next month', 'good'); }
  if (k === 'westend') { c.profit -= 4e6; c.extras.westend = true; HL.uni.ach('openingnight', 'westend', 'Transferred a show to the West End'); HL.toast('London, here we come', 'good'); }
  if (k === 'film') { const pay = Math.round((c.revAvg * 6e4 + c.weeks * 4e4 + c.tonyWins.length * 1.5e6) / 1e5) * 1e5; c.profit += pay; c.extras.film = true; HL.toast(`Film rights sold for ${money(pay)}`, 'good'); }
  save(); render();
}
function playWeeks(n) {
  const evs = []; let i = 0;
  const one = () => { if (i++ >= n || cur().stage !== 'running') return; const ev = runWeek(); if (ev) evs.push(ev); };
  for (let k = 0; k < n; k++) one();
  save(); render(); HL.queue(evs.slice(0, 3));
}
function runWeek() {
  const c = cur(); const sc = SCALES.find(x => x.id === c.scale); const P = PRICES[c.price];
  advance(1); c.weeks++;
  const season = S.week >= 47 ? 1.25 : S.week <= 3 ? 1.1 : S.week <= 8 ? .78 : (S.week >= 24 && S.week <= 34) ? 1.08 : 1;
  const wom = (c.q - 66) / 100; const fame = HL.avg(Object.values(c.cast).map(a => a.fame)) / 100;
  c.buzz = clamp(c.buzz + wom * 5 - .9 - (c.weeks > 52 ? .5 : 0), 0, 100);
  const demand = clamp((.06 + c.buzz / 200 + (c.revAvg - 50) / 115 + fame * .16 + c.tonyWins.length * .04) * season * P.dem * HL.rand(.95, 1.05), .15, 1.02);
  const capPct = Math.round(clamp(demand, .15, 1.02) * 100) / 100;
  const seats = sc.seats * 8 * Math.min(1, capPct);
  const g = Math.round(seats * P.avg * (capPct > 1 ? 1.05 : 1));
  const castCost = HL.sum(Object.values(c.cast).map(a => a.fee));
  let p = g - sc.run - castCost;
  if (c.extras.tour) p += Math.round(c.q * 6e3 * HL.rand(.8, 1.2));
  if (c.extras.westend) p += Math.round(c.q * 4e3 * HL.rand(.8, 1.2));
  if (c.extras.album) p += 1.5e4;
  c.profit += p; c.gross.push({ w: c.weeks, g, cap: Math.round(Math.min(1, capPct) * 100), p });
  if (!c.recouped && c.profit >= SCALES.find(x => x.id === c.scale).cap + c.src.rights) { c.recouped = true; S.rep = clamp(S.rep + 10, 0, 100); HL.uni.ach('openingnight', 'recoup', 'Recouped a Broadway musical'); HL.uni.news('openingnight', `${c.title} recouped its investment after ${c.weeks} weeks`); }
  if (c.recouped) S.money += Math.max(0, p) * .1;
  c.weekLosses = p < 0 ? c.weekLosses + 1 : 0;
  // Tonys in week 24 for shows that opened before the cut-off
  if (S.week === 24 && !(c.tonyYear) && (c.openYear < S.year || c.openWeek <= 17)) { c.tonyYear = S.year; return tonys; }
  if (c.weekLosses >= 6) return next => HL.modal({ title: 'Losing money', body: '<p>Six losing weeks in a row. Investors want you to post a closing notice.</p>', close: false, choices: [{ t: 'Close the show', fn: () => closeShow('Investors pushed you to close after weeks of losses.') }, { t: 'Hold on a little longer', sub: 'Reputation dips', fn: () => { c.weekLosses = 3; S.rep -= 3; next(); } }] });
  if (!c.starLeft && c.weeks >= 26 && c.cast.lead.real && chance(.12)) return starLeaves;
  if (chance(.09)) return pick(RUN_EVENTS);
  return null;
}
const RUN_EVENTS = [
  next => { const c = cur(); HL.alert('A song went viral', `A clip of the cast singing at the stage door has millions of views.`, () => { c.buzz = clamp(c.buzz + 12, 0, 100); next(); }); },
  next => { const c = cur(); HL.modal({ title: 'The understudy went on', body: `<p>${esc(c.cast.lead.name)} was sick, and the understudy brought the house down.</p>`, choices: [{ t: 'Promote the understudy to alternate', btn: true, cls: 'primary', fn: () => { c.buzz = clamp(c.buzz + 5, 0, 100); next(); } }] }); },
  next => { const c = cur(); HL.alert('A celebrity was in the audience', `${pick(['Taylor Swift', 'Oprah', 'Beyoncé', 'Michelle Obama', 'Zendaya'])} came to Saturday's show and posted about it.`, () => { c.buzz = clamp(c.buzz + 9, 0, 100); next(); }); },
  next => { const c = cur(); HL.alert('A set malfunction', 'The flying rig jammed mid-show. Two performances were cancelled.', () => { c.profit -= 3e5; next(); }); },
  next => { const c = cur(); HL.modal({ title: 'Invited to the Macy\'s parade', body: '<p>The cast can perform on national TV on Thanksgiving.</p>', choices: [{ t: 'Do it', btn: true, cls: 'primary', fn: () => { c.buzz = clamp(c.buzz + 10, 0, 100); c.profit -= 1e5; next(); } }, { t: 'Pass', btn: true, fn: next }] }); }
];
function starLeaves(next) {
  const c = cur(); const old = c.cast.lead; c.starLeft = true;
  const repls = sample(STARS.filter(s => !Object.values(c.cast).some(a => a.name === s.name)), 2).concat([{ name: pick(FN) + ' ' + pick(LN), fame: int(10, 30), sing: int(75, 92), act: int(70, 88), fee: 5e3, unknown: true }]);
  HL.modal({ title: `${esc(old.name)} is leaving`, body: '<p>Their contract is up. Who takes over the lead?</p>', close: false, choices: repls.map(r => ({ t: r.name, sub: `Fame ${r.fame} · ${money(r.fee)}/week`, fn: () => { c.cast.lead = Object.assign({ look: S3.randomLook({ age: 32 }) }, r); c.buzz = clamp(c.buzz + (r.fame - old.fame) / 4, 0, 100); next(); } })) });
}
function tonys(next) {
  const c = cur(); const q = c.q; const cats = [
    { t: c.src.type === 'revival' ? 'Best Revival of a Musical' : 'Best Musical', p: (q - 70) / 18 + (c.src.art - 60) / 80 },
    { t: 'Best Leading Performance', who: c.cast.lead.name, p: ((c.cast.lead.sing + c.cast.lead.act) / 2 - 78) / 15 + (q - 70) / 40 },
    { t: 'Best Featured Performance', who: c.cast.featured.name, p: ((c.cast.featured.sing + c.cast.featured.act) / 2 - 75) / 15 },
    { t: 'Best Original Score', p: c.src.songs === 'new' ? (HL.avg(c.songs.filter(s => !s.cut).map(s => s.q)) - 72) / 15 : -1 },
    { t: 'Best Direction', p: (c.team.director.skill + q - 150) / 25 }, { t: 'Best Choreography', p: (c.team.choreo.skill - 70) / 20 + c.polish / 30 }
  ];
  c.tonyNoms = cats.filter(x => chance(clamp(x.p + .2, 0, .95)));
  c.tonyWins = c.tonyNoms.filter(x => chance(clamp(x.p * .6 + .15, .05, .75)));
  S.tonys += c.tonyWins.length; c.buzz = clamp(c.buzz + c.tonyNoms.length * 2 + c.tonyWins.length * 6, 0, 100);
  if (c.tonyWins.some(w => /Best (Musical|Revival)/.test(w.t))) { HL.uni.ach('openingnight', 'bestmusical', 'Won Best Musical at the Tonys'); HL.uni.news('openingnight', `${c.title} won ${c.tonyWins[0].t} at the Tonys`); }
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'awards', { title: 'THE TONYS', cast: castLooks().slice(0, 3), act: c.tonyWins.length ? 'cheer' : 'clap' }), close: false,
    title: c.tonyWins.length ? `${c.tonyWins.length} Tony Award${c.tonyWins.length > 1 ? 's' : ''}!` : c.tonyNoms.length ? 'Nominated, but no wins' : 'No nominations this year',
    body: c.tonyNoms.length ? `<div class="list">${c.tonyNoms.map(x => `<div class="li"><div class="main"><b>${x.t}</b><span>${esc(x.who || c.title)}</span></div>${c.tonyWins.includes(x) ? '<span class="pill acc">WON</span>' : '<span class="pill">Nominated</span>'}</div>`).join('')}</div>` : '<p>The show was overlooked. Box office will have to carry it.</p>',
    choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }]
  });
  if (c.tonyWins.length) HL.sfx('cheer');
}
function closeShow(why) {
  const c = cur(); c.stage = 'closed'; c.closeWhy = why;
  const capTotal = SCALES.find(x => x.id === c.scale).cap + c.src.rights;
  const ret = c.profit / capTotal;
  if (c.ownIn) S.money += Math.max(0, c.ownIn * (1 + ret));
  const legacy = Math.round(c.weeks * 2 + (c.revAvg || 0) * 3 + c.tonyWins.length * 40 + (c.recouped ? 80 : 0));
  S.shows.push({ title: c.title, src: c.src.t, weeks: c.weeks, revAvg: c.revAvg, tonys: c.tonyWins.length, recouped: c.recouped, ret: Math.round(ret * 100), legacy, year: S.year });
  S.rep = clamp(S.rep + (c.recouped ? 6 : -4), 0, 100);
  HL.uni.register('openingnight', { summary: `${S.player}: ${S.shows.length} Broadway show${S.shows.length > 1 ? 's' : ''}, ${S.tonys} Tony${S.tonys === 1 ? '' : 's'}`, stats: { shows: S.shows.length, tonys: S.tonys },
    chars: Object.values(c.cast).filter(a => a.unknown && (c.revAvg || 0) >= 70).map(a => ({ name: a.name, role: `Broadway breakout in ${c.title}`, look: a.look, fame: 45 })),
    hof: [{ name: c.title, title: `${c.weeks} weeks at the ${c.theatre}${c.tonyWins.length ? ', ' + c.tonyWins.length + ' Tonys' : ''}`, score: legacy, look: c.cast.lead && c.cast.lead.look }] });
  HL.uni.news('openingnight', `${c.title} played its final performance after ${c.weeks} weeks`);
  save(); render();
}
function viewClosed() {
  const c = cur(); const s = S.shows[S.shows.length - 1];
  app.innerHTML = `<div class="playbill"><div class="pb">${esc(c.title)}</div><div class="small muted">Final performance · ${esc(c.closeWhy || '')}</div></div>
  <div class="card"><dl class="kv"><dt>Weeks on Broadway</dt><dd>${s.weeks}</dd><dt>Reviews</dt><dd>${s.revAvg}</dd><dt>Tonys</dt><dd>${s.tonys}</dd><dt>Investors got back</dt><dd>${Math.max(0, 100 + s.ret)}%</dd><dt>Legacy</dt><dd>${s.legacy}</dd></dl></div>
  <button class="btn primary block" id="next">Develop your next show</button>`;
  HL.$('#next').onclick = () => { newShow(); advance(4); tab = 'show'; save(); render(); };
}

// ------------------------------------------------------------------ other tabs
function viewSongs() {
  const c = cur();
  app.innerHTML = `<h1>Songs</h1>${c.songs.length ? `<div class="card">${songsHTML(false)}</div><p class="small muted">Show quality: ${HL.grade(quality())}.</p>` : '<p class="muted">Songs arrive at the first reading.</p>'}`;
}
function viewCompany() {
  const c = cur();
  app.innerHTML = `<h1>Company</h1><div class="card"><h3>Creative team</h3>${ROLES.map(([r, l]) => c.team[r] ? `<div class="li">${HL.av(c.team[r].name)}<div class="main"><b>${esc(c.team[r].name)}</b><span>${l} · skill ${c.team[r].skill} · ${c.team[r].style}</span></div></div>` : '').join('') || '<p class="small muted">Not hired yet.</p>'}</div>
  <div class="card"><h3>Cast</h3>${Object.entries(c.cast).map(([k, a]) => `<div class="li">${HL.av(a.name)}<div class="main"><b>${esc(a.name)}</b><span>${{ lead: 'Lead', co: 'Co-lead', featured: 'Featured' }[k]} · voice ${a.sing} · acting ${a.act} · ${money(a.fee)}/week</span></div></div>`).join('') || '<p class="small muted">Not cast yet.</p>'}</div>
  <div class="card"><h3>Investors</h3>${c.investors.length ? c.investors.map(v => `<div class="small">${esc(v)}</div>`).join('') : '<p class="small muted">None yet.</p>'}</div>`;
}
function viewMoney() {
  const c = cur(); const g = c.gross.slice(-20); const mx = Math.max(1, ...g.map(x => x.g));
  app.innerHTML = `<h1>Box office</h1>${g.length ? `<div class="card"><h3>Weekly grosses</h3><div class="react" style="height:110px">${g.map(x => `<i style="height:${x.g / mx * 100}%;background:${x.p < 0 ? 'var(--bad)' : 'var(--acc)'}" title="${money(x.g)}"></i>`).join('')}</div><p class="small muted">Red weeks lost money. Profit so far: ${money(c.profit)}.</p></div>` : '<p class="muted">The box office opens with previews.</p>'}
  <div class="card"><h3>Past shows</h3>${S.shows.length ? S.shows.map(s => `<div class="li"><div class="main"><b>${esc(s.title)}</b><span>${s.weeks} weeks · reviews ${s.revAvg} · ${s.tonys} Tonys · ${s.recouped ? 'recouped' : 'did not recoup'}</span></div></div>`).join('') : '<p class="small muted">This is your first show.</p>'}</div>`;
}
function viewPress() {
  const c = cur();
  app.innerHTML = `<h1>Press</h1>${c.reviews ? `<div class="card"><h3>Reviews</h3>${c.reviews.map(r => `<div class="review"><b>${esc(r.o)} · ${r.v}</b>${esc(r.txt)}</div>`).join('')}</div>` : ''}<div class="card"><h3>Theatre fans</h3>${S.feed.length ? S.feed.map(p => `<div class="post"><div class="who">@${esc(p.who)}</div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${num(p.likes)}</div></div>`).join('') : '<p class="muted">No buzz yet.</p>'}</div>`;
}

window.__ON = { get S() { return S; } };
HL.version({ id: 'openingnight', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
