/* Red Carpet: a celebrity stylist career through the real awards calendar.
   Real stars, fashion houses and events appear by name; every look, review and storyline is invented. */
(function () {
const VERSION = '1.0.0';
const NOTES = [['1.0.0', 'First release: style clients week by week through the awards calendar in a 3D fitting room, borrow from fashion houses, chase trends and Met Gala themes, walk the carpet, top the Best Dressed lists and launch your own label.']];
const { pick, int, chance, clamp, sample, esc, num, money } = HL;
const SL = HL.slots('rc-');

// ------------------------------------------------------------------ data
const TAGS = { classic: 'Classic', romantic: 'Romantic', glam: 'Glam', edgy: 'Edgy', minimal: 'Minimal', avant: 'Avant-garde', sporty: 'Sporty' };
const SIL = [
  { id: 'gown', t: 'Ball gown', formal: 3, tags: ['romantic', 'glam', 'classic'], look: { bottom: 'gown' } },
  { id: 'column', t: 'Column gown', formal: 3, tags: ['minimal', 'classic'], look: { bottom: 'gown' } },
  { id: 'couture', t: 'Sculptural couture', formal: 3, tags: ['avant', 'glam'], risk: .28, look: { bottom: 'gown', hat: null } },
  { id: 'sheer', t: 'Naked dress', formal: 2, tags: ['edgy', 'glam'], risk: .22, look: { bottom: 'gown' } },
  { id: 'mini', t: 'Mini dress', formal: 1, tags: ['edgy', 'glam', 'sporty'], look: { bottom: 'dress' } },
  { id: 'suit', t: 'Tailored suit', formal: 2, tags: ['minimal', 'classic', 'edgy'], look: { top: 'suit', bottom: 'pants' } },
  { id: 'tux', t: 'Tuxedo', formal: 3, tags: ['classic', 'edgy'], look: { top: 'tux', bottom: 'pants' } },
  { id: 'jump', t: 'Jumpsuit', formal: 1, tags: ['sporty', 'minimal', 'edgy'], look: { top: 'tee', bottom: 'pants' } }
];
const DET = [
  { id: 'sequins', t: 'Sequins', tags: ['glam'], shine: true }, { id: 'crystals', t: 'Crystals', tags: ['glam', 'classic'], shine: true },
  { id: 'feathers', t: 'Feathers', tags: ['avant', 'romantic'], risk: .1 }, { id: 'velvet', t: 'Velvet', tags: ['classic'] },
  { id: 'satin', t: 'Satin', tags: ['minimal', 'classic'] }, { id: 'lace', t: 'Lace', tags: ['romantic'] },
  { id: 'florals', t: '3D florals', tags: ['romantic', 'avant'] }, { id: 'leather', t: 'Leather', tags: ['edgy'] },
  { id: 'cutouts', t: 'Cut-outs', tags: ['edgy', 'glam'], risk: .1 }, { id: 'denim', t: 'Denim', tags: ['sporty', 'edgy'] }
];
const COL = [['black', 'Black', '#121214'], ['white', 'White', '#f4f1ea'], ['red', 'Red', '#c3172b'], ['blush', 'Blush', '#f0b6c4'], ['gold', 'Gold', '#d9b25a'], ['silver', 'Silver', '#c7cbd2'], ['emerald', 'Emerald', '#11795a'], ['cobalt', 'Cobalt', '#2147c9'], ['lilac', 'Lilac', '#b49be0'], ['chartreuse', 'Chartreuse', '#c6dc3a']];
const JEW = [{ id: 'none', t: 'Bare', cost: 0, v: 0 }, { id: 'simple', t: 'Simple studs', cost: 0, v: 1 }, { id: 'statement', t: 'Statement necklace', cost: 4000, v: 3 }, { id: 'heirloom', t: 'Heirloom diamonds', cost: 15000, v: 6 }];
const HAIR = [['long', 'Hollywood waves'], ['bun', 'Sleek updo'], ['bob', 'Glossy bob'], ['curly', 'Big curls'], ['pony', 'Snatched pony'], ['short', 'Slicked back']];
const HOUSES = [
  { id: 'valentino', t: 'Valentino', tags: ['romantic', 'classic'], prestige: 92, need: 25 }, { id: 'versace', t: 'Versace', tags: ['glam', 'edgy'], prestige: 85, need: 15 },
  { id: 'schiap', t: 'Schiaparelli', tags: ['avant', 'glam'], prestige: 94, need: 40 }, { id: 'dior', t: 'Dior', tags: ['classic', 'romantic'], prestige: 95, need: 35 },
  { id: 'chanel', t: 'Chanel', tags: ['classic', 'minimal'], prestige: 95, need: 40 }, { id: 'gucci', t: 'Gucci', tags: ['edgy', 'glam'], prestige: 86, need: 15 },
  { id: 'prada', t: 'Prada', tags: ['minimal', 'edgy'], prestige: 90, need: 25 }, { id: 'loewe', t: 'Loewe', tags: ['avant', 'minimal'], prestige: 88, need: 20 },
  { id: 'balenciaga', t: 'Balenciaga', tags: ['edgy', 'avant'], prestige: 85, need: 20 }, { id: 'lv', t: 'Louis Vuitton', tags: ['classic', 'edgy'], prestige: 90, need: 30 },
  { id: 'ysl', t: 'Saint Laurent', tags: ['edgy', 'minimal'], prestige: 91, need: 30 }, { id: 'mugler', t: 'Mugler', tags: ['glam', 'edgy', 'avant'], prestige: 84, need: 10 },
  { id: 'indie', t: 'Up-and-coming designer', tags: ['avant', 'sporty', 'edgy'], prestige: 55, need: 0 }
];
const EVENTS = [
  { id: 'globes', t: 'Golden Globes', week: 2, formal: 3, prestige: 1.6, who: ['actor', 'musician'] }, { id: 'cc', t: 'Critics Choice Awards', week: 3, formal: 3, prestige: 1.2, who: ['actor'] },
  { id: 'grammys', t: 'Grammys', week: 5, formal: 2, prestige: 1.7, who: ['musician'] }, { id: 'bafta', t: 'BAFTAs', week: 7, formal: 3, prestige: 1.3, who: ['actor'] },
  { id: 'sag', t: 'Actor Awards', week: 9, formal: 3, prestige: 1.3, who: ['actor'] }, { id: 'oscars', t: 'Oscars', week: 10, formal: 3, prestige: 2.2, who: ['actor', 'musician'] },
  { id: 'vf', t: 'Vanity Fair Oscar Party', week: 10, formal: 2, prestige: 1.4, who: ['actor', 'musician', 'athlete'] }, { id: 'coachella', t: 'Coachella', week: 16, formal: 0, prestige: 1.1, who: ['musician'] },
  { id: 'met', t: 'Met Gala', week: 18, formal: 3, prestige: 2.5, who: ['actor', 'musician', 'athlete'], gala: true }, { id: 'cannes', t: 'Cannes Film Festival', week: 20, formal: 3, prestige: 1.8, who: ['actor'] },
  { id: 'tonys', t: 'Tony Awards', week: 24, formal: 3, prestige: 1.1, who: ['actor'] }, { id: 'vmas', t: 'VMAs', week: 36, formal: 1, prestige: 1.4, who: ['musician'] },
  { id: 'venice', t: 'Venice Film Festival', week: 36, formal: 3, prestige: 1.6, who: ['actor'] }, { id: 'emmys', t: 'Emmys', week: 38, formal: 3, prestige: 1.6, who: ['actor'] },
  { id: 'pfw', t: 'Paris Fashion Week front row', week: 39, formal: 2, prestige: 1.5, who: ['actor', 'musician', 'athlete'] }, { id: 'cma', t: 'CMA Awards', week: 46, formal: 2, prestige: 1.1, who: ['musician'] },
  { id: 'fa', t: 'The Fashion Awards', week: 49, formal: 3, prestige: 1.5, who: ['actor', 'musician', 'athlete'] }
];
const SMALL = [{ t: 'Film premiere', formal: 2, prestige: .8, who: ['actor'] }, { t: 'Late-night show', formal: 1, prestige: .5, who: ['actor', 'musician', 'athlete'] }, { t: 'Album release party', formal: 1, prestige: .7, who: ['musician'] }, { t: 'Magazine cover shoot', formal: 1, prestige: .9, who: ['actor', 'musician', 'athlete'] }, { t: 'Press tour stop', formal: 2, prestige: .6, who: ['actor'] }, { t: 'Charity gala', formal: 3, prestige: .9, who: ['actor', 'musician', 'athlete'] }, { t: 'Courtside game', formal: 0, prestige: .5, who: ['musician', 'athlete'] }, { t: 'Brand dinner', formal: 2, prestige: .6, who: ['actor', 'musician', 'athlete'] }];
const THEMES = [
  { t: 'Garden of Time', tags: ['romantic'], det: ['florals', 'lace', 'feathers'], col: ['blush', 'emerald'] },
  { t: 'Tailored for You', tags: ['classic', 'edgy'], sil: ['suit', 'tux'], det: ['velvet', 'satin'], col: ['black', 'white'] },
  { t: 'Heavenly Bodies', tags: ['glam', 'classic'], det: ['crystals', 'sequins'], col: ['gold', 'white'] },
  { t: 'Camp', tags: ['avant', 'glam'], det: ['feathers', 'sequins'], col: ['chartreuse', 'lilac'] },
  { t: 'Electric Future', tags: ['avant', 'edgy'], det: ['leather', 'crystals'], col: ['silver', 'chartreuse'] },
  { t: 'Ocean Dreams', tags: ['romantic', 'glam'], det: ['sequins', 'satin'], col: ['cobalt', 'emerald'] },
  { t: 'Old Hollywood', tags: ['classic', 'glam'], sil: ['gown', 'column', 'tux'], det: ['satin', 'velvet'], col: ['red', 'black'] }
];
const STARS = [
  ['Zendaya', 'actor', 97, ['avant', 'glam'], 'F', 4], ['Margot Robbie', 'actor', 92, ['classic', 'glam'], 'F', 1], ['Timothée Chalamet', 'actor', 93, ['edgy', 'avant'], 'M', 1],
  ['Harry Styles', 'musician', 94, ['edgy', 'avant'], 'M', 1], ['Sabrina Carpenter', 'musician', 88, ['glam', 'romantic'], 'F', 0], ['Ayo Edebiri', 'actor', 80, ['minimal', 'edgy'], 'F', 4],
  ['Jacob Elordi', 'actor', 85, ['classic', 'minimal'], 'M', 1], ['Anya Taylor-Joy', 'actor', 87, ['avant', 'romantic'], 'F', 0], ['Florence Pugh', 'actor', 86, ['edgy', 'romantic'], 'F', 0],
  ['Lady Gaga', 'musician', 96, ['avant', 'glam'], 'F', 0], ['Rihanna', 'musician', 98, ['avant', 'edgy'], 'F', 4], ['Billie Eilish', 'musician', 91, ['edgy', 'sporty'], 'F', 1],
  ['Bad Bunny', 'musician', 93, ['edgy', 'avant'], 'M', 2], ['Pedro Pascal', 'actor', 91, ['classic', 'edgy'], 'M', 2], ['Chappell Roan', 'musician', 85, ['avant', 'glam'], 'F', 0],
  ['Tyla', 'musician', 82, ['glam', 'sporty'], 'F', 4], ['Jenna Ortega', 'actor', 86, ['edgy', 'romantic'], 'F', 2], ['Dua Lipa', 'musician', 90, ['glam', 'minimal'], 'F', 1],
  ['Austin Butler', 'actor', 85, ['classic', 'edgy'], 'M', 1], ['Cynthia Erivo', 'actor', 84, ['avant', 'glam'], 'F', 5], ['Colman Domingo', 'actor', 80, ['avant', 'classic'], 'M', 5],
  ['Doja Cat', 'musician', 88, ['avant', 'edgy'], 'F', 4], ['Serena Williams', 'athlete', 90, ['glam', 'classic'], 'F', 5], ['Lewis Hamilton', 'athlete', 89, ['edgy', 'avant'], 'M', 4],
  ['Simone Biles', 'athlete', 86, ['glam', 'sporty'], 'F', 4], ['Olivia Rodrigo', 'musician', 87, ['romantic', 'edgy'], 'F', 1], ['Paul Mescal', 'actor', 82, ['minimal', 'classic'], 'M', 0]
].map(([name, type, fame, taste, g, skin]) => ({ name, type, fame, taste, g, skin: S3.SKINS[skin], real: true }));
const FN = { F: ['Mara', 'Juno', 'Talia', 'Bea', 'Noemi', 'Sloane', 'Ines', 'Kat'], M: ['Rio', 'Jesse', 'Nico', 'Rafe', 'Cal', 'Idris', 'Theo', 'Ash'] };
const LN = ['Vale', 'Marlowe', 'Okoro', 'Sinclair', 'Reyes', 'Dumont', 'Achebe', 'Lark', 'Ferro', 'Holt'];
const HANDLES = ['fashionpolice_', 'redcarpetreport', 'lookoftheday', 'stylebible', 'couturecritic', 'whoworeitbest', 'frontrowfiona', 'thecutline'];
const FIRST_NAMES = n => n.split(' ')[0];

// ------------------------------------------------------------------ state
let S = null, slot = 0, tab = 'week', fit = null, fitStage = null, fitTimer = 0;
const save = () => S && SL.save(slot, S, `${S.player} · ${S.year} week ${S.week} · ${S.clients.length} clients`);
function newClient(o) {
  const g = o.g || pick(['F', 'M']);
  return Object.assign({ name: pick(FN[g]) + ' ' + pick(LN), type: pick(['actor', 'musician']), fame: int(28, 45), taste: sample(Object.keys(TAGS), 2), g, skin: pick(S3.SKINS), trust: 55, hair: g === 'F' ? pick(['long', 'bun', 'bob', 'curly', 'pony']) : pick(['short', 'curly', 'short']), hairColor: pick(S3.HAIRCOL.slice(0, 5)), last: {}, looks: 0, best: 0 }, o, { fee: Math.round((o.fame || 35) * (o.fame || 35) * 1.5 / 100) * 100 });
}
function newGame(name) {
  const houses = {}; HOUSES.forEach(h => houses[h.id] = h.id === 'indie' ? 60 : int(8, 28));
  S = { player: name, year: 2026, week: 1, money: 25000, rep: 20, energy: 2, maxEnergy: 2, clients: [newClient({ g: 'F', type: 'actor' }), newClient({ g: 'M', type: 'musician' })], houses, trend: makeTrend(), theme: pick(THEMES), done: [], jobs: [], history: [], feed: [], awards: { best: 0, worst: 0, top3: 0 }, label: null, assistants: 0, prospects: [], yearLog: [] };
  S.jobs = makeJobs(); S.prospects = makeProspects();
  HL.uni.register('redcarpet', { newRun: true, summary: `${name} opened a styling studio` });
}
function makeTrend() { return { col: pick(COL)[0], det: pick(DET).id, tag: pick(Object.keys(TAGS)) }; }
function eventsThisWeek(w) { return EVENTS.filter(e => e.week === w); }
function makeJobs() {
  const jobs = []; const big = eventsThisWeek(S.week);
  S.clients.forEach(c => {
    big.forEach(e => { if (e.who.includes(c.type) && (c.fame >= 40 || e.prestige < 1.5 || chance(.35))) jobs.push({ id: HL.uid(), client: c.name, ev: Object.assign({}, e, { theme: e.gala ? S.theme : null }) }); });
  });
  S.clients.forEach(c => { if (!jobs.some(j => j.client === c.name) && chance(.45)) { const e = pick(SMALL.filter(s => s.who.includes(c.type))); jobs.push({ id: HL.uid(), client: c.name, ev: Object.assign({ id: 'small' }, e) }); } });
  return jobs;
}
function makeProspects() {
  const owned = S.clients.map(c => c.name);
  const stars = sample(STARS.filter(s => !owned.includes(s.name)), 2).map(s => newClient(Object.assign({}, s, { hair: s.g === 'F' ? pick(['long', 'bun', 'bob', 'curly']) : 'short', hairColor: pick(S3.HAIRCOL.slice(0, 4)) })));
  return stars.concat([newClient({}), newClient({ type: pick(['athlete', 'actor']) })]);
}
const client = n => S.clients.find(c => c.name === n);
const house = id => HOUSES.find(h => h.id === id) || (S.label && id === 'label' ? { id: 'label', t: S.label, tags: S.labelTags, prestige: 70 + S.rep / 5, need: 0 } : null);
const allHouses = () => HOUSES.concat(S.label ? [house('label')] : []);
const colHex = id => (COL.find(c => c[0] === id) || COL[0])[2];

// ------------------------------------------------------------------ shell
const app = HL.$('#app');
function hud() {
  HL.$('#hud').classList.toggle('hide', !S); HL.$('#tabs').classList.toggle('hide', !S); app.classList.toggle('notabs', !S);
  if (!S) return;
  HL.$('#hudT').textContent = S.label || `${S.player} Styling`;
  HL.$('#hudS').textContent = `${S.year} · week ${S.week} · ${S.energy} of ${S.maxEnergy} fittings left`;
  HL.$('#hudStats').innerHTML = `<div class="st"><b>${money(S.money)}</b><span>Bank</span></div><div class="st"><b>${Math.round(S.rep)}</b><span>Rep</span></div>`;
  const tabs = [['week', '📅', 'Week'], ['clients', '⭐', 'Clients'], ['houses', '🏛', 'Houses'], ['book', '📸', 'Lookbook'], ['studio', '✂', 'Studio']];
  HL.$('#tabs .in').innerHTML = tabs.map(([id, i, l]) => `<button data-tab="${id}" aria-current="${tab === id}"><i>${i}</i>${l}</button>`).join('');
}
HL.on(HL.$('#tabs'), '[data-tab]', 'click', (e, b) => { tab = b.dataset.tab; fit = null; HL.sfx('click'); render(); window.scrollTo(0, 0); });
HL.$('#gear').onclick = () => HL.settings(S ? `<div class="row" style="margin-top:12px"><button class="btn sm" id="rcSave">Save now</button><button class="btn sm ghost" id="rcQuit">Title screen</button></div>` : '');
document.addEventListener('click', e => { if (e.target.id === 'rcSave') { save(); HL.toast('Saved', 'good'); } if (e.target.id === 'rcQuit') { save(); HL.closeModals(); S = null; title(); } });
function render() {
  if (fitStage && !fit) { fitStage.dispose(); fitStage = null; }
  hud(); if (!S) return title();
  if (fit) return viewFit();
  ({ week: viewWeek, clients: viewClients, houses: viewHouses, book: viewBook, studio: viewStudio })[tab]();
}

// ------------------------------------------------------------------ title
let tStage = null;
function title() {
  if (tStage) tStage.dispose();
  hud(); HL.$('#hud').classList.add('hide'); HL.$('#tabs').classList.add('hide'); app.classList.add('notabs');
  app.innerHTML = `<div class="title"><h1>Red Carpet</h1><p class="muted">Style the stars for the biggest nights in fashion. Fittings, fashion houses, Met Gala themes, Best Dressed lists, and one day, your own label.</p>
    <div class="stage3d" id="tst"></div>
    <div class="slots">${SL.list().map(s => s.empty ? `<button class="btn block" data-new="${s.i}">New stylist · slot ${s.i + 1}</button>` : `<div class="row nowrap"><button class="btn primary grow" data-load="${s.i}" style="justify-content:flex-start">▶ ${esc(s.label)}</button><button class="btn ghost sm" data-del="${s.i}" aria-label="Delete">✕</button></div>`).join('')}</div>
    <p class="tiny muted">Real stars, events and fashion houses appear by name. Every look, review and storyline is made up.</p>
    <a class="uni" href="../universe/">◎ Headliner Universe</a></div>`;
  tStage = S3.mount(HL.$('#tst'), 'carpet', { logo: 'RED CARPET', cast: [{ skin: S3.SKINS[1], hair: 'waves', hairColor: '#3b2516', bottom: 'gown', bottomColor: '#c3172b', topColor: '#c3172b', shine: true }, { skin: S3.SKINS[4], hair: 'short', top: 'tux', topColor: '#121214', bottomColor: '#121214' }, { skin: S3.SKINS[2], hair: 'bun', bottom: 'gown', bottomColor: '#d9b25a', topColor: '#d9b25a', top: 'sparkle' }] });
  HL.on(app, '[data-new]', 'click', (e, b) => { slot = +b.dataset.new; const p = HL.uni.profile(); HL.modal({ title: 'Your name', body: `<input type="text" id="pn" maxlength="24" value="${esc(p && p.name || '')}" placeholder="Your name">`, choices: [{ t: 'Open the studio', btn: true, cls: 'primary', fn: h => { newGame(h.el.querySelector('#pn').value.trim() || 'You'); tStage.dispose(); tab = 'week'; save(); render(); intro(); } }], noFocus: true }); });
  HL.on(app, '[data-load]', 'click', (e, b) => { slot = +b.dataset.load; S = SL.load(slot); tStage.dispose(); tab = 'week'; render(); });
  HL.on(app, '[data-del]', 'click', (e, b) => HL.confirm('Delete this save?', 'This can\'t be undone.', () => { SL.del(+b.dataset.del); title(); }, null, 'Delete'));
}
function intro() { HL.alert('Your first two clients', `${esc(S.clients[0].name)} (${S.clients[0].type}) and ${esc(S.clients[1].name)} (${S.clients[1].type}) took a chance on you. Each week, pick which looks to style. Good looks earn fees, reputation and bigger clients. The Golden Globes are in week 2.`); }

// ------------------------------------------------------------------ week
function viewWeek() {
  const upcoming = EVENTS.filter(e => e.week >= S.week).slice(0, 8);
  const open = S.jobs.filter(j => !S.done.includes(j.id));
  app.innerHTML = `<div class="cal">${Array.from({ length: 8 }, (_, i) => { const w = S.week + i; if (w > 52) return ''; const ev = eventsThisWeek(w); return `<div class="wk ${i === 0 ? 'now' : ''}"><b>Wk ${w}</b>${ev.length ? ev.map(e => esc(e.t)).join('<br>') : '<span class="muted">Press &amp; premieres</span>'}</div>`; }).join('')}</div>
  <h1>This week</h1>
  <p class="muted">${eventsThisWeek(S.week).length ? 'Big week: ' + eventsThisWeek(S.week).map(e => e.t).join(' and ') + '.' : 'A quieter week of premieres and press.'} You can style ${S.energy} more look${S.energy === 1 ? '' : 's'}.</p>
  <div class="card"><h3>Requests</h3>${open.length ? open.map(j => { const c = client(j.client); return `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)} · ${esc(j.ev.t)}</b><span>${['Casual', 'Smart', 'Cocktail', 'Black tie'][j.ev.formal]}${j.ev.theme ? ` · theme: <i>${esc(j.ev.theme.t)}</i>` : ''} · fee ${money(c.fee * j.ev.prestige)} · trust ${Math.round(c.trust)}</span></div><button class="btn sm primary" data-job="${j.id}" ${S.energy <= 0 ? 'disabled' : ''}>Style</button></div>`; }).join('') : '<p class="small muted">No requests left this week.</p>'}</div>
  <div class="card"><h3>Trend report</h3><p class="small">This season everyone wants <b>${COL.find(c => c[0] === S.trend.col)[1].toLowerCase()}</b>, <b>${DET.find(d => d.id === S.trend.det).t.toLowerCase()}</b> and a <b>${TAGS[S.trend.tag].toLowerCase()}</b> mood. ${S.week <= 18 ? `The Met Gala theme this year is <i>${esc(S.theme.t)}</i>.` : ''}</p></div>
  <button class="btn block ${open.length && S.energy > 0 ? '' : 'primary'}" id="endw">End the week</button>
  <p class="small muted center" style="margin-top:6px">Requests you skip are missed, and clients notice.</p>`;
  HL.on(app, '[data-job]', 'click', (e, b) => startFit(S.jobs.find(j => j.id === b.dataset.job)));
  HL.$('#endw').onclick = () => { const left = S.jobs.filter(j => !S.done.includes(j.id)); if (left.length && S.energy > 0) HL.confirm('Skip the rest?', `${left.length} request${left.length > 1 ? 's' : ''} will go to another stylist.`, endWeek, null, 'End week'); else endWeek(); };
}

