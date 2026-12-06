/* Child Star: grow up famous, one year at a time, from age 8 to 40.
   Every network, show and person is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: a life from your first commercial at eight to forty. Fill three slots each year with jobs, school, training, family, friends and rest; live through age-based events; manage a parent-manager and your trust fund; rebrand as a teen; and reach one of many endings. Your scrapbook keeps a 3D photo of you every few years.']];
const { pick, int, chance, clamp, sample, esc, money } = HL;
const SL = HL.slots('cs-');

// ------------------------------------------------------------------ data
const NETS = ['Starlight Kids', 'PopTV', 'Rainbow Channel', 'Funhouse Network'];
const SHOWS = ['Totally Maddie', 'Sunny Side Up', 'Rocket Street', 'Life with the Petersons', 'Taco Tuesday', 'Camp Wildwood', 'Zoom Zoom Zoe', 'Unicorn High', 'Pickle Patrol', 'Hey, Lunchbox!', 'Planet Spaghetti', 'The Amazing Ace Parker', 'Super Sleepover', 'My Robot Brother', 'Haunted Homeroom', 'Mermaid Academy'];
const FN = ['Ava', 'Leo', 'Mia', 'Noah', 'Zoe', 'Eli', 'Ruby', 'Max', 'Isla', 'Jayden', 'Lily', 'Kai', 'Chloe', 'Owen', 'Nora', 'Ezra'];
const LN = ['Brooks', 'Rivera', 'Chen', 'Hart', 'Okafor', 'Malone', 'Silva', 'Park', 'Quinn', 'Foster'];
const ACT = {
  school: { t: 'School', ic: '🎒', sub: 'Friends, family and a normal life', until: 17, fx: { friends: 6, family: 3, self: 3, talent: 1 } },
  college: { t: 'Take college classes', ic: '🎓', sub: 'Learn something that isn\'t acting', from: 18, fx: { talent: 2, self: 5, friends: 4 }, cost: 20000 },
  train: { t: 'Acting and singing lessons', ic: '🎤', sub: 'Get better at the craft', fx: { talent: 5, self: -1 }, cost: 3000 },
  family: { t: 'Family time', ic: '🏡', sub: 'Holidays, dinners, the dog', fx: { family: 9, self: 4 } },
  friends: { t: 'Hang out with friends', ic: '🛹', sub: 'Sleepovers, the mall, group chats', fx: { friends: 9, self: 4 } },
  rest: { t: 'Rest and therapy', ic: '🛋️', sub: 'Look after yourself', from: 12, fx: { self: 12, fame: -1 } },
  party: { t: 'Go out partying', ic: '🪩', sub: 'Clubs, photographers, chaos', from: 18, fx: { friends: 6, fame: 3, self: -7, image: 10 } },
  business: { t: 'Start a side business', ic: '💼', sub: 'A brand of your own', from: 21, fx: { self: 2 }, biz: true, cost: 50000 },
  family2: { t: 'Raise your own family', ic: '👶', sub: 'Slow down for the people you love', from: 27, fx: { family: 12, self: 8, fame: -3 } }
};
const PARENTS = [
  { id: 'protective', t: 'Protective', sub: 'Turns down a lot, but keeps you grounded', offers: -1, trust: .8, self: 2 },
  { id: 'pushy', t: 'Pushy', sub: 'Gets you every audition, whether you want it or not', offers: 1, trust: .5, self: -2 },
  { id: 'business', t: 'Business-minded', sub: 'Great at deals. Maybe too great', offers: 0, trust: .3, self: 0 }
];

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'year';
const save = () => S && SL.save(slot, S, S.ended ? `${S.name} · ${S.ending.t}` : `${S.name} · age ${S.age} · fame ${Math.round(S.st.fame)}`);
const showName = () => pick(SHOWS);
const kid = () => ({ name: pick(FN) + ' ' + pick(LN), bond: int(40, 60), look: S3.randomLook({ age: S.age }) });
const ST = ['fame', 'talent', 'family', 'self', 'friends'];
const SLABEL = { fame: 'Fame', talent: 'Talent', family: 'Family', self: 'Wellbeing', friends: 'Friends' };
function newGame(name, look, parent, who) {
  S = { name, look, parent, who, age: 8, year: 2026, st: { fame: 5, talent: int(30, 45), family: 70, self: 70, friends: 55 }, image: 0, money: 0, trust: 0, pot: 0, slots: [null, null, null], offers: [], series: null, credits: [], album: [], feed: [], log: [], costar: null, managerFired: false, peak: 5, low: 100, awards: 0, biz: 0, ended: false, flags: {} };
  S.album.push({ age: 8, cap: 'Age 8 · Before it all', look: snap(), set: 'kidset' });
  makeOffers();
  HL.uni.register('childstar', { newRun: true, summary: `${name} booked their first audition at 8` });
}
function snap() { return Object.assign({}, S.look, { age: S.age, top: S.image > 40 ? 'tank' : S.age >= 22 && S.st.fame > 50 ? 'suit' : S.look.top, topColor: S.image > 40 ? '#1d1d24' : S.look.topColor }); }
const P = () => PARENTS.find(p => p.id === S.parent);

// ------------------------------------------------------------------ offers
function makeOffers() {
  const a = S.age, f = S.st.fame, out = [];
  const add = o => out.push(Object.assign({ id: HL.uid() }, o));
  if (a <= 12) add({ k: 'commercial', t: `${pick(['Cereal', 'Toy', 'Juice box', 'Theme park', 'Sneaker'])} commercial`, pay: 4000 + f * 100, fame: 3, need: 20 });
  if (a <= 15) add({ k: 'series', t: `Lead in "${showName()}"`, net: pick(NETS), pay: 30000 + f * 1500, fame: 10, need: 35 + f / 4, seasons: int(3, 5) });
  if (a >= 10 && f >= 15) add({ k: 'film', t: `${pick(['A family film', 'A holiday movie', 'An animated film voice role', 'A spooky kids movie'])}`, pay: 50000 + f * 3000, fame: 7, need: 40 + f / 5 });
  if (a >= 13 && f >= 30) add({ k: 'album', t: 'A pop album', pay: 80000 + f * 4000, fame: 8, need: 45, image: 5 });
  if (a >= 16 && f >= 35) add({ k: 'film', t: pick(['A teen romance movie', 'A coming-of-age drama', 'A superhero sidekick role', 'A horror movie']), pay: 150000 + f * 6000, fame: 9, need: 50 + f / 5 });
  if (a >= 18) add({ k: 'film', t: pick(['A gritty indie film', 'An award-bait biopic', 'A big action movie', 'A rom-com']), pay: 200000 + f * 12000, fame: 8, need: 55 + f / 4, prestige: chance(.4) });
  if (a >= 18) add({ k: 'series', t: `A ${pick(['prestige drama', 'sitcom', 'streaming thriller', 'reality show'])}`, net: pick(['a streamer', 'a cable network', 'a broadcast network']), pay: 300000 + f * 10000, fame: 8, need: 50 + f / 4, seasons: int(2, 4), adult: true });
  if (a >= 14 && f >= 40) add({ k: 'brand', t: `${pick(['Makeup', 'Sneaker', 'Soda', 'Fashion', 'Phone'])} endorsement`, pay: 100000 + f * 8000, fame: 2, need: 0, image: -3 });
  if (a >= 20 && f >= 45) add({ k: 'tour', t: 'A world tour', pay: 500000 + f * 30000, fame: 6, need: 55, self: -10 });
  if (f < 10 && a > 9) add({ k: 'commercial', t: 'A local car dealership ad', pay: 1500, fame: 1, need: 0 });
  let n = 3 + P().offers * (S.managerFired ? 0 : 1); if (f > 60) n++;
  const pool = out.filter(o => !(S.series && o.k === 'series'));
  S.offers = sample(pool, clamp(n, 2, pool.length));
}

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !S); app.classList.toggle('notabs', !S);
  if (!S) return;
  HL.$('#hudT').textContent = S.name;
  HL.$('#hudS').textContent = S.ended ? S.ending.t : `Age ${S.age} · ${S.year}`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${Math.round(S.st.fame)}</b><span>Fame</span></div><div class="st"><b>${money(S.age < 18 ? S.trust : S.money)}</b><span>${S.age < 18 ? 'Trust fund' : 'Your money'}</span></div>`;
  const tabs = [['year', '📅', 'This year'], ['life', '💛', 'Life'], ['album', '📸', 'Scrapbook'], ['career', '🎬', 'Credits'], ['feed', '📱', 'Feed']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="csSave">Save now</button><button class="btn sm ghost" id="csQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'csSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'csQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() { hud(); if (!S) return title(); ({ year: viewYear, life: viewLife, album: viewAlbum, career: viewCareer, feed: viewFeed })[tab](); }

let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>Child Star</h1><p class="muted">Grow up famous. From your first commercial at eight to forty: fame, family, friends and yourself, one year at a time.</p>
  <div class="stage3d" id="tst"></div>
  <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New life · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
  <p class="tiny muted">Every network, show and person here is made up.</p><a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'kidset', { title: 'CHILD STAR', cast: [S3.randomLook({ age: 9 }), S3.randomLook({ age: 10 }), S3.randomLook({ age: 8 })] });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; tStage.dispose(); create(); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = 'year'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}
let draft = null, cStage = null;
function create() {
  const p = HL.uni.profile();
  if (!draft) draft = { name: p && p.name || '', look: Object.assign(S3.randomLook({ age: 8 }), p && p.look ? { skin: p.look.skin, hair: p.look.hair, hairColor: p.look.hairColor } : {}), parent: 'protective', who: 'Mom' };
  app.innerHTML = `<h1>A star is born</h1><div class="stage3d" id="cst"></div>
  <div class="card"><label class="small muted">Your name</label><input type="text" id="nm" maxlength="24" value="${esc(draft.name)}">
  <div style="height:10px"></div><label class="small muted">Look</label><div class="opts">${S3.HAIRS.filter(h => h !== 'bald').map(h => `<button class="opt" data-hair="${h}" aria-pressed="${draft.look.hair === h}">${h}</button>`).join('')}</div>
  <div class="opts" style="margin-top:6px">${S3.SKINS.map(c => `<button class="swatch" data-skin="${c}" style="background:${c}" aria-pressed="${draft.look.skin === c}" aria-label="Skin tone"></button>`).join('')}</div>
  <div class="opts" style="margin-top:6px">${S3.HAIRCOL.map(c => `<button class="swatch" data-hc="${c}" style="background:${c}" aria-pressed="${draft.look.hairColor === c}" aria-label="Hair colour"></button>`).join('')}</div>
  <button class="btn sm ghost" id="rr" style="margin-top:8px">🎲 Surprise me</button></div>
  <div class="card"><h3>Your manager</h3><div class="opts">${['Mom', 'Dad'].map(w => `<button class="opt" data-who="${w}" aria-pressed="${draft.who === w}">${w}</button>`).join('')}</div><div class="choices" style="margin-top:8px">${PARENTS.map(x => `<button class="choice" data-par="${x.id}" aria-pressed="${draft.parent === x.id}"><b>${x.t}</b><span>${x.sub}</span></button>`).join('')}</div></div>
  <button class="btn primary block" id="go">Go to your first audition</button>`;
  if (cStage) cStage.dispose(); cStage = S3.mount(HL.$('#cst'), 'kidset', { title: 'AGE 8', cast: [draft.look], act: 'wave' });
  const re = () => { const y = window.scrollY; create(); window.scrollTo(0, y); };
  HL.$('#nm').oninput = e => { draft.name = e.target.value; };
  HL.on(app, '[data-hair]', 'click', (e, b) => { draft.look.hair = b.dataset.hair; re(); });
  HL.on(app, '[data-skin]', 'click', (e, b) => { draft.look.skin = b.dataset.skin; re(); });
  HL.on(app, '[data-hc]', 'click', (e, b) => { draft.look.hairColor = b.dataset.hc; re(); });
  HL.on(app, '[data-who]', 'click', (e, b) => { draft.who = b.dataset.who; re(); });
  HL.on(app, '[data-par]', 'click', (e, b) => { draft.parent = b.dataset.par; re(); });
  HL.$('#rr').onclick = () => { draft.look = S3.randomLook({ age: 8 }); re(); };
  HL.$('#go').onclick = () => { cStage.dispose(); cStage = null; newGame(draft.name.trim() || 'Kid', draft.look, draft.parent, draft.who); draft = null; tab = 'year'; save(); render(); HL.alert('Your first audition', `<p>${S.who} drove you to a casting call in a strip mall. You sang "Happy Birthday" for a cereal company and they said you had "a face for TV". Welcome to show business.</p>`); };
}

// ------------------------------------------------------------------ the year
function viewYear() {
  if (S.ended) return viewEnding();
  if (S.series && !S.slots[0]) S.slots[0] = { series: true };
  const used = S.slots.map(x => x && x.offer && x.offer.id);
  app.innerHTML = `<div class="chapter"><div class="age">${S.age}</div><div><h2 style="margin:0">${chapterName()}</h2><div class="small muted">${S.year} · fill three parts of your year</div></div></div>
  ${S.slots.map((x, i) => `<div class="slot ${x ? 'filled' : ''}"><div class="k">${['Spring', 'Summer', 'Fall'][i]}</div>${x ? `<div class="row nowrap"><div class="grow"><b>${x.series ? `📺 ${esc(S.series.t)}` : x.offer ? '🎬 ' + esc(x.offer.t) : ACT[x.a].ic + ' ' + ACT[x.a].t}</b><div class="small muted">${x.series ? `Season ${S.series.season} of ${S.series.seasons} · ${S.series.net}` : x.offer ? money(x.offer.pay) : ACT[x.a].sub}</div></div>${x.series ? '' : `<button class="btn sm ghost" data-clear="${i}">✕</button>`}</div>` : '<div class="small muted">Empty: pick something below</div>'}</div>`).join('')}
  <div class="card"><h3>Offers from ${S.managerFired || S.age >= 18 ? 'your agent' : S.who}</h3><div class="choices">${S.offers.map(o => `<button class="choice" data-off="${o.id}" ${used.includes(o.id) || !S.slots.includes(null) ? 'disabled' : ''}><b>${esc(o.t)}${o.net ? ` <span class="small muted">· ${esc(o.net)}</span>` : ''}</b><span>${money(o.pay)}${o.seasons ? ` a season · ${o.seasons} seasons` : ''}${o.need ? ` · ${S.st.talent >= o.need ? 'you\'re ready' : 'a stretch for you'}` : ''}${o.self ? ' · exhausting' : ''}</span></button>`).join('') || '<p class="small muted">Nothing this year.</p>'}</div></div>
  <div class="card"><h3>Life</h3><div class="choices">${Object.entries(ACT).filter(([k, v]) => (!v.until || S.age <= v.until) && (!v.from || S.age >= v.from)).map(([k, v]) => `<button class="choice" data-act="${k}" ${!S.slots.includes(null) || (v.cost && S.age >= 18 && S.money < v.cost) ? 'disabled' : ''}><b>${v.ic} ${v.t}</b><span>${v.sub}${v.cost && S.age >= 18 ? ' · ' + money(v.cost) : ''}</span></button>`).join('')}</div></div>
  <button class="btn primary block" id="live" ${S.slots.includes(null) ? 'disabled' : ''}>Live the year</button>`;
  HL.on(app, '[data-off]', 'click', (e, b) => { const i = S.slots.indexOf(null); S.slots[i] = { offer: S.offers.find(o => o.id === b.dataset.off) }; save(); keep(); });
  HL.on(app, '[data-act]', 'click', (e, b) => { const i = S.slots.indexOf(null); S.slots[i] = { a: b.dataset.act }; save(); keep(); });
  HL.on(app, '[data-clear]', 'click', (e, b) => { S.slots[+b.dataset.clear] = null; save(); keep(); });
  HL.$('#live').onclick = liveYear;
}
function keep() { const y = window.scrollY; render(); window.scrollTo(0, y); }
function chapterName() { const a = S.age; return a <= 10 ? 'The cute years' : a <= 12 ? 'Kid star' : a <= 15 ? 'Teen idol' : a <= 17 ? 'Almost grown' : a <= 21 ? 'Breaking out' : a <= 29 ? 'Your twenties' : 'Grown up'; }
function bump(k, v) { if (k === 'image') S.image = clamp(S.image + v, -50, 100); else S.st[k] = clamp(S.st[k] + (v > 0 ? v * Math.max(.1, 1 - S.st[k] / 115) : v), 0, 100); }

function liveYear() {
  const lines = []; let earned = 0, jobs = 0;
  S.slots.forEach(x => {
    if (x.series) {
      const sr = S.series; jobs++;
      const q = clamp(S.st.talent + int(-15, 15) + sr.q, 0, 120);
      sr.ratings = clamp(Math.round(sr.ratings * .6 + q * .4), 0, 100);
      earned += sr.pay; bump('fame', sr.ratings > 60 ? 6 : 2); bump('talent', 2); bump('friends', -3);
      lines.push(`📺 Season ${sr.season} of ${sr.t}: ${sr.ratings > 70 ? 'a ratings hit' : sr.ratings > 45 ? 'steady ratings' : 'ratings slipped'}.`);
      if (S.costar) S.costar.bond = clamp(S.costar.bond + int(-6, 8), 0, 100);
      sr.season++;
      if (sr.season > sr.seasons || (sr.ratings < 35 && chance(.5))) { lines.push(`📺 ${sr.t} ${sr.season > sr.seasons ? 'wrapped its final season' : 'was cancelled'}.`); S.credits.push({ t: sr.t, k: 'TV series', age: sr.start, end: S.age, net: sr.net }); S.series = null; }
      return;
    }
    if (x.offer) {
      const o = x.offer; jobs++;
      const q = clamp(S.st.talent + int(-20, 15) - (o.need || 0) / 3 + 15, 0, 100);
      const fame = o.fame * (q > 60 ? 1.3 : q > 40 ? 1 : .5);
      earned += o.pay; bump('fame', fame); bump('talent', 2); if (o.self) bump('self', o.self); if (o.image) bump('image', o.image);
      if (o.k === 'series') { S.series = { t: o.t.replace(/^Lead in "|"$/g, '').replace(/^A /, 'Your '), net: o.net, pay: o.pay, seasons: o.seasons, season: 2, start: S.age, ratings: clamp(q, 20, 90), q: int(-5, 10) }; S.costar = S.costar || (o.adult ? null : kid()); lines.push(`📺 You booked ${o.t} on ${o.net}. Season one ${q > 60 ? 'was a hit' : 'did OK'}.${S.costar && !S.flags.metCostar ? ` You became close with your co-star ${S.costar.name}.` : ''}`); S.flags.metCostar = true; }
      else { S.credits.push({ t: o.t, k: o.k, age: S.age, q: Math.round(q) }); lines.push(`🎬 ${o.t}: ${q > 70 ? 'critics loved you' : q > 45 ? 'it went fine' : 'it flopped'}.`); }
      if (o.prestige && q > 75 && chance(.4)) { S.awards++; bump('fame', 6); lines.push('🏆 You won an award for it.'); HL.uni.ach('childstar', 'award', 'Won an acting award'); }
      return;
    }
    const a = ACT[x.a]; Object.entries(a.fx).forEach(([k, v]) => bump(k, v)); lines.push(`${a.ic} ${a.t}.`);
    if (a.cost) { if (S.age >= 18) S.money -= a.cost; else S.pot -= a.cost; }
    if (a.biz) { S.biz++; }
  });
  // workload
  if (jobs >= 3) { bump('self', -9); bump('friends', -5); bump('family', -4); lines.push('😮‍💨 You worked all year with no break.'); }
  if (jobs === 0 && S.age >= 18) bump('fame', -4);
  bump('fame', -1 - S.st.fame / 18); bump('self', -Math.max(0, (S.st.fame - 40) / 12)); if (jobs >= 2) { bump('friends', -4); bump('family', -3); }
  bump('self', P().self * (S.age < 18 && !S.managerFired ? 1 : 0));
  if (S.age < 13 && !S.slots.some(x => x.a === 'school')) bump('friends', -4);
  // money
  if (S.biz) { const b = Math.round(S.biz * (20000 + S.st.fame * 2000) * HL.rand(.5, 1.6)); earned += b; }
  if (S.age < 18) { const t = S.managerFired ? .9 : P().trust; S.trust += Math.round(earned * t); S.pot += Math.round(earned * (1 - t)); }
  else S.money += Math.round(earned * (S.managerFired || S.age >= 18 ? .8 : .6));
  S.peak = Math.max(S.peak, S.st.fame); if (S.age >= 22) S.low = Math.min(S.low, S.st.fame);
  S.lastYear = { lines, earned };
  const evs = pickEvents();
  HL.queue([n => HL.modal({ title: `Age ${S.age}`, close: false, body: lines.map(l => `<p style="margin:6px 0">${esc(l)}</p>`).join('') + `<p class="small muted">Earned ${money(earned)} this year.</p>`, choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: n }] })].concat(evs), endYear);
}

// ------------------------------------------------------------------ events
const EV = [
  { a: [8, 11], t: 'Missed party', fn: n => choice('Birthday party or callback?', `Your best friend's birthday party is the same day as a callback for a big role.`, [['Go to the party', { friends: 8, fame: -2 }], ['Go to the callback', { fame: 4, friends: -6 }]], n) },
  { a: [8, 12], t: 'On-set tutor', fn: n => choice('School on set', 'Your on-set tutor says you\'re falling behind in maths.', [['Study extra hard', { talent: -1, self: 2, family: 3 }], ['Shrug it off', { self: -2 }]], n) },
  { a: [8, 13], t: 'Fan letter', fn: n => alertFx('A fan letter', 'A kid in Ohio wrote that you helped them be brave at a new school. You keep it in your drawer.', { self: 6 }, n) },
  { a: [9, 14], c: () => S.costar, t: 'Costar prank', fn: n => choice('The prank war', `${S.costar.name} filled your trailer with balloons.`, [['Prank them back', { friends: 5, costar: 8 }], ['Tell the director', { costar: -10, family: 2 }]], n) },
  { a: [10, 15], c: () => S.st.fame > 25, t: 'Mall', fn: n => alertFx('Mobbed at the mall', 'A trip for new shoes turned into a crowd of screaming kids. Security had to walk you out.', { fame: 3, self: -3 }, n) },
  { a: [12, 17], c: () => S.st.fame > 30, t: 'Social', fn: n => choice('Your own social media', `${S.who} says you can finally have your own account.`, [['Post everything', { fame: 6, self: -5, image: 3 }], ['Keep it private', { self: 4, fame: -1 }], ['Let the team run it', { fame: 3 }]], n) },
  { a: [13, 17], t: 'Friends', c: () => S.st.friends < 50, fn: n => choice('Left out', 'Your school friends had a group trip and didn\'t invite you. "You\'re always busy anyway."', [['Apologise and make plans', { friends: 8, fame: -2 }], ['Find new famous friends', { friends: 3, image: 5, self: -3 }]], n) },
  { a: [13, 17], c: () => S.st.fame > 40, t: 'Tabloid', fn: n => choice('Tabloid photo', 'A magazine printed an unflattering photo of you with a mean headline.', [['Laugh it off online', { fame: 3, self: -1 }], ['Ignore it', { self: -3 }], ['Talk to someone about it', { self: 3, family: 2 }]], n) },
  { a: [14, 17], c: () => S.st.fame > 35, t: 'Kids choice', fn: n => alertFx('Slimed!', 'You won a kids\' choice award and got covered in green slime on live TV. Best day ever.', { fame: 6, self: 5 }, () => { HL.uni.ach('childstar', 'slimed', 'Won a kids\' choice award'); n(); }) },
  { a: [15, 17], t: 'Driving', fn: n => alertFx('Driving test', 'You passed your driving test. A photographer was hiding in a bush outside the DMV.', { self: 3, fame: 1 }, n) },
  { a: [16, 20], t: 'Rebrand', c: () => !S.flags.rebrand && S.st.fame > 25, fn: n => { S.flags.rebrand = 1; choice('Growing up in public', 'Your team says it\'s time to leave the kid image behind. How?', [['A edgy pop album and a bold new look', { image: 40, fame: 8, family: -6 }], ['A serious indie film', { talent: 6, image: 15, fame: 2 }], ['Stay wholesome', { family: 4, fame: -3, image: -10 }]], () => { S.album.push({ age: S.age, cap: `Age ${S.age} · ${S.image > 30 ? 'The new me' : 'Still me'}`, look: snap(), set: 'dressing' }); n(); }); } },
  { a: [18, 18], t: 'Money talk', fn: n => moneyTalk(n) },
  { a: [18, 24], t: 'Fire manager', c: () => !S.managerFired, fn: n => choice(`Fire ${S.who}?`, `${S.who} still runs your career. Your new agent says it\'s time to let them just be your parent.`, [[`Fire ${S.who} as manager`, { family: -12, self: 4, fired: 1 }], ['Keep things as they are', { family: 3 }], [`Ask ${S.who} to step back gently`, { family: -3, self: 2, fired: 1 }]], n) },
  { a: [18, 30], c: () => S.st.fame > 40, t: 'Paparazzi', fn: n => choice('Paparazzi', 'Photographers follow you everywhere now, even to the grocery store.', [['Smile and wave', { fame: 2, self: -2 }], ['Confront them', { image: 8, fame: 4, self: -4 }], ['Move somewhere quieter', { fame: -4, self: 6 }]], n) },
  { a: [18, 28], c: () => S.st.self < 40, t: 'Burnout', fn: n => choice('Running on empty', 'You haven\'t slept properly in weeks. Your friends are worried.', [['Take a year off', { self: 20, fame: -10, skip: 1 }], ['Push through', { self: -8, fame: 2 }], ['Start seeing a therapist', { self: 12 }]], n) },
  { a: [19, 26], c: () => S.costar, t: 'Costar grown', fn: n => choice('Old co-star', `${S.costar.name} from your kids\' show texted out of nowhere: "remember us??"`, [['Meet for coffee', { friends: 6, self: 3, costar: 10 }], ['Leave them on read', { costar: -10 }]], n) },
  { a: [20, 30], t: 'Bad review', fn: n => alertFx('A brutal review', 'A critic called your last role "a child star playing dress-up".', { self: -4, talent: 2 }, n) },
  { a: [24, 38], c: () => S.credits.some(c => c.k === 'TV series' && c.age < 16), t: 'Reboot', fn: n => { const old = S.credits.find(c => c.k === 'TV series' && c.age < 16); choice('Reboot offer', `${old.net} wants to reboot "${old.t}" with the original cast.`, [['Say yes', { fame: 12, self: -2, money: 400000 }], ['Say no. That chapter is closed.', { self: 4 }]], n); } },
  { a: [26, 39], t: 'Memoir', c: () => !S.flags.memoir, fn: n => { S.flags.memoir = 1; choice('Write a memoir?', 'A publisher wants your story. All of it.', [['Tell the whole truth', { fame: 8, family: -8, self: 8, money: 300000 }], ['Keep it light', { fame: 3, money: 150000 }], ['Not ready', {}]], n); } },
  { a: [28, 40], t: 'Directing', c: () => S.st.talent > 70 && !S.flags.dir, fn: n => { S.flags.dir = 1; choice('Behind the camera', 'A studio offers you the chance to direct your first film.', [['Do it', { talent: 5, fame: 4, self: 3 }], ['Not yet', {}]], n); } },
  { a: [28, 40], t: 'Mentor', fn: n => alertFx('A kid on set', 'An eight-year-old actor on your new project asked for advice. You told them the thing you wish someone had told you.', { self: 6, family: 2 }, n) },
  { a: [30, 40], c: () => S.peak - S.st.fame > 30, t: 'Comeback', fn: n => choice('The comeback role', 'A big director wants you, specifically, for a role about a fallen star.', [['Take it', { fame: 20, talent: 4, self: 2, comeback: 1 }], ['Pass', {}]], n) }
];
function pickEvents() { const ok = EV.filter(e => S.age >= e.a[0] && S.age <= e.a[1] && (!e.c || e.c()) ); const must = ok.filter(e => e.t === 'Money talk'); const rest = sample(ok.filter(e => e.t !== 'Money talk' && !S.flags['ev_' + e.t]), 2); rest.forEach(e => S.flags['ev_' + e.t] = (e.t === 'Paparazzi' || e.t === 'Bad review' || e.t === 'Mentor') ? 0 : 1); return must.concat(rest).map(e => e.fn); }
function applyFx(fx) {
  Object.entries(fx).forEach(([k, v]) => {
    if (ST.includes(k) || k === 'image') bump(k, v);
    else if (k === 'costar' && S.costar) S.costar.bond = clamp(S.costar.bond + v, 0, 100);
    else if (k === 'money') { if (S.age >= 18) S.money += v; else S.trust += v; }
    else if (k === 'fired') S.managerFired = true;
    else if (k === 'skip') S.flags.skip = 1;
    else if (k === 'comeback') { S.flags.comeback = 1; HL.uni.ach('childstar', 'comeback', 'Pulled off a comeback'); }
  });
}
const fxText = fx => Object.entries(fx).filter(([k]) => ST.includes(k)).map(([k, v]) => `${SLABEL[k]} ${v > 0 ? '+' : ''}${v}`).join(' · ');
function choice(t, body, opts, n) { HL.modal({ title: t, body: `<p>${esc(body)}</p>`, close: false, choices: opts.map(([label, fx]) => ({ t: label, sub: fxText(fx), fn: () => { applyFx(fx); n(); } })) }); }
function alertFx(t, body, fx, n) { applyFx(fx); HL.alert(t, `<p>${esc(body)}</p><p class="small muted">${fxText(fx)}</p>`, n); }
function moneyTalk(n) {
  const kept = S.trust, spent = S.pot;
  S.money += kept; S.trust = 0;
  const lost = spent > kept * 1.5;
  if (lost) HL.uni.ach('childstar', 'trust', 'Found out where the money went');
  choice('The money talk', `You turned 18. Your protected trust fund has ${money(kept)} in it. ${spent > 0 ? `Over the years, ${money(spent)} more of what you earned went to the family: the house, the cars, ${S.who}'s "management fee".` : ''}`, lost ? [[`Confront ${S.who}`, { family: -15, self: 5 }], ['Let it go. It\'s family.', { family: 4, self: -6 }]] : [['Thank them', { family: 6, self: 3 }]], n);
}

// ------------------------------------------------------------------ end of year + endings
function endYear() {
  S.log.unshift({ age: S.age, lines: S.lastYear.lines });
  if (S.st.fame >= 80) HL.uni.ach('childstar', 'famous', 'Became a household name');
  if (S.st.fame > 30) { const t = S.image > 40 ? [`${S.name} is not the kid we grew up with and honestly? good for them`, `${S.name} era is chaotic and I'm here for it`] : [`${S.name} is so talented, I've watched since they were ${Math.max(8, S.age - 5)}`, `${S.name} supremacy`]; S.feed.unshift({ who: pick(['popwatch', 'nostalgiakid', 'stanaccount', 'tvtimeline']), txt: pick(t), likes: int(100, 50000) }); S.feed = S.feed.slice(0, 50); }
  S.age++; S.year++;
  if ([12, 16, 21, 25, 30, 35].includes(S.age)) S.album.push({ age: S.age, cap: `Age ${S.age} · ${chapterName()}`, look: snap(), set: S.age < 18 ? 'kidset' : 'dressing' });
  if (S.flags.skip) { S.flags.skip = 0; S.age++; S.year++; bump('self', 8); }
  S.slots = [null, null, null]; makeOffers();
  HL.uni.register('childstar', { summary: `${S.name}: age ${S.age}, fame ${Math.round(S.st.fame)}, ${S.credits.length} credits`, stats: { age: S.age, fame: Math.round(S.st.fame) },
    chars: [{ name: S.name, role: `Former child star, ${S.credits.length} credits`, look: snap(), fame: Math.round(S.st.fame) }].concat(S.costar ? [{ name: S.costar.name, role: `${S.name}'s childhood co-star`, look: Object.assign({}, S.costar.look, { age: S.age }), fame: 30 }] : []) });
  if (S.age >= 40 || (S.st.self <= 0 && S.age >= 16)) return finish();
  save(); render(); window.scrollTo(0, 0);
}
function finish() {
  const s = S.st; let e;
  if (s.self <= 0) e = { t: 'Out of the spotlight', d: 'You walked away from fame for good. It took years, but you found a quieter life that\'s finally yours.' };
  else if (S.flags.comeback && s.fame > 60) e = { t: 'The comeback kid', d: 'You fell, the world watched, and then you came back better than ever.' };
  else if (s.fame >= 72 && s.self >= 60 && s.family >= 50 && s.friends >= 45) e = { t: 'A true legend', d: 'One of the very few child stars who became a grown-up star and stayed whole.' };
  else if (s.talent >= 85 && s.fame >= 45 && S.awards >= 1) e = { t: 'Respected artist', d: 'Critics stopped calling you "former child star" years ago.' };
  else if (S.money >= 2e7) e = { t: 'The mogul', d: 'Acting turned into a business empire.' };
  else if (s.family >= 75 && s.self >= 65) e = { t: 'Family first', d: 'You traded the spotlight for the people who mattered. No regrets.' };
  else if (s.fame >= 60) e = { t: 'Famous, complicated', d: 'Still famous. Still figuring it out.' };
  else e = { t: 'A normal life', d: 'People still recognise you at the airport sometimes. You smile and say thanks.' };
  S.ended = true; S.ending = e;
  S.album.push({ age: S.age, cap: `Age ${S.age} · ${e.t}`, look: snap(), set: 'dressing' });
  HL.uni.ach('childstar', 'ending_' + e.t.toLowerCase().replace(/\W+/g, ''), `Ending: ${e.t}`);
  HL.uni.news('childstar', `${S.name}, once a child star, reached 40: "${e.t}"`);
  HL.uni.register('childstar', { summary: `${S.name}: ${e.t}`, hof: [{ name: S.name, title: e.t, score: Math.round(s.fame + s.self + s.talent / 2 + s.family / 2), look: snap() }] });
  HL.sfx('cheer'); save(); tab = 'year'; render();
}
function viewEnding() {
  const e = S.ending;
  app.innerHTML = `<div class="tape"><div class="stage3d" id="est"></div><div class="cap">${esc(S.name)} at ${S.age}</div></div><h1>${esc(e.t)}</h1><p>${esc(e.d)}</p>
  <div class="card statgrid">${ST.map(k => HL.meter(SLABEL[k], S.st[k], 100)).join('')}</div>
  <div class="card"><dl class="kv"><dt>Credits</dt><dd>${S.credits.length}</dd><dt>Awards</dt><dd>${S.awards}</dd><dt>Money</dt><dd>${money(S.money)}</dd><dt>Peak fame</dt><dd>${Math.round(S.peak)}</dd></dl></div>
  <button class="btn primary block" id="again">Live another life</button>`;
  S3.mount(HL.$('#est'), 'dressing', { cast: [snap()], act: 'wave' });
  HL.$('#again').onclick = () => { SL.del(slot); S = null; title(); };
}

// ------------------------------------------------------------------ tabs
function viewLife() {
  app.innerHTML = `<h1>Your life</h1><div class="card statgrid">${ST.map(k => HL.meter(SLABEL[k], S.st[k], 100, S.st[k] < 30 ? 'bad' : '')).join('')}</div>
  <div class="card">${HL.meter('Image: wholesome → edgy', S.image + 50, 150)}</div>
  <div class="card"><h3>People</h3><div class="li">${HL.av(S.who)}<div class="main"><b>${S.who}</b><span>${P().t} parent${S.managerFired ? ' · no longer your manager' : S.age < 18 ? ' · your manager' : ''} · family ${Math.round(S.st.family)}</span></div></div>${S.costar ? `<div class="li">${HL.av(S.costar.name)}<div class="main"><b>${esc(S.costar.name)}</b><span>Childhood co-star · bond ${S.costar.bond}</span></div></div>` : ''}</div>
  <div class="card"><h3>Diary</h3>${S.log.slice(0, 12).map(l => `<div style="margin-bottom:8px"><b>Age ${l.age}</b>${l.lines.map(x => `<div class="small">${esc(x)}</div>`).join('')}</div>`).join('') || '<p class="small muted">Your story starts now.</p>'}</div>`;
}
let albumI = -1, aStage = null;
function viewAlbum() {
  if (albumI < 0 || albumI >= S.album.length) albumI = S.album.length - 1;
  const a = S.album[albumI];
  app.innerHTML = `<h1>Scrapbook</h1><div class="tape"><div class="stage3d" id="ast"></div><div class="cap">${esc(a.cap)}</div></div>
  <div class="row"><button class="btn grow" id="pv" ${albumI <= 0 ? 'disabled' : ''}>‹ Younger</button><span class="small muted">${albumI + 1} / ${S.album.length}</span><button class="btn grow" id="nx" ${albumI >= S.album.length - 1 ? 'disabled' : ''}>Older ›</button></div>`;
  aStage = S3.mount(HL.$('#ast'), a.set, { title: a.set === 'kidset' ? (S.credits.find(c => c.k === 'TV series') || {}).t || 'CHILD STAR' : undefined, cast: [a.look], act: 'wave', star: a.age >= 16 });
  HL.$('#pv').onclick = () => { albumI--; render(); };
  HL.$('#nx').onclick = () => { albumI++; render(); };
}
function viewCareer() {
  app.innerHTML = `<h1>Credits</h1>${S.series ? `<div class="card"><b>📺 ${esc(S.series.t)}</b><div class="small muted">Now airing · season ${S.series.season} of ${S.series.seasons} · ratings ${S.series.ratings}</div></div>` : ''}<div class="card">${S.credits.slice().reverse().map(c => `<div class="li"><div class="main"><b>${esc(c.t)}</b><span>${c.k === 'TV series' ? `TV series · ages ${c.age}–${c.end}` : `Age ${c.age}`}</span></div></div>`).join('') || '<p class="small muted">No credits yet.</p>'}</div>`;
}
function viewFeed() { app.innerHTML = `<h1>Feed</h1>${S.feed.map(p => `<div class="post"><div class="who">@${esc(p.who)}</div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${HL.num(p.likes)}</div></div>`).join('') || '<p class="muted">Nobody online knows who you are yet.</p>'}`; }

window.__CS = { get S() { return S; } };
HL.version({ id: 'childstar', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
