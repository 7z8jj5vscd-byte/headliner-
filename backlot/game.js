/* Backlot: run a Hollywood studio from 1927 to today.
   Real stars appear by name in the years they were working; every film, deal and storyline is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: a year-by-year studio from 1927 to today. Greenlight a slate, sign era stars, hire directors, build the lot, live through talkies, the Depression, television, blockbusters, home video and streaming, beat rival studios at the box office and win Oscars.']];
const { pick, int, chance, clamp, sample, esc, money, rand } = HL;
const SL = HL.slots('bl-');

// ------------------------------------------------------------------ data
const GENRES = {
  musical:   { t: 'Musical', from: 1928, pop: [0, 1.4, 1.3, 1.2, 1.0, .6, .4, .5, .6, .5, .7], dept: 'music' },
  western:   { t: 'Western', from: 1927, pop: [1.2, 1.1, 1.2, 1.4, 1.2, .8, .4, .3, .3, .3, .35], dept: 'town' },
  comedy:    { t: 'Comedy', from: 1927, pop: [1.2, 1.2, 1.0, 1.0, 1.0, 1.1, 1.2, 1.1, 1.0, .8, .7] },
  drama:     { t: 'Drama', from: 1927, pop: [1, 1, 1.1, 1, 1, 1.1, .9, .9, .8, .7, .7] },
  romance:   { t: 'Romance', from: 1927, pop: [1.1, 1.1, 1.1, 1.1, .9, .9, .9, 1.1, .9, .7, .8] },
  horror:    { t: 'Horror', from: 1927, pop: [.9, 1.2, .8, .9, .9, 1.1, 1.1, .9, 1, 1.1, 1.2] },
  noir:      { t: 'Crime', from: 1931, pop: [0, 1, 1.3, 1.1, .9, 1.2, .9, 1, .9, .8, .8] },
  war:       { t: 'War epic', from: 1930, pop: [0, .8, 1.4, 1.1, 1.1, .9, .7, .9, .7, .6, .5] },
  scifi:     { t: 'Sci-fi', from: 1950, pop: [0, 0, 0, 1, .8, 1.1, 1.4, 1.2, 1.2, 1.2, 1.1], dept: 'fx' },
  animation: { t: 'Animation', from: 1937, pop: [0, 1.2, 1.2, 1.1, .8, .7, .9, 1.3, 1.3, 1.3, 1.2], dept: 'anim', need: 'anim' },
  disaster:  { t: 'Disaster', from: 1970, pop: [0, 0, 0, 0, 0, 1.3, .8, 1.1, .9, .7, .6], dept: 'fx' },
  action:    { t: 'Action', from: 1962, pop: [0, 0, 0, 0, .9, 1.1, 1.4, 1.3, 1.2, 1.1, 1.1], dept: 'fx' },
  superhero: { t: 'Superhero', from: 1978, pop: [0, 0, 0, 0, 0, 0, .9, .8, 1.2, 1.6, 1.1], dept: 'fx' }
};
const TITLE_A = { musical: ['Broadway', 'Rhythm', 'Moonlight', 'Starlight', 'Swing'], western: ['Dust', 'The Last Ride', 'Red River', 'Gunsmoke', 'Silver Spur'], comedy: ['Mister', 'Holiday', 'The Wrong', 'Bringing Up', 'Lucky'], drama: ['The Long', 'Winter', 'Quiet', 'A Place', 'Paper'], romance: ['Love in', 'An Affair in', 'Kiss Me in', 'Summer in', 'Letters from'], horror: ['The House on', 'Curse of', 'Night of', 'The Thing in', 'Bride of'], noir: ['Murder on', 'The Big', 'Double', 'Shadow of', 'The Dark'], war: ['Battle of', 'Bridge at', 'The Long March to', 'Wings over', 'Heroes of'], scifi: ['Planet', 'Invasion of', 'Beyond', 'The Day of', 'Star'], animation: ['The Little', 'Tales of', 'The Brave', 'Wonder', 'The Magic'], disaster: ['Inferno', 'Tidal', 'Earthquake', 'The Burning', 'Avalanche'], action: ['Maximum', 'Hard Target', 'Deadline', 'Code Red', 'Velocity'], superhero: ['Captain', 'The Iron', 'Night', 'Ultra', 'Phantom'] };
const TITLE_B = ['Avenue', 'Sunset', 'Tomorrow', 'Paris', 'the Canyon', 'Ellis', 'the Mountain', 'Harbor', 'Delilah', 'the Moon', 'Midnight', 'Destiny', 'Mars', 'the Valley', 'Manhattan', 'Glory', 'Rio', 'the Stars', 'Fortune', 'Thunder'];
// [name, first year, last year, fame, acting, sex]
const STARS = [
  ['Charlie Chaplin', 1927, 1952, 95, 92, 'm'], ['Greta Garbo', 1927, 1941, 92, 88, 'f'], ['Clara Bow', 1927, 1933, 88, 72, 'f'], ['Joan Crawford', 1927, 1965, 85, 82, 'f'], ['Gary Cooper', 1927, 1961, 87, 80, 'm'],
  ['Clark Gable', 1931, 1960, 94, 80, 'm'], ['Bette Davis', 1932, 1965, 88, 94, 'f'], ['Fred Astaire', 1933, 1957, 88, 76, 'm'], ['Ginger Rogers', 1933, 1956, 86, 78, 'f'], ['Katharine Hepburn', 1933, 1981, 88, 95, 'f'], ['Cary Grant', 1933, 1966, 93, 86, 'm'], ['Shirley Temple', 1934, 1949, 90, 70, 'f'],
  ['Judy Garland', 1937, 1963, 90, 85, 'f'], ['James Stewart', 1935, 1975, 88, 88, 'm'], ['Humphrey Bogart', 1936, 1956, 90, 88, 'm'], ['Rita Hayworth', 1940, 1960, 88, 74, 'f'], ['Gene Kelly', 1942, 1966, 86, 78, 'm'],
  ['Marilyn Monroe', 1950, 1962, 97, 78, 'f'], ['Marlon Brando', 1950, 2001, 93, 97, 'm'], ['Audrey Hepburn', 1953, 1976, 94, 86, 'f'], ['Grace Kelly', 1952, 1956, 90, 82, 'f'], ['James Dean', 1955, 1955, 92, 88, 'm'], ['Elizabeth Taylor', 1944, 1980, 94, 86, 'f'], ['Sidney Poitier', 1955, 1997, 86, 92, 'm'],
  ['Paul Newman', 1956, 2002, 90, 90, 'm'], ['Sophia Loren', 1957, 1990, 87, 82, 'f'], ['Julie Andrews', 1964, 1990, 88, 82, 'f'], ['Jane Fonda', 1963, 1990, 84, 88, 'f'], ['Robert Redford', 1966, 2012, 90, 84, 'm'], ['Barbra Streisand', 1968, 1996, 88, 82, 'f'],
  ['Al Pacino', 1971, 2025, 88, 96, 'm'], ['Diana Ross', 1972, 1978, 82, 72, 'f'], ['Robert De Niro', 1973, 2026, 88, 96, 'm'], ['Harrison Ford', 1977, 2023, 92, 80, 'm'], ['Meryl Streep', 1978, 2026, 90, 99, 'f'], ['Sigourney Weaver', 1979, 2024, 82, 86, 'f'],
  ['Eddie Murphy', 1982, 2026, 90, 80, 'm'], ['Tom Cruise', 1983, 2026, 96, 82, 'm'], ['Whitney Houston', 1992, 1998, 88, 70, 'f'], ['Julia Roberts', 1988, 2026, 93, 84, 'f'], ['Denzel Washington', 1987, 2026, 92, 95, 'm'], ['Tom Hanks', 1984, 2026, 94, 92, 'm'], ['Michelle Pfeiffer', 1983, 2026, 85, 86, 'f'],
  ['Will Smith', 1995, 2026, 92, 80, 'm'], ['Leonardo DiCaprio', 1993, 2026, 95, 93, 'm'], ['Halle Berry', 1992, 2026, 85, 82, 'f'], ['Angelina Jolie', 1998, 2026, 92, 84, 'f'], ['Keanu Reeves', 1989, 2026, 88, 76, 'm'], ['Jennifer Lopez', 1997, 2026, 86, 76, 'f'],
  ['Viola Davis', 2008, 2026, 82, 97, 'f'], ['Ryan Gosling', 2006, 2026, 86, 88, 'm'], ['Margot Robbie', 2013, 2026, 90, 87, 'f'], ['Michael B. Jordan', 2013, 2026, 86, 85, 'm'], ['Zendaya', 2017, 2026, 92, 84, 'f'], ['Timothée Chalamet', 2017, 2026, 90, 88, 'm'], ['Florence Pugh', 2019, 2026, 84, 90, 'f'], ['Pedro Pascal', 2019, 2026, 86, 84, 'm']
].map(([name, a, b, fame, act, sex]) => ({ name, a, b, fame, act, sex }));
const DFN = ['Howard', 'Ida', 'Frank', 'Dorothy', 'Victor', 'Lois', 'Raoul', 'Agnes', 'Ernst', 'Maya', 'Leon', 'Greta', 'Sol', 'Vera', 'Max', 'Nina', 'Otto', 'Ruth'];
const DLN = ['Kessler', 'Brandt', 'Halloway', 'Moreau', 'Quinlan', 'Asher', 'Lindqvist', 'Tanaka', 'Vance', 'Corrado', 'Rourke', 'Sterling', 'Weil', 'Duvall', 'Osei', 'Mendez'];
const RIVALS = ['Monarch Pictures', 'Silverline Studios', 'Paragon Brothers', 'Atlas Films'];
const BUDGETS = [{ t: 'B-movie', m: .5 }, { t: 'Standard', m: 1 }, { t: 'Prestige', m: 2 }, { t: 'Epic', m: 4 }];
const BUILD = [
  { id: 'stage', ic: '🎬', t: 'Soundstage', sub: 'One more film a year', cost: 3, from: 1927, max: 6, upkeep: .25 },
  { id: 'music', ic: '🎼', t: 'Music department', sub: 'Musicals score higher', cost: 2.5, from: 1929, max: 1, upkeep: .15 },
  { id: 'town', ic: '🤠', t: 'Western town set', sub: 'Westerns score higher', cost: 1.5, from: 1927, max: 1, upkeep: .08 },
  { id: 'anim', ic: '✏️', t: 'Animation studio', sub: 'Make animated features', cost: 5, from: 1937, max: 1, upkeep: .3 },
  { id: 'fx', ic: '💥', t: 'Effects shop', sub: 'Sci-fi, action and disaster score higher. Upgrades to CGI later.', cost: 4, from: 1950, max: 2, upkeep: .25 },
  { id: 'tv', ic: '📺', t: 'Television studio', sub: 'Steady income from TV shows', cost: 6, from: 1950, max: 1, upkeep: 0, income: 1.4 },
  { id: 'park', ic: '🎡', t: 'Studio theme park', sub: 'Income every year, more with hit franchises', cost: 14, from: 1955, max: 1, upkeep: 0, income: 2.2 },
  { id: 'stream', ic: '📱', t: 'Streaming service', sub: 'Subscribers grow with your library', cost: 25, from: 2015, max: 1, upkeep: 0 }
];

// ------------------------------------------------------------------ helpers
let S = null, slot = 0, tab = 'slate';
const infl = y => Math.pow(1.041, (y || S.year) - 1927);
const B = y => 2.5e5 * infl(y); // one budget unit in the year's dollars
const dec = y => clamp(Math.floor(((y || S.year) - 1920) / 10), 0, 10);
const save = () => S && SL.save(slot, S, `${S.studio} · ${S.year}`);
const genreOK = (g, y) => GENRES[g].from <= y && GENRES[g].pop[dec(y)] > 0 && (!GENRES[g].need || S.lot[GENRES[g].need]);
const starsNow = () => STARS.filter(s => s.a <= S.year && s.b >= S.year);
const studioEra = () => S.year < 1960;
const starFee = s => Math.round(s.fame * s.fame / 16000 * B() / 1e3) * 1e3;
const contracted = n => S.contracts.includes(n);
const marketMult = () => { const y = S.year; let m = 1; if (y >= 1930 && y <= 1934) m *= .86; if (y >= 1950 && y <= 1966 && !S.lot.wide) m *= .7; if (y >= 1980) m *= 1.25; if (y === 2020 || y === 2021) m *= y === 2020 ? .3 : .65; return m; };

function newGame(name, studio) {
  S = { player: name, studio, year: 1927, money: 15 * B(1927), prestige: 20, lot: { stage: 2, sound: 0, color: 0, wide: 0 }, contracts: [], slate: [], pitches: [], dirs: [], films: [], oscars: 0, franchises: {}, ev: {}, feed: [], history: [], subs: 0, theaters: true, licence: 0 };
  newYear();
  HL.uni.register('backlot', { newRun: true, summary: `${name} founded ${studio} in 1927` });
}
function pitchFor(g) {
  const t = `${pick(TITLE_A[g])} ${pick(TITLE_B)}`;
  return { id: HL.uid(), g, t: t.trim(), q: int(30, 88), writer: pick(DFN) + ' ' + pick(DLN) };
}
function newYear() {
  const gs = Object.keys(GENRES).filter(g => genreOK(g, S.year));
  S.pitches = Array.from({ length: 6 }, () => pitchFor(pick(gs)));
  // sequels to franchises
  Object.values(S.franchises).filter(f => f.alive && f.last < S.year).slice(0, 2).forEach(f => S.pitches.unshift({ id: HL.uid(), g: f.g, t: `${f.t} ${f.n + 1}`, q: clamp(f.q - 6 * f.n + int(-8, 8), 25, 90), seq: f.key, writer: pick(DFN) + ' ' + pick(DLN) }));
  S.dirs = Array.from({ length: S.lot.stage + 3 }, () => { const sk = int(40, 94); return { name: pick(DFN) + ' ' + pick(DLN), skill: sk, fav: pick(gs), fee: Math.round(sk * sk / 40000 * B() / 1e3) * 1e3 }; });
  S.slate = []; S.draft = null; S.phase = 'slate';
  S.contracts = S.contracts.filter(n => { const s = STARS.find(x => x.name === n); return s && s.b >= S.year && studioEra(); });
}

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !S); app.classList.toggle('notabs', !S);
  if (!S) return;
  HL.$('#hudT').textContent = S.studio;
  HL.$('#hudS').textContent = `${S.year} · ${S.films.length} films · ${S.oscars} Oscars`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${money(S.money)}</b><span>Cash</span></div><div class="st"><b>${Math.round(S.prestige)}</b><span>Prestige</span></div>`;
  const tabs = [['slate', '🎬', 'Slate'], ['lot', '🏗️', 'The lot'], ['stars', '⭐', 'Stars'], ['charts', '📊', 'Box office'], ['vault', '🏆', 'Vault']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="blSave">Save now</button><button class="btn sm ghost" id="blQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'blSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'blQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() { hud(); if (!S) return title(); if (S.phase === 'bust') tab = 'vault'; ({ slate: viewSlate, lot: viewLot, stars: viewStars, charts: viewCharts, vault: viewVault })[tab](); }

// ------------------------------------------------------------------ title
let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>Backlot</h1><p class="muted">Run a Hollywood studio from the first talkies to the streaming wars. Greenlight films, sign stars, build the lot and outlast your rivals.</p>
  <div class="stage3d" id="tst"></div>
  <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">Found a studio · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
  <p class="tiny muted">Real stars appear in the years they worked. Every film, deal and storyline is made up.</p><a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'premiere', { title: 'Backlot', year: 1927, cast: [S3.randomLook({ top: 'tux' }), S3.randomLook({ bottom: 'gown' }), S3.randomLook({ top: 'suit' })] });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; const p = HL.uni.profile(); HL.modal({ title: 'Found your studio', body: `<label class="small muted">Your name</label><input type="text" id="pn" maxlength="24" value="${esc(p && p.name || '')}"><div style="height:8px"></div><label class="small muted">Studio name</label><input type="text" id="sn" maxlength="28" placeholder="Golden Gate Pictures">`, choices: [{ t: 'Open the gates', btn: true, cls: 'primary', fn: h => { const n = h.el.querySelector('#pn').value.trim() || 'You'; newGame(n, h.el.querySelector('#sn').value.trim() || `${n.split(' ')[0]} Pictures`); tStage.dispose(); tab = 'slate'; save(); render(); welcome(); } }], noFocus: true }); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = 'slate'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}
function welcome() { HL.alert('Hollywood, 1927', `<p>Silent pictures rule, but everyone is talking about sound. You have two soundstages and ${money(S.money)}. Each year: greenlight films, release them, then deal with whatever the decade throws at you.</p>`); }

// ------------------------------------------------------------------ slate
function viewSlate() {
  if (S.draft) return viewDraft();
  const slots = S.lot.stage;
  const cost = HL.sum(S.slate.map(f => f.cost));
  app.innerHTML = `<div class="gate"><div class="eyebrow">${esc(S.studio)}</div><div class="yr">${S.year}</div><div class="small muted">${eraLine()}</div></div>
  <div class="card"><h3>This year's slate · ${S.slate.length} of ${slots}</h3>${S.slate.map((f, i) => `<div class="strip"><b>${esc(f.t)}</b><span>${GENRES[f.g].t} · ${esc(f.star ? f.star.name : 'no star')} · dir. ${esc(f.dir.name)} · ${BUDGETS[f.bud].t} · ${money(f.cost)}</span><button class="btn sm ghost" data-drop="${i}" style="position:absolute;right:8px;top:10px">✕</button></div>`).join('') || '<p class="small muted">Nothing greenlit yet.</p>'}
  ${S.slate.length < slots ? `<button class="btn block" id="dev" style="margin-top:8px">+ Develop a film</button>` : ''}</div>
  <div class="card"><dl class="kv"><dt>Slate cost</dt><dd>${money(cost)}</dd><dt>Lot upkeep</dt><dd>${money(upkeep())}</dd><dt>Cash after</dt><dd class="${S.money - cost - upkeep() < 0 ? 'bad' : ''}">${money(S.money - cost - upkeep())}</dd></dl></div>
  <button class="btn primary block" id="rel" ${S.slate.length ? '' : ''}>${S.slate.length ? `Release the ${S.year} slate` : `Skip ${S.year}`}</button>`;
  const dev = HL.$('#dev'); if (dev) dev.onclick = () => { S.draft = { step: 'pitch' }; save(); render(); };
  HL.on(app, '[data-drop]', 'click', (e, b) => { const f = S.slate.splice(+b.dataset.drop, 1)[0]; S.money += f.cost; S.pitches.push(f.pitch); save(); render(); });
  HL.$('#rel').onclick = releaseYear;
}
function eraLine() {
  const y = S.year;
  if (y < 1929 && !S.lot.sound) return 'The silent era is ending. Sound is coming.';
  if (y <= 1934 && y >= 1930) return 'The Great Depression. Tickets are a cheap escape, but crowds are thinner.';
  if (y < 1948) return 'The golden age of the studio system.';
  if (y < 1960) return S.lot.wide ? 'Widescreen is winning audiences back from TV.' : 'Television is keeping people at home.';
  if (y < 1975) return 'New Hollywood: young directors, darker stories.';
  if (y < 1990) return 'The age of the blockbuster and the video store.';
  if (y < 2008) return 'Multiplexes, DVDs and computer effects.';
  if (y < 2015) return 'The franchise era.';
  return 'The streaming wars.';
}
const credit = () => 4 * B();
const upkeep = () => Math.round(HL.sum(BUILD.map(b => (S.lot[b.id] || 0) * b.upkeep)) * B() * (S.lot.stage ? 1 : 1));

function viewDraft() {
  const d = S.draft;
  if (d.step === 'pitch') {
    app.innerHTML = `<h1>Pick a script</h1><div class="choices">${S.pitches.map((p, i) => `<button class="choice" data-p="${i}"><b>${esc(p.t)}${p.seq ? ' <span class="pill acc">sequel</span>' : ''}</b><span>${GENRES[p.g].t} · script ${p.q} · by ${esc(p.writer)} · audiences ${popWord(p.g)}</span></button>`).join('')}</div><button class="btn ghost block" id="back" style="margin-top:10px">Back</button>`;
    HL.on(app, '[data-p]', 'click', (e, b) => { d.pitch = S.pitches[+b.dataset.p]; d.step = 'star'; save(); render(); window.scrollTo(0, 0); });
  } else if (d.step === 'star') {
    const busy = S.slate.map(f => f.star && f.star.name);
    const list = starsNow().filter(s => !busy.includes(s.name)).sort((a, b) => (contracted(b.name) - contracted(a.name)) || b.fame - a.fame);
    const cam = HL.uni.cameos('backlot').slice(0, 2).map(c => ({ name: c.name, fame: clamp(c.fame || 50, 20, 80), act: int(60, 85), cameo: c.fromName, look: c.look }));
    d.opts = sample(list.filter(s => !contracted(s.name)), 4).concat(list.filter(s => contracted(s.name))).concat(cam).concat([{ name: 'An unknown newcomer', fame: 15, act: int(50, 80), unknown: true }]);
    app.innerHTML = `<h1>Cast the lead</h1><p class="muted">${esc(d.pitch.t)} · ${GENRES[d.pitch.g].t}</p><div class="choices">${d.opts.map((s, i) => `<button class="choice" data-s="${i}"><b>${esc(s.name)}${contracted(s.name) ? ' <span class="pill acc">under contract</span>' : ''}${s.cameo ? ` <span class="pill">from ${esc(s.cameo)}</span>` : ''}</b><span>Star power ${s.fame} · acting ${s.act} · ${contracted(s.name) ? 'no fee' : s.unknown ? money(.02 * B()) : money(starFee(s))}</span></button>`).join('')}</div><button class="btn ghost block" id="back" style="margin-top:10px">Scrap this film</button>`;
    HL.on(app, '[data-s]', 'click', (e, b) => {
      const s = d.opts[+b.dataset.s];
      if (!s.unknown && !contracted(s.name) && !s.cameo && !chance(clamp(.45 + S.prestige / 140 + d.pitch.q / 400, .3, .95))) { HL.toast(`${s.name} passed on the script`, 'bad'); d.opts.splice(+b.dataset.s, 1); return render(); }
      d.star = s; d.starFee = contracted(s.name) ? 0 : s.unknown ? .02 * B() : s.cameo ? .1 * B() : starFee(s); d.step = 'dir'; save(); render(); window.scrollTo(0, 0);
    });
  } else if (d.step === 'dir') {
    const busy = S.slate.map(f => f.dir.name);
    app.innerHTML = `<h1>Hire a director</h1><div class="choices">${S.dirs.filter(x => !busy.includes(x.name)).map(x => `<button class="choice" data-d="${esc(x.name)}"><b>${esc(x.name)}</b><span>Skill ${x.skill} · loves ${GENRES[x.fav].t.toLowerCase()} films${x.fav === d.pitch.g ? ' ✓' : ''} · ${money(x.fee)}</span></button>`).join('')}</div><button class="btn ghost block" id="back" style="margin-top:10px">Scrap this film</button>`;
    HL.on(app, '[data-d]', 'click', (e, b) => { d.dir = S.dirs.find(x => x.name === b.dataset.d); d.step = 'bud'; save(); render(); window.scrollTo(0, 0); });
  } else {
    app.innerHTML = `<h1>Set the budget</h1><p class="muted">${esc(d.pitch.t)} · ${esc(d.star.name)} · dir. ${esc(d.dir.name)}</p><div class="choices">${BUDGETS.map((b, i) => { const c = Math.round(b.m * B() * 1.3 + d.starFee + d.dir.fee); return `<button class="choice" data-b="${i}" ${i > 0 && c > S.money + credit() - HL.sum(S.slate.map(f => f.cost)) ? 'disabled' : ''}><b>${b.t}</b><span>${money(b.m * B())} plus marketing and fees · total ${money(c)}${i === 0 ? ' · the bank always backs a B-movie' : ''}</span></button>`; }).join('')}</div><button class="btn ghost block" id="back" style="margin-top:10px">Scrap this film</button>`;
    HL.on(app, '[data-b]', 'click', (e, b) => {
      const bud = +b.dataset.b; const cost = Math.round(BUDGETS[bud].m * B() * 1.3 + d.starFee + d.dir.fee);
      S.slate.push({ t: d.pitch.t, g: d.pitch.g, pitch: d.pitch, star: d.star, dir: d.dir, bud, cost, seq: d.pitch.seq });
      S.pitches = S.pitches.filter(p => p !== d.pitch); S.draft = null; HL.sfx('good'); save(); render(); window.scrollTo(0, 0);
    });
  }
  const back = HL.$('#back'); if (back) back.onclick = () => { S.draft = null; save(); render(); };
}
const popWord = g => { const p = GENRES[g].pop[dec()]; return p >= 1.3 ? 'love it right now' : p >= 1.05 ? 'are keen' : p >= .8 ? 'are lukewarm' : 'are tired of it'; };

// ------------------------------------------------------------------ release
function filmQuality(f) {
  const G = GENRES[f.g]; let q = f.pitch.q * .36 + f.dir.skill * .26 + f.star.act * .2 + 8;
  if (f.dir.fav === f.g) q += 5;
  if (G.dept && S.lot[G.dept]) q += 6 + (G.dept === 'fx' && S.lot.fx > 1 && S.year >= 1993 ? 5 : 0);
  if (G.dept === 'fx' && !S.lot.fx && S.year >= 1975) q -= 8;
  if (S.year >= 1939 && S.lot.color && ['musical', 'western', 'war', 'animation'].includes(f.g)) q += 4;
  if (S.year >= 1966 && !S.lot.color) q -= 12;
  if (f.bud === 3 && ['war', 'scifi', 'disaster', 'action', 'superhero', 'musical'].includes(f.g)) q += 4;
  if (f.bud === 0) q -= 4;
  return clamp(Math.round(q + int(-9, 9)), 10, 99);
}
function releaseYear() {
  const cost = HL.sum(S.slate.map(f => f.cost)); const up = upkeep();
  S.money -= cost + up;
  const results = S.slate.map(f => {
    const q = filmQuality(f); const G = GENRES[f.g];
    const pop = G.pop[dec()] || .5; const sp = f.star.fame / 100;
    let mult = 1; if (S.year >= 1929 && !S.lot.sound) mult *= f.g === 'animation' ? .5 : .15; if (S.year < 1929 && S.lot.sound) mult *= 1.35;
    if (f.seq) { const fr = S.franchises[f.seq]; mult *= 1.25 + Math.min(fr.n, 4) * .08; }
    if (f.summer) mult *= 1.3;
    const gross = Math.round(1.6 * B() * pop * Math.pow(.3 + q / 100, 2.2) * (.55 + sp) * (.25 + Math.pow(BUDGETS[f.bud].m, .88)) * marketMult() * mult * rand(.6, 1.45) * (1 + S.prestige / 700));
    const critics = clamp(q + int(-10, 10), 5, 99);
    return Object.assign(f, { q, gross, critics, year: S.year, profit: gross - f.cost });
  });
  results.forEach(f => {
    S.money += f.gross; S.films.push({ t: f.t, g: f.g, year: f.year, gross: f.gross, profit: f.profit, critics: f.critics, star: f.star.name, dir: f.dir.name, q: f.q, look: f.star.look });
    if (f.critics >= 80) S.prestige = clamp(S.prestige + 2, 0, 100); if (f.critics < 40) S.prestige = clamp(S.prestige - 1.5, 0, 100);
    // franchises
    const key = f.seq || f.pitch.id;
    if (f.seq) { const fr = S.franchises[f.seq]; fr.n++; fr.last = S.year; fr.total += f.gross; if (f.profit < 0 || f.critics < 35) fr.alive = false; }
    else if (f.gross > f.cost * 2.3 && f.profit > 0) { S.franchises[key] = { key, t: f.t, g: f.g, q: f.pitch.q, n: 1, last: S.year, total: f.gross, alive: true }; }
  });
  // other income
  let other = 0;
  if (S.lot.tv) other += 1.4 * B();
  if (S.lot.park) other += (2.2 + Object.values(S.franchises).filter(f => f.alive).length * .4) * B();
  if (S.lot.stream) { S.subs = Math.round(S.subs * 1.15 + S.films.length * 3e4 + Object.keys(S.franchises).length * 2e5); other += S.subs * 60 - 4 * B(); }
  if (S.licence) other += S.licence * B();
  if (S.year >= 1980) other += S.films.filter(f => S.year - f.year < 25).length * .02 * B();
  S.money += Math.round(other);
  // contracts payroll in the studio era
  const payroll = Math.round(HL.sum(S.contracts.map(n => starFee(STARS.find(s => s.name === n)) * 1.1)));
  S.money -= payroll;
  // rivals
  const yourBO = HL.sum(results.map(f => f.gross));
  const rivals = RIVALS.map(r => ({ name: r, bo: Math.round(B() * rand(2.2, 5.5) * marketMult() * (1 + (S.year - 1927) / 300)) }));
  const table = rivals.concat([{ name: S.studio, bo: yourBO, you: true }]).sort((a, b) => b.bo - a.bo);
  const rank = table.findIndex(x => x.you) + 1;
  S.history.push({ year: S.year, bo: yourBO, rank, table, other: Math.round(other), payroll, films: results.length, cash: S.money });
  if (rank === 1 && results.length) { HL.uni.ach('backlot', 'top', 'Biggest studio of the year'); }
  const items = results.map(f => next => premiere(f, next));
  items.push(next => yearSummary(table, rank, other, payroll, next));
  items.push(next => oscars(results, next));
  items.push(next => endYear(next));
  S.phase = 'release'; save(); render();
  HL.queue(items);
}
function premiere(f, next) {
  const hit = f.profit > f.cost * .8, flop = f.profit < 0;
  HL.sfx(hit ? 'cheer' : flop ? 'bad' : 'good');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'premiere', { title: f.t, year: f.year, cast: [f.star.look || (f.star.look = S3.randomLook({ age: 34, top: f.star.sex === 'm' ? 'tux' : 'sparkle', bottom: f.star.sex === 'm' ? 'pants' : 'gown', hair: f.star.sex === 'm' ? 'short' : 'waves' })), S3.randomLook({ top: 'suit' }), S3.randomLook({ bottom: 'gown' })] }),
    close: false, title: f.t, body: `<p class="small muted">${GENRES[f.g].t} · starring ${esc(f.star.name)} · directed by ${esc(f.dir.name)}</p><dl class="kv"><dt>Box office</dt><dd>${money(f.gross)}</dd><dt>Cost</dt><dd>${money(f.cost)}</dd><dt>Profit</dt><dd class="${flop ? 'bad' : 'good'}">${money(f.profit)}</dd><dt>Critics</dt><dd>${f.critics}/100</dd></dl><p>${hit ? pick(['Lines around the block.', 'The hit of the year.', 'Audiences went back twice.']) : flop ? pick(['Empty seats by the second week.', 'A costly flop.', 'The trade papers were brutal.']) : pick(['A solid earner.', 'It made its money back.', 'Decent business.'])}${S.franchises[f.pitch.id] ? ' <b class="acc">A franchise is born: a sequel is on the table.</b>' : ''}</p>`,
    choices: [{ t: 'Next', btn: true, cls: 'primary', fn: next }]
  });
}
function yearSummary(table, rank, other, payroll, next) {
  const mx = table[0].bo || 1;
  HL.modal({ title: `${S.year} at the box office`, close: false, body: `<div class="bars">${table.map(r => `<div class="b ${r.you ? 'you' : ''}"><span>${esc(r.name)}</span><i style="width:${Math.max(2, r.bo / mx * 100)}%"></i><span>${money(r.bo)}</span></div>`).join('')}</div><p class="small muted" style="margin-top:10px">You finished ${HL.ord(rank)}.${other ? ` Other income: ${money(other)}.` : ''}${payroll ? ` Contract payroll: ${money(payroll)}.` : ''}</p>`, choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }] });
}
function oscars(results, next) {
  if (!results.length || S.year < 1929) return next();
  const best = results.slice().sort((a, b) => b.critics - a.critics)[0];
  const cats = [['Best Picture', best.critics - 80], ['Best Director', best.dir.skill + best.critics - 160], [best.star.sex === 'f' ? 'Best Actress' : 'Best Actor', best.star.act + best.critics - 165]];
  if (results.some(f => GENRES[f.g].dept === 'fx' && S.lot.fx)) cats.push(['Best Visual Effects', 6]);
  if (results.some(f => f.g === 'musical' && S.lot.music)) cats.push(['Best Original Score', 4]);
  if (results.some(f => f.g === 'animation') && S.year >= 2001) cats.push(['Best Animated Feature', 8]);
  const noms = cats.filter(([, s]) => chance(clamp(.25 + s / 20, .03, .95)));
  const wins = noms.filter(([, s]) => chance(clamp(.3 + s / 30, .05, .8)));
  if (!noms.length) return next();
  S.oscars += wins.length; S.prestige = clamp(S.prestige + noms.length + wins.length * 3, 0, 100);
  best.oscars = wins.length; const rec = S.films.find(x => x.t === best.t && x.year === best.year); if (rec) rec.oscars = wins.length;
  if (wins.some(w => w[0] === 'Best Picture')) { HL.uni.ach('backlot', 'bestpic', 'Won Best Picture'); HL.uni.news('backlot', `${best.t} (${S.studio}) won Best Picture for ${S.year}`); }
  if (wins.length) HL.sfx('cheer');
  HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'awards', { title: 'THE OSCARS', cast: [best.star.look || S3.randomLook(), S3.randomLook({ top: 'tux' })], act: wins.length ? 'cheer' : 'clap' }), close: false,
    title: wins.length ? `${wins.length} Oscar${wins.length > 1 ? 's' : ''} for ${esc(S.studio)}` : 'Nominated, but no wins',
    body: `<div class="list">${noms.map(([t]) => `<div class="li"><div class="main"><b>${t}</b><span>${esc(t.includes('Act') ? best.star.name : t.includes('Director') ? best.dir.name : best.t)}</span></div>${wins.some(w => w[0] === t) ? '<span class="pill acc">WON</span>' : '<span class="pill">Nominated</span>'}</div>`).join('')}</div>`,
    choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }] });
}

// ------------------------------------------------------------------ era events
const EVENTS = [
  { y: 1927, fn: next => HL.modal({ title: 'The talkies are coming', close: false, body: '<p>A rival just released a picture with synchronised sound and audiences went wild. Converting your soundstages is expensive, and by 1929 silent films will be dead.</p>', choices: [{ t: `Convert to sound now (${money(3 * B())})`, disabled: S.money < 3 * B(), fn: () => { S.money -= 3 * B(); S.lot.sound = 1; next(); } }, { t: 'Wait and see', sub: 'You can convert later from The lot', fn: next }] }) },
  { y: 1929, fn: next => S.lot.sound ? next() : HL.modal({ title: 'Silent films are dead', close: false, body: '<p>Audiences won\'t pay for silent pictures any more. Without sound, your films will barely sell a ticket.</p>', choices: [{ t: `Convert to sound now (${money(3 * B())})`, fn: () => { S.money -= 3 * B(); S.lot.sound = 1; next(); } }, { t: 'Stay silent', sub: 'Only cartoons will make any money', fn: next }] }) },
  { y: 1930, fn: next => HL.alert('The Great Depression', '<p>The stock market has crashed. Audiences still want an escape, but ticket sales are down for the next few years. Cheap comedies and musicals are a good bet.</p>', next) },
  { y: 1937, fn: next => HL.alert('Animated features', '<p>A full-length animated feature has become the biggest hit in the country. You can now build an animation studio on the lot.</p>', next) },
  { y: 1939, fn: next => HL.modal({ title: 'Technicolor', close: false, body: '<p>Three-strip colour is dazzling audiences. Colour boosts musicals, westerns, war epics and cartoons, and one day black-and-white will look old-fashioned.</p>', choices: [{ t: `Buy colour cameras (${money(3 * B())})`, disabled: S.money < 3 * B(), fn: () => { S.money -= 3 * B(); S.lot.color = 1; next(); } }, { t: 'Not yet', sub: 'Available later from The lot', fn: next }] }) },
  { y: 1948, fn: next => HL.modal({ title: 'The Paramount ruling', close: false, body: '<p>The Supreme Court says studios can no longer own their own cinemas. You have to sell your theatre chain.</p>', choices: [{ t: `Sell the theatres (+${money(6 * B())})`, fn: () => { S.money += 6 * B(); S.theaters = false; next(); } }] }) },
  { y: 1950, fn: next => HL.modal({ title: 'Television arrives', close: false, body: '<p>Families are staying home to watch TV. Ticket sales will fall sharply unless you give people something TV can\'t: a giant widescreen picture.</p>', choices: [{ t: `Go widescreen (${money(4 * B())})`, disabled: S.money < 4 * B(), fn: () => { S.money -= 4 * B(); S.lot.wide = 1; next(); } }, { t: 'Ride it out', sub: 'Available later from The lot', fn: next }] }) },
  { y: 1960, fn: next => { const n = S.contracts.length; S.contracts = []; HL.alert('The studio system ends', `<p>Stars are going independent and hiring agents. ${n ? `Your ${n} contract${n > 1 ? 's are' : ' is'} void. ` : ''}From now on every star is hired film by film.</p>`, next); } },
  { y: 1975, fn: next => HL.alert('The summer blockbuster', '<p>A shark movie opened in summer on hundreds of screens at once and changed everything. Epic-budget films now earn more, and effects matter.</p>', next) },
  { y: 1980, fn: next => HL.modal({ title: 'Home video', close: false, body: '<p>VCRs are in millions of homes. Every film now earns extra on tape, and your back catalogue is suddenly worth money.</p>', choices: [{ t: `Sell the old library to a video label (+${money(S.films.length * .08 * B())})`, fn: () => { S.money += S.films.length * .08 * B(); next(); } }, { t: 'Keep the library', sub: 'Older films keep earning a little every year', fn: next }] }) },
  { y: 1993, fn: next => HL.alert('Computer effects', `<p>Digital dinosaurs just stunned the world. ${S.lot.fx ? 'Upgrade your effects shop to CGI from The lot.' : 'Build an effects shop to keep up.'}</p>`, next) },
  { y: 2008, fn: next => HL.alert('The superhero age', '<p>A comic-book movie about a man in an iron suit started a shared universe. Superhero films are now the biggest thing in cinema.</p>', next) },
  { y: 2015, fn: next => HL.modal({ title: 'The streaming wars', close: false, body: '<p>Streaming services are paying a fortune for libraries, and every studio is thinking about launching its own.</p>', choices: [{ t: 'License the library to a streamer', sub: 'Steady money every year, but you give up launching your own', fn: () => { S.licence = .6 + S.films.length * .01; next(); } }, { t: 'Plan our own service', sub: 'Build it from The lot', fn: next }] }) },
  { y: 2020, fn: next => HL.modal({ title: 'Cinemas close', close: false, body: '<p>A pandemic has shut theatres. Box office this year will be a fraction of normal.</p>', choices: [{ t: 'Release anyway', fn: next }, { t: 'Sell this year\'s films to streaming', sub: 'A guaranteed but modest payout', fn: () => { S.money += S.slate.length * 1.2 * B(); S.slate = []; next(); } }] }) }
];
function endYear(next) {
  HL.uni.register('backlot', { summary: `${S.studio}: ${S.films.length} films, ${S.oscars} Oscars, ${S.year}`, stats: { films: S.films.length, oscars: S.oscars },
    chars: S.films.filter(f => f.critics >= 85).slice(-3).map(f => ({ name: f.star, role: `Starred in ${f.t} (${f.year})`, fame: 70, look: f.look })),
    hof: S.films.slice().sort((a, b) => b.gross / infl(b.year) - a.gross / infl(a.year)).slice(0, 3).map(f => ({ name: f.t, title: `${S.studio}, ${f.year}`, score: Math.round(f.gross / infl(f.year) / 1e4), look: f.look })) });
  if (S.money < -credit()) {
    S.loans = (S.loans || 0) + 1;
    if (S.loans >= 3) { S.phase = 'bust'; save(); render(); return HL.alert('Bankrupt', `<p>The banks have taken ${esc(S.studio)}. ${S.films.length} films over ${S.year - 1926} years.</p>`, next); }
    HL.alert('In the red', `<p>You ended the year past your credit line. The bank will cover you, but ${3 - S.loans} more bad year${3 - S.loans === 1 ? '' : 's'} and they take the studio.</p>`);
  } else S.loans = 0;
  S.prestige = clamp(S.prestige - 1 - S.prestige / 40, 0, 100);
  S.year++;
  if (S.year === 2027) { HL.uni.ach('backlot', 'century', 'Ran a studio for 100 years'); HL.uni.news('backlot', `${S.studio} celebrated a century in Hollywood`); }
  newYear();
  const evs = EVENTS.filter(e => e.y <= S.year && !S.ev[e.y] && e.y >= S.year - 0); evs.forEach(e => S.ev[e.y] = 1);
  if (S.year % 10 === 0) HL.uni.news('backlot', `${S.studio} enters the ${S.year}s with ${S.oscars} Oscars`);
  S.phase = 'slate'; save(); tab = 'slate'; render();
  HL.queue(evs.map(e => e.fn).concat(randomEvent()).concat([n => { render(); n(); }]), next);
}
function randomEvent() {
  if (!chance(.35)) return [];
  const st = starsNow();
  return [pick([
    next => { const s = pick(st); HL.alert('Gossip columns', `<p>${esc(s.name)} was seen leaving a nightclub with a rival studio's head. Whatever it means, everyone is talking about the business.</p>`, next); },
    next => { if (!studioEra()) return next(); const s = pick(st.filter(x => !contracted(x.name))); if (!s) return next(); const fee = starFee(s) * 1.1; HL.modal({ title: 'A contract opportunity', body: `<p>${esc(s.name)}'s contract is up at another studio. Sign them for ${money(fee)} a year: no fee per film.</p>`, choices: [{ t: 'Sign them', disabled: S.money < fee, fn: () => { S.contracts.push(s.name); next(); } }, { t: 'Pass', fn: next }] }); },
    next => HL.modal({ title: 'A fire on the backlot', body: '<p>A blaze took out a standing set. Rebuild it?</p>', choices: [{ t: `Rebuild (${money(.6 * B())})`, fn: () => { S.money -= .6 * B(); next(); } }, { t: 'Leave it', sub: 'Prestige dips', fn: () => { S.prestige -= 2; next(); } }] }),
    next => { const fr = Object.values(S.franchises).find(f => f.alive); if (!fr) return next(); HL.alert('Merchandise boom', `<p>${esc(fr.t)} toys are flying off the shelves.</p>`, () => { S.money += .8 * B(); next(); }); },
    next => HL.modal({ title: 'A hot young director', body: '<p>An unknown director\'s short is the talk of the festival circuit. Give them a film?</p>', choices: [{ t: 'Add them to this year\'s directors', fn: () => { S.dirs.unshift({ name: pick(DFN) + ' ' + pick(DLN), skill: int(78, 96), fav: pick(Object.keys(GENRES).filter(g => genreOK(g, S.year))), fee: Math.round(.05 * B() / 1e3) * 1e3 }); next(); } }, { t: 'Pass', fn: next }] })
  ])];
}

// ------------------------------------------------------------------ the lot
function viewLot() {
  const extra = [
    { id: 'sound', ic: '🎙️', t: 'Sound conversion', sub: 'Make talkies', cost: 3, from: 1927, max: 1 },
    { id: 'color', ic: '🌈', t: 'Colour cameras', sub: 'Shoot in Technicolor', cost: 3, from: 1935, max: 1 },
    { id: 'wide', ic: '🎞️', t: 'Widescreen', sub: 'Beat television', cost: 4, from: 1950, max: 1 }
  ];
  const all = extra.concat(BUILD).filter(b => b.from <= S.year && !(b.id === 'stream' && S.licence));
  app.innerHTML = `<h1>The lot</h1><p class="muted">Build up the studio. Upkeep is paid every year: ${money(upkeep())}.</p><div class="card">${all.map(b => { const have = S.lot[b.id] || 0; const cost = Math.round(b.cost * B() * (b.id === 'stage' ? 1 + have * .3 : 1)); const done = have >= b.max; return `<div class="bld"><div class="ic">${b.ic}</div><div><b>${b.t}${b.max > 1 ? ` · ${have}/${b.max}` : ''}</b><div class="small muted">${b.id === 'fx' && have === 1 ? (S.year >= 1993 ? 'Upgrade to computer effects' : 'Computer effects arrive in 1993') : b.sub}</div></div><button class="btn sm ${done ? 'ghost' : ''}" data-b="${b.id}" ${done || S.money < cost || (b.id === 'fx' && have === 1 && S.year < 1993) ? 'disabled' : ''}>${done ? 'Built' : money(cost)}</button></div>`; }).join('')}</div>
  ${S.lot.stream ? `<div class="card"><h3>Your streaming service</h3><div class="big">${HL.num(S.subs)}</div><p class="small muted">subscribers</p></div>` : ''}`;
  HL.on(app, '[data-b]', 'click', (e, b) => {
    const it = all.find(x => x.id === b.dataset.b); const have = S.lot[it.id] || 0; const cost = Math.round(it.cost * B() * (it.id === 'stage' ? 1 + have * .3 : 1));
    S.money -= cost; S.lot[it.id] = have + 1; if (it.id === 'stream') S.subs = 2e6; HL.sfx('good'); HL.toast(`${it.t} built`, 'good');
    if (Object.keys(S.lot).filter(k => S.lot[k]).length >= 10) HL.uni.ach('backlot', 'lot', 'Built a full studio lot');
    save(); render();
  });
}
function viewStars() {
  const now = starsNow();
  app.innerHTML = `<h1>Stars of ${S.year}</h1><p class="muted">${studioEra() ? 'The studio system: sign stars to yearly contracts and they appear in your films for no extra fee.' : 'Stars are free agents. Hire them film by film when you greenlight.'}</p>
  <div class="card">${now.map(s => `<div class="li">${HL.av(s.name)}<div class="main"><b>${esc(s.name)}${contracted(s.name) ? ' <span class="pill acc">yours</span>' : ''}</b><span>Star power ${s.fame} · acting ${s.act} · ${money(starFee(s))} a film</span></div>${studioEra() ? (contracted(s.name) ? `<button class="btn sm ghost" data-drop="${esc(s.name)}">Release</button>` : `<button class="btn sm" data-sign="${esc(s.name)}" ${S.contracts.length >= 4 ? 'disabled' : ''}>Sign · ${money(starFee(s) * 1.1)}/yr</button>`) : ''}</div>`).join('')}</div>`;
  HL.on(app, '[data-sign]', 'click', (e, b) => { const s = STARS.find(x => x.name === b.dataset.sign); if (!chance(clamp(.4 + S.prestige / 100, .3, .95))) { HL.toast(`${s.name} wants to stay where they are`, 'bad'); return; } S.contracts.push(s.name); HL.sfx('good'); save(); render(); });
  HL.on(app, '[data-drop]', 'click', (e, b) => { S.contracts = S.contracts.filter(n => n !== b.dataset.drop); save(); render(); });
}
function viewCharts() {
  const h = S.history.slice(-25); const mx = Math.max(1, ...h.map(x => x.bo));
  app.innerHTML = `<h1>Box office</h1>${h.length ? `<div class="card"><h3>Your yearly box office</h3><div style="display:flex;gap:2px;align-items:flex-end;height:110px">${h.map(x => `<i title="${x.year}: ${money(x.bo)}" style="flex:1;height:${Math.max(2, x.bo / mx * 100)}%;background:${x.rank === 1 ? 'var(--acc)' : 'var(--acc2)'};border-radius:3px 3px 0 0"></i>`).join('')}</div><p class="small muted">Gold years: you were number one.</p></div>
  <div class="card"><h3>${h[h.length - 1].year} standings</h3><div class="bars">${h[h.length - 1].table.map(r => `<div class="b ${r.you ? 'you' : ''}"><span>${esc(r.name)}</span><i style="width:${Math.max(2, r.bo / h[h.length - 1].table[0].bo * 100)}%"></i><span>${money(r.bo)}</span></div>`).join('')}</div></div>` : '<p class="muted">Release your first slate to see the charts.</p>'}
  <div class="card"><h3>Franchises</h3>${Object.values(S.franchises).map(f => `<div class="li"><div class="main"><b>${esc(f.t)}</b><span>${f.n} film${f.n > 1 ? 's' : ''} · ${money(f.total)} · ${f.alive ? 'alive' : 'finished'}</span></div></div>`).join('') || '<p class="small muted">Make a big hit and it becomes a franchise.</p>'}</div>`;
}
function viewVault() {
  const films = S.films.slice().reverse();
  app.innerHTML = `<h1>The vault</h1><p class="muted">${S.films.length} films · ${S.oscars} Oscars · ${money(HL.sum(S.films.map(f => f.gross)))} at the box office</p>
  ${films.length ? films.slice(0, 60).map(f => `<div class="strip"><b>${esc(f.t)} (${f.year})${f.oscars ? ` · ${'🏆'.repeat(Math.min(f.oscars, 5))}` : ''}</b><span>${GENRES[f.g].t} · ${esc(f.star)} · ${money(f.gross)} · critics ${f.critics} · ${f.profit >= 0 ? 'profit' : 'loss'} ${money(Math.abs(f.profit))}</span></div>`).join('') : '<p class="muted">The vault is empty. Make some pictures.</p>'}
  ${S.phase === 'bust' ? '<button class="btn primary block" id="again">Found a new studio</button>' : ''}`;
  const a = HL.$('#again'); if (a) a.onclick = () => { SL.del(slot); S = null; title(); };
}

window.__BL = { get S() { return S; } };
HL.version({ id: 'backlot', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