// ------------------------------------------------------------------ fitting room
function startFit(job) {
  const c = client(job.client);
  const hs = allHouses().filter(h => S.houses[h.id] >= h.need || h.id === 'label');
  fit = { job, sil: null, det: null, col: null, jew: 'simple', hair: c.hair, house: (hs.find(h => h.id !== 'indie') || hs[0]).id };
  render(); window.scrollTo(0, 0);
}
function fitLook() {
  const c = client(fit.job.client); const sil = SIL.find(s => s.id === fit.sil) || SIL[5]; const det = DET.find(d => d.id === fit.det);
  const hex = colHex(fit.col || 'black');
  return Object.assign({ skin: c.skin, hair: fit.hair, hairColor: c.hairColor, topColor: hex, bottomColor: hex, shoes: '#111', age: 28 }, sil.look, det && det.shine ? { top: sil.look.top === 'suit' || sil.look.top === 'tux' ? sil.look.top : 'sparkle', shine: true } : {}, sil.look.top === 'tux' ? { topColor: fit.col === 'white' ? '#f4f1ea' : hex } : {});
}
function viewFit() {
  const job = fit.job, c = client(job.client), ev = job.ev;
  const hs = allHouses();
  const pv = scoreLook(true);
  app.innerHTML = `<div class="fitstage"><div class="stage3d" id="fst"></div><div class="scorebar"><span>${esc(c.name)} · ${esc(ev.t)}</span><span>Looks like: <b>${pv.read}</b></span></div></div>
  <p class="small muted">${esc(c.name)} likes ${c.taste.map(t => TAGS[t].toLowerCase()).join(' and ')} looks. Dress code: ${['casual', 'smart', 'cocktail', 'black tie'][ev.formal]}.${ev.theme ? ` Theme: <b>${esc(ev.theme.t)}</b>.` : ''}${c.last.house ? ` Last time: ${esc(house(c.last.house).t)} in ${c.last.col}.` : ''}</p>
  <div class="grp">House</div><div class="opts">${hs.map(h => { const lock = S.houses[h.id] < h.need && h.id !== 'label'; return `<button class="opt" data-house="${h.id}" aria-pressed="${fit.house === h.id}" ${lock ? 'disabled' : ''}>${esc(h.t)}${lock ? ' 🔒' : ''}</button>`; }).join('')}</div>
  <div class="grp">Silhouette</div><div class="opts">${SIL.map(s => `<button class="opt" data-sil="${s.id}" aria-pressed="${fit.sil === s.id}">${s.t}</button>`).join('')}</div>
  <div class="grp">Fabric &amp; detail</div><div class="opts">${DET.map(d => `<button class="opt" data-det="${d.id}" aria-pressed="${fit.det === d.id}">${d.t}</button>`).join('')}</div>
  <div class="grp">Colour</div><div class="opts">${COL.map(([id, t, h]) => `<button class="swatch" data-col="${id}" aria-pressed="${fit.col === id}" style="background:${h}" aria-label="${t}" title="${t}"></button>`).join('')}</div>
  <div class="grp">Jewellery</div><div class="opts">${JEW.map(j => `<button class="opt" data-jew="${j.id}" aria-pressed="${fit.jew === j.id}">${j.t}${j.cost ? ' · ' + money(j.cost) : ''}</button>`).join('')}</div>
  <div class="grp">Hair</div><div class="opts">${HAIR.map(([id, t]) => `<button class="opt" data-hair="${id}" aria-pressed="${fit.hair === id}">${t}</button>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn ghost" id="back">Back</button><button class="btn primary grow" id="lock" ${fit.sil && fit.det && fit.col ? '' : 'disabled'}>Lock the look</button></div>`;
  const remount = () => { if (fitStage) fitStage.dispose(); fitStage = S3.mount(HL.$('#fst'), 'fitting', { cast: [fitLook()], bg: '#e9e3dc' }); };
  remount();
  const pickOpt = (k, v) => { fit[k] = v; HL.sfx('click'); const y = window.scrollY; viewFit(); window.scrollTo(0, y); };
  ['house', 'sil', 'det', 'col', 'jew', 'hair'].forEach(k => HL.on(app, `[data-${k}]`, 'click', (e, b) => pickOpt(k, b.dataset[k])));
  HL.$('#back').onclick = () => { fit = null; render(); };
  HL.$('#lock').onclick = () => { const j = JEW.find(x => x.id === fit.jew); if (j.cost > S.money) { HL.toast('Not enough money for that jewellery', 'bad'); return; } walk(); };
}
function scoreLook(preview) {
  const job = fit.job, c = client(job.client), ev = job.ev, th = ev.theme;
  const sil = SIL.find(s => s.id === fit.sil), det = DET.find(d => d.id === fit.det), h = house(fit.house), j = JEW.find(x => x.id === fit.jew);
  if (!sil || !det || !fit.col) return { read: 'pick a silhouette, fabric and colour', s: 0 };
  let s = 48; const why = [];
  const tm = sil.tags.filter(t => c.taste.includes(t)).length; s += tm ? 9 + tm * 2 : -5; if (tm) why.push('right for them');
  if (det.tags.some(t => c.taste.includes(t))) s += 5;
  if (h.tags.some(t => c.taste.includes(t))) s += 4;
  if (h.tags.some(t => sil.tags.includes(t))) s += 3;
  const fd = sil.formal - ev.formal; if (fd < 0) { s -= 9 * -fd; why.push('underdressed'); } else if (fd >= 2) { s -= 5; why.push('overdressed'); }
  if (th) { let tmatch = 0; if (th.tags.some(t => sil.tags.includes(t))) tmatch++; if (th.det.includes(det.id)) tmatch++; if (th.col.includes(fit.col)) tmatch++; if (th.sil && th.sil.includes(sil.id)) tmatch++; s += tmatch * 6 - (tmatch === 0 ? 10 : 0); why.push(tmatch >= 2 ? 'on theme' : tmatch ? 'loosely on theme' : 'ignored the theme'); }
  if (fit.col === S.trend.col) s += 5; if (det.id === S.trend.det) s += 4; if (sil.tags.includes(S.trend.tag)) s += 3;
  s += (S.houses[h.id] || 0) / 12 + h.prestige / 25 - 3;
  s += j.v * (ev.formal >= 2 ? 1 : .4);
  if (fit.hair === 'bun' && sil.look.bottom === 'gown') s += 2;
  if (c.last.house === fit.house) s -= 4; if (c.last.col === fit.col) s -= 3;
  if (preview) { const r = s >= 82 ? 'a showstopper' : s >= 70 ? 'a strong look' : s >= 58 ? 'fine' : 'risky'; return { read: r, s }; }
  const risk = (sil.risk || 0) + (det.risk || 0); let swing = 0;
  if (chance(risk)) swing = chance(.5) ? int(12, 22) : -int(12, 22);
  s += swing + int(-6, 6);
  return { s: clamp(Math.round(s), 5, 99), why, swing, risk };
}
const rankFor = s => s >= 90 ? 1 : s >= 84 ? 2 : s >= 79 ? 3 : s >= 73 ? 5 : s >= 66 ? 8 : s >= 56 ? 0 : -1;
function walk() {
  const job = fit.job, c = client(job.client), ev = job.ev; const r = scoreLook(false); const h = house(fit.house); const j = JEW.find(x => x.id === fit.jew);
  const rank = rankFor(r.s); const fee = Math.round(c.fee * ev.prestige);
  S.money += fee - j.cost; S.energy--; S.done.push(job.id);
  const vis = ev.prestige * (c.fame / 60);
  S.rep = clamp(S.rep + (r.s - 56) / 7 * vis, 0, 100);
  c.trust = clamp(c.trust + (r.s - 58) / 4, 0, 100); c.fame = clamp(c.fame + (r.s >= 80 ? 2 : r.s < 50 ? -1 : 0) * Math.max(1, ev.prestige), 0, 99); c.looks++;
  if (h.id !== 'label') S.houses[h.id] = clamp(S.houses[h.id] + (r.s >= 75 ? 4 + ev.prestige * 2 : r.s < 50 ? -4 : 1), 0, 100);
  else S.money += Math.round(2000 * vis * (r.s / 60));
  let mal = '';
  if (r.swing < 0 && chance(.5)) { mal = pick(['A strap snapped on the steps.', 'Feathers shed all over the carpet.', 'The train got caught in a car door.', 'The zip broke ten minutes before arrival.']); if (h.id !== 'label') S.houses[h.id] = clamp(S.houses[h.id] - 5, 0, 100); }
  c.last = { house: h.id, col: fit.col };
  if (rank === 1) { S.awards.best++; c.best++; HL.uni.ach('redcarpet', 'best', 'Number one on the Best Dressed list'); }
  if (rank >= 1 && rank <= 3) S.awards.top3++;
  if (rank === -1) S.awards.worst++;
  if (ev.id === 'met' && rank >= 1 && rank <= 3) HL.uni.ach('redcarpet', 'met', 'Top three at the Met Gala');
  const sil = SIL.find(s => s.id === fit.sil), det = DET.find(d => d.id === fit.det); const colName = COL.find(x => x[0] === fit.col)[1];
  const desc = `${colName.toLowerCase()} ${det.t.toLowerCase()} ${sil.t.toLowerCase()} by ${h.t}`;
  const entry = { year: S.year, week: S.week, client: c.name, ev: ev.t, desc, s: r.s, rank, look: fitLook(), hex: colHex(fit.col) };
  S.history.unshift(entry); S.history = S.history.slice(0, 80);
  posts(entry, c);
  if (ev.prestige >= 1.5 && rank >= 1 && rank <= 3) HL.uni.news('redcarpet', `${c.name} topped the ${ev.t} Best Dressed list in ${h.t}, styled by ${S.player}`);
  const look = fitLook(); fit = null; render();
  HL.sfx(r.s >= 75 ? 'cheer' : r.s < 50 ? 'bad' : 'good');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, 'carpet', { logo: ev.t.toUpperCase().slice(0, 14), cast: [look] }), close: false,
    title: rank === 1 ? 'Best Dressed of the night!' : rank > 0 ? `Number ${rank} on the Best Dressed list` : rank === 0 ? 'Solid, but not on the lists' : 'Worst Dressed list...',
    body: `<p><b>${esc(c.name)}</b> at the ${esc(ev.t)} in a ${esc(desc)}.</p>
      <div class="row between"><div class="rank">${HL.grade(r.s)}</div><div class="small muted" style="text-align:right">${r.why.length ? esc(r.why.join(', ')) : ''}${r.swing > 0 ? '<br><span class="good">The risk paid off.</span>' : r.swing < 0 ? '<br><span class="bad">The risk backfired.</span>' : ''}</div></div>
      ${mal ? `<p class="bad small">${esc(mal)}</p>` : ''}
      <p class="small">${headline(entry, c)}</p><p class="small muted">Fee ${money(fee)}${j.cost ? `, jewellery ${money(j.cost)}` : ''}. ${esc(c.name.split(' ')[0])}'s trust ${r.s >= 58 ? 'went up' : 'went down'}.</p>
      <div>${S.feed.slice(0, 2).map(postHTML).join('')}</div>`,
    choices: [{ t: 'Back to the studio', btn: true, cls: 'primary', fn: () => { if (S.energy <= 0 && !S.jobs.some(x => !S.done.includes(x.id))) endWeek(); } }]
  });
}
function headline(e, c) {
  const pub = pick(['Vogue', 'Harper\'s Bazaar', 'ELLE', 'W Magazine', 'Who What Wear', 'The Cut']);
  const t = e.s >= 88 ? pick([`${c.name} just won the ${e.ev}`, `the look everyone will copy`, `pure movie-star glamour`]) : e.s >= 72 ? pick([`${c.name} came to play`, `confident and fresh`, `a stylist who gets it`]) : e.s >= 56 ? pick([`safe, but lovely`, `nice, if a little forgettable`]) : pick([`a costume, not a look`, `we have questions`, `someone fire the stylist`]);
  return `<b>${pub}:</b> “${esc(t)}.”`;
}
function posts(e, c) {
  const fn = FIRST_NAMES(c.name);
  const lines = e.s >= 80 ? [`${fn} in ${e.desc.split(' by ')[1]}?? I'm on the floor`, `whoever styled ${fn} deserves a raise`, `${fn} owned the ${e.ev} carpet. no notes.`, `this ${e.desc.split(' ')[0].toLowerCase()} is going to be everywhere next month`] : e.s >= 58 ? [`${fn} looks nice but I wanted more drama`, `the hair is everything, the dress is fine`, `solid look from ${fn} tonight`] : [`what is ${fn} wearing`, `${fn} deserves a better stylist`, `the ${e.ev} carpet chewed ${fn} up tonight`];
  sample(lines, 2).forEach(l => S.feed.unshift({ who: pick(HANDLES), txt: l, likes: Math.round(c.fame * HL.rand(30, 300)) }));
  S.feed = S.feed.slice(0, 50);
}
const postHTML = p => `<div class="post"><div class="who">@${esc(p.who)}</div><div class="txt">${esc(p.txt)}</div><div class="meta">♥ ${num(p.likes)}</div></div>`;

