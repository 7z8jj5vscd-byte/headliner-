// Boot, scene control and the week-play loop.
import { Stage } from './stage.js';
import { defaultLook } from './avatar.js';
import * as G from './game.js';
import { ACTS, FIXED_ACTS } from './world.js';
import * as UI from './ui.js';
import * as U2 from './ui2.js';
import * as U3 from './ui3.js';
import * as U4 from './ui4.js';
import * as U5 from './ui5.js';
import * as U6 from './ui6.js';
import * as CH from './charts.js';
import * as EX from './extras.js';
import * as FB from './fanbase.js';
import * as CR from './crew.js';
import * as U7 from './ui7.js';
import * as U8 from './ui8.js';
import * as U9 from './ui9.js';
import * as TK from './tickets.js';
import * as BZ from './business.js';
import * as SFX from './sfx.js';

const app = window.app = { G, UI, U2, U3, U4, U5, U6, U7, U8, U9, TK, CH, EX, FB, CR, BZ, busy: false, stopReq: false };
const wait = ms => new Promise(r => setTimeout(r, ms));

function boot() {
  let stage;
  try { stage = new Stage(document.getElementById('c')); }
  catch (e) { document.getElementById('loadMsg').textContent = 'This device could not start 3D graphics. Try another browser.'; throw e; }
  app.stage = stage;
  stage.setArtist(defaultLook({ hair: 'puffs', skin: '#8a5536', top: 'crop', topCol: '#6a5a52', bottom: 'baggy', botCol: '#f2c14a', botFin: 'gloss', glasses: true, phones: true }));
  stage.setSet('street'); stage.setFrame('creator'); stage.artist.setAnim('pose', true);
  // drag to spin the artist
  const cv = stage.renderer.domElement; let lx = null;
  cv.addEventListener('pointerdown', e => { lx = e.clientX; stage.dragging = true; });
  addEventListener('pointermove', e => { if (lx === null) return; stage.dragV = (e.clientX - lx) * .008; lx = e.clientX; });
  addEventListener('pointerup', () => { lx = null; stage.dragging = false; });
  addEventListener('resize', () => stage.setFrame(stage.frameMode || 'side'));
  UI.init(app); U2.init(app); U3.init(app); U4.init(app); U5.init(app); U6.init(app); U7.init(app); U8.init(app); U9.init(app);
  setTimeout(() => { const l = document.getElementById('loading'); l.style.opacity = 0; setTimeout(() => l.remove(), 600); window.__ready = true; }, 400);
  U2.titleScreen();
  U2.versionOnBoot();
}

// ---------- scenes ----------
app.sceneFor = function (info) {
  if (!info) return { set: 'street', anim: 'idle' };
  if (info.act === 'show') return { set: G.showSet(info.tour, info.show.city), anim: 'sing' };
  if (info.act === 'opener') return { set: 'arena', anim: 'guitar' };
  if (info.act === 'side') return { set: (info.gig && info.gig.data.set) || 'street', anim: (info.gig && info.gig.data.anim) || 'wave' };
  if (info.act === 'festival') return { set: (info.gig && info.gig.data.set) || 'festival', anim: 'sing' };
  if (info.act === 'awardshow' || info.act === 'ceremony') return { set: 'awards', anim: 'wave' };
  const A = ACTS[info.act] || FIXED_ACTS[info.act];
  if (!A) return { set: 'street', anim: 'idle' };
  let set = A.set, anim = A.anim;
  const S = G.state();
  if (S && S.mode === 'legend' && S.flags.lockdown && S.date >= '2020-03-16' && S.date < '2021-01-01' && ['bedroom', 'studio', 'home'].includes(set)) set = 'cabin';
  if (info.act === 'write' && S && S.skills.guitar > 55 && Math.random() < .4) anim = 'guitar';
  if (info.act === 'record' && Math.random() < .5) anim = 'sing';
  return { set, anim };
};
app.setScene = function (set, anim, frame = 'side') {
  const st = app.stage; st.setSet(set); st.artist.setAnim(anim); if (st.frameMode !== frame) st.setFrame(frame);
  if (set === 'arena' || set === 'stadium' || set.startsWith('fest')) st.setCrowdEnergy(.8);
};
app.idleScene = function () {
  const S = G.state(); if (!S) return;
  const info = G.dayInfo(S.date), sc = app.sceneFor(info);
  app.setScene(sc.set, info.act === 'rest' ? 'idle' : 'idle');
};
app.applyLook = function () { const S = G.state(); app.stage.setArtist(defaultLook(S.look)); };

