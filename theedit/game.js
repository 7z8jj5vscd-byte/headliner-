/* The Edit: produce a reality dating show. Cast it, plan the week, edit the episode, chase ratings,
   and decide how fair you want to be. Every contestant, show and storyline is made up. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: cast a dating show from audition tapes, plan dates and twists, edit every episode clip by clip with hero and villain edits, fan votes, dumpings, bombshells, a 3D finale, the reunion special and seasons that grow.']];
const { pick, int, chance, clamp, sample, shuffle, esc, num, money } = HL;
const SL = HL.slots('te-');

// ------------------------------------------------------------------ data
const FN = { F: ['Amber', 'Kaz', 'Tasha', 'Molly', 'Priya', 'Jess', 'Leah', 'Ekin', 'Mimi', 'Nia', 'Sophie', 'Carmen', 'Faye', 'Tia', 'Grace', 'Lola'], M: ['Jack', 'Davide', 'Tom', 'Zeke', 'Kem', 'Ollie', 'Andre', 'Ty', 'Luca', 'Ronnie', 'Sami', 'Finn', 'Marcel', 'Josh', 'Rafa', 'Callum'] };
const JOBS = ['Personal trainer', 'Nurse', 'Estate agent', 'Barber', 'Dental nurse', 'Model', 'Firefighter', 'Accountant', 'Hairdresser', 'Plumber', 'Influencer', 'Paramedic', 'Teacher', 'Bartender', 'Lawyer', 'Scaffolder', 'Make-up artist', 'Chef', 'DJ', 'Footballer'];
const TOWNS = ['Manchester', 'Essex', 'Glasgow', 'Leeds', 'Dublin', 'Cardiff', 'Brighton', 'Birmingham', 'Liverpool', 'London', 'Bristol', 'Newcastle', 'Belfast', 'Miami', 'Toronto'];
const TRAITS = { flirty: 'Flirty', loyal: 'Loyal', loud: 'Loud', shy: 'Shy', funny: 'Funny', competitive: 'Competitive', romantic: 'Romantic', sarcastic: 'Sarcastic', jealous: 'Jealous', chill: 'Chill' };
const QUOTES = { flirty: ['I\'m not here to make friends. Well, maybe one friend.', 'I can turn anyone\'s head. It\'s a gift and a curse.', 'My type? On paper, everyone.'], loyal: ['If I\'m in, I\'m all in.', 'I\'ve never cheated and I never will.', 'I want my person. One person.'], loud: ['You will hear me before you see me.', 'I don\'t have an inside voice.', 'If there\'s drama, I\'m probably in the middle of it.'], shy: ['I\'ve never really put myself out there.', 'My friends made me apply.', 'I get nervous just ordering coffee.'], funny: ['My ex said I never take anything seriously. Anyway.', 'I will make you laugh on the first date. Guaranteed.', 'Life\'s too short not to be the clown.'], competitive: ['I came to win, babe.', 'Second place is just the first loser.', 'I treat dating like a sport.'], romantic: ['I want the fairy tale. The whole thing.', 'I still write love letters.', 'I fall hard and I fall fast.'], sarcastic: ['Oh I\'m so excited. Can\'t you tell?', 'Love? Never heard of her.', 'I\'m here for the free holiday, mostly.'], jealous: ['If you look at my partner, we have a problem.', 'I\'m not jealous, I\'m just paying attention.', 'Trust is earned. Slowly.'], chill: ['Whatever happens, happens.', 'I\'m just vibing, honestly.', 'Nothing really stresses me out.'] };
const ACTS = [
  { id: 'date', t: 'Beach dates', sub: 'Romance for the couples', rom: 3, well: 2 },
  { id: 'lie', t: 'Lie detector', sub: 'Secrets and arguments', drama: 4, reveal: true },
  { id: 'quiz', t: 'Couples quiz', sub: 'Who really knows their partner?', hum: 2, drama: 1 },
  { id: 'talent', t: 'Talent show', sub: 'Comedy gold', hum: 4 },
  { id: 'spa', t: 'Spa day', sub: 'Rest and heart-to-hearts', well: 8, sinc: 2 },
  { id: 'text', t: 'Text bomb', sub: 'A message the villa wasn\'t ready for', drama: 3, reveal: true },
  { id: 'family', t: 'Videos from home', sub: 'Tears and sincerity', sinc: 4, well: 3 },
  { id: 'challenge', t: 'Messy challenge', sub: 'Slime, kisses and chaos', hum: 3, rom: 2 },
  { id: 'party', t: 'Villa party', sub: 'Everybody mingles', rom: 2, drama: 2 }
];
const TWISTS = [
  { id: 'none', t: 'No twist', sub: 'Let the week breathe' },
  { id: 'bomb', t: 'Bombshell arrives', sub: 'A new face to turn heads' },
  { id: 'recouple', t: 'Recoupling', sub: 'Whoever is left single goes home' },
  { id: 'vote', t: 'Public vote', sub: 'The least popular islander is dumped' },
  { id: 'split', t: 'Villa split', sub: 'Half the cast goes to a second villa' },
  { id: 'movie', t: 'Movie night', sub: 'They see clips of each other' }
];
const FRAMES = [['hero', 'Hero'], ['neutral', 'Neutral'], ['comic', 'Comic'], ['villain', 'Villain']];
const HANDLES = ['villagossip', 'lovelagoonfan', 'couchislander', 'teamtasha_', 'realitycheckTV', 'shipitsunday', 'bombshellbetty', 'producerwatch'];

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'villa', ed = null;
const save = () => S && SL.save(slot, S, `${S.show} · series ${S.series} · ep ${S.ep}`);
const by = id => S.cast.find(c => c.id === id);
const inVilla = () => S.cast.filter(c => c.in);
const first = c => c.name;

function tape(g) {
  g = g || pick(['F', 'M']); const tr = sample(Object.keys(TRAITS), 2);
  const c = { id: HL.uid(), g, name: pick(FN[g]), age: int(21, 31), job: pick(JOBS), town: pick(TOWNS), traits: tr,
    quote: pick(QUOTES[tr[0]]), drama: int(10, 95), honesty: int(15, 95), charm: int(25, 95), fragile: int(10, 80), perc: 0, pop: 50, well: 75, partner: null, in: false, edits: { hero: 0, villain: 0, comic: 0, neutral: 0 }, apps: 0, frank: 0 };
  if (tr.includes('loud') || tr.includes('jealous')) c.drama = clamp(c.drama + 20, 0, 99);
  if (tr.includes('shy') || tr.includes('chill')) c.drama = clamp(c.drama - 20, 0, 99);
  if (tr.includes('loyal')) c.honesty = clamp(c.honesty + 20, 0, 99);
  c.look = S3.randomLook({ age: c.age, skin: pick(S3.SKINS), hair: g === 'F' ? pick(['long', 'waves', 'pony', 'bun', 'curly', 'bob']) : pick(['short', 'buzz', 'curly']), top: g === 'M' && chance(.5) ? 'tank' : 'tee', bottom: g === 'F' && chance(.5) ? 'skirt' : 'shorts', bottomColor: pick(['#f2f2f2', '#ff7a6b', '#39d0e6', '#ffd166', '#222']), topColor: pick(['#ff7a6b', '#39d0e6', '#ffd166', '#f2f2f2', '#b48cff', '#5fe0b0']) });
  return c;
}
function uniqueTapes(n) { const used = new Set(); const out = []; let k = 0; while (out.length < n && k++ < 200) { const t = tape(out.length % 2 ? 'M' : 'F'); if (used.has(t.name)) continue; used.add(t.name); out.push(t); } return out; }
function newGame(name, show) {
  S = { player: name, show: show || 'Love Lagoon', series: 1, ep: 0, eps: 8, money: 0, base: 2.4, fair: 70, net: 60, tapes: uniqueTapes(20), cast: [], aff: {}, phase: 'cast', history: [], seriesLog: [], feed: [], momentum: 0, alumni: [], picks: [] };
  HL.uni.register('theedit', { newRun: true, summary: `${name} is producing ${S.show}` });
}
const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const aff = (a, b) => S.aff[key(a, b)] || 0;
const addAff = (a, b, v) => { S.aff[key(a, b)] = clamp(aff(a, b) + v, -50, 100); };
function compat(a, b) { let v = int(5, 40); if (a.traits.includes('romantic') && b.traits.includes('romantic')) v += 15; if (a.traits.includes('funny') || b.traits.includes('funny')) v += 6; if (a.traits.includes('sarcastic') && b.traits.includes('shy')) v -= 8; v += (a.charm + b.charm) / 12; return v; }
function initAff() { const c = S.cast; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) S.aff[key(c[i].id, c[j].id)] = compat(c[i], c[j]); }
function couple() {
  // greedy pairing by affinity among those in the villa; the odd one out stays single
  const pool = inVilla().slice(); pool.forEach(c => c.partner = null);
  const pairs = []; for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) pairs.push([pool[i], pool[j], aff(pool[i].id, pool[j].id) + HL.rand(-6, 6)]);
  pairs.sort((x, y) => y[2] - x[2]);
  pairs.forEach(([a, b]) => { if (!a.partner && !b.partner) { a.partner = b.id; b.partner = a.id; } });
  return pool.filter(c => !c.partner);
}

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  const on = S && S.phase !== 'cast';
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !on); app.classList.toggle('notabs', !on);
  if (!S) return;
  HL.$('#hudT').textContent = S.show;
  HL.$('#hudS').textContent = `Series ${S.series} · ${S.phase === 'cast' ? 'casting' : 'episode ' + Math.min(S.ep + 1, S.eps) + ' of ' + S.eps} · ${inVilla().length || ''} ${S.phase === 'cast' ? '' : 'in the villa'}`;
  const last = S.history.filter(h => h.series === S.series).slice(-1)[0];
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${last ? last.viewers.toFixed(1) + 'M' : '-'}</b><span>Viewers</span></div><div class="st"><b class="${S.fair < 40 ? 'bad' : ''}">${Math.round(S.fair)}</b><span>Fairness</span></div>`;
  const tabs = [['villa', '🌴', 'Villa'], ['cast', '💘', 'Islanders'], ['edit', '🎬', 'Edit bay'], ['ratings', '📈', 'Ratings'], ['social', '📱', 'Socials']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}${id === 'edit' && S.phase === 'edit' ? '<span class="dot"></span>' : ''}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="teSave">Save now</button><button class="btn sm ghost" id="teQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'teSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'teQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() {
  hud(); if (!S) return title();
  if (S.phase === 'cast') return viewCasting();
  if (S.phase === 'over') return viewOver();
  ({ villa: viewVilla, cast: viewCast, edit: viewEdit, ratings: viewRatings, social: viewSocial })[tab]();
}

// ------------------------------------------------------------------ title
let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>The Edit</h1><p class="muted">Produce a reality dating show. Cast it, plan the twists, cut every episode, and decide who the audience loves, who gets the villain edit and how fair you want to be.</p>
  <div class="stage3d" id="tst"></div>
  <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New show · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
  <p class="tiny muted">Every contestant, show and storyline is made up.</p><a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'villa', { cast: uniqueTapes(6).map(t => t.look), pair: true });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; const p = HL.uni.profile(); HL.modal({ title: 'New show', body: `<label class="f">Your name</label><input type="text" id="pn" maxlength="24" value="${esc(p && p.name || '')}"><label class="f">Show title</label><input type="text" id="sn" maxlength="24" value="Love Lagoon">`, choices: [{ t: 'Start casting', btn: true, cls: 'primary', fn: h => { newGame(h.el.querySelector('#pn').value.trim() || 'You', h.el.querySelector('#sn').value.trim() || 'Love Lagoon'); tStage.dispose(); save(); render(); } }], noFocus: true }); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = 'villa'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}

// ------------------------------------------------------------------ casting
function viewCasting() {
  const picked = S.picks;
  app.innerHTML = `<h1>Casting</h1><p class="muted">Watch the audition tapes and pick ten islanders. You see their traits and what they say. Their real drama level, honesty and fragility only show once they're in the villa. Unpicked tapes stay on standby as bombshells.</p>
  <div class="card">${S.tapes.map((t, i) => `<div class="li">${HL.av(t.name)}<div class="main"><b>${esc(t.name)}, ${t.age}</b><span>${esc(t.job)} from ${esc(t.town)} · ${t.traits.map(x => TRAITS[x]).join(', ')}</span><span><i>"${esc(t.quote)}"</i></span></div><button class="btn sm ${picked.includes(i) ? 'primary' : ''}" data-pick="${i}">${picked.includes(i) ? 'In' : 'Pick'}</button></div>`).join('')}</div>
  <div style="position:sticky;bottom:12px"><button class="btn primary block" id="go" ${picked.length === 10 ? '' : 'disabled'}>Open the villa (${picked.length}/10)</button></div>`;
  HL.on(app, '[data-pick]', 'click', (e, b) => { const i = +b.dataset.pick; if (picked.includes(i)) S.picks = picked.filter(x => x !== i); else if (picked.length < 10) S.picks.push(i); const y = window.scrollY; viewCasting(); window.scrollTo(0, y); });
  HL.$('#go').onclick = () => {
    S.cast = S.picks.map(i => S.tapes[i]); S.reserve = S.tapes.filter((t, i) => !S.picks.includes(i));
    S.cast.forEach(c => { c.in = true; }); initAff(); couple(); S.phase = 'plan'; S.ep = 0; tab = 'villa'; S.plan = { acts: [], twist: 'none' };
    save(); render();
    HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'villa', { title: 'Day one', sub: 'The first coupling', cast: S.cast.map(c => c.look) }), title: 'The villa is open', body: `<p>${pairsText()}</p><p class="small muted">Plan the first week from the Villa tab.</p>`, choices: [{ t: 'Let\'s go', btn: true, cls: 'primary' }] });
  };
}
function pairsText() {
  const seen = new Set(); const out = [];
  inVilla().forEach(c => { if (seen.has(c.id)) return; seen.add(c.id); if (c.partner) { seen.add(c.partner); out.push(`${esc(c.name)} & ${esc(by(c.partner).name)}`); } else out.push(`${esc(c.name)} (single)`); });
  return out.join(' · ');
}

// ------------------------------------------------------------------ villa / plan
function viewVilla() {
  if (S.phase === 'edit') { tab = 'edit'; return viewEdit(); }
  const p = S.plan;
  const finale = S.ep === S.eps - 1;
  app.innerHTML = `<div class="stage3d" id="vst"></div>
  <h1>${finale ? 'Finale week' : `Plan episode ${S.ep + 1}`}</h1>
  <div class="card"><h3>Couples</h3>${couplesHTML()}</div>
  ${finale ? `<div class="card hl"><p>It's the final. The public votes for the winning couple. Choose two last activities, then cut the finale.</p></div>` : ''}
  <div class="card"><h3>Activities <span class="muted small">pick two</span></h3><div class="choices">${ACTS.map(a => `<button class="choice" data-act="${a.id}" aria-pressed="${p.acts.includes(a.id)}"><b>${a.t}</b><span>${a.sub}</span></button>`).join('')}</div></div>
  ${finale ? '' : `<div class="card"><h3>Twist</h3><div class="choices">${TWISTS.map(t => `<button class="choice" data-tw="${t.id}" aria-pressed="${p.twist === t.id}" ${t.id === 'bomb' && !(S.reserve || []).length ? 'disabled' : ''}><b>${t.t}</b><span>${t.sub}</span></button>`).join('')}</div>${S.ep >= 2 && inVilla().length > 6 && p.twist !== 'recouple' && p.twist !== 'vote' ? '<p class="small warn">The villa is crowded. The network expects a dumping soon.</p>' : ''}</div>`}
  <button class="btn primary block" id="go" ${p.acts.length === 2 ? '' : 'disabled'}>Film the week</button>`;
  S3.mount(HL.$('#vst'), 'villa', { title: S.show, sub: `Series ${S.series}, day ${S.ep * 4 + 1}`, cast: inVilla().map(c => c.look) });
  HL.on(app, '[data-act]', 'click', (e, b) => { const id = b.dataset.act; p.acts = p.acts.includes(id) ? p.acts.filter(x => x !== id) : p.acts.concat(id).slice(-2); const y = window.scrollY; viewVilla(); window.scrollTo(0, y); });
  HL.on(app, '[data-tw]', 'click', (e, b) => { p.twist = b.dataset.tw; const y = window.scrollY; viewVilla(); window.scrollTo(0, y); });
  HL.$('#go').onclick = filmWeek;
}
function couplesHTML() {
  const seen = new Set(); let h = '';
  inVilla().forEach(c => { if (seen.has(c.id)) return; seen.add(c.id); const p = c.partner && by(c.partner); if (p) seen.add(p.id);
    h += `<div class="couple">${HL.av(c.name, 32)}<b>${esc(c.name)}</b>${p ? `<span class="heart">♥</span>${HL.av(p.name, 32)}<b>${esc(p.name)}</b><span class="muted small" style="margin-left:auto">${aff(c.id, p.id) > 60 ? 'Strong' : aff(c.id, p.id) > 30 ? 'Getting there' : 'Rocky'}</span>` : '<span class="muted small" style="margin-left:auto">Single</span>'}</div>`; });
  return h;
}

// ------------------------------------------------------------------ filming: generate clips
function filmWeek() {
  const p = S.plan; const acts = p.acts.map(id => ACTS.find(a => a.id === id)); const tw = S.ep === S.eps - 1 ? TWISTS[0] : TWISTS.find(t => t.id === p.twist);
  const notes = [];
  if (tw.id === 'bomb' && S.reserve.length) { const b = S.reserve.shift(); b.in = true; b.bomb = true; S.cast.push(b); S.cast.forEach(c => { if (c !== b) S.aff[key(c.id, b.id)] = compat(c, b) + (b.charm > 70 ? 10 : 0); }); notes.push(`${b.name} walked in as the bombshell.`); }
  const V = inVilla();
  acts.forEach(a => V.forEach(c => { c.well = clamp(c.well + (a.well || 0) - 2, 0, 100); if (a.rom && c.partner) addAff(c.id, c.partner, a.rom * 2); }));
  const clips = []; const W = { flirt: 3, kiss: 2, argue: 2, heart: 2, prank: 1.5, betray: 1, cry: 1, confess: 1 };
  acts.forEach(a => { if (a.drama) { W.argue += a.drama * .6; W.betray += a.drama * .3; } if (a.rom) { W.flirt += a.rom; W.kiss += a.rom * .6; } if (a.hum) W.prank += a.hum; if (a.sinc) { W.heart += a.sinc; W.cry += a.sinc * .4; } if (a.reveal) W.confess += 2; });
  if (tw.id === 'split') { W.betray += 3; W.flirt += 2; }
  if (tw.id === 'movie') { W.argue += 3; W.confess += 2; }
  const types = Object.keys(W);
  for (let k = 0; k < 16 && clips.length < 9; k++) { const t = HL.weighted(types, x => W[x]); const c = makeClip(t, V, acts); if (c && !clips.some(x => x.txt === c.txt || (x.type === c.type && x.a === c.a && x.b === c.b))) clips.push(c); }
  S.ed = { clips, chosen: [], frames: {}, frank: [], tw: tw.id, notes, acts: p.acts };
  S.phase = 'edit'; tab = 'edit'; save(); render();
  HL.toast('The week is in the can. Time to edit.', 'good');
}
function makeClip(type, V, acts) {
  const w = (c, f) => Math.max(1, f(c));
  const any = () => pick(V);
  const coupled = V.filter(c => c.partner);
  let a, b, txt, d = 0, r = 0, h = 0, s = 0, sent = {};
  const actName = acts.length ? pick(acts).t.toLowerCase() : 'the villa';
  if (type === 'flirt' || type === 'kiss') {
    a = HL.weighted(V, c => w(c, x => x.charm + (x.traits.includes('flirty') ? 40 : 0)));
    const others = V.filter(c => c !== a); if (!others.length) return null;
    b = HL.weighted(others, c => w(c, x => aff(a.id, x.id) + 55));
    const cheat = a.partner && a.partner !== b.id; const k = type === 'kiss';
    if (cheat) { const p = by(a.partner); txt = k ? `${a.name} kisses ${b.name} during ${actName}, with ${p.name} metres away` : `${a.name} flirts with ${b.name} by the fire pit. ${p.name} is watching.`; d = k ? 8 : 5; r = 4; sent[a.id] = -2; sent[p.id] = 2; addAff(a.id, p.id, -12); addAff(a.id, b.id, 8); b.partner && (sent[b.id] = -1); }
    else { txt = k ? `${a.name} and ${b.name} share a kiss on the daybed` : `${a.name} and ${b.name} can't stop giggling on the terrace`; r = k ? 8 : 5; d = 1; sent[a.id] = 1; sent[b.id] = 1; addAff(a.id, b.id, k ? 10 : 6); }
  } else if (type === 'argue' || type === 'betray') {
    a = HL.weighted(V, c => w(c, x => x.drama + (x.traits.includes('jealous') || x.traits.includes('loud') ? 30 : 0)));
    const others = V.filter(c => c !== a); if (!others.length) return null; b = pick(others);
    if (type === 'betray' && a.partner && by(a.partner) && a.honesty < 55) { const p = by(a.partner); b = p; txt = `${a.name} is caught lying to ${p.name} about what happened on the terrace`; d = 9; sent[a.id] = -3; sent[p.id] = 3; addAff(a.id, p.id, -18); }
    else { txt = pick([`${a.name} and ${b.name} have a screaming row over a stolen sun lounger`, `${a.name} tells ${b.name} they're "fake" in front of everyone`, `${a.name} and ${b.name} fall out during ${actName}`, `${a.name} accuses ${b.name} of playing a game`]); d = 7; sent[a.id] = a.drama > 70 ? -2 : -1; sent[b.id] = 0; addAff(a.id, b.id, -10); }
  } else if (type === 'heart') {
    a = HL.weighted(V, c => w(c, x => 100 - x.drama)); b = a.partner ? by(a.partner) : pick(V.filter(c => c !== a)); if (!b) return null;
    txt = `${a.name} opens up to ${b.name} about ${pick(['their family', 'their last heartbreak', 'feeling like they don\'t belong', 'their dad'])}`; s = 7; r = 3; sent[a.id] = 2; sent[b.id] = 1; addAff(a.id, b.id, 8); a.well = clamp(a.well + 5, 0, 100);
  } else if (type === 'prank') {
    a = HL.weighted(V, c => w(c, x => (x.traits.includes('funny') ? 60 : 10) + (x.traits.includes('sarcastic') ? 30 : 0))); b = pick(V.filter(c => c !== a)); if (!b) return null;
    txt = pick([`${a.name} fills ${b.name}'s bed with inflatable flamingos`, `${a.name} does a perfect impression of the host and the villa loses it`, `${a.name} tries to make breakfast for everyone and sets off the smoke alarm`, `${a.name} and ${b.name} narrate the villa like a nature documentary`]); h = 8; sent[a.id] = 2; sent[b.id] = 1;
  } else if (type === 'cry') {
    a = HL.weighted(V, c => w(c, x => x.fragile + (100 - x.well))); txt = `${a.name} breaks down in the beach hut: "I don't know if I can do this"`; s = 6; d = 2; sent[a.id] = 2; a.well = clamp(a.well - 6, 0, 100);
  } else if (type === 'confess') {
    a = HL.weighted(V, c => w(c, x => 100 - x.honesty + 20)); const sec = pick(['still texting an ex before the show', 'only came on to get famous', 'already knew someone in the villa', 'has a secret crush on a different islander']);
    txt = `${a.name} admits to the group they ${sec}`; d = 7; s = 3; sent[a.id] = a.honesty > 50 ? 1 : -2;
  }
  return { id: HL.uid(), type, a: a.id, b: b ? b.id : null, txt, d, r, h, s, sent };
}

// ------------------------------------------------------------------ edit bay
function viewEdit() {
  if (S.phase !== 'edit') { app.innerHTML = `<h1>Edit bay</h1><p class="muted">Nothing to cut right now. Film the week from the Villa tab.</p>${S.lastCut ? `<div class="card"><h3>Last episode's cut</h3>${S.lastCut.map(t => `<div class="small">• ${esc(t)}</div>`).join('')}</div>` : ''}`; return; }
  const E = S.ed; const chosen = E.chosen.map(id => E.clips.find(c => c.id === id));
  const people = [...new Set(chosen.flatMap(c => [c.a, c.b]).filter(Boolean))].map(by).filter(Boolean);
  const mix = chosen.reduce((m, c) => ({ d: m.d + c.d, r: m.r + c.r, h: m.h + c.h, s: m.s + c.s }), { d: 0, r: 0, h: 0, s: 0 });
  app.innerHTML = `<h1>Edit episode ${S.ep + 1}</h1><p class="muted">Pick up to five clips in the order they air. Open strong and end on a cliffhanger. Then choose how each islander is framed.</p>
  ${E.notes.length ? `<p class="small acc">${E.notes.map(esc).join(' ')}</p>` : ''}
  <div class="card"><h3>Your cut</h3><div class="reel">${chosen.length ? chosen.map((c, i) => `<div class="chip"><b>${i + 1}.</b> ${esc(c.txt.slice(0, 60))}${c.txt.length > 60 ? '…' : ''}</div>`).join('') : '<span class="muted small">Tap clips below to add them.</span>'}</div>
    <div class="row small muted"><span>Drama ${mix.d}</span><span>Romance ${mix.r}</span><span>Comedy ${mix.h}</span><span>Heart ${mix.s}</span></div></div>
  <h3>Footage from the week</h3>
  ${E.clips.map(c => { const on = E.chosen.includes(c.id); const fr = E.frank.includes(c.id); return `<div class="clip ${on ? 'on' : ''}"><div><div>${esc(c.txt)}</div><div class="tags">${c.d ? `<span>drama ${c.d}</span>` : ''}${c.r ? `<span>romance ${c.r}</span>` : ''}${c.h ? `<span>comedy ${c.h}</span>` : ''}${c.s ? `<span>heart ${c.s}</span>` : ''}${fr ? '<span style="color:var(--bad)">frankenbite</span>' : ''}</div></div>
    <div style="display:grid;gap:4px"><button class="btn sm ${on ? 'primary' : ''}" data-clip="${c.id}">${on ? '#' + (E.chosen.indexOf(c.id) + 1) : 'Add'}</button>${on && c.d < 9 ? `<button class="btn sm ghost" data-frank="${c.id}" title="Splice the audio to make it juicier">${fr ? 'Undo' : 'Spice'}</button>` : ''}</div></div>`; }).join('')}
  ${people.length ? `<div class="card"><h3>Framing</h3><p class="small muted">Villain edits get ratings and hurt the islander. Framing someone against what they actually did costs fairness.</p>${people.map(p => { const f = E.frames[p.id] || 'neutral'; return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${esc(p.name)}</b> <span class="small muted">${p.traits.map(t => TRAITS[t]).join(', ')} · popularity ${Math.round(p.pop)}</span><div class="frame">${FRAMES.map(([id, t]) => `<button class="${id}" data-frame="${p.id}:${id}" aria-pressed="${f === id}">${t}</button>`).join('')}</div></div>`; }).join('')}</div>` : ''}
  <button class="btn primary block" id="air" ${chosen.length >= 3 ? '' : 'disabled'}>Air episode ${S.ep + 1}</button>`;
  const keepY = fn => (e, b) => { const y = window.scrollY; fn(b); viewEdit(); window.scrollTo(0, y); };
  HL.on(app, '[data-clip]', 'click', keepY(b => { const id = b.dataset.clip; if (E.chosen.includes(id)) { E.chosen = E.chosen.filter(x => x !== id); E.frank = E.frank.filter(x => x !== id); } else if (E.chosen.length < 5) E.chosen.push(id); }));
  HL.on(app, '[data-frank]', 'click', keepY(b => { const id = b.dataset.frank; E.frank = E.frank.includes(id) ? E.frank.filter(x => x !== id) : E.frank.concat(id); }));
  HL.on(app, '[data-frame]', 'click', keepY(b => { const [id, f] = b.dataset.frame.split(':'); E.frames[id] = f; }));
  HL.$('#air').onclick = airEpisode;
}
function airEpisode() {
  const E = S.ed; const chosen = E.chosen.map(id => E.clips.find(c => c.id === id));
  let d = 0, r = 0, h = 0, s = 0; let fairHit = 0;
  chosen.forEach((c, i) => {
    let cd = c.d + (E.frank.includes(c.id) ? 4 : 0);
    [c.a, c.b].filter(Boolean).forEach(id => { if (E.frames[id] === 'villain') cd += 2; });
    const wpos = i === 0 ? 1.2 : i === chosen.length - 1 ? 1.35 : 1;
    d += cd * wpos; r += c.r * wpos; h += (c.h + ([c.a, c.b].some(id => E.frames[id] === 'comic') ? 2 : 0)) * wpos; s += c.s * wpos;
    if (E.frank.includes(c.id)) { fairHit += 6; by(c.a).frank++; }
    Object.entries(c.sent).forEach(([id, v]) => { const p = by(id); if (!p) return; const f = E.frames[id] || 'neutral'; p.apps++;
      let dp = v * 6 + (f === 'hero' ? 8 : f === 'villain' ? -12 : f === 'comic' ? 4 : 0) + (E.frank.includes(c.id) && id === c.a ? -8 : 0);
      if (f === 'villain' && v > 0) fairHit += 5; if (f === 'hero' && v < -1) fairHit += 2;
      p.perc = clamp(p.perc + dp, -100, 100); if (f === 'villain') p.well = clamp(p.well - 6, 0, 100); });
  });
  Object.entries(E.frames).forEach(([id, f]) => { const p = by(id); if (p) p.edits[f]++; });
  // islanders who were not shown fade a little
  inVilla().forEach(p => { const shown = chosen.some(c => c.a === p.id || c.b === p.id); if (!shown) p.perc = clamp(p.perc - 2, -100, 100); p.pop = clamp(50 + p.perc / 2 + (p.partner && aff(p.id, p.partner) > 60 ? 6 : 0), 0, 100); });
  S.fair = clamp(S.fair - fairHit + 2, 0, 100);
  const total = d * .42 + r * .38 + h * .28 + s * .22;
  const variety = [d, r, h, s].filter(x => x > 3).length;
  const ent = total + variety * 3 + (E.tw === 'bomb' ? 6 : E.tw === 'recouple' || E.tw === 'vote' ? 8 : E.tw === 'split' ? 7 : E.tw === 'movie' ? 5 : 0);
  const lastClip = chosen[chosen.length - 1]; const cliff = lastClip.d >= 7 ? .08 : 0;
  let viewers = S.base * (0.55 + ent / 55) * (1 + S.momentum) * (S.ep === S.eps - 1 ? 1.35 : 1) * (S.fair < 30 ? .92 : 1) * HL.rand(.93, 1.07);
  viewers = Math.max(.3, viewers);
  S.momentum = clamp(S.momentum * .5 + cliff + (ent - 30) / 300, -.15, .35);
  S.net = clamp(S.net + (viewers - S.base) * 8 + (S.fair < 25 ? -6 : 0), 0, 100);
  const buzz = clamp(Math.round(ent * 1.3 + int(-8, 8)), 5, 100);
  const rec = { series: S.series, ep: S.ep + 1, viewers: +viewers.toFixed(2), buzz, d: Math.round(d), r: Math.round(r), h: Math.round(h), s: Math.round(s) };
  S.history.push(rec); S.lastCut = chosen.map(c => c.txt);
  makePosts(chosen, E);
  S.money += Math.round(viewers * 9e4);
  HL.sfx(viewers > S.base ? 'cheer' : 'good');
  const fav = inVilla().slice().sort((a, b) => b.pop - a.pop).slice(0, 3);
  HL.modal({
    title: `Episode ${S.ep + 1} aired`, close: false,
    body: `<div class="grid3" style="margin:8px 0"><div class="card" style="margin:0"><div class="eyebrow">Viewers</div><div class="big">${viewers.toFixed(1)}M</div></div><div class="card" style="margin:0"><div class="eyebrow">Buzz</div><div class="big">${buzz}</div></div><div class="card" style="margin:0"><div class="eyebrow">Fairness</div><div class="big ${S.fair < 40 ? 'bad' : ''}">${Math.round(S.fair)}</div></div></div>
      <p class="small"><b>Fan favourites:</b> ${fav.map(f => esc(f.name)).join(', ')}</p>${fairHit >= 10 ? '<p class="small bad">Viewers are starting to say the edit is unfair.</p>' : ''}
      <div>${S.feed.slice(0, 3).map(postHTML).join('')}</div>`,
    choices: [{ t: 'Next', btn: true, cls: 'primary', fn: () => afterAir(E) }]
  });
}
function makePosts(chosen, E) {
  const lines = [];
  chosen.forEach(c => { const a = by(c.a), b = c.b ? by(c.b) : null; const f = E.frames[c.a];
    if (c.type === 'kiss' || c.type === 'flirt') lines.push(c.sent[c.a] < 0 ? `${a.name} is SO shady omg` : `${a.name} and ${b.name} are my new obsession`);
    if (c.type === 'argue') lines.push(`${a.name} vs ${b.name} was better than the actual show`);
    if (c.type === 'prank') lines.push(`${a.name} is the funniest person to ever enter the villa`);
    if (c.type === 'heart' || c.type === 'cry') lines.push(`protect ${a.name} at all costs`);
    if (c.type === 'betray') lines.push(`${b ? b.name : 'they'} deserves so much better than ${a.name}`);
    if (c.type === 'confess') lines.push(`${a.name} really said that with their whole chest`);
    if (f === 'villain' && c.sent[c.a] > 0) lines.push(`is it just me or are the producers giving ${a.name} a villain edit??`);
  });
  if (E.frank.length) lines.push(`that audio sounded spliced... producers what are you doing`);
  sample(lines, Math.min(4, lines.length)).forEach(l => S.feed.unshift({ who: pick(HANDLES), txt: l, likes: int(200, 40000) }));
  S.feed = S.feed.slice(0, 60);
}
const postHTML = p => `<div class="post"><div class="who">@${esc(p.who)}</div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${num(p.likes)}</div></div>`;

// ------------------------------------------------------------------ after airing: twists, welfare, events
function afterAir(E) {
  const evs = [];
  const finale = S.ep === S.eps - 1;
  if (finale) { evs.push(next => finale_()); return HL.queue(evs); }
  if (E.tw === 'recouple') evs.push(next => { const single = couple(); const out = single.length ? single.slice().sort((a, b) => a.pop - b.pop)[0] : null; if (out) dump(out, 'was left single at the recoupling'); HL.modal({ stageHTML: S3.box(), stage: el => S3.mount(el, 'villa', { title: 'Recoupling', cast: inVilla().map(c => c.look) }), title: 'The recoupling', body: `<p>${pairsText()}</p>${out ? `<p><b>${esc(out.name)}</b> was left single and has been dumped from the island.</p>` : ''}`, close: false, choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }] }); });
  if (E.tw === 'vote') evs.push(next => { const out = inVilla().slice().sort((a, b) => a.pop - b.pop)[0]; const ex = out.partner && by(out.partner); dump(out, 'received the fewest public votes'); if (ex) ex.partner = null; HL.modal({ title: 'Public vote', body: `<p>The public voted, and <b>${esc(out.name)}</b> has been dumped.${ex ? ` ${esc(ex.name)} is now single.` : ''}</p>`, close: false, choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }] }); });
  if (E.tw === 'split') evs.push(next => { const pairs = inVilla().filter(c => c.partner && aff(c.id, c.partner) < 25); if (pairs.length) { const c = pick(pairs); const p = by(c.partner); c.partner = null; p.partner = null; HL.alert('The villa split broke a couple', `${esc(c.name)} and ${esc(p.name)} came back from the other villa no longer together.`, next); } else HL.alert('Everyone stayed loyal', 'All the couples survived the villa split.', next); });
  if (E.tw !== 'vote' && E.tw !== 'recouple' && S.ep >= 1 && inVilla().length > Math.max(4, 11 - S.ep)) evs.push(next => { const out = inVilla().slice().sort((a, b) => a.pop - b.pop)[0]; const ex = out.partner && by(out.partner); dump(out, 'was dumped by the other islanders'); HL.modal({ title: 'Surprise dumping', body: `<p>The villa is crowded. The islanders had to choose, and <b>${esc(out.name)}</b> is going home.${ex ? ` ${esc(ex.name)} is now single.` : ''}</p>`, close: false, choices: [{ t: 'Continue', btn: true, cls: 'primary', fn: next }] }); });
  // welfare
  inVilla().filter(c => c.well < 22).slice(0, 1).forEach(c => evs.push(next => HL.modal({ title: `${esc(c.name)} is struggling`, body: `<p>The welfare team says ${esc(c.name)} is not doing well after this week.</p>`, close: false, choices: [{ t: 'Pause filming for a welfare check', sub: 'Their wellbeing recovers, fairness up', fn: () => { c.well += 30; S.fair = clamp(S.fair + 6, 0, 100); next(); } }, { t: 'Keep filming', sub: 'Drama, but risky', fn: () => { if (chance(.45)) { dump(c, 'walked out of the villa'); S.fair = clamp(S.fair - 10, 0, 100); S.net -= 5; HL.toast(`${c.name} walked out. The press is asking questions.`, 'bad'); } next(); } }] })));
  if (S.fair < 30 && chance(.5)) evs.push(next => HL.modal({ title: 'Press backlash', body: '<p>A newspaper runs a story on how the show treats its islanders. Advertisers are nervous.</p>', close: false, choices: [{ t: 'Promise fairer edits', sub: 'Fairness up, less drama next week', fn: () => { S.fair = clamp(S.fair + 12, 0, 100); S.momentum -= .05; next(); } }, { t: 'Say nothing', sub: 'It might blow over', fn: () => { S.net -= 8; S.base *= .97; next(); } }] }));
  if (chance(.3)) evs.push(randomEvent());
  evs.push(next => { S.ep++; S.phase = 'plan'; S.plan = { acts: [], twist: 'none' }; S.ed = null; tab = 'villa'; inVilla().forEach(c => { if (c.partner && !by(c.partner).in) c.partner = null; }); save(); render(); next(); });
  HL.queue(evs);
}
function dump(c, why) { c.in = false; c.out = `${why} in episode ${S.ep + 1}`; if (c.partner && by(c.partner)) by(c.partner).partner = null; c.partner = null; S.alumni.push(c.name); }
function randomEvent() {
  const c = pick(inVilla());
  const pool = [
    next => HL.modal({ title: 'The network wants a bombshell', body: '<p>Ratings are fine, but they want "a big moment".</p>', close: false, choices: [{ t: 'Plan a twist next week', fn: () => { S.net += 4; next(); } }, { t: 'Trust the story', fn: () => { S.net -= 4; next(); } }] }),
    next => c ? HL.modal({ title: `${esc(c.name)}'s family made a statement`, body: '<p>They say the show is not showing the real person.</p>', close: false, choices: [{ t: 'Give them a hero edit next week', sub: 'Fairness up', fn: () => { c.perc += 6; S.fair = clamp(S.fair + 4, 0, 100); next(); } }, { t: 'Ignore it', fn: () => { S.fair -= 3; next(); } }] }) : next(),
    next => c ? HL.alert(`${esc(c.name)} is trending`, 'A clip of them has millions of views. Their popularity jumps.', () => { c.perc += 15; c.pop = clamp(c.pop + 8, 0, 100); next(); }) : next(),
    next => HL.alert('A brand wants in', 'A water-bottle brand pays for product placement.', () => { S.money += 50000; next(); })
  ];
  return pick(pool);
}

// ------------------------------------------------------------------ finale and reunion
function finale_() {
  const V = inVilla(); const seen = new Set(); const couples = [];
  V.forEach(c => { if (seen.has(c.id) || !c.partner) return; const p = by(c.partner); seen.add(c.id); seen.add(p.id); couples.push([c, p, c.pop + p.pop + aff(c.id, p.id) / 4 + HL.rand(-6, 6)]); });
  couples.sort((a, b) => b[2] - a[2]);
  const win = couples[0];
  const winText = win ? `${win[0].name} & ${win[1].name}` : (V[0] ? V[0].name : 'Nobody');
  if (win) { win[0].winner = win[1].winner = true; }
  const ser = S.history.filter(h => h.series === S.series); const avg = HL.avg(ser.map(h => h.viewers));
  const log = { series: S.series, winners: winText, avg: +avg.toFixed(2), fair: Math.round(S.fair), villain: worst('villain'), hero: worst('hero') };
  S.seriesLog.push(log);
  HL.uni.news('theedit', `${winText} won series ${S.series} of ${S.show}`);
  HL.uni.ach('theedit', 'finale', 'Produced a full series of a dating show');
  if (S.fair >= 70) HL.uni.ach('theedit', 'fair', 'A fair edit: finished a series with fairness 70+');
  HL.sfx('cheer');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'villa', { title: 'The final', sub: winText, cast: win ? [win[0].look, win[1].look].concat(V.filter(c => !c.winner).map(c => c.look)) : V.map(c => c.look), pair: true, act: 'clap' }),
    title: `${esc(winText)} win!`, close: false,
    body: `<p>${couples.map((c, i) => `${i + 1}. ${esc(c[0].name)} & ${esc(c[1].name)}`).join('<br>')}</p><p class="small muted">Series average ${avg.toFixed(1)}M viewers. Fairness ${Math.round(S.fair)}.</p>`,
    choices: [{ t: 'Produce the reunion special', btn: true, cls: 'primary', fn: reunion }]
  });
}
function worst(f) { const c = S.cast.slice().sort((a, b) => b.edits[f] - a.edits[f])[0]; return c && c.edits[f] ? c.name : '-'; }
function reunion() {
  const storylines = S.cast.filter(c => c.apps > 0).sort((a, b) => Math.abs(b.perc) - Math.abs(a.perc)).slice(0, 5);
  const picks = [];
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'studio', { title: 'The reunion', cast: storylines.slice(0, 3).map(c => c.look), minCast: 3 }),
    title: 'Reunion special', body: '<p>Pick two islanders to put in the hot seat.</p>', close: false,
    choices: storylines.map(c => ({ t: c.name, sub: `${c.in ? 'finalist' : esc(c.out)}${c.frank ? ' · was given spiced-up audio' : ''}`, keep: true, fn: h => {
      if (picks.includes(c)) return; picks.push(c); h.el.querySelectorAll('[data-i]').forEach(b => { if (b.querySelector('b').textContent === c.name) b.setAttribute('aria-pressed', 'true'); });
      if (picks.length === 2) { h.close(); let fairNote = ''; let bonus = 0;
        picks.forEach(p => { if (p.frank && chance(.6)) { S.fair = clamp(S.fair - 8, 0, 100); fairNote += `${p.name} called out the edit live on air. `; bonus += 4; } else bonus += Math.abs(p.perc) / 10; });
        const v = S.base * (0.8 + bonus / 20); S.money += Math.round(v * 9e4);
        HL.alert('The reunion aired', `${v.toFixed(1)}M viewers. ${esc(fairNote) || 'A calm, emotional night.'}`, endSeries); }
    } }))
  });
}
function endSeries() {
  const last = S.seriesLog[S.seriesLog.length - 1];
  const hit = last.avg >= S.base;
  S.base = +(S.base * (hit ? 1.12 : .95) * (S.fair < 30 ? .93 : 1)).toFixed(2);
  const stars = S.cast.filter(c => c.pop >= 65 || c.winner);
  HL.uni.register('theedit', { summary: `${S.player}: ${S.series} series of ${S.show}`, stats: { series: S.series },
    chars: stars.slice(0, 4).map(c => ({ name: c.name, role: `${c.winner ? 'Winner' : 'Fan favourite'}, ${S.show} series ${S.series}`, look: c.look, fame: Math.round(c.pop) })),
    hof: [{ name: `${S.show} series ${S.series}`, title: `Won by ${last.winners}`, score: Math.round(last.avg * 100 + last.fair), look: (S.cast.find(c => c.winner) || {}).look }] });
  if (S.net < 20) { S.phase = 'over'; S.overWhy = 'The network cancelled the show after the backlash.'; save(); return render(); }
  HL.modal({ title: `Series ${S.series} is a wrap`, body: `<dl class="kv"><dt>Winners</dt><dd>${esc(last.winners)}</dd><dt>Average viewers</dt><dd>${last.avg}M</dd><dt>Fairness</dt><dd>${last.fair}</dd><dt>Biggest villain edit</dt><dd>${esc(last.villain)}</dd></dl><p class="small muted">${hit ? 'A hit. The network raised your budget and expectations.' : 'Not a huge series. Next year needs to land.'} ${stars.length ? stars.map(s => esc(s.name)).join(', ') + ' left as influencers.' : ''}</p>`, close: false,
    choices: [{ t: `Cast series ${S.series + 1}`, btn: true, cls: 'primary', fn: () => { S.series++; S.ep = 0; S.cast = []; S.aff = {}; S.tapes = uniqueTapes(20); S.picks = []; S.fair = clamp(S.fair + 15, 0, 100); S.momentum = 0; S.phase = 'cast'; save(); render(); } }] });
}
function viewOver() {
  app.innerHTML = `<h1>Cancelled</h1><p>${esc(S.overWhy)}</p><div class="card">${S.seriesLog.map(l => `<div class="small">Series ${l.series}: won by ${esc(l.winners)}, ${l.avg}M viewers, fairness ${l.fair}</div>`).join('')}</div><button class="btn primary block" id="again">Pitch a new show</button>`;
  HL.$('#again').onclick = () => { S.show = pick(['Island of Hearts', 'Paradise Found', 'Second Chance Villa', 'Love in the Sun']); S.series = 1; S.base = 2.2; S.net = 60; S.fair = 70; S.ep = 0; S.cast = []; S.aff = {}; S.tapes = uniqueTapes(20); S.picks = []; S.phase = 'cast'; save(); render(); };
}

// ------------------------------------------------------------------ other tabs
function viewCast() {
  const all = S.cast.slice().sort((a, b) => (b.in - a.in) || (b.pop - a.pop));
  app.innerHTML = `<h1>Islanders</h1><div class="card">${all.map(c => `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}, ${c.age}${c.bomb ? ' <span class="pill acc">bombshell</span>' : ''}${c.in ? '' : ' <span class="pill">dumped</span>'}</b><span>${esc(c.job)} · ${c.traits.map(t => TRAITS[t]).join(', ')}${c.partner && by(c.partner) ? ' · with ' + esc(by(c.partner).name) : ''}${c.out ? ' · ' + esc(c.out) : ''}</span>${c.in ? HL.meter('Popularity', c.pop, 100, 'blue') + HL.meter('Wellbeing', c.well, 100, c.well < 30 ? 'bad' : 'good') : ''}<span class="tiny">Edits: ${c.edits.hero} hero, ${c.edits.villain} villain, ${c.edits.comic} comic</span></div></div>`).join('')}</div>`;
}
function viewRatings() {
  const ser = S.history.filter(h => h.series === S.series); const mx = Math.max(S.base * 1.5, ...ser.map(h => h.viewers));
  app.innerHTML = `<h1>Ratings</h1><div class="card"><h3>Series ${S.series}</h3>${ser.length ? ser.map(h => `<div class="meter"><div class="top"><span>Episode ${h.ep}</span><b>${h.viewers.toFixed(1)}M · buzz ${h.buzz}</b></div><div class="tr"><div class="fl" style="width:${h.viewers / mx * 100}%"></div></div></div>`).join('') : '<p class="muted">No episodes yet.</p>'}<p class="small muted">Network expects about ${S.base.toFixed(1)}M.</p></div>
  <div class="card">${HL.meter('Network mood', S.net, 100, S.net < 35 ? 'bad' : 'good')}${HL.meter('Fairness', S.fair, 100, S.fair < 40 ? 'bad' : 'good')}<p class="small muted">Money earned so far: ${money(S.money)}</p></div>
  ${S.seriesLog.length ? `<div class="card"><h3>Past series</h3>${S.seriesLog.map(l => `<div class="small">Series ${l.series}: ${esc(l.winners)} · ${l.avg}M · fairness ${l.fair}</div>`).join('')}</div>` : ''}`;
}
function viewSocial() { app.innerHTML = `<h1>Socials</h1><div class="card">${S.feed.length ? S.feed.map(postHTML).join('') : '<p class="muted">Nobody is talking yet.</p>'}</div>`; }

window.__TE = { get S() { return S; } };
HL.version({ id: 'theedit', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