// ------------------------------------------------------------------ week end + events
function endWeek() {
  const missed = S.jobs.filter(j => !S.done.includes(j.id));
  missed.forEach(j => { const c = client(j.client); if (c) c.trust = clamp(c.trust - (j.ev.prestige >= 1.5 ? 12 : 5), 0, 100); });
  const evs = [];
  // clients with low trust may leave
  S.clients.slice().forEach(c => { if (c.trust < 25 && chance(.6)) evs.push(next => { S.clients = S.clients.filter(x => x !== c); HL.sfx('bad'); HL.alert(`${esc(c.name)} fired you`, 'They\'ve hired a rival stylist. Keep your other clients happy.', next); }); });
  S.money -= 1500 + S.assistants * 2500;
  if (chance(.35)) evs.push(randomEvent());
  if (S.week % 4 === 0) { S.prospects = makeProspects(); evs.push(next => { HL.toast('New stars are looking for a stylist. See Clients.', 'good'); next(); }); }
  if (S.week % 13 === 0) { const o = S.trend; S.trend = makeTrend(); evs.push(next => HL.alert('The trend just changed', `Out: ${COL.find(c => c[0] === o.col)[1].toLowerCase()} and ${DET.find(d => d.id === o.det).t.toLowerCase()}. In: <b>${COL.find(c => c[0] === S.trend.col)[1].toLowerCase()}</b>, <b>${DET.find(d => d.id === S.trend.det).t.toLowerCase()}</b> and a ${TAGS[S.trend.tag].toLowerCase()} mood.`, next)); }
  if (!S.label && S.rep >= 70 && !S.labelOffered) { S.labelOffered = true; evs.push(next => HL.alert('Time for your own label?', 'Investors are calling. You can launch your own fashion label from the Studio tab.', next)); }
  S.week++;
  if (S.week > 52) evs.push(yearEnd);
  S.energy = S.maxEnergy; S.done = [];
  evs.push(next => { if (S.week <= 52) S.jobs = makeJobs(); save(); render(); next(); });
  HL.queue(evs);
}
function randomEvent() {
  const c = pick(S.clients); const h = pick(HOUSES.filter(x => x.id !== 'indie'));
  const pool = [
    next => HL.modal({ title: `${h.t} invites you to a preview`, body: `<p>A private look at next season's collection in Paris.</p>`, close: false, choices: [{ t: 'Go to Paris', sub: `${money(6000)}, relationship up`, fn: () => { S.money -= 6000; S.houses[h.id] = clamp(S.houses[h.id] + 12, 0, 100); next(); } }, { t: 'Send flowers instead', sub: 'A small bump', fn: () => { S.houses[h.id] = clamp(S.houses[h.id] + 3, 0, 100); next(); } }] }),
    next => c ? HL.modal({ title: `A rival stylist is courting ${esc(c.name)}`, body: `<p>They were spotted at lunch together.</p>`, close: false, choices: [{ t: 'Send a gift and a mood board', sub: money(3000), fn: () => { S.money -= 3000; c.trust = clamp(c.trust + 10, 0, 100); next(); } }, { t: 'Trust the work', sub: 'Risky if trust is low', fn: () => { if (c.trust < 50 && chance(.5)) { S.clients = S.clients.filter(x => x !== c); HL.toast(`${c.name} left for the rival`, 'bad'); } next(); } }] }) : next(),
    next => HL.modal({ title: 'A magazine wants an editorial', body: '<p>Style a twelve-page fashion story. No client, just your eye.</p>', close: false, choices: [{ t: 'Do it', sub: '+reputation, +$8K', fn: () => { S.rep = clamp(S.rep + 3, 0, 100); S.money += 8000; next(); } }, { t: 'Too busy', btn: true, cls: 'ghost', fn: next }] }),
    next => c ? HL.modal({ title: `${esc(c.name)} went viral`, body: `<p>A clip from a talk show is everywhere. Their fame is climbing.</p>`, choices: [{ t: 'Raise your fee', btn: true, cls: 'primary', fn: () => { c.fame = clamp(c.fame + 5, 0, 99); c.fee = Math.round(c.fee * 1.2); next(); } }] }) : next(),
    next => HL.modal({ title: 'A house wants to sign you', body: `<p>${h.t} offers a retainer if you dress your clients in their pieces more often.</p>`, close: false, choices: [{ t: 'Sign', sub: '+$8K now, relationship way up', fn: () => { S.money += 8000; S.houses[h.id] = clamp(S.houses[h.id] + 20, 0, 100); next(); } }, { t: 'Stay independent', fn: () => { S.rep = clamp(S.rep + 1, 0, 100); next(); } }] })
  ];
  return pick(pool);
}
function yearEnd(next) {
  const looks = S.history.filter(h => h.year === S.year);
  const avg = Math.round(HL.avg(looks.map(l => l.s)) || 0);
  const best = looks.slice().sort((a, b) => b.s - a.s)[0];
  const won = S.rep >= 65 && avg >= 70;
  S.yearLog.push({ year: S.year, looks: looks.length, avg, best: best ? `${best.client} at the ${best.ev}` : '-', won });
  HL.uni.register('redcarpet', { summary: `${S.player}: ${S.clients.length} clients, ${S.awards.best} Best Dressed wins${S.label ? ', label ' + S.label : ''}`, stats: { best: S.awards.best }, chars: S.clients.filter(c => !c.real).slice(0, 3).map(c => ({ name: c.name, role: `${c.type} styled by ${S.player}`, look: Object.assign({ skin: c.skin, hair: c.hair, hairColor: c.hairColor }, (S.history.find(h => h.client === c.name) || {}).look || {}), fame: c.fame })), hof: won ? [{ name: S.player, title: `Stylist of the Year ${S.year}`, score: Math.round(S.rep * 10 + avg), look: best && best.look }] : [] });
  if (won) HL.uni.ach('redcarpet', 'soty', 'Stylist of the Year');
  HL.modal({
    stageHTML: S3.box(), stage: el => S3.mount(el, won ? 'awards' : 'fitting', won ? { title: 'STYLIST OF THE YEAR', cast: [best ? best.look : S3.randomLook()], minCast: 3 } : { cast: [best ? best.look : S3.randomLook()] }),
    title: `${S.year} in review`, close: false,
    body: `<dl class="kv"><dt>Looks styled</dt><dd>${looks.length}</dd><dt>Average grade</dt><dd>${HL.grade(avg)} (${avg})</dd><dt>Best look</dt><dd>${esc(best ? best.desc : '-')}</dd><dt>Best Dressed wins</dt><dd>${S.awards.best}</dd></dl>
      <h3 style="margin-top:12px">${won ? '<span class="acc">You were named Stylist of the Year!</span>' : 'No Stylist of the Year award this time.'}</h3>`,
    choices: [{ t: `On to ${S.year + 1}`, btn: true, cls: 'primary', fn: () => { S.year++; S.week = 1; S.theme = pick(THEMES.filter(t => t.t !== S.theme.t)); S.clients.forEach(c => c.fame = clamp(c.fame + int(-3, 3), 10, 99)); S.jobs = makeJobs(); save(); render(); next && next(); } }]
  });
  if (won) HL.sfx('cheer');
}