// ---------- the play loop ----------
app.play = async function (mode = 'week') {
  if (app.busy) return; app.busy = true; app.stopReq = false; UI.render();
  const S = G.state();
  const startMon = G.D.monday(S.date);
  let steps = 0;
  const target = mode === 'day' ? 1 : mode === 'week' ? 7 - ((G.D.dow(S.date) + 6) % 7) : 400;
  const nd = mode === 'deadline' ? G.nextDeadline() : null;
  try {
    while (steps < target && !app.stopReq) {
      const s = G.state();
      if (mode !== 'day' && G.D.dow(s.date) === 1 && steps > 0 && mode === 'week') break;
      { const mon = G.D.monday(s.date); if (!Object.keys(s.plan).some(d => d >= mon && d < G.D.add(mon, 7))) { G.autoPlanWeek(mon); if (mode !== 'deadline') UI.toast('No plan for this week, so your manager filled it in.'); } }
      const fast = mode === 'deadline';
      { // show night: plan it and perform it yourself, or let it play out
        const inf = G.dayInfo(s.date);
        if ((inf.act === 'show' || inf.act === 'opener') && !fast && s.settings.perform !== false && !inf.tour.autoRest && inf.show && !inf.show.done) {
          const how = await U3.preShow(inf.tour, inf.show);
          if (how === 'perform' && inf.tour.tonight) inf.tour.tonight.perf = await U3.perform(inf.tour, inf.show, inf.tour.tonight);
        }
      }
      const beats = G.runDay(); steps++;
      await app.handleBeats(beats, fast);
      UI.render();
      if (G.state() !== s) break; // chapter changed
      if (s.chapterDone) break;
      if (fast && nd && s.date > nd.date) break;
      if (fast && steps > 3 && beats.some(b => b.story || b.release || b.promo || b.rollout || b.noms || b.clash || b.leak || b.chapterEnd)) break;
    }
  } catch (e) { console.error(e); UI.toast('Something went wrong: ' + e.message, 'bad'); }
  G.save();
  app.busy = false; UI.render(); app.idleScene();
};
app.stop = () => { app.stopReq = true; };

app.handleBeats = async function (beats, fast) {
  const S = G.state(), speed = S.settings.speed || 1;
  let dayMs = (fast ? 380 : 1100) / speed;
  for (const b of beats) {
    if (b.day) {
      const sc = app.sceneFor(b.day); app.setScene(sc.set, sc.anim);
      UI.setNow(b.day.label, '');
    } else if (b.caption) UI.setNow(null, b.caption);
    else if (b.toast) UI.toast(b.toast, b.good ? 'good' : b.bad ? 'bad' : '');
    else if (b.story) { await U2.storyEvent(b.story); dayMs = 200; }
    else if (b.songWritten) { await U2.songModal(b.songWritten); }
    else if (b.songRecorded) { if (S.settings.minigames) await U2.takeModal(b.songRecorded); else { const q = G.finishRecording(b.songRecorded, .5 + Math.random() * .35); UI.toast(`"${b.songRecorded.title}" recorded. Vocal take ${q}`); } }
    else if (b.release) { await U2.releaseFlow(b.release); dayMs = 200; }
    else if (b.promo) { await U2.promoModal(b.promo); }
    else if (b.rollout) { await U4.rolloutMeeting(b.rollout); }
    else if (b.charts) { if (fast || S.settings.chartDay === false) SFX.play('up'); if (fast || S.settings.chartDay === false) UI.toast('📈 ' + b.charts.lines[0] + (b.charts.lines.length > 1 ? ` (+${b.charts.lines.length - 1} more)` : ''), 'good'); else await U5.chartDay(b.charts); }
    else if (b.noms) { SFX.play('chime'); await U5.nominations(b.noms); }
    else if (b.ceremony) { await U5.ceremony(b.ceremony); dayMs = 200; }
    else if (b.clash) { await U5.clash(b.clash); }
    else if (b.leak) { await U6.leak(b.leak); }
    else if (b.egg) { if (fast) { app.FB.plantEgg(b.egg, 'post', 'medium'); UI.toast(`🥚 Your team planted an Easter egg for ${b.egg.title}.`); } else await U6.egg(b.egg); }
    else if (b.premiere) { if (fast) UI.toast(`The "${b.premiere.song.title}" video premieres${b.premiere.day1 ? `: ${G.fmtN(b.premiere.day1)} views in a day` : ` on ${b.premiere.where}`}`, 'good'); else { await U2.premiereEvent(b.premiere); dayMs = 200; } }
    else if (b.show && b.show.performed) { await U3.showResult(b.show); dayMs = 200; }
    else if (b.show) {
      const t = b.show.tour, first = t.shows.filter(x => x.done).length === 1;
      if (!fast && (first || b.show.rating >= 92 || t.shows.filter(x => x.done).length % 12 === 0)) await U2.showNight(b.show);
      else { app.stage.setCrowdEnergy(b.show.rating / 100); if (!fast) SFX.play('drum'); UI.setNow(null, `${b.show.city}: ${b.show.rating}% rating · ${G.fmtN(b.show.att)} people · ${G.fmtM(b.show.money)}`); }
    }
    else if (b.gig) { await U2.gigEvent(b.gig); dayMs = 200; }
    else if (b.post) U2.autoPost();
    else if (b.chapterEnd) { await U2.chapterEnd(b.chapterEnd); return; }
    else if (b.yearReview) { await U2.yearReview(b.yearReview); dayMs = 200; }
    else if (b.farewellDone) { await U2.retireFlow(); return; }
  }
  UI.render();
  await wait(dayMs);
};

boot();
