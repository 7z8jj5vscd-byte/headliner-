// Long-career test for Rise (or Encore): an auto-player that plans weeks, starts new
// releases when idle, books tours after releases and accepts offers. Prints one line a year.
// usage: node career.mjs [years=30] [encore-legend-id]
import * as G from '../js/game.js';
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
const years = +(process.argv[2] || 30), enc = process.argv[3];
if (enc) { // play a Legend to the end quickly, then continue in Encore
  G.newLegend(G.LEGENDS[enc].chapters.length, null, enc); const S0 = G.state(); S0.date = G.D.add(S0.date, 0);
  while (!S0.chapterDone) { if (G.D.dow(S0.date) === 1) G.autoPlanWeek(G.D.monday(S0.date)); const b = G.runDay(); for (const x of b) { if (x.songWritten) G.finishWriting(x.songWritten, { title: 'S', theme: 'Love', angleQ: 70, structure: { q: 4 }, cowriter: 'solo' }); if (x.songRecorded) G.finishRecording(x.songRecorded, .7); if (x.release) G.doRelease(x.release, 'full'); } }
  G.startEncore();
} else G.newRise({ name: 'Nova', genre: 'pop', look: {}, home: 'Austin' });
const S = G.state(), start = S.date, t0 = Date.now(); let days = 0, lastY = G.D.year(S.date), errs = 0;
const yearRow = () => {
  const venue = G.riseVenue(); const peaks = S.songs.filter(s => s.peak).map(s => s.peak);
  console.log(`${lastY}  fans ${G.fmtN(G.fans()).padStart(6)}  money ${G.fmtM(S.money).padStart(7)}  releases ${S.projects.filter(p => p.status === 'released').length.toString().padStart(2)}  shows ${String(S.totals.shows).padStart(4)}  best #${Math.min(...peaks, 999)}  awards ${S.trophies.length}  ach ${Object.keys(S.ach || {}).length}  legacy ${S.legacy | 0}  ${venue}  ${S.label ? S.label.name : S.ownLabel ? 'own label' : 'free agent'}${S.hof ? '  HALL OF FAME' : ''}  energy ${S.energy | 0}  save ${(G.save(), JSON.stringify(G.state()).length / 1024) | 0}KB`);
};
while (G.D.diff(start, S.date) < years * 365) {
  try {
    if (G.D.dow(S.date) === 1 || days === 0) {
      if (!G.openProjects().length) { const big = S.projects.length % 3 !== 2; G.createProject({ type: big ? 'album' : 'ep', title: 'Record ' + (S.projects.length + 1), songs: big ? 11 : 5, release: G.D.add(S.date, big ? 196 : 98) }); }
      const live = S.tours.find(t => t.status !== 'done' && t.status !== 'cancelled');
      const lastRel = S.projects.filter(p => p.status === 'released').sort((a, b) => a.relDate < b.relDate ? 1 : -1)[0];
      if (!live && lastRel && G.D.diff(lastRel.relDate, S.date) < 60 && G.fans() > 2000) G.bookRiseTour(G.fans() < 4e5 ? 16 : G.fans() < 5e6 ? 30 : 50);
      G.autoPlanWeek(G.D.monday(S.date));
    }
    for (const t of S.tours) if (t.status === 'planning' && G.D.diff(S.date, t.open) < 30) G.autoTour(t, true);
    const beats = G.runDay(); days++;
    for (const m of S.mail) if (m.kind === 'offer' && !m.done) G.answerOffer(m, !(m.data && m.data.type === 'label' && S.ownLabel));
    for (const b of beats) {
      if (b.songWritten) G.finishWriting(b.songWritten, { title: 'Song ' + b.songWritten.slot, theme: 'Love', angleQ: 72, structure: { q: 4 }, cowriter: 'solo' });
      if (b.songRecorded) G.finishRecording(b.songRecorded, .72);
      if (b.release) { const rc = G.releaseCheck(b.release); G.doRelease(b.release, rc.ready ? 'full' : rc.canCut ? 'cut' : 'delay'); }
      if (b.gig) G.playGig(b.gig);
      if (b.story && b.story.choices) G.applyFx(b.story.choices[0].fx, b.story);
    }
  } catch (e) { if (errs++ < 5) console.log('ERROR', S.date, e.stack.split('\n').slice(0, 3).join(' | ')); }
  if (G.D.year(S.date) !== lastY) { yearRow(); lastY = G.D.year(S.date); }
  if (S.retired) break;
}
if (process.env.FAREWELL && !S.retired) {
  while (S.tours.some(t => t.status !== 'done' && t.status !== 'cancelled')) G.runDay();
  const t = G.farewell(); console.log('farewell booked:', t.name, t.shows.length, 'shows, opens', t.open);
  let retiredBy = null;
  for (let i = 0; i < 900 && !retiredBy; i++) { if (G.D.dow(S.date) === 1) G.autoPlanWeek(G.D.monday(S.date)); for (const x of S.tours) if (x.status === 'planning' && G.D.diff(S.date, x.open) < 30) G.autoTour(x, true); const b = G.runDay(); for (const x of b) { if (x.farewellDone) retiredBy = G.retire(); if (x.release) G.doRelease(x.release, 'cut'); if (x.songWritten) G.finishWriting(x.songWritten, { title: 'S', theme: 'Love', angleQ: 70, structure: { q: 4 }, cowriter: 'solo' }); if (x.songRecorded) G.finishRecording(x.songRecorded, .7); if (x.gig) G.playGig(x.gig); } }
  console.log('retired:', JSON.stringify(retiredBy && { ...retiredBy, look: undefined }));
  console.log('hall:', (G.loadAll().hall || []).length, 'rise save left:', !!G.loadAll().rise);
}
console.log(`done: ${days} days in ${Date.now() - t0}ms, errors ${errs}, mail ${S.mail.length}, songs ${S.songs.length}, news ${S.news.length}`);
console.log('No.1 songs', S.songs.filter(s => s.peak === 1).length, 'top10', S.songs.filter(s => s.peak && s.peak <= 10).length, 'top40', S.songs.filter(s => s.peak && s.peak <= 40).length, 'of', S.songs.filter(s => s.released).length);
