// Headless Rise playthrough: plan weeks, accept every offer, release when ready.
import * as G from '../js/game.js';
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
G.newRise({ name: 'Nova', genre: 'Pop', look: {}, home: 'Austin' });
const S = G.state(); const log = []; let days = 0;
while (days < +(process.argv[2] || 730)) {
  if (G.D.dow(S.date) === 1 || days === 0) G.autoPlanWeek(G.D.monday(S.date));
  for (const t of S.tours) if (t.status === 'planning' && G.D.diff(S.date, t.open) < 30) G.autoTour(t, true);
  const beats = G.runDay(); days++;
  for (const m of S.mail) if (m.kind === 'offer' && !m.done) log.push(S.date + ' offer ' + m.subject + ' -> ' + G.answerOffer(m, true));
  for (const b of beats) {
    if (b.songWritten) G.finishWriting(b.songWritten, { title: 'Song ' + b.songWritten.slot, theme: 'Love', angleQ: 70, structure: { q: 4 }, cowriter: 'solo' });
    if (b.songRecorded) G.finishRecording(b.songRecorded, .7);
    if (b.release) { const rc = G.releaseCheck(b.release); log.push(S.date + ' release ' + JSON.stringify(G.doRelease(b.release, rc.ready ? 'full' : rc.canCut ? 'cut' : 'delay')).slice(0, 140)); }
    if (b.gig) log.push(S.date + ' gig ' + JSON.stringify(G.playGig(b.gig)));
    if (b.toast && b.bad) log.push(S.date + ' BAD ' + b.toast);
  }
  if (G.D.dow(S.date) === 0 && days % 91 < 7) log.push(`${S.date} fans ${G.fmtN(G.fans())} money ${G.fmtM(S.money)} songs ${S.songs.length} label ${S.label ? S.label.name : '-'}`);
}
console.log(log.join('\n'));
