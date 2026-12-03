// Headless playthrough: auto-plans every week and answers every prompt.
import * as G from '../js/game.js';
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const n = +(process.argv[2] || 1), full = process.argv[3] === 'all', lid = process.argv[4] || 'taylor';
G.newLegend(n, null, lid);
let S = G.state(), days = 0, log = [];
while (true) {
  if (G.D.dow(S.date) === 1 || days === 0) G.autoPlanWeek(G.D.monday(S.date));
  for (const t of S.tours) if (t.status === 'planning' && G.D.diff(S.date, t.open) < 30) G.autoTour(t, true);
  const beats = G.runDay(); days++;
  for (const b of beats) {
    if (b.songWritten) G.finishWriting(b.songWritten, { title: 'Song ' + b.songWritten.slot, theme: 'Love', angleQ: 70, structure: { q: 4 }, cowriter: 'solo' });
    if (b.songRecorded) G.finishRecording(b.songRecorded, .7);
    if (b.story) { const ev = b.story; if (ev.choices) G.applyFx(ev.choices[0].fx, ev); if (ev.award) log.push(ev.title + ': ' + (G.resolveAward(ev) ? 'WON' : 'lost')); }
    if (b.release) { const rc = G.releaseCheck(b.release); const r = G.doRelease(b.release, rc.ready ? 'full' : rc.canCut ? 'cut' : 'delay'); log.push(`${S.date} release ${b.release.title}: ${JSON.stringify(r).slice(0, 160)}`); }
    if (b.toast && (b.bad || /On time|Missed/.test(b.toast))) log.push(S.date + ' ' + b.toast);
    if (b.chapterEnd) { log.push('END ' + JSON.stringify(b.chapterEnd)); }
  }
  if (S.chapterDone) { if (!full || S.ch >= G.CHAPTERS.length) break; G.nextChapter(); S = G.state(); log.push('--- chapter ' + S.ch); }
  if (days > 30000) break;
}
console.log(log.join('\n'));
console.log('fans', G.fmtN(G.fans()), 'mult', S.fanMult.toFixed(2), 'money', G.fmtM(S.money), 'score', S.score, 'energy', S.energy, 'followers', G.fmtN(S.followers));