// ------------------------------------------------------------------ clients
function viewClients() {
  const cap = 4 + S.assistants * 2 + (S.rep >= 60 ? 2 : 0);
  app.innerHTML = `<h1>Clients</h1><p class="muted">You can handle ${cap} clients right now. Hire assistants in the Studio to take more.</p>
  <div class="card">${S.clients.map(c => `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}</b><span>${c.type} · likes ${c.taste.map(t => TAGS[t].toLowerCase()).join(', ')} · fee ${money(c.fee)} · ${c.looks} looks · ${c.best} Best Dressed</span>${HL.meter('Trust', c.trust, 100, c.trust < 35 ? 'bad' : 'good')}${HL.meter('Fame', c.fame, 100, 'blue')}</div></div>`).join('')}</div>
  <h2>Stars looking for a stylist</h2><p class="small muted">New stars appear every four weeks. Big names want a big reputation.</p>
  <div class="card">${S.prospects.map((c, i) => { const need = Math.max(0, c.fame - 35); return `<div class="li">${HL.av(c.name)}<div class="main"><b>${esc(c.name)}</b><span>${c.type} · fame ${c.fame} · likes ${c.taste.map(t => TAGS[t].toLowerCase()).join(', ')} · ${S.rep >= need ? 'open to meet' : 'wants reputation ' + need}</span></div><button class="btn sm primary" data-pitch="${i}" ${S.clients.length >= cap ? 'disabled' : ''}>Pitch</button></div>`; }).join('')}</div>`;
  HL.on(app, '[data-pitch]', 'click', (e, b) => {
    const c = S.prospects[+b.dataset.pitch]; const need = Math.max(0, c.fame - 35);
    const portfolio = HL.avg(S.history.slice(0, 8).map(h => h.s)) || 55;
    const p = clamp(.25 + (S.rep - need) / 50 + (portfolio - 60) / 80, .05, .95);
    HL.modal({ title: `Pitch meeting with ${esc(c.name)}`, body: `<p>Show them a mood board. Which direction?</p>`, choices: Object.keys(TAGS).map(t => ({ t: TAGS[t], fn: () => { const fitb = c.taste.includes(t) ? .25 : -.1; S.prospects.splice(S.prospects.indexOf(c), 1); if (chance(p + fitb)) { S.clients.push(c); HL.sfx('good'); HL.alert(`${esc(c.name)} signed with you!`, 'Your first look together is coming soon.', () => { save(); viewClients(); }); if (c.real) HL.uni.news('redcarpet', `${S.player} is now styling ${c.name}`); if (S.clients.length >= 10) HL.uni.ach('redcarpet', 'ten', 'Ten clients at once'); } else { HL.sfx('bad'); HL.alert('They went another way', 'Build your reputation and try again next month.', () => { save(); viewClients(); }); } } })) });
  });
}
function viewHouses() {
  app.innerHTML = `<h1>Fashion houses</h1><p class="muted">Houses lend their best pieces to stylists they trust. Great looks raise the relationship; disasters lower it.</p>
  <div class="card">${allHouses().map(h => { const rel = h.id === 'label' ? 100 : S.houses[h.id]; return `<div class="li"><div class="main"><b>${esc(h.t)}${h.id === 'label' ? ' <span class="pill acc">yours</span>' : ''}</b><span>${h.tags.map(t => TAGS[t]).join(', ')} · prestige ${Math.round(h.prestige)}${rel < h.need ? ` · <b class="bad" style="display:inline">lends at ${h.need}</b>` : ''}</span>${HL.meter('Relationship', rel, 100, rel < h.need ? 'bad' : 'good')}</div></div>`; }).join('')}</div>`;
}
function viewBook() {
  app.innerHTML = `<h1>Lookbook</h1>
  <div class="grid3" style="margin-bottom:12px"><div class="card" style="margin:0"><div class="eyebrow">Best Dressed #1</div><div class="big">${S.awards.best}</div></div><div class="card" style="margin:0"><div class="eyebrow">Top 3</div><div class="big">${S.awards.top3}</div></div><div class="card" style="margin:0"><div class="eyebrow">Worst list</div><div class="big">${S.awards.worst}</div></div></div>
  <div class="card">${S.history.length ? S.history.slice(0, 40).map(h => `<div class="look"><div class="dot" style="background:${h.hex}"></div><div><b>${esc(h.client)}</b><div class="small muted">${esc(h.ev)} · ${h.year} · ${esc(h.desc)}</div></div><span class="pill ${h.rank >= 1 ? 'acc' : h.rank === -1 ? 'bad' : ''}">${h.rank >= 1 ? '#' + h.rank : HL.grade(h.s)}</span></div>`).join('') : '<p class="muted">Your looks will appear here.</p>'}</div>
  <h2>Fashion feed</h2><div class="card">${S.feed.length ? S.feed.slice(0, 20).map(postHTML).join('') : '<p class="muted">Nothing yet.</p>'}</div>`;
}
function viewStudio() {
  app.innerHTML = `<h1>${esc(S.label || S.player + ' Styling')}</h1>
  <div class="card"><dl class="kv"><dt>Bank</dt><dd>${money(S.money)}</dd><dt>Reputation</dt><dd>${Math.round(S.rep)}</dd><dt>Assistants</dt><dd>${S.assistants}</dd><dt>Fittings per week</dt><dd>${S.maxEnergy}</dd><dt>Weekly costs</dt><dd>${money(1500 + S.assistants * 2500)}</dd></dl></div>
  <div class="card"><h3>Hire an assistant</h3><p class="small muted">+1 fitting a week and room for two more clients. ${money(2500)} a week.</p><button class="btn sm" id="hire" ${S.assistants >= 4 ? 'disabled' : ''}>Hire (${money(10000)} up front)</button></div>
  <div class="card ${S.rep >= 70 && !S.label ? 'hl' : ''}"><h3>Your own label</h3>${S.label ? `<p class="small">${esc(S.label)} is a house in the fitting room. Every look in it earns you money and builds the brand.</p>` : `<p class="small muted">Needs reputation 70 and ${money(250000)}. Your label becomes a fashion house you can dress clients in.</p><button class="btn sm primary" id="label" ${S.rep >= 70 && S.money >= 250000 ? '' : 'disabled'}>Launch a label</button>`}</div>
  <div class="card"><h3>Years</h3>${S.yearLog.length ? S.yearLog.map(y => `<div class="small">${y.year}: ${y.looks} looks, average ${HL.grade(y.avg)}${y.won ? ' · Stylist of the Year' : ''}</div>`).join('') : '<p class="small muted">Your first year is under way.</p>'}</div>
  <button class="btn block" id="sv">Save now</button>`;
  HL.$('#hire').onclick = () => { if (S.money < 10000) return HL.toast('Not enough money', 'bad'); S.money -= 10000; S.assistants++; S.maxEnergy++; S.energy++; save(); render(); };
  const lb = HL.$('#label'); if (lb) lb.onclick = () => HL.modal({ title: 'Name your label', body: `<input type="text" id="ln" maxlength="22" value="${esc(S.player)}"><p class="small muted">Pick its signature mood:</p>`, choices: Object.keys(TAGS).map(t => ({ t: TAGS[t], fn: h => { S.label = (h.el.querySelector('#ln').value.trim() || S.player).slice(0, 22); S.labelTags = [t, S.trend.tag === t ? 'glam' : S.trend.tag]; S.money -= 250000; HL.uni.ach('redcarpet', 'label', 'Launched a fashion label'); HL.uni.news('redcarpet', `${S.player} launched the fashion label ${S.label}`); HL.sfx('cheer'); save(); render(); } })) });
  HL.$('#sv').onclick = () => { save(); HL.toast('Saved', 'good'); };
}

window.__RC = { get S() { return S; } };
HL.version({ id: 'redcarpet', v: VERSION, notes: NOTES });
HL.load3D(() => title());
})();
