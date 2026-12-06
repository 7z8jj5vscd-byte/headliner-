/* Showrunner: create a TV series and keep it on the air for ten seasons.
   Real networks, streamers and actors appear by name; every storyline, deal and rating is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: pitch to networks, cast real actors, plan every episode on the corkboard, ratings, fan feed, network notes, the Emmys, contracts, spin-offs and up to ten seasons.']];
const { pick, int, chance, clamp, shuffle, sample, esc, num, money } = HL;
const SL = HL.slots('sr-');

// ------------------------------------------------------------------ data
const NETS = [
  { id: 'hbo', name: 'HBO', kind: 'cable', likes: ['drama', 'fantasy', 'thriller'], bud: 9e6, order: 8, reach: 4.2, critic: .7, prestige: 95 },
  { id: 'netflix', name: 'Netflix', kind: 'streamer', likes: ['thriller', 'teen', 'scifi', 'fantasy', 'drama'], bud: 7.5e6, order: 8, reach: 6, critic: .35, prestige: 75 },
  { id: 'apple', name: 'Apple TV+', kind: 'streamer', likes: ['scifi', 'drama', 'sitcom'], bud: 10e6, order: 10, reach: 2.6, critic: .65, prestige: 85 },
  { id: 'nbc', name: 'NBC', kind: 'broadcast', likes: ['sitcom', 'procedural'], bud: 4e6, order: 13, reach: 7, critic: .2, prestige: 55 },
  { id: 'cbs', name: 'CBS', kind: 'broadcast', likes: ['procedural', 'sitcom'], bud: 3.6e6, order: 16, reach: 8.5, critic: .15, prestige: 50 },
  { id: 'fx', name: 'FX', kind: 'cable', likes: ['drama', 'sitcom', 'thriller'], bud: 5.5e6, order: 10, reach: 2.8, critic: .6, prestige: 85 },
  { id: 'prime', name: 'Prime Video', kind: 'streamer', likes: ['fantasy', 'scifi', 'thriller'], bud: 11e6, order: 8, reach: 5, critic: .35, prestige: 70 },
  { id: 'hulu', name: 'Hulu', kind: 'streamer', likes: ['sitcom', 'teen', 'drama'], bud: 4.5e6, order: 10, reach: 3.4, critic: .45, prestige: 65 },
  { id: 'disney', name: 'Disney+', kind: 'streamer', likes: ['fantasy', 'scifi', 'teen'], bud: 9e6, order: 8, reach: 4.6, critic: .3, prestige: 65 }
];
const G = {
  drama: { name: 'Drama', type: 'drama', emmy: 'Drama Series', roles: [['Lead', 'the family heir'], ['Rival', 'the business rival'], ['Love interest', 'the one who got away'], ['Wildcard', 'the black sheep']],
    prem: ['A family empire splits when the founder vanishes', 'Three sisters inherit a failing vineyard and a secret', 'A star surgeon returns to the small town she fled', 'A political dynasty hides a death on election night'],
    a: ['stakes|The will is read and nobody is happy', 'romance|An old flame walks into the wedding', 'mystery|A letter arrives from someone who should be dead', 'stakes|A boardroom vote goes wrong', 'romance|A secret affair is nearly exposed', 'mystery|The safe deposit box is empty', 'stakes|A rival makes a hostile offer', 'heart|A deathbed confession', 'stakes|The family home goes up for auction', 'mystery|A DNA test changes everything'],
    b: ['laughs|The youngest launches a terrible podcast', 'heart|A father and son finally talk', 'romance|Two assistants fall for each other', 'laughs|A dinner party from hell', 'heart|An old dog\'s last summer', 'stakes|A lawsuit from a former maid'] },
  sitcom: { name: 'Sitcom', type: 'comedy', emmy: 'Comedy Series', roles: [['Lead', 'the overwhelmed manager'], ['Best friend', 'the chaotic best friend'], ['Boss', 'the clueless boss'], ['Oddball', 'the strange new hire']],
    prem: ['A failing bakery is run by four exes', 'A high school with the worst substitute teachers', 'A tiny airline with one plane', 'A group of roommates over thirty'],
    a: ['laughs|The health inspector arrives early', 'laughs|A viral video goes very wrong', 'romance|A blind date with a coworker', 'laughs|Everyone forgets the boss\'s birthday', 'heart|The lead\'s mom moves in', 'laughs|A talent show nobody rehearsed for', 'romance|A wedding where everyone has a plus-one but one', 'laughs|A power cut during the big inspection', 'stakes|A rival business opens across the street', 'heart|The oddball gets real news'],
    b: ['laughs|A war over the office thermostat', 'laughs|Someone adopts a goose', 'romance|A crush on the delivery guy', 'laughs|A fake mustache disguise', 'heart|A goodbye card that goes too far', 'laughs|The group chat leaks'] },
  thriller: { name: 'Thriller', type: 'drama', emmy: 'Drama Series', roles: [['Detective', 'the haunted detective'], ['Suspect', 'the charming suspect'], ['Partner', 'the loyal partner'], ['Mastermind', 'the mastermind']],
    prem: ['A podcast host reopens a cold case and becomes the target', 'A bank heist crew reunites for one last job', 'Passengers on a stalled train start disappearing', 'A town where nobody remembers last Tuesday'],
    a: ['mystery|A second body turns up', 'stakes|The partner is kidnapped', 'mystery|The suspect has an alibi that is too perfect', 'stakes|A countdown starts', 'mystery|An old photo puts the detective at the scene', 'stakes|The safehouse is found', 'romance|The detective and the suspect get too close', 'mystery|A hidden room behind the bookshelf', 'stakes|The chase across the rooftops', 'mystery|The mastermind sends a gift'],
    b: ['heart|The detective\'s kid wants a normal birthday', 'laughs|A nosy neighbour plays detective', 'stakes|Internal affairs starts asking questions', 'romance|A date ruined by a phone call', 'heart|The partner\'s secret illness', 'mystery|A journalist with a theory'] },
  fantasy: { name: 'Fantasy', type: 'drama', emmy: 'Drama Series', roles: [['Chosen one', 'the reluctant chosen one'], ['Queen', 'the ruthless queen'], ['Mentor', 'the old mentor'], ['Monster', 'the friendly monster']],
    prem: ['Five kingdoms, one cursed crown', 'Dragons return after a thousand years', 'A thief steals the moon', 'A school for witches goes to war'],
    a: ['stakes|The castle is besieged', 'mystery|The prophecy was mistranslated', 'romance|A forbidden dance at the winter ball', 'stakes|A dragon egg hatches', 'mystery|The mentor\'s true name', 'stakes|Battle at the frozen bridge', 'heart|A funeral pyre for a fallen knight', 'romance|An arranged marriage nobody wants', 'stakes|The curse spreads to the capital', 'mystery|A map drawn in blood'],
    b: ['laughs|The monster learns to cook', 'heart|A blacksmith\'s daughter trains in secret', 'romance|Two guards, one secret', 'laughs|The court jester tells the truth', 'stakes|A plague in the lower city', 'mystery|Whispers in the library'] },
  scifi: { name: 'Sci-fi', type: 'drama', emmy: 'Drama Series', roles: [['Captain', 'the captain with a past'], ['Android', 'the android who wants to feel'], ['Engineer', 'the genius engineer'], ['Stranger', 'the stowaway']],
    prem: ['The last colony ship wakes up early', 'A space station on the edge of a black hole', 'Earth gets one message from the future', 'A crew stuck in a time loop on Mars'],
    a: ['stakes|Life support starts failing', 'mystery|A signal from an empty planet', 'heart|The android dreams', 'stakes|A mutiny on deck four', 'mystery|The stowaway knows things they shouldn\'t', 'stakes|An asteroid storm', 'romance|Love in zero gravity', 'mystery|Their own ship, found drifting', 'stakes|First contact goes wrong', 'heart|Messages from home, ten years late'],
    b: ['laughs|The ship\'s AI gets a sense of humour', 'heart|A birthday cake made of algae', 'romance|A crush on the night shift', 'laughs|Zero-g poker night', 'stakes|Rationing fights', 'mystery|Something in the vents'] },
  procedural: { name: 'Hospital drama', type: 'drama', emmy: 'Drama Series', roles: [['Lead doctor', 'the brilliant surgeon'], ['Rookie', 'the first-year intern'], ['Chief', 'the tough chief'], ['Wildcard', 'the rule-breaking nurse']],
    prem: ['The busiest trauma centre in Chicago', 'A hospital on a remote island', 'Doctors on the night shift in Atlanta', 'A children\'s hospital with no budget'],
    a: ['stakes|A bus crash floods the ER', 'heart|A patient who reminds the lead of her mother', 'stakes|A surgery nobody has tried before', 'romance|Two doctors on call, one supply closet', 'mystery|A disease nobody can name', 'stakes|A blackout during surgery', 'heart|Twins, one heart', 'stakes|A lawsuit over a mistake', 'mystery|A patient with no records', 'romance|An ex becomes the new chief'],
    b: ['laughs|The interns\' cafeteria rivalry', 'heart|The janitor retires', 'romance|A secret relationship in pediatrics', 'laughs|A celebrity patient demands a suite', 'stakes|Budget cuts hit the ward', 'heart|A nurse\'s last shift'] },
  teen: { name: 'Teen drama', type: 'drama', emmy: 'Drama Series', roles: [['New kid', 'the new kid'], ['Queen bee', 'the queen bee'], ['Heartthrob', 'the heartthrob'], ['Outsider', 'the outsider']],
    prem: ['A boarding school where students go missing', 'A beach town, one summer, four secrets', 'A dance academy with cutthroat auditions', 'A rich kids\' school with a scholarship student'],
    a: ['romance|Homecoming, two dates, one dance', 'mystery|An anonymous account starts posting secrets', 'stakes|The big audition', 'romance|A kiss at the bonfire', 'mystery|A locked locker that nobody owns', 'stakes|A party gets shut down by the police', 'heart|A parent loses their job', 'romance|A love triangle at prom', 'mystery|A teacher with a past', 'stakes|Graduation is in danger'],
    b: ['laughs|A school musical disaster', 'heart|Little sister\'s first crush', 'romance|Best friends to something more', 'laughs|A science fair explosion', 'heart|A college letter', 'stakes|Cheating scandal'] }
};
const ENDINGS = [
  { id: 'cliff', t: 'Cliffhanger', sub: 'Next week opens bigger', next: .12, buzz: 6, q: 0, cr: 0 },
  { id: 'twist', t: 'Big twist', sub: 'High risk, high buzz', next: .06, buzz: 12, q: 0, cr: 0, risky: true },
  { id: 'heart', t: 'Emotional ending', sub: 'Critics love it', next: .02, buzz: 3, q: 2, cr: 5 },
  { id: 'quiet', t: 'Quiet ending', sub: 'Safe and well made', next: -.03, buzz: 0, q: 3, cr: 2 },
  { id: 'song', t: 'Needle drop', sub: 'A big song over the last scene ($200K)', next: .04, buzz: 9, q: 1, cr: 1, cost: 2e5 },
  { id: 'death', t: 'Kill off a character', sub: 'Huge buzz, but you lose an actor', next: .15, buzz: 28, q: 2, cr: 3 }
];
const EXTRAS = [
  { id: 'guest', t: 'Guest star', sub: '+buzz and viewers', cost: 3e5, buzz: 8, view: .06 },
  { id: 'set', t: 'Big set piece', sub: '+quality', cost: 7e5, q: 6 },
  { id: 'loc', t: 'Location shoot', sub: '+quality, critics', cost: 4.5e5, q: 3, cr: 3 },
  { id: 'rehearse', t: 'Extra rehearsal day', sub: '+quality, cast morale', cost: 1.2e5, q: 2, mor: 4 }
];
const ACTORS = [
  ['Zendaya', 96, 88, 'drama', 'F', 22], ['Pedro Pascal', 95, 87, 'drama', 'M', 22], ['Jenna Ortega', 88, 80, 'drama', 'F', 18], ['Sydney Sweeney', 86, 79, 'drama', 'F', 17],
  ['Jeremy Allen White', 84, 88, 'drama', 'M', 16], ['Ayo Edebiri', 82, 86, 'comedy', 'F', 13], ['Austin Butler', 87, 84, 'drama', 'M', 20], ['Florence Pugh', 88, 90, 'drama', 'F', 20],
  ['Paul Mescal', 82, 89, 'drama', 'M', 15], ['Anya Taylor-Joy', 87, 86, 'drama', 'F', 20], ['Glen Powell', 85, 78, 'action', 'M', 18], ['Kieran Culkin', 80, 90, 'comedy', 'M', 14],
  ['Jennifer Coolidge', 83, 85, 'comedy', 'F', 14], ['Sterling K. Brown', 78, 88, 'drama', 'M', 12], ['Quinta Brunson', 80, 84, 'comedy', 'F', 12], ['Bowen Yang', 70, 80, 'comedy', 'M', 7],
  ['Natasha Lyonne', 74, 85, 'comedy', 'F', 9], ['Reese Witherspoon', 88, 83, 'drama', 'F', 24], ['Nicole Kidman', 90, 88, 'drama', 'F', 26], ['Jason Sudeikis', 80, 82, 'comedy', 'M', 15],
  ['Sarah Paulson', 79, 89, 'drama', 'F', 14], ['Oscar Isaac', 84, 88, 'action', 'M', 19], ['Jacob Elordi', 85, 76, 'drama', 'M', 16], ['Hunter Schafer', 72, 78, 'drama', 'F', 9],
  ['Rachel Zegler', 74, 78, 'drama', 'F', 9], ['Simu Liu', 73, 74, 'action', 'M', 9], ['Mindy Kaling', 76, 78, 'comedy', 'F', 10], ['Steve Carell', 86, 87, 'comedy', 'M', 22],
  ['Kerry Washington', 80, 84, 'drama', 'F', 15], ['Hailee Steinfeld', 80, 78, 'action', 'F', 14], ['Walton Goggins', 76, 88, 'drama', 'M', 11], ['Aubrey Plaza', 78, 80, 'comedy', 'F', 11],
  ['Viola Davis', 88, 95, 'drama', 'F', 24], ['Jodie Comer', 80, 91, 'drama', 'F', 15], ['Mahershala Ali', 82, 92, 'drama', 'M', 18], ['Hannah Einbinder', 66, 80, 'comedy', 'F', 6],
  ['Ncuti Gatwa', 72, 80, 'action', 'M', 9], ['Jenna Coleman', 68, 78, 'drama', 'F', 7], ['Tom Holland', 92, 78, 'action', 'M', 24], ['Emma Stone', 92, 92, 'comedy', 'F', 26]
].map(([name, fame, skill, type, g, k]) => ({ name, fame, skill, type, g, sal: k * 1e4 + 6e4, real: true }));
const FIRST = { F: ['Maya', 'Lena', 'Rosa', 'Ivy', 'Tess', 'Noor', 'Kira', 'Elle', 'June', 'Sade', 'Mina', 'Cleo', 'Ada', 'Priya', 'Zoe'], M: ['Theo', 'Marcus', 'Jonah', 'Rafael', 'Eli', 'Kai', 'Owen', 'Dev', 'Luca', 'Isaac', 'Andre', 'Felix', 'Omar', 'Jude', 'Milo'] };
const LAST = ['Vance', 'Holloway', 'Reyes', 'Park', 'Okafor', 'Lindqvist', 'Moreau', 'Castillo', 'Abbott', 'Sato', 'Whitlock', 'Bianchi', 'Kerr', 'Nakamura', 'Doyle', 'Asante', 'Quinn', 'Varga', 'Ellison', 'Marsh'];
const EPT = ['Ashes', 'The Long Night', 'Homecoming', 'Fault Lines', 'Glass House', 'Last Call', 'Blood Moon', 'The Offer', 'Burn It Down', 'Strangers', 'Ghosts', 'Undertow', 'Checkmate', 'Wildfire', 'Thin Ice', 'The Reckoning', 'Afterparty', 'Open House', 'Lockdown', 'Second Chances', 'The Wedding', 'Pressure', 'Echoes', 'Tell Me Everything', 'Static', 'Sanctuary', 'Paper Crowns', 'Gravity', 'The Visitor', 'Out of Time', 'Northern Lights', 'Fever', 'Truth or Dare', 'Low Tide', 'The Table', 'Red Flags', 'Night Shift', 'Wolves', 'Lucky Number', 'Hold Your Breath'];
const TITLES = ['Inheritance', 'Small Hours', 'Gilded', 'Low Tide', 'The Kingdom', 'Signal', 'Second Shift', 'Halcyon', 'Crown & Ash', 'Orbit', 'The Quiet Part', 'Saltwater', 'Heirs', 'Overnight', 'Wildwood', 'Cold Open', 'Afterglow', 'Paper Moon'];
const HANDLES = ['tvobsessed', 'couchcritic', 'bingequeen', 'nightowl_tv', 'theorytime', 'shipperzone', 'popculturepam', 'remotecontrol', 'spoilerfree', 'cliffhangerclub', 'reviewroom', 'tv_tears'];
const NOTES_NET = ['wants more romance in the next episodes', 'thinks the pilot is too slow', 'wants a bigger star as a guest', 'asks to cut the darkest scene', 'wants the season to end on a cliffhanger', 'asks for a younger love interest', 'wants a product placement for a phone', 'thinks the villain is too likeable'];
const WRITER_NAMES = () => pick(FIRST[pick(['F', 'M'])]) + ' ' + pick(LAST);

const roleChar = (g) => pick(FIRST[g]) + ' ' + pick(LAST);
const look = (a) => Object.assign(S3.randomLook({ age: 30, hair: a.g === 'F' ? pick(['long', 'bob', 'bun', 'waves', 'pony', 'curly']) : pick(['short', 'buzz', 'curly', 'short']), bottom: 'pants', top: pick(['tee', 'suit', 'tee']) }), a.look || {});

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'board', sel = {};
const save = () => { if (!S) return; SL.save(slot, S, S.show ? `${S.show.title} · S${S.season} E${(S.ep || 0) + 1}` : `${S.player} Productions · new show`); };
const net = () => NETS.find(n => n.id === S.show.net) || S.netObj;
const gen = () => G[S.show.genre];
const castCost = () => HL.sum(S.cast.map(c => c.sal));
const avg = a => a.length ? HL.sum(a) / a.length : 0;

function newCompany(name) {
  return { player: name || 'You', money: 1.5e6, rep: 30, year: 2026, shows: [], emmys: 0, phase: 'create', feed: [], news: [], legacy: 0, writerPool: [] };
}
function makeWriters(n) { return Array.from({ length: n }, () => ({ name: WRITER_NAMES(), skill: int(48, 86), ego: int(10, 90), spec: pick(Object.keys(G)), sal: 0, mor: 70 })).map(w => (w.sal = Math.round((w.skill * 1.2e3 + 1.5e4) / 1e3) * 1e3, w)); }
function unknownActor() { const g = pick(['F', 'M']); return { name: pick(FIRST[g]) + ' ' + pick(LAST), fame: int(5, 25), skill: int(55, 84), type: pick(['drama', 'comedy', 'action']), g, sal: int(15, 35) * 1e3, real: false, unknown: true }; }

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  const on = S && S.phase !== 'create';
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !on || S.phase !== 'season');
  app.classList.toggle('notabs', !on || S.phase !== 'season');
  if (!S) return;
  HL.$('#hudT').textContent = S.show ? S.show.title : 'Showrunner';
  HL.$('#hudS').textContent = S.show && S.show.net ? `${net().name} · Season ${S.season}${S.phase === 'season' ? ' · Episode ' + (S.ep + 1) + ' of ' + S.order : ''} · ${S.year}` : `${S.player}'s production company`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${money(S.money)}</b><span>Bank</span></div><div class="st"><b>${num(S.fans || 0)}</b><span>Fans</span></div>`;
  const tabs = [['board', '📌', 'Board'], ['cast', '🎭', 'Cast'], ['ratings', '📈', 'Ratings'], ['feed', '📱', 'Feed'], ['studio', '🏢', 'Company']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="srSave">Save now</button><button class="btn sm ghost" id="srQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'srSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'srQuit') { save(); HL.closeModals(); S = null; title(); } });

function render() {
  hud();
  if (!S) return title();
  const p = S.phase;
  if (p === 'create') return viewCreate();
  if (p === 'pitch') return viewPitch();
  if (p === 'cast') return viewCast();
  if (p === 'room') return viewRoom();
  if (p === 'offseason') return viewOffseason();
  if (p === 'ended') return viewEnded();
  if (tab === 'board') return viewBoard();
  if (tab === 'cast') return viewCastTab();
  if (tab === 'ratings') return viewRatings();
  if (tab === 'feed') return viewFeed();
  if (tab === 'studio') return viewStudio();
}

// ------------------------------------------------------------------ title
let titleStage = null;
function title() {
  if (titleStage) { titleStage.dispose(); titleStage = null; }
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  const prof = HL.uni.profile();
  app.innerHTML = `<div class="title">
    <span class="tally">ON AIR</span>
    <h1>Show&shy;runner</h1>
    <p class="muted">Create a TV series, pitch it to real networks, cast real actors, plan every episode and keep it on the air for ten seasons.</p>
    <div class="stage3d" id="tst"></div>
    <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New production company · slot ${s.i + 1}</button>` :
      `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div><div class="tiny muted" style="margin:-4px 0 4px">Saved ${HL.when(s.when)}</div>`).join('')}</div>
    <p class="tiny muted">Real networks and actors appear by name. Every show, deal, rating and storyline is made up.</p>
    <a class="uni" href="../universe/">◎ Headliner Universe${prof ? ' · ' + esc(prof.name) : ''}</a>
  </div>`;
  titleStage = S3.mount(HL.$('#tst'), 'table', { title: 'Table read', sub: 'Season 1, Episode 1', cast: [look({ g: 'F' }), look({ g: 'M' }), look({ g: 'F' }), look({ g: 'M' }), look({ g: 'F' }), look({ g: 'M' })] });
  HL.on(app, '[data-new]', 'click', (e, b) => newGame(+b.dataset.new));
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tab = 'board'; titleStage && titleStage.dispose(); render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}
function newGame(i) {
  slot = i; const prof = HL.uni.profile();
  HL.modal({
    title: 'Your production company', body: `<label class="f" for="pn">Your name</label><input type="text" id="pn" maxlength="24" value="${esc(prof && prof.name || '')}" placeholder="Your name">`,
    choices: [{ t: 'Start', btn: true, cls: 'primary', fn: h => { const n = h.el.querySelector('#pn').value.trim() || 'You'; S = newCompany(n); S.phase = 'create'; titleStage && titleStage.dispose(); HL.uni.register('showrunner', { newRun: true, summary: `${n} started a production company` }); render(); } }],
    onOpen: h => setTimeout(() => h.el.querySelector('#pn').focus(), 50), noFocus: true
  });
}

// ------------------------------------------------------------------ create a show
function viewCreate() {
  sel.genre = sel.genre || 'drama'; const g = G[sel.genre];
  sel.prem = sel.prem != null && g.prem[sel.prem] ? sel.prem : 0; sel.title = sel.title || pick(TITLES); sel.format = sel.format || 'series';
  app.innerHTML = `<h1>New show</h1><p class="muted">Every hit starts on a single index card.</p>
  <div class="cork"><div class="cardgrid">
    <div class="ic"><div class="pin"></div><h4>Title</h4><input type="text" id="ttl" maxlength="28" value="${esc(sel.title)}" style="background:#fffdf6;color:#241d16;border-color:#d9cdb8"><button class="opt" id="rt" style="margin-top:8px">Another title</button></div>
    <div class="ic"><div class="pin"></div><h4>Genre</h4><div class="opts">${Object.entries(G).map(([k, v]) => `<button class="opt" data-g="${k}" aria-pressed="${sel.genre === k}">${v.name}</button>`).join('')}</div></div>
    <div class="ic"><div class="pin"></div><h4>Premise</h4><div class="choices">${g.prem.map((p, i) => `<button class="choice" data-p="${i}" aria-pressed="${sel.prem === i}"><b>${esc(p)}</b></button>`).join('')}</div></div>
    <div class="ic"><div class="pin"></div><h4>Format</h4><div class="choices">
      <button class="choice" data-f="series" aria-pressed="${sel.format === 'series'}"><b>Ongoing series</b><span>Aim for ten seasons. Renewal every year.</span></button>
      <button class="choice" data-f="limited" aria-pressed="${sel.format === 'limited'}"><b>Limited series</b><span>One perfect season. Critics and Emmys love it.</span></button></div>
      <p class="small muted" style="margin-top:8px">Characters: ${g.roles.map(r => r[1]).join(', ')}.</p></div>
  </div></div>
  <button class="btn primary block" id="go">Take it to the networks</button>`;
  HL.on(app, '[data-g]', 'click', (e, b) => { sel.genre = b.dataset.g; sel.prem = 0; viewCreate(); });
  HL.on(app, '[data-p]', 'click', (e, b) => { sel.prem = +b.dataset.p; viewCreate(); });
  HL.on(app, '[data-f]', 'click', (e, b) => { sel.format = b.dataset.f; viewCreate(); });
  HL.$('#ttl').oninput = e => sel.title = e.target.value;
  HL.$('#rt').onclick = () => { sel.title = pick(TITLES.filter(t => t !== sel.title)); viewCreate(); };
  HL.$('#go').onclick = () => {
    const t = (HL.$('#ttl').value || '').trim() || pick(TITLES);
    S.show = { title: t, genre: sel.genre, premise: g.prem[sel.prem], format: sel.format, net: null };
    S.phase = 'pitch'; S.pitched = []; sel = {}; save(); render();
  };
}

// ------------------------------------------------------------------ pitch
const PITCH_Q = [
  { q: 'The executive leans back. "So what\'s the hook?"', a: [['The characters. You\'ll fall in love with them.', 'character'], ['The twists. Nobody will see the ending coming.', 'twist'], ['The world. It looks like nothing else on TV.', 'spectacle'], ['The laughs. Every scene has a joke.', 'laughs']] },
  { q: '"Who\'s the audience?"', a: [['Everyone. Families, teens, grandparents.', 'broad'], ['Critics and award voters.', 'prestige'], ['Fans who make theories online.', 'buzz'], ['People who want comfort TV after work.', 'comfort']] },
  { q: '"What does season five look like?"', a: [['Bigger. A whole new world opens up.', 'spectacle'], ['Deeper. We find out who they really are.', 'character'], ['Honestly? It\'s a limited series. It ends perfectly.', 'prestige'], ['Same show, new cases every week. It runs forever.', 'broad']] }
];
const NET_WANTS = { hbo: ['character', 'prestige', 'spectacle'], netflix: ['twist', 'buzz', 'broad'], apple: ['prestige', 'character', 'spectacle'], nbc: ['broad', 'comfort', 'laughs'], cbs: ['broad', 'comfort'], fx: ['character', 'prestige', 'laughs'], prime: ['spectacle', 'twist', 'buzz'], hulu: ['buzz', 'laughs', 'character'], disney: ['broad', 'spectacle', 'comfort'] };
function viewPitch() {
  const left = NETS.filter(n => !S.pitched.includes(n.id));
  app.innerHTML = `<h1>Pitch ${esc(S.show.title)}</h1><p class="muted">${esc(G[S.show.genre].name)} · ${esc(S.show.premise)}. Pick a network to pitch. Each one has its own taste, budget and episode order.</p>
  ${S.offers && S.offers.length ? `<div class="card hl"><h3>Offers on the table</h3>${S.offers.map((o, i) => `<div class="li"><div class="main"><b>${o.name}</b><span>${o.order} episodes · ${money(o.bud)} per episode · ${o.kind}</span></div><button class="btn primary sm" data-take="${i}">Accept</button></div>`).join('')}</div>` : ''}
  <div class="list card">${left.map(n => { const fit = n.likes.includes(S.show.genre); return `<div class="li"><div class="main"><b>${n.name}</b><span>${fit ? '<b class="good" style="display:inline;font-weight:600">Likes ' + G[S.show.genre].name.toLowerCase() + '</b> · ' : ''}${n.order} eps · up to ${money(n.bud)}/ep · prestige ${n.prestige}</span></div><button class="btn sm" data-pitch="${n.id}" ${S.pitched.length >= 4 ? 'disabled' : ''}>Pitch</button></div>`; }).join('')}</div>
  <p class="small muted">You can take up to four pitch meetings. ${4 - S.pitched.length} left.</p>
  ${S.pitched.length >= 4 && !(S.offers || []).length ? `<button class="btn block" id="fallback">Take the small streaming deal from Tubi</button>` : ''}`;
  HL.on(app, '[data-pitch]', 'click', (e, b) => pitchMeeting(NETS.find(n => n.id === b.dataset.pitch)));
  HL.on(app, '[data-take]', 'click', (e, b) => takeOffer(S.offers[+b.dataset.take]));
  const fb = HL.$('#fallback'); if (fb) fb.onclick = () => takeOffer({ id: 'tubi', name: 'Tubi', kind: 'streamer', bud: 1.8e6, order: 8, reach: 1.5, critic: .3, prestige: 30, likes: [] });
}
function pitchMeeting(n) {
  let score = n.likes.includes(S.show.genre) ? 2 : 0; if (S.show.format === 'limited' && n.critic > .5) score++; score += S.rep / 40;
  const qs = PITCH_Q.slice(); const step = i => {
    if (i >= qs.length) {
      S.pitched.push(n.id); const yes = score + Math.random() * 1.5 >= 3;
      if (yes) {
        const bud = Math.round(n.bud * (0.7 + score * .08) / 1e5) * 1e5; const order = S.show.format === 'limited' ? Math.min(n.order, 8) : n.order;
        S.offers = (S.offers || []).concat([Object.assign({}, n, { bud: Math.min(bud, n.bud * 1.15), order })]);
        HL.sfx('good'); HL.alert(`${n.name} wants it!`, `They offer ${order} episodes at ${money(Math.min(bud, n.bud * 1.15))} an episode. You can accept now or keep pitching for a better deal.`, () => { save(); render(); });
      } else { HL.sfx('bad'); HL.alert(`${n.name} passes`, pick(['"It\'s not for us right now."', '"We have something too similar in development."', '"Love the room, not the show."', '"Come back with a bigger star attached."']), () => { save(); render(); }); }
      return;
    }
    const Q = qs[i];
    HL.modal({ title: `${n.name} pitch meeting`, body: `<p>${Q.q}</p>`, close: false, choices: Q.a.map(([t, k]) => ({ t, fn: () => { if (NET_WANTS[n.id].includes(k)) { score += 1; HL.toast('They\'re nodding', 'good'); } else HL.toast('Polite smile...'); step(i + 1); } })) });
  };
  step(0);
}
function takeOffer(o) {
  S.show.net = o.id; S.netObj = { id: o.id, name: o.name, kind: o.kind, reach: o.reach, critic: o.critic, prestige: o.prestige, likes: o.likes };
  S.bud = o.bud; S.order = o.order; S.offers = []; S.season = 1; S.ep = 0; S.netRel = 60;
  S.phase = 'cast'; S.castPool = {}; S.cast = []; S.history = []; S.eps = []; S.fans = 20000; S.momentum = 0; S.arcs = { mystery: 0, romance: 0, stakes: 0, heart: 0, laughs: 0 }; S.buzzAvg = 40;
  HL.uni.news('showrunner', `${S.player}'s ${S.show.title} was picked up by ${o.name}`);
  save(); render();
}
// net() helper falls back to the stored network object (Tubi is not in NETS)
const netOf = () => NETS.find(n => n.id === S.show.net) || S.netObj;

// ------------------------------------------------------------------ casting
function castOptions(role, i) {
  if (S.castPool[i]) return S.castPool[i];
  const type = gen().type; const used = S.cast.map(c => c.name);
  const cam = HL.uni.cameos('showrunner').filter(c => c.name && !used.includes(c.name)).slice(0, 1).map(c => ({ name: c.name, fame: clamp(c.fame || 50, 20, 90), skill: int(70, 88), type, g: 'F', sal: 9e4, real: false, cameo: c.fromName, look: c.look }));
  const reals = sample(ACTORS.filter(a => !used.includes(a.name)), 40).sort((a, b) => (b.type === type) - (a.type === type)).slice(0, 4);
  const list = cam.concat(reals, [unknownActor(), unknownActor()]).slice(0, 6);
  S.castPool[i] = list; return list;
}
function viewCast() {
  const g = gen(); const n = netOf();
  const spent = castCost(); const cap = S.bud * .4;
  app.innerHTML = `<h1>Casting</h1><p class="muted">Cast the four main characters. Salaries are per episode and come out of your ${money(S.bud)} episode budget. Keep the cast under about ${money(cap)} an episode so there's money left for the show.</p>
  ${HL.meter('Cast cost per episode', spent, cap, spent > cap ? 'bad' : '', money(spent))}
  ${g.roles.map(([role, desc], i) => {
    const chosen = S.cast[i];
    return `<div class="card ${chosen ? 'hl' : ''}"><div class="row between"><div><h3 style="margin:0">${role}</h3><div class="small muted">${desc}</div></div>${chosen ? `<span class="pill acc">${esc(chosen.name)}</span>` : ''}</div>
    <div class="list">${castOptions(role, i).map((a, j) => { const taken = S.cast.some((c, k) => c && k !== i && c.name === a.name); return `<div class="li">${HL.av(a.name)}<div class="main"><b>${esc(a.name)}${a.unknown ? ' <span class="pill">unknown</span>' : ''}${a.cameo ? ` <span class="pill acc">from ${esc(a.cameo)}</span>` : ''}</b><span>Fame ${a.fame} · Acting ${a.skill} · ${a.type}${a.type === g.type ? ' ✓' : ''} · ${money(a.sal)}/ep</span></div><button class="btn sm ${chosen && chosen.name === a.name ? 'primary' : ''}" data-cast="${i}:${j}" ${taken ? 'disabled' : ''}>${chosen && chosen.name === a.name ? 'Cast' : 'Offer'}</button></div>`; }).join('')}</div></div>`;
  }).join('')}
  <button class="btn primary block" id="go" ${S.cast.filter(Boolean).length < 4 ? 'disabled' : ''}>Chemistry read</button>`;
  HL.on(app, '[data-cast]', 'click', (e, b) => {
    const [i, j] = b.dataset.cast.split(':').map(Number); const a = castOptions(g.roles[i][0], i)[j];
    const accept = a.unknown || a.cameo || chance(clamp(.35 + (n.prestige - a.fame) / 120 + S.rep / 200 + (n.likes.includes(S.show.genre) ? .15 : 0), .15, .95));
    if (!accept) { HL.toast(`${a.name} passed. ${pick(['Scheduling conflict.', 'Wants a film career.', 'Not sold on the script.'])}`, 'bad'); S.castPool[i] = castOptions(g.roles[i][0], i).filter(x => x !== a); viewCast(); return; }
    S.cast[i] = Object.assign({}, a, { role: g.roles[i][0], char: roleChar(a.g), mor: 75, contract: a.unknown ? 5 : 3, look: look(a), eps: 0, spot: 0 });
    HL.sfx('good'); save(); viewCast();
  });
  HL.$('#go').onclick = () => {
    const tm = S.cast.filter(c => c.type === g.type).length;
    S.chem = clamp(int(45, 80) + tm * 4 + (chance(.15) ? 12 : 0), 30, 98);
    const h = HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'table', { title: 'Chemistry read', sub: S.cast.map(c => c.name.split(' ')[0]).join(', '), cast: S.cast.map(c => c.look) }), title: `Chemistry: ${S.chem}`, body: `<p>${S.chem >= 80 ? 'The room goes quiet. They\'re electric together.' : S.chem >= 60 ? 'Solid. A few scenes really land.' : 'Awkward. The jokes fall flat, but the director thinks it can grow.'}</p>`, choices: [{ t: 'Hire the writers', btn: true, cls: 'primary', fn: () => { S.phase = 'room'; S.writerPool = makeWriters(6); S.writers = []; save(); render(); } }], close: false });
  };
}
function viewRoom() {
  const max = 3;
  app.innerHTML = `<h1>Writers' room</h1><p class="muted">Hire three writers. Skill raises every episode's quality. Big egos write well but cause trouble. Writers are paid per season.</p>
  <div class="card list">${S.writerPool.map((w, i) => { const on = S.writers.includes(i); return `<div class="li">${HL.av(w.name)}<div class="main"><b>${esc(w.name)}</b><span>Skill ${w.skill} · Ego ${w.ego} · best at ${G[w.spec].name.toLowerCase()} · ${money(w.sal * 10)}/season</span></div><button class="btn sm ${on ? 'primary' : ''}" data-w="${i}">${on ? 'Hired' : 'Hire'}</button></div>`; }).join('')}</div>
  <button class="btn primary block" id="go" ${S.writers.length < max ? 'disabled' : ''}>Start the season</button>`;
  HL.on(app, '[data-w]', 'click', (e, b) => { const i = +b.dataset.w; if (S.writers.includes(i)) S.writers = S.writers.filter(x => x !== i); else if (S.writers.length < max) S.writers.push(i); viewRoom(); });
  HL.$('#go').onclick = () => { S.writers = S.writers.map(i => S.writerPool[i]); S.money -= HL.sum(S.writers.map(w => w.sal * 10)); startSeason(); };
}

// ------------------------------------------------------------------ season
function startSeason() {
  S.phase = 'season'; S.ep = 0; S.eps = []; S.pool = S.bud * S.order; S.spent = 0; tab = 'board'; sel = {};
  S.dealtA = sample(gen().a, 3); S.dealtB = sample(gen().b, 3);
  save(); render();
  HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'table', { title: `Season ${S.season} table read`, sub: S.show.title, cast: S.cast.map(c => c.look) }), title: `Season ${S.season}`, body: `<p>${S.order} episodes on ${netOf().name}. Budget ${money(S.bud)} an episode${S.budUp ? ' (raised 10% because the show is a hit)' : ''}. Plan each episode on the board, then shoot and air it.</p>`, choices: [{ t: 'Go to the board', btn: true, cls: 'primary' }] });
}
const parse = s => { const [arc, t] = s.split('|'); return { arc, t }; };
function viewBoard() {
  const g = gen(); const e = S.ep;
  sel.a = sel.a != null ? sel.a : null; sel.b = sel.b != null ? sel.b : null; sel.end = sel.end || null; sel.extras = sel.extras || []; sel.focus = sel.focus != null ? sel.focus : null;
  const left = S.pool - S.spent; const per = S.bud * .8 + castCost();
  const extraCost = HL.sum(sel.extras.map(id => EXTRAS.find(x => x.id === id).cost)) + (sel.end ? (ENDINGS.find(x => x.id === sel.end).cost || 0) : 0);
  const finale = e === S.order - 1;
  const ready = sel.a != null && sel.b != null && sel.end && sel.focus != null;
  app.innerHTML = `<div class="row between"><div><span class="tally">EPISODE ${e + 1}${finale ? ' · FINALE' : ''}</span><h1 style="margin-top:4px">${e === 0 && S.season === 1 ? 'Pilot' : esc(S.nextTitle || (S.nextTitle = pick(EPT)))}</h1></div></div>
  ${S.momentum > .05 ? `<p class="small good">Last week's ending has people talking: +${Math.round(S.momentum * 100)}% viewers this week.</p>` : ''}
  <div class="cork"><div class="cardgrid">
    <div class="ic"><div class="pin"></div><h4>A plot</h4><div class="choices">${S.dealtA.map((s, i) => { const p = parse(s); return `<button class="choice" data-a="${i}" aria-pressed="${sel.a === i}"><b>${esc(p.t)}</b><span>${p.arc}</span></button>`; }).join('')}</div></div>
    <div class="ic"><div class="pin"></div><h4>B plot</h4><div class="choices">${S.dealtB.map((s, i) => { const p = parse(s); return `<button class="choice" data-b="${i}" aria-pressed="${sel.b === i}"><b>${esc(p.t)}</b><span>${p.arc}</span></button>`; }).join('')}</div></div>
    <div class="ic"><div class="pin"></div><h4>Spotlight</h4><p class="small muted">Who carries this episode?</p><div class="choices">${S.cast.map((c, i) => `<button class="choice" data-f="${i}" aria-pressed="${sel.focus === i}"><b>${esc(c.char)}</b><span>${esc(c.name)} · ${c.spot ? c.spot + ' spotlights' : 'no spotlight yet'}${c.mor < 50 ? ' · <span style="color:#b33">unhappy</span>' : ''}</span></button>`).join('')}</div></div>
    <div class="ic"><div class="pin"></div><h4>Ending</h4><div class="choices">${ENDINGS.map(x => `<button class="choice" data-end="${x.id}" aria-pressed="${sel.end === x.id}" ${x.id === 'death' && S.cast.length <= 2 ? 'disabled' : ''}><b>${x.t}</b><span>${x.sub}</span></button>`).join('')}</div></div>
    <div class="ic" style="grid-column:1/-1"><div class="pin"></div><h4>Extras</h4><div class="opts">${EXTRAS.map(x => `<button class="opt" data-x="${x.id}" aria-pressed="${sel.extras.includes(x.id)}">${x.t} · ${money(x.cost)}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">Season budget left: <b class="num">${money(left)}</b>. This episode costs about <b class="num">${money(per + extraCost)}</b>. Overspending comes out of your own bank.</p></div>
  </div></div>
  <button class="btn primary block" id="go" ${ready ? '' : 'disabled'}>Shoot and air episode ${e + 1}</button>
  ${S.eps.length ? `<div class="card" style="margin-top:12px"><h3>This season</h3>${S.eps.slice(-3).reverse().map(epRow).join('')}</div>` : ''}`;
  HL.on(app, '[data-a]', 'click', (ev, b) => { sel.a = +b.dataset.a; viewBoard(); });
  HL.on(app, '[data-b]', 'click', (ev, b) => { sel.b = +b.dataset.b; viewBoard(); });
  HL.on(app, '[data-f]', 'click', (ev, b) => { sel.focus = +b.dataset.f; viewBoard(); });
  HL.on(app, '[data-end]', 'click', (ev, b) => { sel.end = b.dataset.end; viewBoard(); });
  HL.on(app, '[data-x]', 'click', (ev, b) => { const id = b.dataset.x; sel.extras = sel.extras.includes(id) ? sel.extras.filter(x => x !== id) : sel.extras.concat(id); viewBoard(); });
  HL.$('#go').onclick = () => { if (sel.end === 'death') chooseDeath(); else airEpisode(); };
}
const epRow = x => `<div class="epline"><b class="num">E${x.n}</b><div><b>${esc(x.title)}</b><div class="tiny muted">${esc(x.a)}</div></div><span class="num">${x.viewers.toFixed(1)}M</span><span class="pill ${x.critic >= 80 ? 'good' : x.critic < 55 ? 'bad' : ''}">${x.critic}</span></div>`;
function chooseDeath() {
  HL.modal({ title: 'Who dies?', body: '<p>The actor leaves the show. Fans of a famous actor may be angry.</p>', choices: S.cast.map((c, i) => ({ t: `${c.char}`, sub: `${c.name} · fame ${c.fame}`, fn: () => { sel.dead = i; airEpisode(); } })).concat([{ t: 'Never mind', btn: true, cls: 'ghost', fn: () => { sel.end = null; viewBoard(); } }]) });
}
function airEpisode() {
  const g = gen(), n = netOf(), A = parse(S.dealtA[sel.a]), B = parse(S.dealtB[sel.b]), END = ENDINGS.find(x => x.id === sel.end);
  const ex = sel.extras.map(id => EXTRAS.find(x => x.id === id));
  const W = avg(S.writers.map(w => w.skill + (w.spec === S.show.genre ? 6 : 0)));
  const Cs = avg(S.cast.map(c => c.skill * (c.mor / 100 * .3 + .7)));
  const focus = S.cast[sel.focus];
  let q = W * .38 + Cs * .32 + S.chem * .12 + 12 + HL.sum(ex.map(x => x.q || 0)) + END.q + (A.arc === B.arc ? -3 : 2) + int(-6, 6);
  if (focus.skill > 82) q += 2;
  if (END.risky) q += chance(.5) ? 6 : -7;
  if (S.ep === S.order - 1) q += 3;
  if (S.lastArc === A.arc) q -= 4; S.lastArc = A.arc;
  q = clamp(Math.round(q), 20, 99);
  const critic = clamp(Math.round(q + END.cr + HL.sum(ex.map(x => x.cr || 0)) + (n.critic - .4) * 10 + int(-5, 5)), 15, 99);
  S.arcs[A.arc] = (S.arcs[A.arc] || 0) + 2; S.arcs[B.arc] = (S.arcs[B.arc] || 0) + 1;
  const starPower = avg(S.cast.map(c => c.fame)) / 100;
  let viewers = n.reach * (0.45 + starPower * .55) * (0.55 + q / 110) * (1 + S.momentum) * (1 + Math.min(S.fans / 12e6, .6)) * (1 - Math.max(0, S.season - 3) * .07 * (q < 80 ? 1 : .45)) * (1 + HL.sum(ex.map(x => x.view || 0)));
  if (S.season > 1) viewers *= 1 + Math.min(.6, S.history.length * .04) * (S.history[S.history.length - 1].critic > 75 ? 1 : .3);
  viewers = Math.max(.2, viewers * HL.rand(.9, 1.1));
  let buzz = clamp(Math.round(q * .45 + END.buzz + HL.sum(ex.map(x => x.buzz || 0)) + (A.arc === 'romance' ? 5 : 0) + (A.arc === 'mystery' ? 4 : 0) + int(-5, 8)), 5, 100);
  const cost = S.bud * .8 + castCost() + HL.sum(ex.map(x => x.cost)) + (END.cost || 0);
  S.spent += cost; S.money += S.bud * .03;
  const prevFans = S.fans; S.fans = Math.round(S.fans + viewers * 1e6 * .012 * (buzz / 50) + (q - 60) * 900);
  if (S.fans < 1000) S.fans = 1000;
  S.cast.forEach((c, i) => { c.eps++; if (i === sel.focus) { c.spot++; c.mor = clamp(c.mor + 6 + (ex.some(x => x.id === 'rehearse') ? 4 : 0), 0, 100); c.fame = clamp(c.fame + (q > 75 ? 2 : 1) + (c.unknown ? 2 : 0), 0, 99); } else { c.mor = clamp(c.mor - 1 + (ex.some(x => x.id === 'rehearse') ? 3 : 0), 0, 100); if (q > 80) c.fame = clamp(c.fame + 1, 0, 99); } });
  let deathNote = '';
  if (END.id === 'death' && sel.dead != null) {
    const d = S.cast[sel.dead]; const angry = d.fame > 70 && chance(.55);
    deathNote = `${d.char} (${d.name}) was killed off.${angry ? ' Fans of ' + d.name + ' are furious.' : ''}`; if (angry) { S.fans = Math.round(S.fans * .93); buzz = clamp(buzz + 10, 0, 100); }
    S.departed = (S.departed || []).concat([{ name: d.name, char: d.char, season: S.season }]); S.cast.splice(sel.dead, 1);
  }
  const title = S.ep === 0 && S.season === 1 ? 'Pilot' : (S.nextTitle || pick(EPT));
  const epObj = { n: S.ep + 1, title, a: A.t, b: B.t, end: END.t, q, critic, viewers: +viewers.toFixed(2), buzz, focus: focus.char };
  S.eps.push(epObj); S.momentum = clamp(END.next + (buzz - 50) / 400, -.1, .3);
  S.buzzAvg = Math.round(S.buzzAvg * .7 + buzz * .3);
  makePosts(epObj, focus, deathNote);
  S.nextTitle = null; sel = {}; S.dealtA = sample(g.a, 3); S.dealtB = sample(g.b, 3);
  HL.sfx(q >= 75 ? 'cheer' : q >= 55 ? 'good' : 'bad');
  const fanDelta = S.fans - prevFans;
  HL.modal({
    title: `“${esc(title)}” aired`, close: false,
    body: `<div class="grid3" style="margin:8px 0">
      <div class="card" style="margin:0"><div class="eyebrow">Viewers</div><div class="big">${viewers.toFixed(1)}M</div></div>
      <div class="card" style="margin:0"><div class="eyebrow">Critics</div><div class="big ${critic >= 80 ? 'good' : critic < 55 ? 'bad' : ''}">${critic}</div></div>
      <div class="card" style="margin:0"><div class="eyebrow">Buzz</div><div class="big">${buzz}</div></div></div>
      <p class="small">${quote(critic)}</p>
      <p class="small muted">${fanDelta >= 0 ? '+' : ''}${num(fanDelta)} fans. ${deathNote}</p>
      <div>${S.feed.slice(0, 3).map(postHTML).join('')}</div>`,
    choices: [{ t: 'Next', btn: true, cls: 'primary', fn: afterEpisode }]
  });
}
function quote(c) {
  const outlet = pick(['Variety', 'The Hollywood Reporter', 'Vulture', 'IndieWire', 'Rolling Stone', 'The A.V. Club', 'Collider']);
  const t = c >= 88 ? pick(['the best hour of TV this year', 'a jaw-dropper', 'television at its absolute peak']) : c >= 75 ? pick(['gripping and confident', 'the cast is on fire', 'a show that knows exactly what it is']) : c >= 60 ? pick(['uneven but watchable', 'a few great scenes in a so-so hour', 'treading water']) : pick(['a misfire', 'hard to sit through', 'the writers have lost the plot']);
  return `<b>${outlet}:</b> “${S.show.title} is ${t}.”`;
}
function makePosts(ep, focus, death) {
  const t = S.show.title.replace(/\s+/g, '');
  const lines = [
    ep.q >= 75 ? `I was NOT ready for that ending. #${t}` : `ok that episode was a bit slow #${t}`,
    `${focus.name} as ${focus.char.split(' ')[0]}... give them every award`,
    ep.buzz > 60 ? `theory: nothing in "${ep.title}" was an accident` : `still watching ${S.show.title} for the cast honestly`,
    `"${ep.a}" ${ep.q > 70 ? 'was everything' : 'could have been so much better'}`,
    S.arcs.romance > 5 ? `I need ${S.cast[0] ? S.cast[0].char.split(' ')[0] : 'them'} and ${S.cast[2] ? S.cast[2].char.split(' ')[0] : 'them'} to kiss already` : `the B plot about ${ep.b.toLowerCase()} lives in my head`,
    death ? `I can't believe they killed ${death.split(' (')[0]}. I'm done. (I'm not done)` : `${S.netObj.name} better renew this`
  ];
  sample(lines, 3).forEach(l => S.feed.unshift({ who: pick(HANDLES), txt: l, likes: Math.round(ep.buzz * HL.rand(20, 400)), ep: `S${S.season}E${ep.n}` }));
  S.feed = S.feed.slice(0, 60);
}
const postHTML = p => `<div class="post"><div class="who">@${esc(p.who)} <span>· ${esc(p.ep || '')}</span></div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${num(p.likes)}</div></div>`;

// ------------------------------------------------------------------ events between episodes
function afterEpisode() {
  S.ep++;
  if (S.ep >= S.order || S.cast.length === 0) { save(); return endSeason(); }
  const evs = [];
  if (chance(.42)) evs.push(randomEvent());
  if (S.cast.some(c => c.mor < 35) && chance(.5)) evs.push(unhappyEvent());
  save(); render();
  HL.queue(evs.filter(Boolean));
}
function randomEvent() {
  const n = netOf();
  const pool = [
    next => { const note = pick(NOTES_NET); HL.modal({ title: 'Network notes', body: `<p>${n.name} ${note}.</p>`, close: false, choices: [{ t: 'Do what they ask', sub: 'Relationship up, quality down a little', fn: () => { S.netRel = clamp(S.netRel + 8, 0, 100); S.writers.forEach(w => w.mor -= 4); next(); } }, { t: 'Push back', sub: 'Protect the show, risk the relationship', fn: () => { S.netRel = clamp(S.netRel - 10, 0, 100); S.rep = clamp(S.rep + 2, 0, 100); next(); } }, { t: 'Say yes and quietly ignore it', sub: 'Works until they notice', fn: () => { if (chance(.5)) { S.netRel -= 15; HL.toast('They noticed.', 'bad'); } else HL.toast('Nobody noticed.', 'good'); next(); } }] }); },
    next => { const w = pick(S.writers); if (!w) return next(); HL.modal({ title: `${w.name} wants their own show`, body: `<p>Your best writer has a pilot of their own and a meeting at another network.</p>`, close: false, choices: [{ t: 'Give them a raise to stay', sub: money(w.sal * 6), fn: () => { S.money -= w.sal * 6; w.mor = 85; next(); } }, { t: 'Let them go with your blessing', sub: 'Reputation up, but you lose them', fn: () => { S.writers = S.writers.filter(x => x !== w); S.writers.push(makeWriters(1)[0]); S.rep = clamp(S.rep + 4, 0, 100); HL.toast('A new staff writer joined the room'); next(); } }] }); },
    next => { HL.modal({ title: 'An episode leaked', body: '<p>A rough cut of next week\'s episode is all over social media.</p>', close: false, choices: [{ t: 'Lean in and post a teaser', sub: 'Buzz up, network annoyed', fn: () => { S.momentum += .06; S.netRel -= 6; next(); } }, { t: 'Ask fans not to share spoilers', sub: 'Fans respect it', fn: () => { S.fans = Math.round(S.fans * 1.02); next(); } }] }); },
    next => { const c = pick(S.cast); HL.modal({ title: 'A meme is born', body: `<p>A clip of ${esc(c.name)} as ${esc(c.char)} is the most shared video online today.</p>`, choices: [{ t: 'Amazing', btn: true, cls: 'primary', fn: () => { c.fame = clamp(c.fame + 4, 0, 99); S.momentum += .08; S.fans = Math.round(S.fans * 1.05); next(); } }] }); },
    next => { const c = pick(S.cast); HL.modal({ title: `${esc(c.name)} wants a script change`, body: `<p>They think ${esc(c.char)} would never say this week's big line.</p>`, close: false, choices: [{ t: 'Rewrite the scene', sub: 'They\'re happy, writers less so', fn: () => { c.mor = clamp(c.mor + 12, 0, 100); S.writers.forEach(w => w.mor -= 3); next(); } }, { t: 'Keep the line', sub: 'Writers are happy, the actor is not', fn: () => { c.mor = clamp(c.mor - 12, 0, 100); next(); } }] }); },
    next => { HL.modal({ title: 'Ship name trending', body: `<p>Fans have named a couple on the show and it is trending worldwide.</p>`, choices: [{ t: 'Give the fans a romance arc', btn: true, cls: 'primary', fn: () => { S.arcs.romance += 3; S.fans = Math.round(S.fans * 1.04); next(); } }, { t: 'Keep them guessing', btn: true, fn: () => { S.momentum += .05; next(); } }] }); },
    next => { HL.modal({ title: 'Over budget', body: `<p>The last shoot ran two days long.</p>`, choices: [{ t: 'Pay for it', btn: true, cls: 'primary', fn: () => { S.spent += S.bud * .2; next(); } }] }); },
    next => { const c = pick(S.cast); HL.modal({ title: `${esc(c.name)} is on a late-night show`, body: '<p>They tell a funny story about the set. Good publicity.</p>', choices: [{ t: 'Nice', btn: true, cls: 'primary', fn: () => { S.fans = Math.round(S.fans * 1.03); c.mor = clamp(c.mor + 3, 0, 100); next(); } }] }); }
  ];
  return pick(pool);
}
function unhappyEvent() {
  const c = S.cast.slice().sort((a, b) => a.mor - b.mor)[0];
  return next => HL.modal({ title: `${esc(c.name)} is unhappy`, body: `<p>Not enough screen time, they say. Their agent is calling.</p>`, close: false, choices: [{ t: 'Promise them the next spotlight', sub: 'Morale up now', fn: () => { c.mor += 15; next(); } }, { t: 'Pay a bonus', sub: money(c.sal * 2), fn: () => { S.money -= c.sal * 2; c.mor += 20; next(); } }, { t: 'Tell the agent it\'s an ensemble show', sub: 'Risky', fn: () => { c.mor -= 5; next(); } }] });
}

// ------------------------------------------------------------------ season end
function endSeason() {
  const vs = S.eps.map(e => e.viewers), cr = S.eps.map(e => e.critic);
  const av = avg(vs), ac = Math.round(avg(cr)), n = netOf();
  const over = S.spent - S.pool; if (over > 0) { S.money -= over; S.netRel -= 8; } else { S.money += -over * .25; }
  const prev = S.history.length ? S.history[S.history.length - 1].viewers : 0;
  const expect = Math.max(n.reach * .75, prev * .9) * (1 + (S.season - 1) * .02);
  const score = av / expect + (ac - 60) / 60 * n.critic + (S.netRel - 50) / 200 + (S.buzzAvg - 50) / 150;
  const renewed = S.show.format !== 'limited' && score > 1.02 + S.season * .015 && S.cast.length >= 2;
  const rec = { season: S.season, year: S.year, viewers: +av.toFixed(2), critic: ac, renewed, eps: S.eps.length, emmys: [] };
  S.history.push(rec);
  S.legacy = Math.round((S.legacy || 0) + av * 4 + ac * .6 + S.buzzAvg * .2);
  S.rep = clamp(S.rep + (ac - 60) / 5 + (renewed ? 3 : -2), 0, 100);
  S.money += Math.round(av * 1.2e5 * (renewed ? 1.2 : 1));
  const emmyRuns = () => emmys(rec, () => {
    if (S.show.format === 'limited') return finishShow('A perfect limited series. It ends exactly how you planned.');
    if (!renewed) return finishShow(`${n.name} cancelled ${S.show.title} after ${S.season} season${S.season > 1 ? 's' : ''}.`);
    if (S.season >= 10) return finishShow('Ten seasons. A television institution.');
    S.phase = 'offseason'; S.off = { done: {} }; save(); render();
  });
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'premiere', { title: S.show.title, sub: `Season ${S.season} finale`, year: S.year, cast: S.cast.map(c => c.look) }),
    title: `Season ${S.season} is over`, close: false,
    body: `<dl class="kv"><dt>Average viewers</dt><dd>${av.toFixed(1)}M</dd><dt>Average critic score</dt><dd>${ac}</dd><dt>Budget</dt><dd>${over > 0 ? `<span class="bad">${money(over)} over</span>` : `<span class="good">${money(-over)} under</span>`}</dd><dt>Fans</dt><dd>${num(S.fans)}</dd></dl>
      <hr class="sep"><h3>${S.show.format === 'limited' ? 'The limited series is complete.' : renewed ? `<span class="good">Renewed for season ${S.season + 1}!</span>` : '<span class="bad">The network is not renewing.</span>'}</h3>
      <p class="small muted">${renewed ? `${n.name} was happy with the numbers.` : S.show.format === 'limited' ? 'Time to see what the Emmy voters think.' : 'The numbers were not enough for ' + n.name + '.'}</p>`,
    choices: [{ t: 'Emmy nominations', btn: true, cls: 'primary', fn: emmyRuns }]
  });
}
function emmys(rec, done) {
  const g = gen(); const top = Math.max(...S.eps.map(e => e.critic)); const ac = rec.critic;
  const bias = S.show.format === 'limited' ? 6 : 0; const prestige = netOf().prestige / 10;
  const cats = [
    { t: `Outstanding ${S.show.format === 'limited' ? 'Limited Series' : g.emmy}`, p: (ac + bias + prestige - 72) / 25 },
    { t: 'Lead Actor or Actress', who: S.cast[0], p: S.cast[0] ? (S.cast[0].skill + ac / 3 - 95) / 25 : -1 },
    { t: 'Supporting Actor or Actress', who: S.cast.slice(1).sort((a, b) => b.skill - a.skill)[0], p: S.cast[1] ? (ac / 2 + 35 - 72) / 20 : -1 },
    { t: 'Writing', p: (top + avg(S.writers.map(w => w.skill)) / 4 + bias - 98) / 20 }
  ];
  const noms = cats.filter(c => chance(clamp(c.p + .15, 0, .95)));
  if (!noms.length) { HL.modal({ title: 'Emmy nominations', body: '<p>No nominations this year. Maybe next season.</p>', choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: done }] }); return; }
  const wins = noms.filter(c => chance(clamp(c.p * .7 + .12, .05, .7)));
  rec.emmys = wins.map(w => w.t); S.emmys += wins.length; S.legacy += wins.length * 15 + noms.length * 3;
  wins.forEach(w => { if (w.who) w.who.fame = clamp(w.who.fame + 6, 0, 99); });
  if (wins.length) HL.uni.news('showrunner', `${S.show.title} won ${wins.length} Emmy${wins.length > 1 ? 's' : ''}`);
  if (wins.length) HL.uni.ach('showrunner', 'emmy', 'Emmy winner (Showrunner)');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'awards', { title: 'THE EMMYS', act: wins.length ? 'cheer' : 'clap', cast: (wins.length && wins[0].who ? [wins[0].who.look] : []).concat(S.cast.map(c => c.look)).slice(0, 3), minCast: 3 }),
    title: wins.length ? `You won ${wins.length} Emmy${wins.length > 1 ? 's' : ''}!` : 'Nominated, but no wins', close: false,
    body: `<div class="list">${noms.map(c => `<div class="li"><div class="main"><b>${c.t}</b><span>${c.who ? esc(c.who.name) : esc(S.show.title)}</span></div>${wins.includes(c) ? '<span class="pill acc">WON</span>' : '<span class="pill">Nominated</span>'}</div>`).join('')}</div>`,
    choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: done }]
  });
  if (wins.length) HL.sfx('cheer');
}

// ------------------------------------------------------------------ offseason
function viewOffseason() {
  const o = S.off; const g = gen();
  S.cast.forEach(c => { if (c.contractChecked !== S.season) { c.contract--; c.contractChecked = S.season; } });
  const expiring = S.cast.filter(c => c.contract <= 0);
  const canSpin = S.season >= 2 && S.buzzAvg >= 55 && !o.done.spin && S.cast.length > 2;
  const missingRoles = g.roles.filter(r => !S.cast.some(c => c.role === r[0]));
  app.innerHTML = `<h1>Between seasons</h1><p class="muted">Season ${S.season + 1} is coming. Sort out contracts, the room and anything new before the table read.</p>
  <div class="card"><h3>Contracts</h3>${expiring.length ? expiring.map(c => { const ask = Math.round(c.sal * (1.25 + c.fame / 200) / 1e3) * 1e3; return `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)} · ${esc(c.char)}</b><span>Contract up. Asks ${money(ask)}/ep (now ${money(c.sal)}). Morale ${c.mor}.</span></div><div class="row"><button class="btn sm primary" data-renew="${S.cast.indexOf(c)}:${ask}">Renew</button><button class="btn sm ghost" data-let="${S.cast.indexOf(c)}">Let go</button></div></div>`; }).join('') : '<p class="small muted">Everyone is under contract.</p>'}</div>
  ${missingRoles.length ? `<div class="card"><h3>Open roles</h3><p class="small muted">${missingRoles.map(r => r[0]).join(', ')} ${missingRoles.length > 1 ? 'are' : 'is'} empty. A new face can freshen the show.</p><button class="btn sm" id="recast">Cast a new character</button></div>` : ''}
  <div class="card"><h3>Writers' room</h3>${S.writers.map((w, i) => `<div class="li">${HL.av(w.name)}<div class="main"><b>${esc(w.name)}</b><span>Skill ${w.skill} · Ego ${w.ego}</span></div><button class="btn sm ghost" data-fire="${i}">Replace</button></div>`).join('')}<p class="small muted">Writers cost ${money(HL.sum(S.writers.map(w => w.sal * 10)))} next season.</p></div>
  ${canSpin ? `<div class="card hl"><h3>Spin-off</h3><p class="small">The fans love this world. Give one character their own show. It pays every season and adds to your legacy.</p><div class="choices">${S.cast.map((c, i) => `<button class="choice" data-spin="${i}"><b>${esc(c.char)}: the spin-off</b><span>${esc(c.name)} leaves the main show to lead it</span></button>`).join('')}</div></div>` : ''}
  ${S.season >= 4 ? `<div class="card"><h3>End on your terms?</h3><p class="small muted">Announce next season as the final one. You get a planned finale bonus.</p><button class="btn sm" id="finalS" aria-pressed="${!!S.finalSeason}">${S.finalSeason ? 'Final season announced' : 'Announce the final season'}</button></div>` : ''}
  <button class="btn primary block" id="go" ${expiring.length ? 'disabled' : ''}>Start season ${S.season + 1}</button>`;
  HL.on(app, '[data-renew]', 'click', (e, b) => { const [i, ask] = b.dataset.renew.split(':').map(Number); const c = S.cast[i]; if (c.mor < 30 && chance(.5)) { HL.toast(`${c.name} wants out anyway.`, 'bad'); S.cast.splice(i, 1); } else { c.sal = ask; c.contract = 2; c.mor = clamp(c.mor + 10, 0, 100); HL.sfx('good'); } save(); viewOffseason(); });
  HL.on(app, '[data-let]', 'click', (e, b) => { const c = S.cast.splice(+b.dataset.let, 1)[0]; S.departed = (S.departed || []).concat([{ name: c.name, char: c.char, season: S.season }]); S.fans = Math.round(S.fans * (c.fame > 70 ? .95 : .99)); save(); viewOffseason(); });
  HL.on(app, '[data-fire]', 'click', (e, b) => { S.writers[+b.dataset.fire] = makeWriters(1)[0]; save(); viewOffseason(); });
  HL.on(app, '[data-spin]', 'click', (e, b) => { const c = S.cast.splice(+b.dataset.spin, 1)[0]; S.spinoffs = (S.spinoffs || []).concat([{ name: `${c.char.split(' ')[0]}`, actor: c.name, year: S.year + 1 }]); o.done.spin = true; S.legacy += 20; c.fame = clamp(c.fame + 8, 0, 99); HL.uni.news('showrunner', `${S.show.title} spin-off "${c.char.split(' ')[0]}" ordered, starring ${c.name}`); HL.uni.ach('showrunner', 'spinoff', 'Launched a spin-off'); HL.sfx('cheer'); save(); viewOffseason(); });
  const rc = HL.$('#recast'); if (rc) rc.onclick = () => {
    const r = missingRoles[0]; const opts = sample(ACTORS.filter(a => !S.cast.some(c => c.name === a.name)), 3).concat([unknownActor()]);
    HL.modal({ title: `Cast: ${r[0]}`, body: `<p class="small muted">${r[1]}</p>`, choices: opts.map(a => ({ t: a.name, sub: `Fame ${a.fame} · Acting ${a.skill} · ${money(a.sal)}/ep`, fn: () => { S.cast.push(Object.assign({}, a, { role: r[0], char: roleChar(a.g), mor: 80, contract: 3, look: look(a), eps: 0, spot: 0 })); S.chem = clamp(S.chem + int(-6, 8), 30, 98); save(); viewOffseason(); } })) });
  };
  const fs = HL.$('#finalS'); if (fs) fs.onclick = () => { S.finalSeason = !S.finalSeason; save(); viewOffseason(); };
  HL.$('#go').onclick = () => {
    S.season++; S.year++; const last = S.history[S.history.length - 1];
    S.budUp = last.viewers > netOf().reach * .9 && S.bud < netOf().reach * 4e6; if (S.budUp) S.bud = Math.round(S.bud * 1.1 / 1e5) * 1e5;
    S.money -= HL.sum(S.writers.map(w => w.sal * 10)); S.money += (S.spinoffs || []).length * 1.2e6;
    S.writers.forEach(w => { w.skill = clamp(w.skill + int(0, 3), 0, 99); w.mor = 70; });
    S.momentum = .05; startSeason();
  };
}

// ------------------------------------------------------------------ end of a show
function finishShow(why) {
  if (S.finalSeason) { S.legacy += 40; why = 'You ended it on your own terms with a planned final season. ' + why.replace(/^.*cancelled.*$/, ''); }
  const leg = S.legacy; const emm = HL.sum(S.history.map(h => h.emmys.length));
  const entry = { title: S.show.title, net: netOf().name, seasons: S.season, legacy: leg, emmys: emm, genre: G[S.show.genre].name, year: S.year };
  S.shows.push(entry);
  HL.uni.register('showrunner', {
    summary: `${S.player}: ${S.shows.length} show${S.shows.length > 1 ? 's' : ''}, ${S.emmys} Emmy${S.emmys === 1 ? '' : 's'}`,
    stats: { shows: S.shows.length, emmys: S.emmys },
    chars: S.cast.filter(c => c.unknown && c.fame >= 40).map(c => ({ name: c.name, role: `Breakout star of ${S.show.title}`, look: c.look, fame: c.fame })).concat([{ name: S.player, role: 'Showrunner', look: HL.uni.profile() ? HL.uni.profile().look : S3.randomLook(), fame: clamp(S.rep, 10, 99) }]),
    hof: [{ name: S.show.title, title: `${entry.seasons} season${entry.seasons > 1 ? 's' : ''} on ${entry.net}`, score: leg, look: S.cast[0] && S.cast[0].look }]
  });
  HL.uni.news('showrunner', `${S.show.title} ended after ${S.season} season${S.season > 1 ? 's' : ''}`);
  if (S.season >= 5) HL.uni.ach('showrunner', 'five', 'Five seasons of one show');
  if (S.season >= 10) HL.uni.ach('showrunner', 'ten', 'Ten seasons: a TV institution');
  S.phase = 'ended'; S.endWhy = why; save(); render();
}
function viewEnded() {
  const last = S.shows[S.shows.length - 1];
  app.innerHTML = `<div class="stage3d" id="est"></div><h1>${esc(last.title)}: the end</h1><p>${esc(S.endWhy)}</p>
  <div class="card"><dl class="kv"><dt>Seasons</dt><dd>${last.seasons}</dd><dt>Emmys</dt><dd>${last.emmys}</dd><dt>Legacy score</dt><dd>${last.legacy}</dd><dt>Spin-offs</dt><dd>${(S.spinoffs || []).length}</dd></dl></div>
  <div class="card"><h3>Season by season</h3><table class="tbl"><tr><th>Season</th><th class="r">Viewers</th><th class="r">Critics</th><th class="r">Emmys</th></tr>${S.history.map(h => `<tr><td>${h.season} (${h.year})</td><td class="r">${h.viewers.toFixed(1)}M</td><td class="r">${h.critic}</td><td class="r">${h.emmys.length}</td></tr>`).join('')}</table></div>
  <button class="btn primary block" id="again">Create your next show</button>
  <p class="small muted center" style="margin-top:8px">Your company keeps its money, reputation and Emmys.</p>`;
  S3.mount(HL.$('#est'), 'premiere', { title: last.title, sub: 'Series finale', year: S.year, cast: (S.cast || []).map(c => c.look) });
  HL.$('#again').onclick = () => { S.show = null; S.phase = 'create'; S.cast = []; S.history = []; S.eps = []; S.spinoffs = []; S.departed = []; S.legacy = 0; S.finalSeason = false; S.feed = []; S.fans = 0; S.year++; save(); render(); };
}

// ------------------------------------------------------------------ tabs
function viewCastTab() {
  app.innerHTML = `<h1>Cast & room</h1>
  <div class="card"><h3>Cast</h3>${S.cast.map(c => `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}${c.unknown ? ' <span class="pill">discovered</span>' : ''}</b><span>${esc(c.char)} · ${esc(c.role)} · ${money(c.sal)}/ep · contract ${c.contract} season${c.contract === 1 ? '' : 's'}</span>${HL.meter('Fame', c.fame)}${HL.meter('Morale', c.mor, 100, c.mor < 40 ? 'bad' : 'good')}</div></div>`).join('')}
  <p class="small muted">Chemistry ${S.chem}. Spotlight a character to raise their morale and fame.</p></div>
  <div class="card"><h3>Writers</h3>${S.writers.map(w => `<div class="li">${HL.av(w.name)}<div class="main"><b>${esc(w.name)}</b><span>Skill ${w.skill} · Ego ${w.ego} · ${G[w.spec].name}</span></div></div>`).join('')}</div>
  ${(S.departed || []).length ? `<div class="card"><h3>Gone but not forgotten</h3>${S.departed.map(d => `<div class="small">${esc(d.char)} (${esc(d.name)}), season ${d.season}</div>`).join('')}</div>` : ''}`;
}
function viewRatings() {
  const eps = S.eps; const mx = Math.max(1, ...eps.map(e => e.viewers));
  const pts = eps.map((e, i) => `${eps.length > 1 ? 10 + i * 280 / (eps.length - 1) : 150},${150 - e.viewers / mx * 120}`).join(' ');
  app.innerHTML = `<h1>Ratings</h1>
  <div class="card"><h3>Season ${S.season} viewers</h3>${eps.length ? `<svg class="chart" viewBox="0 0 300 170" preserveAspectRatio="none"><line x1="0" y1="150" x2="300" y2="150" stroke="var(--line)"/><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="3" vector-effect="non-scaling-stroke"/>${eps.map((e, i) => `<circle cx="${eps.length > 1 ? 10 + i * 280 / (eps.length - 1) : 150}" cy="${150 - e.viewers / mx * 120}" r="4" fill="var(--acc)"/>`).join('')}</svg><p class="small muted">Peak ${mx.toFixed(1)}M. Network target is about ${(netOf().reach * .75).toFixed(1)}M.</p>` : '<p class="muted">Air an episode to see ratings.</p>'}
  ${eps.slice().reverse().map(epRow).join('')}</div>
  <div class="card"><h3>Network mood</h3>${HL.meter(netOf().name + ' relationship', S.netRel, 100, S.netRel < 40 ? 'bad' : 'good')}${HL.meter('Buzz', S.buzzAvg, 100, 'blue')}</div>
  ${S.history.length ? `<div class="card"><h3>Past seasons</h3><table class="tbl"><tr><th>Season</th><th class="r">Viewers</th><th class="r">Critics</th><th class="r">Emmys</th></tr>${S.history.map(h => `<tr><td>${h.season}</td><td class="r">${h.viewers.toFixed(1)}M</td><td class="r">${h.critic}</td><td class="r">${h.emmys.length}</td></tr>`).join('')}</table></div>` : ''}`;
}
function viewFeed() {
  app.innerHTML = `<h1>Fan feed</h1><p class="muted">What people are saying about ${esc(S.show.title)}.</p><div class="card">${S.feed.length ? S.feed.map(postHTML).join('') : '<p class="muted">Quiet so far. Air the pilot.</p>'}</div>`;
}
function viewStudio() {
  app.innerHTML = `<h1>${esc(S.player)} Productions</h1>
  <div class="card"><dl class="kv"><dt>Bank</dt><dd>${money(S.money)}</dd><dt>Reputation</dt><dd>${Math.round(S.rep)}</dd><dt>Emmys won</dt><dd>${S.emmys}</dd><dt>Legacy (this show)</dt><dd>${S.legacy || 0}</dd><dt>Spin-offs</dt><dd>${(S.spinoffs || []).length}</dd></dl></div>
  ${(S.spinoffs || []).length ? `<div class="card"><h3>Spin-offs</h3>${S.spinoffs.map(s => `<div class="small">${esc(s.name)} starring ${esc(s.actor)} (${s.year})</div>`).join('')}</div>` : ''}
  <div class="card"><h3>Past shows</h3>${S.shows.length ? S.shows.map(s => `<div class="li"><div class="main"><b>${esc(s.title)}</b><span>${s.genre} · ${s.net} · ${s.seasons} season${s.seasons > 1 ? 's' : ''} · ${s.emmys} Emmys · legacy ${s.legacy}</span></div></div>`).join('') : '<p class="small muted">This is your first show.</p>'}</div>
  <button class="btn block" id="sv">Save now</button>`;
  HL.$('#sv').onclick = () => { save(); HL.toast('Saved', 'good'); };
}

window.__SR = { get S() { return S; } };
HL.version({ id: 'showrunner', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
