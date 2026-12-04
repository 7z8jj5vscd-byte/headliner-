// Title, creator, phone, cinematic events and studio modals.
import * as G from './game.js';
import { THEMES, ANGLES, STRUCTURES, GENRES, genresIn, HOMETOWNS, apps, FAN_LINES } from './world.js';
import { PEOPLE, ERA_LOOKS } from './data.js';
import { defaultLook, SKINS, HAIR_STYLES, TOPS, BOTTOMS, SHOES, HATS } from './avatar.js';
import { esc, toast, render, showHUD, closePanel, ask } from './ui.js';
import * as SFX from './sfx.js';
import { VERSION, NOTES, cmpVer } from './version.js';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const R = Math.random, pick = a => a[R() * a.length | 0];
let app;
export function init(a) { app = a; }
function el(html, parent = document.body) { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; parent.appendChild(n); return n; }

// ---------- title ----------
export function titleScreen() {
  showHUD(false); closeAll(); { const cv = $('c'); if (cv) cv.style.filter = 'none'; app.stage.era = 0; }
  const all = G.loadAll(), un = all.unlocked || { rise: false };
  const last = all.lg && all.last && all.lg[all.last];
  const st = app.stage; st.clearNPCs(); st.setArtist(defaultLook(last ? last.look : ERA_LOOKS[1])); st.setSet('street'); st.setFrame('creator'); st.artist.setAnim('pose');
  const t = el(`<div id="title"><div class="tbox">
    <h1><span>HEADLINER</span>LEGENDS</h1>
    <div class="tfaces">${G.LEGEND_ORDER.map(k => `<img src="img/bust_${k}.png" alt="" title="${esc(G.LEGENDS[k].name)}">`).join('')}</div>
    <div class="muted" style="margin-bottom:6px">Live the real careers of music legends, on their real dates. You write every song.</div>
    ${last ? `<button class="tile" id="tCont"><div class="ti">Continue · Legends</div><div class="tn">${esc(last.name)} · Ch. ${last.ch}</div><div class="ts">${G.D.long(last.date)} · Score ${Math.round(last.score)}</div></button>` : ''}
    ${all.encore ? `<button class="tile" id="tEnc"><div class="ti">Continue · Encore</div><div class="tn">${esc(all.encore.name)}</div><div class="ts">${G.D.long(all.encore.date)} · ${G.fmtN(all.encore.fans)} fans</div></button>` : ''}
    <button class="tile big" id="tLeg"><div class="ti">Story mode</div><div class="tn">Legends</div><div class="ts">${G.LEGEND_ORDER.length} artists, from Dolly Parton to Doja Cat · ${G.LEGEND_ORDER.reduce((n, k) => n + G.LEGENDS[k].chapters.length, 0)} chapters</div></button>
    <button class="tile${un.rise ? '' : ' lock'}" id="tRise"><div class="ti">${un.rise ? 'Create your own artist' : '🔒 Finish a Legends chapter to unlock'}</div><div class="tn">Rise</div><div class="ts">${(() => { const n = RISE_SLOTS.filter(k => all[k]); return n.length === 1 ? 'Continue ' + esc(all[n[0]].name) + ' · ' + G.D.long(all[n[0]].date) : n.length ? `${n.length} saved artists` : 'From open mics to stadiums'; })()}</div></button>
    ${(all.hall || []).length ? `<button class="btn ghost" id="tHall" style="margin-top:4px">Hall of Legends (${all.hall.length})</button>` : ''}
    <button class="btn ghost" id="tHelp" style="margin-top:4px">How to play</button>
  </div><button class="vtag" id="tVer" title="What's new">v${VERSION}</button></div>`);
  $('tVer').onclick = () => whatsNew();
  $('tHelp').onclick = () => howToPlay();
  if ($('tHall')) $('tHall').onclick = () => {
    const m = modal(`<h2>Hall of Legends</h2><div class="muted small" style="margin-bottom:8px">Retired careers, ranked by legacy.</div>
      ${all.hall.map((c, i) => `<div class="card"><div class="row sb"><b>${i + 1}. ${esc(c.name)}${c.hof ? ' ★' : ''}</b><b style="color:var(--gold)">${G.fmtN(c.legacy)}</b></div><div class="muted small">${esc(c.from)} · ${c.start.slice(0, 4)}–${c.end.slice(0, 4)} · ${G.fmtN(c.fans)} fans · ${c.no1} No. 1s · ${c.awards} awards · ${G.fmtN(c.shows)} shows</div></div>`).join('')}
      <button class="btn" id="hlOk" style="width:100%;margin-top:8px">Close</button>`);
    $('hlOk').onclick = () => closeModal();
  };
  if ($('tCont')) $('tCont').onclick = () => { G.load('legend'); startPlaying(); };
  if ($('tEnc')) $('tEnc').onclick = () => { G.load('encore'); startPlaying(); };
  $('tLeg').onclick = () => legendsMenu();
  $('tRise').onclick = () => { if (!un.rise) return toast('Finish any Legends chapter to unlock Rise.', 'bad'); if (RISE_SLOTS.some(k => all[k])) { riseChoice(); } else creator('rise'); };
}
export function howToPlay() {
  const m = modal(`<h2>How to play</h2>
    <div class="muted small" style="line-height:1.55">
    <p><b>1. Plan your week.</b> Open <b>Week</b>, tap a day and pick what you do: write, record, mix, rehearse, radio, TV, post, gigs, lessons or rest. Days with a star are fixed by the real calendar. <b>Auto-plan</b> fills the week for you.</p>
    <p><b>2. Make the music.</b> Each album is a set of empty song slots. Writing days finish a song, and you name it and pick its theme, hook, structure and co-writer. Recording days end with a vocal take: tap when the line is in the green zone. Mix every song before its master deadline.</p>
    <p><b>3. Hit the real dates.</b> The bar under the stats shows your next deadline. Masters, singles, rehearsals and tour plans all fall due on the real dates. Late work costs fans and career score every week it stays late.</p>
    <p><b>4. Go on tour.</b> In <b>Live</b>, hire a band and dancers, pick the stage, set prices and build the setlist. Rehearse before opening night.</p>
    <p><b>5. Use your phone.</b> Mail holds label, brand, TV and film offers. Social posts grow your followers, and the charts show how your songs are doing.</p>
    <p><b>6. Play.</b> <b>Play day</b> runs one day, <b>Play week</b> runs to Sunday and <b>Skip ahead</b> runs to the next deadline or story moment. Drag the artist to spin them around.</p>
    <p><b>7. The long game.</b> Finish every chapter of a Legend to unlock <b>Encore</b>: the same career keeps going with no script. Rise and Encore careers earn achievements, a legacy score and a year-in-review each January. Big free agents can start their own label. After 15 years, a high enough legacy gets you into the Hall of Fame. When you're ready, book a farewell tour or retire from <b>You, Settings</b>, and your career joins the Hall of Legends on the title screen.</p>
    <p>Finish a chapter to get your grade. Finishing any chapter unlocks <b>Rise</b>, where you create your own artist.</p>
    </div>
    <button class="btn" id="hpOk" style="width:100%;margin-top:8px">Got it</button>`);
  m.querySelector('#hpOk').onclick = () => closeModal();
}
// Three Rise save slots, each with its own artist.
const RISE_SLOTS = ['rise', 'rise2', 'rise3'];
function riseChoice() {
  closeAll();
  const all = G.loadAll();
  el(`<div id="title"><div class="tbox"><h1><span>RISE</span>Your artists</h1>
    ${RISE_SLOTS.map((k, i) => { const s = all[k]; return s ? `<div class="slotrow"><button class="tile${i === 0 ? ' big' : ''} rslot" data-k="${k}"><div class="ti">Slot ${i + 1} · Continue</div><div class="tn">${esc(s.name)} <small style="font-size:12px;font-weight:600;opacity:.7">${G.D.year(s.date)} · ${G.fmtN(s.fans)} fans</small></div><div class="ts">${G.D.long(s.date)} · ${G.fmtN(s.fans)} fans</div></button><button class="btn ghost small rdel" data-k="${k}" title="Delete">✕</button></div>`
      : `<button class="tile rnew" data-k="${k}"><div class="ti">Slot ${i + 1} · Empty</div><div class="tn">+ New artist <small style="font-size:12px;font-weight:600;opacity:.6">slot ${i + 1}</small></div></button>`; }).join('')}
    <button class="btn ghost" id="rBack">Back</button></div></div>`);
  document.querySelectorAll('.rslot').forEach(b => b.onclick = () => { G.load(b.dataset.k); startPlaying(); });
  document.querySelectorAll('.rnew').forEach(b => b.onclick = () => creator(b.dataset.k));
  document.querySelectorAll('.rdel').forEach(b => b.onclick = () => ask(`Delete ${esc(all[b.dataset.k].name)} for good?`, { yes: 'Delete' }).then(ok => { if (ok) { G.wipe(b.dataset.k); riseChoice(); } }));
  $('rBack').onclick = titleScreen;
}
function legendsMenu(pickId) {
  closeAll();
  const all = G.loadAll(), un = all.unlocked || {};
  const lid = pickId || all.last || 'taylor', L = G.LEGENDS[lid];
  G.setLegend(lid);
  const save = (all.lg || {})[lid], res = (save && save.results) || {};
  const reach = (un.lg && un.lg[lid]) || 1;
  app.stage.setArtist(defaultLook((save && save.look) || L.looks[1]));
  el(`<div id="title"><div class="tbox">
    <h1 style="font-size:40px"><span>LEGENDS</span>${esc(L.name)}</h1>
    <div class="opts" id="lgRow" style="margin:2px 0 6px;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${G.LEGEND_ORDER.map(k => `<button class="opt lgp${k === lid ? ' on' : ''}" data-k="${k}" style="flex:none">${esc(G.LEGENDS[k].name)}${un.done && un.done[k] ? ' ★' : ''}</button>`).join('')}</div>
    <div class="muted small">${esc(L.tagline)} · ${L.years}. Real dates and milestones. Every song is a blank slot you write, record and mix yourself.</div>
    <div class="chapters">${L.chapters.map(c => {
      const lock = c.n > reach;
      return `<button class="chap${lock ? ' lock' : ''}" data-n="${c.n}"><span class="num">${c.n}</span><span style="flex:1"><b>${esc(c.title)}</b><div class="muted small">${c.years}${res[c.n] ? ' · Grade ' + res[c.n].grade : ''}</div></span><span>${lock ? '🔒' : '›'}</span></button>`;
    }).join('')}</div>
    ${save && save.chapterDone && save.ch >= L.chapters.length ? `<button class="tile" id="lEnc"><div class="ti">Story complete</div><div class="tn">Encore: keep the career going</div><div class="ts">Open-ended play from ${esc(L.name)}'s last chapter: your own releases, tours, festivals and legacy</div></button>` : ''}
    <button class="btn ghost" id="lBack">Back</button></div></div>`);
  { const row = $('lgRow'), on = row.querySelector('.on'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - 40; }
  document.querySelectorAll('.lgp').forEach(b => b.onclick = () => legendsMenu(b.dataset.k));
  document.querySelectorAll('.chap[data-n]').forEach(b => b.onclick = async () => {
    const n = +b.dataset.n; if (n > reach) return toast('Finish the chapter before it first.', 'bad');
    if (save && !await ask(`Start chapter ${n}? Your current ${L.name} save will be replaced.`, { yes: 'Start' })) return;
    const prev = save && save.ch === n - 1 && save.chapterDone ? save : null;
    if (prev) { G.setState(prev); G.nextChapter(); } else G.newLegend(n, null, lid);
    startPlaying(true);
  });
  if ($('lEnc')) $('lEnc').onclick = async () => {
    if (all.encore && !await ask('Replace your current Encore save?', { yes: 'Replace' })) return;
    G.setState(save); G.startEncore(); G.save(); startPlaying(true);
  };
  $('lBack').onclick = titleScreen;
}
export function startPlaying(fresh) {
  closeAll(); showHUD(true);
  const S = G.state();
  app.applyLook(); app.stage.clearNPCs();
  G.autoPlanWeek(G.D.monday(S.date));
  render(); app.idleScene();
  if (fresh && S.mode === 'legend') chapterIntro().then(() => app.U8.tutorial());
  else setTimeout(() => app.U8.tutorial(), 400);
}
async function chapterIntro() {
  const S = G.state(), ch = G.CHAPTERS[S.ch - 1];
  await cinematic({ set: 'city', anim: 'pose', kicker: `Chapter ${ch.n} · ${ch.years}`, title: ch.title, lines: ch.intro.concat(ch.rule ? ['Era rule: ' + ch.rule.text] : []).concat(['Plan your week on the right, then press Play week.']) });
}

// ---------- creator (Rise) ----------
function creator(slot = 'rise') {
  closeAll();
  const L = defaultLook({ hair: 'puffs', skin: '#8a5536', top: 'crop', topCol: '#6a5a52', bottom: 'baggy', botCol: '#f2c14a', botFin: 'gloss', glasses: true, phones: true });
  const o = { name: '', genre: 'pop', home: 'Atlanta' };
  const st = app.stage; st.setArtist(L); st.setSet('street'); st.setFrame('creator'); st.artist.setAnim('pose');
  const box = el(`<div id="modal" style="background:none;pointer-events:none"><div class="box" style="pointer-events:auto" id="crBox"></div></div>`);
  const cols = ['#ffffff', '#1a1a1a', '#e84a5f', '#ff8a3a', '#f2c14a', '#5ee6a0', '#4ab6ff', '#7a5aff', '#ff7aa2', '#c8a8f0', '#8a5a34', '#6a5a52'];
  const draw = () => {
    const NAMES = { f: 'Feminine', m: 'Masculine' };
    const row = (lbl, key, list) => `<div class="lbl">${lbl}</div><div class="opts">${list.map(v => `<button class="opt ck${L[key] === v ? ' on' : ''}" data-k="${key}" data-v="${v}">${NAMES[v] || v}</button>`).join('')}</div>`;
    const cRow = (lbl, key, list = cols) => `<div class="lbl">${lbl}</div><div class="row" style="flex-wrap:wrap;gap:6px">${list.map(c => `<button class="sw cc${L[key] === c ? ' on' : ''}" data-k="${key}" data-v="${c}" style="background:${c}"></button>`).join('')}</div>`;
    $('crBox').innerHTML = `<h2>Create your artist</h2><div class="muted small">Rise mode: your own career, from open mics up.</div>
      <div class="lbl">Stage name</div><input class="txt" id="crName" maxlength="28" placeholder="Your stage name" value="${esc(o.name)}">
      <div class="lbl">Genre</div><div class="opts">${genresIn(2026).map(g => `<button class="opt cg${o.genre === g.id ? ' on' : ''}" data-v="${g.id}">${g.name}</button>`).join('')}</div>
      <div class="lbl">Hometown</div><div class="opts">${HOMETOWNS.map(h => `<button class="opt chm${o.home === h ? ' on' : ''}" data-v="${h}">${h}</button>`).join('')}</div>
      ${row('Body', 'body', ['f', 'm'])}${cRow('Skin', 'skin', SKINS)}${row('Hair', 'hair', HAIR_STYLES)}${cRow('Hair color', 'hairCol', ['#1a1410', '#3a2618', '#7a3b1b', '#a06a3a', '#e8c46a', '#f0e0b0', '#e84a5f', '#7a5aff', '#4ab6ff', '#ff7aa2'])}
      ${cRow('Eyes', 'eyes', ['#3a2618', '#4a3020', '#3a6a9a', '#3a7a4a', '#7a6a3a'])}
      ${row('Top', 'top', TOPS)}${cRow('Top color', 'topCol')}${row('Bottom', 'bottom', BOTTOMS)}${cRow('Bottom color', 'botCol')}
      ${row('Shoes', 'shoes', SHOES)}${cRow('Shoe color', 'shoeCol')}${row('Hat', 'hat', HATS)}
      <div class="lbl">Extras</div><div class="opts">${['glasses', 'phones', 'bangs', 'necklace'].map(k => `<button class="opt ct${L[k] ? ' on' : ''}" data-k="${k}">${{ glasses: 'Sunglasses', phones: 'Headphones', bangs: 'Bangs', necklace: 'Necklace' }[k]}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px;gap:8px"><button class="btn ghost" id="crBack">Back</button><button class="btn" id="crGo" style="flex:1">Start my career</button></div>`;
    const keep = () => { o.name = $('crName').value; };
    const upd = () => { keep(); st.setArtist(L); draw(); };
    document.querySelectorAll('.ck').forEach(b => b.onclick = () => { L[b.dataset.k] = b.dataset.v; upd(); });
    document.querySelectorAll('.cc').forEach(b => b.onclick = () => { L[b.dataset.k] = b.dataset.v; upd(); });
    document.querySelectorAll('.ct').forEach(b => b.onclick = () => { L[b.dataset.k] = !L[b.dataset.k]; upd(); });
    document.querySelectorAll('.cg').forEach(b => b.onclick = () => { keep(); o.genre = b.dataset.v; draw(); });
    document.querySelectorAll('.chm').forEach(b => b.onclick = () => { keep(); o.home = b.dataset.v; draw(); });
    $('crBack').onclick = titleScreen;
    $('crGo').onclick = () => { keep(); if (!o.name.trim()) return toast('Pick a stage name first.', 'bad'); G.newRise({ name: o.name.trim(), genre: o.genre, home: o.home, look: Object.assign({}, L) }); if (slot !== 'rise') G.state().slot = slot; G.save(); startPlaying(); };
  };
  draw();
}

// ---------- shared cinematic ----------
// opts: {set, anim, kicker, title, lines[], who[], choices[], onChoice(c)->{lines,fx,anim}, fact}
export async function cinematic(o) {
  const st = app.stage;
  const prevSet = st.curKey;
  showHUD(false); closePanel(); SFX.play('whoosh');
  st.clearNPCs();
  if (o.costume) st.setArtist(defaultLook(Object.assign({}, G.state().look, o.costume)));
  st.setSet(o.set || 'street'); st.setFrame('event', o.frame || {}); st.artist.setAnim(o.anim || 'idle'); st.artistYaw = 0; st.setFX(o.fx || []);
  { const dx = innerWidth > innerHeight ? 1.25 : .82; (o.who || []).forEach((w, i) => { const p = PEOPLE[w]; if (p) st.addNPC(p.look, i % 2 ? -dx : dx, -.25, i % 2 ? .55 : -.55, 'talk'); }); }
  if ((o.who || []).length) st.artistYaw = .35;
  st.dolly(o.zoom ?? .3, o.yaw ?? .3, 3);
  const c = el(`<div id="cine"><div class="lb"></div><div class="ttl"><small>${esc(o.kicker || '')}</small>${esc(o.title || '')}</div><div class="mid"></div><div class="lb"></div></div>`);
  const mid = c.querySelector('.mid');
  const say = (txt, cls = 'sub') => new Promise(res => { mid.innerHTML = `<div class="${cls}">${txt}</div><div class="tap">Tap to continue</div>`; const go = () => { c.removeEventListener('click', go); res(); }; setTimeout(() => c.addEventListener('click', go), 250); });
  for (const line of o.lines || []) await say(esc(line));
  let result = null;
  if (o.choices && o.choices.length) {
    result = await new Promise(res => {
      mid.innerHTML = `<div class="sub">${esc((o.lines || []).slice(-1)[0] || 'What do you do?')}</div><div class="choices">${o.choices.map((ch, i) => `<button class="ch" data-i="${i}">${esc(ch.t)}</button>`).join('')}</div>`;
      mid.querySelectorAll('.ch').forEach(b => b.onclick = e => { e.stopPropagation(); res(o.choices[+b.dataset.i]); });
    });
    const out = o.onChoice ? o.onChoice(result) : null;
    if (out) { if (out.anim) st.artist.setAnim(out.anim); if (out.stageFx) st.setFX(out.stageFx); await say(`${out.text ? esc(out.text) + '<br>' : ''}<span style="color:var(--ice);font-weight:800">${esc((out.fx || []).join(' · '))}</span>`); }
  }
  if (o.after) await o.after(say, st, mid);
  if (o.fact) await say(`<b>What really happened:</b> ${esc(o.fact)}`, 'fact');
  c.remove(); st.clearNPCs(); st.setFX([]); st.artistYaw = 0; if (o.costume) app.applyLook();
  showHUD(true); st.setFrame('side'); if (prevSet) st.setSet(prevSet);
  render();
  return result;
}

export async function storyEvent(ev) {
  if (ev.award) return awardEvent(ev);
  const S = G.state();
  const big = ['stadium', 'festival', 'festnight', 'arena'].includes(ev.set), lit = ['awards', 'tv', 'theater'].includes(ev.set);
  const fx = ev.fx || (big ? ['crowd', 'lights'] : lit ? ['spot'] : []);
  await cinematic({
    costume: ev.costume, set: ev.set, anim: ev.anim || (big ? 'sing' : ev.set === 'tv' ? 'talk' : 'idle'), who: ev.who, fx, kicker: G.D.fmt(ev.date, { month: 'long', day: 'numeric', year: 'numeric' }), title: ev.title, lines: ev.lines, fact: ev.fact,
    choices: ev.choices, onChoice: c => { const out = G.applyFx(c.fx, ev), sc = c.fx.score || 0; return { text: c.then, fx: out, anim: c.anim || (sc >= 40 ? ev.winAnim || 'cheer' : sc >= 0 ? 'wave' : 'shrug'), stageFx: sc >= 40 && (big || lit) ? fx.concat(['confetti']) : null }; },
  });
  G.save();
}
async function awardEvent(ev) {
  await cinematic({
    set: 'awards', anim: 'clap', fx: ['spot'], kicker: G.D.fmt(ev.date, { month: 'long', day: 'numeric', year: 'numeric' }), title: ev.title, lines: ev.lines.concat([`Nominee: ${G.state().name}. Category: ${ev.award.name}.`]), fact: ev.fact,
    after: async (say, st, mid) => {
      mid.innerHTML = '<div class="sub" style="font-size:24px">And the winner is…</div>'; await wait(1800);
      const won = G.resolveAward(ev);
      st.artist.setAnim(won ? 'trophy' : 'clap'); st.setCrowdEnergy(1); if (won) st.setFX(['spot', 'confetti']);
      await say(won ? `<b style="font-size:26px;color:var(--gold)">${esc(G.state().name)}!</b><br>You win ${esc(ev.award.name)}. +60 score` : `<b style="font-size:22px">Not tonight.</b><br>You clap for the winner and smile for the cameras.`);
    },
  });
  G.save();
}
export async function showNight(sh) {
  const t = sh.tour, first = t.shows.filter(x => x.done).length === 1;
  const S = G.state(), pool = [...(S.mode === 'legend' ? Object.keys(G.legend().looks).filter(n => +n <= S.ch).map(n => ({ name: G.CHAPTERS[n - 1].title, look: Object.assign({}, S.look, G.legend().looks[n]) })) : []), ...G.wardrobe()];
  const wr = pool.filter((w, i) => pool.findIndex(x => x.name.replace(/ era$/, '') === w.name.replace(/ era$/, '')) === i).slice(-Math.max(1, t.costumes)), changes = t.kind !== 'opener' && t.costumes > 0 && wr.length;
  const fx = (t.extras || []).includes('pyro') ? ['confetti', 'lights'] : ['lights'];
  app.stage.setCrowdEnergy(sh.rating / 100); setTimeout(() => SFX.play('crowd', sh.rating / 100), 600);
  await cinematic({
    set: G.showSet(t, sh.city), anim: t.kind === 'opener' ? 'guitar' : 'sing', frame: { yaw: Math.PI * .85, h: 1.5, dist: 6.5 }, yaw: -.6, zoom: .2,
    kicker: first ? 'Opening night' : 'Tonight', title: `${t.name} · ${sh.venue || sh.city}`,
    lines: [`${G.fmtN(sh.att)}${sh.cap ? ' of ' + G.fmtN(sh.cap) : ''} seats filled in ${sh.city}. ${sh.rating >= 90 ? 'The loudest crowd of the tour.' : sh.rating >= 75 ? 'The crowd sings every word.' : sh.rating >= 55 ? 'A decent night. A few rough spots.' : 'It doesn\'t come together tonight.'}`,
      `Show rating ${sh.rating}% · ${G.fmtM(sh.money)} · +${G.fmtN(sh.fans)} fans`],
    fx,
    after: changes ? async (say, st) => {
      st.artistYaw = Math.PI * .8; // turn to face the camera for the reveal
      for (const w of wr.slice(0, 3)) { st.setArtist(defaultLook(Object.assign({}, w.look, { topFin: 'sequin' }))); st.artist.setAnim('pose'); await say(`Costume change: the <b>${esc(w.name.replace(/ era$/, ''))}</b> era.`); }
      app.applyLook();
    } : null,
  });
}
export async function gigEvent(g) {
  const d = g.data;
  if (d.type === 'awardshow') {
    const r = G.playGig(g);
    await cinematic({ set: 'awards', anim: 'clap', kicker: G.D.fmt(G.state().date), title: d.name, lines: ['You\'re in the front rows tonight.'],
      after: async (say, st, mid) => { mid.innerHTML = '<div class="sub" style="font-size:24px">And the winner is…</div>'; await wait(1600); st.artist.setAnim(r.won ? 'trophy' : 'clap'); await say(r.won ? `<b style="color:var(--gold);font-size:24px">You won!</b>` : 'Not this year.'); } });
  } else {
    const r = G.playGig(g); app.stage.setCrowdEnergy(r.rating / 100);
    await cinematic({ set: d.set || 'festival', anim: 'sing', frame: { yaw: Math.PI * .85, h: 1.5, dist: 6.5 }, yaw: -.6, kicker: d.slot, title: d.name,
      lines: [`${d.slot} at ${d.name}.`, `Set rating ${r.rating}% · +${G.fmtN(r.fans)} fans · ${G.fmtM(r.pay)}`] });
  }
  G.save();
}

// ---------- studio modals ----------
function modal(html) { closeModal(); return el(`<div id="modal"><div class="box">${html}</div></div>`); }
function closeModal() { const m = $('modal'); if (m) m.remove(); }
const TITLE_A = ['Paper', 'Golden', 'Midnight', 'Neon', 'Velvet', 'Silver', 'Wild', 'Quiet', 'Electric', 'Hometown', 'Summer', 'Cold', 'Broken', 'Bright', 'Secret', 'Lucky', 'Crimson', 'Glass', 'Daylight', 'Last'];
const TITLE_B = ['Hearts', 'Highway', 'Letters', 'Rain', 'Skyline', 'Promises', 'Porch Light', 'Fever', 'Daydream', 'Goodbye', 'Signal', 'Rooftops', 'Getaway', 'Lullaby', 'Mirrors', 'Thunder', 'Window', 'Echo', 'Fireworks', 'Smile'];
const genTitle = () => R() < .25 ? pick(['Out of Reach', 'Say It First', 'Before the Lights', 'One More Night', 'Ghost of You', 'Back to the Start', 'Never Told You', 'Keep the Change']) : `${pick(TITLE_A)} ${pick(TITLE_B)}`;

export function songModal(song) {
  return new Promise(res => {
    const S = G.state(), p = S.projects.find(x => x.id === song.pid);
    const angles = [...ANGLES].sort(() => R() - .5).slice(0, 3).map(([t, k]) => { const q = 40 + R() * 55; const noise = (R() - .5) * (100 - S.skills.write) * .6; return { t, k, q, stars: Math.max(1, Math.min(5, Math.round((q + noise) / 20))) }; });
    const cws = G.availableCowriters();
    const o = { holiday: !!song.holiday || !!(p && p.holiday), title: song.title || '', theme: pick(THEMES), angle: 0, structure: STRUCTURES[0].id, cowriter: cws[0].id };
    const draw = () => {
      const m = modal(`<h2>Finish the song</h2><div class="muted small">${esc(p.title)} · slot ${song.slot}${song.vault ? ' (vault track)' : ''}. Your choices and your songwriting skill (${Math.round(S.skills.write)}) set its quality.</div>
        <div class="lbl">Title</div><div class="row"><input class="txt" id="sgT" maxlength="50" placeholder="Name your song" value="${esc(o.title)}"><button class="btn ghost small" id="sgGen">Idea</button></div>
        <div class="lbl">Holiday song</div><div class="opts"><button class="opt sghol${o.holiday ? ' on' : ''}">🎄 ${o.holiday ? 'Yes, a holiday song' : 'Make it a holiday song'}<small>Comes back every November and December, however old it gets. Quiet the rest of the year.</small></button></div>
        <div class="lbl">What it's about</div><div class="opts">${THEMES.map(t => `<button class="opt sgth${o.theme === t ? ' on' : ''}" data-v="${t}">${t}</button>`).join('')}</div>
        <div class="lbl">The hook</div><div class="opts">${angles.map((a, i) => `<button class="opt sga${o.angle === i ? ' on' : ''}" data-i="${i}" style="flex:1 1 100%">${esc(a.t)}<small>${a.k} · your gut says ${'★'.repeat(a.stars)}${'☆'.repeat(5 - a.stars)}</small></button>`).join('')}</div>
        <div class="lbl">Structure</div><div class="opts">${STRUCTURES.map(s => `<button class="opt sgs${o.structure === s.id ? ' on' : ''}" data-v="${s.id}">${s.name}<small>+${s.q} quality</small></button>`).join('')}</div>
        <div class="lbl">Co-writer</div><div class="opts">${cws.map(c => `<button class="opt sgc${o.cowriter === c.id ? ' on' : ''}" data-v="${c.id}">${esc(c.name)}<small>+${c.q} quality</small></button>`).join('')}</div>
        <button class="btn" id="sgGo" style="width:100%;margin-top:16px">Finish the song</button>`);
      const keep = () => { o.title = $('sgT').value; };
      $('sgGen').onclick = () => { $('sgT').value = genTitle(); };
      m.querySelectorAll('.sgth').forEach(b => b.onclick = () => { keep(); o.theme = b.dataset.v; draw(); });
      m.querySelector('.sghol').onclick = () => { keep(); o.holiday = !o.holiday; draw(); };
      m.querySelectorAll('.sga').forEach(b => b.onclick = () => { keep(); o.angle = +b.dataset.i; draw(); });
      m.querySelectorAll('.sgs').forEach(b => b.onclick = () => { keep(); o.structure = b.dataset.v; draw(); });
      m.querySelectorAll('.sgc').forEach(b => b.onclick = () => { keep(); o.cowriter = b.dataset.v; draw(); });
      $('sgGo').onclick = () => {
        keep(); if (!o.title.trim()) o.title = genTitle();
        const a = angles[o.angle];
        G.setHoliday(song, o.holiday);
        const q = G.finishWriting(song, { title: o.title, theme: o.theme, angle: a.t, angleQ: a.q, structure: STRUCTURES.find(s => s.id === o.structure), cowriter: o.cowriter });
        closeModal(); toast(`"${song.title}" is written. Writing quality ${q}`, q >= 70 ? 'good' : ''); app.stage.artist.setAnim(q >= 70 ? 'cheer' : 'think'); res();
      };
    };
    draw();
  });
}
export function takeModal(song) {
  return new Promise(res => {
    const S = G.state(), w = .08 + S.skills.vocal / 100 * .14, c0 = .2 + R() * .6;
    const m = modal(`<h2>Final take: "${esc(song.title)}"</h2><div class="muted small">Tap when the line is inside the green zone. Three takes, the best two count. Vocals ${Math.round(S.skills.vocal)}.</div>
      <div class="meter" id="tkM" style="margin-top:14px"><div class="zone" style="left:${(c0 - w / 2) * 100}%;width:${w * 100}%"></div><div class="zone p" style="left:${(c0 - w / 6) * 100}%;width:${w / 3 * 100}%"></div><div class="needle" id="tkN"></div></div>
      <div class="row sb" style="margin-top:10px"><span id="tkS" class="muted">Take 1 of 3</span><span id="tkR"></span></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="tkTap" style="flex:1;padding:18px">● Sing</button><button class="btn ghost" id="tkAuto">Auto</button></div>`);
    let x = 0, dir = 1, raf, takes = [], t0 = performance.now(), sp = .9 + R() * .5;
    const step = now => { const dt = Math.min(.05, (now - t0) / 1000); t0 = now; x += dir * dt * sp; if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; } const n = $('tkN'); if (n) n.style.left = `calc(${x * 100}% - 2px)`; raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    const done = acc => { cancelAnimationFrame(raf); const q = G.finishRecording(song, acc); closeModal(); toast(`"${song.title}" recorded. Vocal take ${q}`, q >= 70 ? 'good' : ''); res(); };
    $('tkTap').onclick = () => {
      const d = Math.abs(x - c0), acc = d < w / 6 ? 1 : d < w / 2 ? .75 - (d - w / 6) / (w / 3) * .3 : Math.max(0, .35 - d * 1.5);
      takes.push(acc); $('tkR').innerHTML = takes.map(a => `<b style="color:${a > .9 ? 'var(--good)' : a > .5 ? 'var(--ice)' : 'var(--bad)'}">${a > .9 ? 'Perfect' : a > .5 ? 'Good' : 'Off'}</b>`).join(' · ');
      sp *= 1.15; SFX.play(acc > .5 ? 'hit' : 'bad');
      if (takes.length >= 3) { const best = takes.sort((a, b) => b - a).slice(0, 2); setTimeout(() => done((best[0] + best[1]) / 2), 500); }
      else $('tkS').textContent = `Take ${takes.length + 1} of 3`;
    };
    $('tkAuto').onclick = () => done(.5 + R() * .2);
  });
}
export async function releaseFlow(p) {
  const rc = G.releaseCheck(p);
  let how = 'full';
  if (!rc.ready) {
    how = await new Promise(res => {
      const m = modal(`<h2>${esc(p.title)}: release day</h2><div class="muted">Only ${rc.mixed} of ${rc.need} songs are mixed. The world is waiting.</div>
        <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
        ${rc.canCut ? `<button class="btn" data-h="cut">Release the ${rc.mixed} finished songs (lower rating)</button>` : ''}
        <button class="btn ghost" data-h="delay">Push the release two weeks (−60 score, −6% fans)</button></div>`);
      m.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { closeModal(); res(b.dataset.h); });
    });
  }
  const r = G.doRelease(p, how);
  if (r.delayed) { toast(`${p.title} is pushed to ${G.D.fmt(r.date)}.`, 'bad'); return; }
  if (r.edNote) toast(r.edNote.toast, r.edNote.bad ? 'bad' : 'good');
  const pl = Object.entries(p.fwPlat || {}).sort((a, b) => b[1] - a[1]).slice(0, 3);
  await cinematic({
    set: 'city', anim: 'cheer', kicker: 'Out now', title: p.title, fx: ['confetti', 'lights'],
    lines: [`${p.title} is out everywhere${r.cut ? ` with ${G.projSongs(p).filter(s => s.released).length} songs` : ''}. Your phone won't stop buzzing.`,
      `First week: ${G.fmtN(r.units)} units${r.real ? ` · the real one did ${G.fmtN(r.real)}` : ''}.`,
      `${G.fmtN(p.fwSold)} copies sold${p.fwStreams ? ` · ${G.fmtN(p.fwStreams)} streams (${pl.map(([k, v]) => `${k} ${G.fmtN(v)}`).join(', ')})` : ''}.`,
      `Critics: ${r.rating}/100. "${r.review}"`,
      `+${r.ptsFW} for the debut · +${r.ptsQ} for quality · +${G.fmtM(r.money)} · +${G.fmtN(r.fans)} fans`],
  });
  if (r.era && G.state().settings.eraLooks !== false) {
    app.applyLook();
    await cinematic({ set: 'studio', anim: 'pose', kicker: 'New era', title: r.era.name, fx: ['spot'], lines: [`A new album means a new look. Your ${r.era.name} wardrobe is ready.`, 'Change it any time in You → Look.'] });
  }
  G.save();
}
export async function chapterEnd(res) {
  G.save(); SFX.play('fanfare');
  await new Promise(done => {
    const nxt = G.CHAPTERS[res.ch];
    const m = modal(`<div class="row sb"><div><div class="muted small">Chapter ${res.ch} complete</div><h2>${esc(res.title)}</h2></div><div class="grade">${res.grade}</div></div>
      ${Object.entries({ 'Deadlines met': res.breakdown.deadlines, 'Releases vs history': res.breakdown.releases, 'Song quality': res.breakdown.quality, 'Shows': res.breakdown.shows, 'Fans vs history': res.breakdown.fans, 'Events & awards': res.breakdown.events, 'Penalties': res.breakdown.penalties }).map(([k, v]) => `<div class="kv"><span>${k}</span><b class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' : ''}${Math.round(v)}</b></div>`).join('')}
      <div class="kv"><span>Deadlines</span><b>${res.met} of ${res.total} on time</b></div>
      ${res.projects.filter(p => p.units).map(p => `<div class="kv"><span>${esc(p.title)} first week</span><b>${G.fmtN(p.units)}${p.real ? ' vs ' + G.fmtN(p.real) : ''}</b></div>`).join('')}
      <div class="card" style="margin-top:12px;border-color:var(--gold)"><b style="color:var(--gold)">Unlocked: Rise mode</b><div class="muted small">Create your own artist from the title screen.</div></div>
      ${nxt ? '' : `<div class="card" style="margin-top:8px;border-color:var(--gold)"><b style="color:var(--gold)">Story complete</b><div class="muted small">You finished every chapter. Keep the career going in Encore: no script, your own releases and tours, festivals, awards and a legacy to build.</div></div>`}
      <div class="row" style="gap:8px;margin-top:12px">${nxt ? `<button class="btn" id="ceNext" style="flex:1">Start Ch. ${nxt.n} · ${esc(nxt.title)}</button>` : `<button class="btn" id="ceEnc" style="flex:1">Encore: keep going</button>`}<button class="btn ghost" id="ceTitle">Title</button></div>`);
    if ($('ceEnc')) $('ceEnc').onclick = async () => { const all = G.loadAll(); if (all.encore && !await ask('Replace your current Encore save?', { yes: 'Replace' })) return; closeModal(); G.startEncore(); G.save(); startPlaying(true); done(); };
    if ($('ceNext')) $('ceNext').onclick = () => { closeModal(); G.nextChapter(); G.save(); startPlaying(true); done(); };
    $('ceTitle').onclick = () => { closeModal(); titleScreen(); done(); };
  });
}

export async function yearReview(y) {
  SFX.play('fanfare');
  await new Promise(done => {
    modal(`<div class="muted small">Year in review</div><h2>${y.y}</h2>
      <div class="kv"><span>Fans</span><b>${G.fmtN(y.fans)} <span class="${y.dFans >= 0 ? 'pos' : 'neg'}">(${y.dFans >= 0 ? '+' : ''}${G.fmtN(y.dFans)})</span></b></div>
      <div class="kv"><span>Releases</span><b>${y.rel}</b></div><div class="kv"><span>Shows played</span><b>${y.shows}</b></div>
      <div class="kv"><span>Best chart peak</span><b>${y.best ? '#' + y.best : 'None'}</b></div><div class="kv"><span>Awards won</span><b>${y.awards}</b></div>
      <div class="kv"><span>Money</span><b class="${y.money >= 0 ? 'pos' : 'neg'}">${y.money >= 0 ? '+' : '-'}${G.fmtM(Math.abs(y.money))}</b></div>
      <div class="kv"><span>Legacy score</span><b style="color:var(--gold)">${G.fmtN(y.legacy)}</b></div>
      <button class="btn" id="yrOk" style="width:100%;margin-top:12px">On to ${y.y + 1}</button>`);
    $('yrOk').onclick = () => { closeModal(); done(); };
  });
}
export async function retireFlow() {
  const S = G.state(); const c = G.retire();
  SFX.play('fanfare');
  await cinematic({ set: 'stadium', anim: 'cheer', kicker: G.D.fmt(S.date, { month: 'long', day: 'numeric', year: 'numeric' }), title: 'The last bow',
    lines: [`${c.years} years. ${c.releases} releases. ${G.fmtN(c.shows)} shows.`, `${c.no1} No. 1 song${c.no1 === 1 ? '' : 's'}, ${c.awards} award${c.awards === 1 ? '' : 's'}${c.hof ? ', and a place in the Hall of Fame' : ''}.`, `${S.name} takes one last bow. Thank you, goodnight.`] });
  await new Promise(done => {
    modal(`<div class="muted small">Career complete</div><h2>${esc(c.name)}</h2>
      <div class="kv"><span>Legacy score</span><b style="color:var(--gold);font-size:22px">${G.fmtN(c.legacy)}</b></div>
      <div class="kv"><span>Years</span><b>${c.years}</b></div><div class="kv"><span>Fans</span><b>${G.fmtN(c.fans)}</b></div>
      <div class="kv"><span>Top 10 songs</span><b>${c.top10}</b></div><div class="kv"><span>Hall of Fame</span><b>${c.hof ? 'Yes' : 'No'}</b></div>
      <div class="muted small" style="margin-top:8px">Added to the Hall of Legends on the title screen.</div>
      <button class="btn" id="rtOk" style="width:100%;margin-top:12px">Back to title</button>`);
    $('rtOk').onclick = () => { closeModal(); titleScreen(); done(); };
  });
}

// ---------- phone ----------
export function autoPost() {
  const S = G.state(), a = G.dayInfo().act;
  const txt = pick(['New song in the works. Can\'t wait for you to hear it.', 'Studio day!', 'Thank you for every message. I read them all.', 'Guess what I\'m wearing on tour', 'Tiny acoustic version, just for you', 'Coffee, notebook, guitar. Perfect day.']);
  S.posts.unshift({ d: S.date, text: txt, likes: Math.round(S.followers * (.02 + R() * .05)), app: apps(G.D.year(S.date)).social });
  if (S.posts.length > 60) S.posts.pop();
}
const POSTS = [
  ['Behind the scenes', 'A blurry studio photo and a cup of tea.', { f: 1, h: 2 }],
  ['Tease new music', 'Ten seconds of a song nobody has heard.', { f: 1.4, h: 6 }],
  ['Thank the fans', 'A long, heartfelt thank-you.', { f: 1.2, h: 1, m: 4 }],
  ['Answer fan questions', 'An hour replying to comments.', { f: 1.6, h: 2, e: -8 }],
  ['Outfit photo', 'Today\'s look, from the mirror.', { f: 1.1, h: 3 }],
];
export function openPhone(app0) {
  const S = G.state(), y = G.D.year(S.date), A = apps(y), flip = A.phone !== 'smart';
  let screen = 'home';
  const ph = el(`<div id="phone"><div class="ph${flip ? ' flip' : ''}"><div class="sb"><span>${A.phone === 'desk' ? 'Front desk' : flip ? 'Cell' : G.D.fmt(S.date)}</span><span>${flip ? '▮▮▮' : '100%'}</span></div><div class="scr" id="phS"></div></div></div>`);
  ph.onclick = e => { if (e.target === ph) { ph.remove(); render(); } };
  const nav = t => `<div class="nav"><button id="phB">‹</button>${t}</div>`;
  const draw = () => {
    const sc = $('phS');
    const unread = S.mail.filter(m => !m.read).length;
    if (screen === 'home') {
      sc.innerHTML = `<div style="text-align:center;margin:18px 0 4px;font-size:44px;font-weight:300">${flip ? '' : '9:41'}</div><div class="muted" style="text-align:center">${G.D.long(S.date)}</div>
        <div class="home">${[['mail', 'Mail', '#3a8aff', '✉', unread], ['social', A.social, flip ? '#2a4a9a' : '#1da1f2', '@'], ['stream', A.stream, '#1ec28b', '♫'], ['news', 'News', '#ff6a3a', '▤'], ['cal', 'Calendar', '#e84a5f', '▦'], ...(A.photo ? [['photo', A.photo, '#c84aff', '◎']] : [])].map(([k, n, c, ic, b]) => `<button class="app" data-k="${k}"><i style="background:${c}">${ic}${b ? `<b>${b}</b>` : ''}</i>${n}</button>`).join('')}</div>
        <button class="btn ghost" id="phClose" style="width:100%;margin-top:20px">Close</button>`;
      sc.querySelectorAll('.app').forEach(b => b.onclick = () => { if (b.dataset.k === 'cal') { ph.remove(); app.UI.openPanel('career'); return; } screen = b.dataset.k; draw(); });
      $('phClose').onclick = () => { ph.remove(); render(); };
      return;
    }
    if (screen === 'mail') {
      sc.innerHTML = nav('Mail') + S.mail.map(m => `<div class="mail${m.read ? '' : ' unread'}" data-id="${m.id}"><div class="row sb"><span class="fr">${esc(m.from)}</span><span class="muted small">${G.D.fmt(m.date)}</span></div><div class="sj">${esc(m.subj)}</div>
        ${m.open ? `<div class="bd">${esc(m.body)}</div>${m.kind === 'offer' && !m.done ? `<div class="row" style="gap:6px;margin-top:8px"><button class="btn small mY" data-id="${m.id}">Accept</button><button class="btn ghost small mN" data-id="${m.id}">Decline</button></div>` : m.answer ? `<div class="pill" style="margin-top:6px">${m.answer}</div>` : ''}` : ''}</div>`).join('');
      sc.querySelectorAll('.mail').forEach(b => b.onclick = () => { const m = S.mail.find(x => x.id === b.dataset.id); m.open = !m.open; m.read = true; draw(); });
      sc.querySelectorAll('.mY,.mN').forEach(b => b.onclick = e => { e.stopPropagation(); const m = S.mail.find(x => x.id === b.dataset.id); const r = G.answerOffer(m, b.classList.contains('mY')); toast(r, 'good'); draw(); render(); });
    } else if (screen === 'social' || screen === 'photo') {
      const posted = S.lastPost === S.date;
      sc.innerHTML = nav(esc(screen === 'photo' ? A.photo : A.social)) + `<div class="muted small">${G.fmtN(S.followers)} followers</div>
        <div class="card" style="margin-top:8px"><b>${posted ? 'You already posted today' : 'New post'}</b>${posted ? '' : `<div class="opts" style="margin-top:6px">${POSTS.map((p, i) => `<button class="opt pp" data-i="${i}">${p[0]}<small>${p[1]}</small></button>`).join('')}</div>`}</div>
        ${S.posts.slice(0, 12).map(p => `<div class="post"><div class="who">${esc(S.name)}</div>${esc(p.text)}<div class="meta">${G.D.fmt(p.d)} · ♥ ${G.fmtN(p.likes)}</div></div>`).join('')}
        <div class="lbl muted small" style="margin-top:10px">Fans</div>${(S.feed || []).slice(0, 10).map(f => `<div class="post"><div class="who">${esc(f.who)}</div>${esc(f.text)}</div>`).join('') || '<div class="muted small">Quiet for now.</div>'}`;
      sc.querySelectorAll('.pp').forEach(b => b.onclick = () => {
        const p = POSTS[+b.dataset.i], fx = p[2];
        const bl = G.CHAPTERS[S.ch - 1]?.rule?.blackout;
        if (S.mode === 'legend' && bl && S.date >= bl[0] && S.date < bl[1]) { S.score -= 10; toast('You\'re supposed to be offline this era. −10', 'bad'); }
        const g = Math.round((S.followers * .008 + 80) * fx.f); S.followers += g; S.hype = Math.min(100, S.hype + fx.h); if (fx.e) S.energy += fx.e; if (fx.m) S.mood += fx.m;
        S.lastPost = S.date; S.counts.social = (S.counts.social || 0) + 1;
        S.posts.unshift({ d: S.date, text: p[1], likes: Math.round(S.followers * (.03 + R() * .06)) });
        S.feed = [{ who: '@' + pick(['fan', 'luv', 'music', 'starlight', 'echo']) + (R() * 999 | 0), text: pick(FAN_LINES) }, ...(S.feed || [])].slice(0, 30);
        toast(`Posted. +${G.fmtN(g)} followers`, 'good'); draw(); render();
      });
    } else if (screen === 'stream') {
      const rel = S.songs.filter(s => s.released).sort((a, b) => b.week - a.week);
      const cid = A.stream === 'Spotify' && G.D.year(S.date) >= 2013 ? 'spotify' : A.stream === 'iTunes' ? 'itunes' : 'hot100';
      const chart = (app.CH.chartRows(cid) || []).slice(0, 20).map(r => ({ r: r.r, t: r.t, a: r.a, me: r.me }));
      sc.innerHTML = nav(esc(A.stream)) + `<div class="card"><div class="muted small">This week · ${A.metric === 'sales' ? 'sales & radio' : 'streams'}</div><b style="font-size:22px">${G.fmtN(S.catalogPlays || 0)}</b><div class="muted small">≈ ${G.fmtM(S.weekRoyalty || 0)} in royalties</div></div>
        <div class="lbl muted small">Your songs</div>${rel.slice(0, 15).map(s => `<div class="chart"><span class="rk">${s.rank || '–'}</span><span style="flex:1"><b>${esc(s.title)}</b><div class="muted small">${G.fmtN(s.week)} this week · ${G.fmtN(s.plays)} total${s.peak ? ' · peak #' + s.peak : ''}</div></span></div>`).join('') || '<div class="muted small">Nothing released yet.</div>'}
        <div class="lbl muted small" style="margin-top:10px">${esc(app.CH.chartName(cid))} · top 20</div>${chart.length ? '' : '<div class="muted small">The first chart comes out Monday.</div>'}${chart.map(c => `<div class="chart"><span class="rk">${c.r}</span><span style="flex:1;${c.me ? 'color:var(--ice);font-weight:800' : ''}">${esc(c.t)}<div class="muted small">${esc(c.a)}</div></span></div>`).join('')}`;
    } else if (screen === 'news') {
      sc.innerHTML = nav('News') + S.news.map(n => `<div class="post"><div class="meta">${G.D.fmt(n.d, { month: 'short', day: 'numeric', year: 'numeric' })}</div>${esc(n.t)}</div>`).join('');
    }
    if ($('phB')) $('phB').onclick = () => { screen = 'home'; draw(); };
  };
  if (app0) screen = app0;
  draw();
}

function closeAll() { ['title', 'modal', 'phone', 'cine'].forEach(i => { const e = $(i); if (e) e.remove(); }); }

// ---------- version ----------
// The release notes newer than `since`, or all of them.
export function whatsNew(since) {
  const list = NOTES.filter(n => !since || cmpVer(n[0], since) > 0);
  const m = modal(`<h2>${since ? "What's new" : 'Version history'}</h2><div class="muted small" style="margin-bottom:8px">You're playing version ${VERSION}.</div>
    ${list.map(([v, d, items]) => `<div class="card"><div class="row sb"><b>Version ${v}</b><span class="muted small">${d}</span></div><ul class="vnotes">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
    <button class="btn" id="wnOk" style="width:100%;margin-top:8px">Got it</button>`);
  $('wnOk').onclick = () => closeModal();
  return m;
}
// After an update, show what changed once. First-time players skip this.
export function versionOnBoot() {
  let seen = null; try { seen = localStorage.getItem('legends-seen-version'); localStorage.setItem('legends-seen-version', VERSION); } catch (e) { /* storage blocked */ }
  if (seen && cmpVer(VERSION, seen) > 0) whatsNew(seen);
  checkForUpdate();
  setInterval(checkForUpdate, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
}
// Ask the server which version is live; offer a reload when it is newer than this one.
let offered = null;
export async function checkForUpdate() {
  let live;
  try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; live = (await r.json()).version; } catch (e) { return; }
  if (!live || cmpVer(live, VERSION) <= 0 || offered === live) return;
  offered = live;
  const old = document.getElementById('upd'); if (old) old.remove();
  const b = document.createElement('div'); b.id = 'upd';
  b.innerHTML = `<span><b>Version ${esc(live)} is out.</b> You have ${VERSION}.</span><button class="btn small" id="updGo">Update</button><button class="x" id="updX" aria-label="Dismiss">✕</button>`;
  document.body.appendChild(b);
  $('updX').onclick = () => b.remove();
  $('updGo').onclick = async () => {
    $('updGo').textContent = 'Updating…'; G.save();
    // Refresh the cached game files first, so the reload picks up the new code.
    const files = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && /\.(js|json|png)(\?|$)/.test(u));
    await Promise.all(files.map(u => fetch(u, { cache: 'reload' }).catch(() => 0)));
    location.reload();
  };
}

// ---------- release cycle ----------
// A week before a release: pick one promo push (or none).
export function promoModal(p) {
  return new Promise(res => {
    const S = G.state(), cost = G.promoCost(p);
    const m = modal(`<div class="muted small">Release in 7 days · ${G.D.fmt(p.release)}</div><h2>Promo for ${esc(p.title)}</h2>
      <div class="muted" style="margin-bottom:10px">Pick one push for release week. More hype means a bigger first week.</div>
      <div style="display:flex;flex-direction:column;gap:8px">${Object.entries(G.PROMOS).map(([k, P]) => `<button class="opt prm" data-k="${k}" style="text-align:left" ${P.cost && S.money < cost ? 'disabled' : ''}><b>${esc(P.name)}</b><small>${esc(P.desc)} · +${P.hype} hype · +${Math.round((P.boost - 1) * 100)}% first week${P.energy ? ` · −${P.energy} energy` : ''}${P.cost ? ` · ${G.fmtM(cost)}` : ''}</small></button>`).join('')}
      <button class="btn ghost prm" data-k="">Skip promo</button></div>`);
    m.querySelectorAll('.prm').forEach(b => b.onclick = () => { const msg = G.choosePromo(p, b.dataset.k); closeModal(); toast(msg, b.dataset.k ? 'good' : ''); render(); res(); });
  });
}
// The music video premiere for a new song.
export async function premiereEvent(r) {
  const s = r.song;
  await cinematic({
    set: 'film', anim: 'pose', winAnim: 'cheer', kicker: 'Music video premiere', title: `"${s.title}"`, fx: ['spot'],
    lines: [r.day1 ? `The video for "${s.title}" premieres on ${r.where}. Fans count down in the live chat.` : `The video for "${s.title}" premieres on ${r.where}. It's on every hour.`,
      r.day1 ? `${G.fmtN(r.day1)} views in the first 24 hours.` : 'Fans tape it off the TV to watch again.',
      `+${G.fmtN(Math.max(0, r.fans))} fans`],
  });
}
// Every number for one song.
export function songStats(s) {
  const plat = Object.entries(s.plat || {}).sort((a, b) => b[1] - a[1]), vp = Object.entries(s.vplat || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...plat.map(x => x[1]));
  const m = modal(`<div class="muted small">${s.single ? 'Single · ' : ''}Released ${s.relDate ? G.D.fmt(s.relDate, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</div><h2>${esc(s.title)}</h2>
    ${s.cert ? `<span class="pill gold">${s.cert}</span>` : ''}
    <div class="stats3" style="margin-top:10px"><div><b>${G.fmtN(s.sold || 0)}</b><span>copies sold</span></div><div><b>${G.fmtN(s.streams || 0)}</b><span>streams</span></div><div><b>${G.fmtN(s.views || 0)}</b><span>video views</span></div></div>
    <div class="kv" style="margin-top:8px"><span>Chart peak</span><b>${s.peak ? 'No. ' + s.peak : '—'}</b></div><div class="kv"><span>This week</span><b>${s.rank ? 'No. ' + s.rank : 'Off the chart'}</b></div><div class="kv"><span>Quality</span><b>${s.q}</b></div>
    ${plat.length ? `<div class="lbl">Streams by service</div>${plat.map(([k, v]) => `<div class="pbar"><span>${esc(k)}</span><i><b style="width:${v / max * 100}%"></b></i><em>${G.fmtN(v)}</em></div>`).join('')}` : '<div class="muted small" style="margin-top:10px">No streaming services yet in this era. Every copy is sold in stores.</div>'}
    ${vp.length ? `<div class="lbl">Video views</div>${vp.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${G.fmtN(v)}</b></div>`).join('')}` : ''}
    <button class="btn" id="ssOk" style="width:100%;margin-top:14px">Close</button>`);
  $('ssOk').onclick = () => closeModal();
}
