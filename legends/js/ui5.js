// Charts, chart day, award shows and rival release clashes.
import * as G from './game.js';
import * as CH from './charts.js';
import * as AW from './awards.js';
import { esc, toast, render } from './ui.js';
import { cinematic } from './ui2.js';
import * as SFX from './sfx.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; document.body.appendChild(n); return n; };
const modal = html => { const old = $('modal'); if (old) old.remove(); return el(`<div id="modal"><div class="box">${html}</div></div>`); };
const close = () => { const m = $('modal'); if (m) m.remove(); };
const mv = r => r.mv === 'NEW' ? '<span class="mv new">NEW</span>' : r.mv === 'RE' ? '<span class="mv new">RE</span>' : r.mv > 0 ? `<span class="mv up">▲${r.mv}</span>` : r.mv < 0 ? `<span class="mv dn">▼${-r.mv}</span>` : '<span class="mv">=</span>';
const row = r => `<div class="chart${r.me ? ' me' : ''}"><span class="rk">${r.r}</span>${mv(r)}<span style="flex:1;min-width:0"><b class="ell">${esc(r.t)}</b><div class="muted small ell">${esc(r.a)}</div></span><span class="muted small" style="text-align:right;white-space:nowrap">${r.wks} wk${r.wks > 1 ? 's' : ''}<br>peak ${r.pk}</span></div>`;

// ---------- the Charts screen ----------
const GROUPS = [['mine', 'Yours'], ['main', 'Billboard'], ['genre', 'Genre'], ['radio', 'Radio'], ['stream', 'Streaming']];
let grp = 'mine', pick = {}, all = false;
export function panel(body) {
  const S = G.state(), on = CH.chartsOn();
  $('pTitle').textContent = 'Charts';
  const groups = GROUPS.filter(([k]) => k === 'mine' || on.some(c => c.grp === k));
  if (!groups.some(g => g[0] === grp)) grp = 'mine';
  $('pTabs').innerHTML = groups.map(([k, n]) => `<button class="tab${grp === k ? ' on' : ''}" data-k="${k}">${n}</button>`).join('');
  $('pTabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { grp = b.dataset.k; all = false; panel(body); });
  const wk = S.cs && S.cs.wk;
  if (!wk) { body.innerHTML = '<div class="card muted">The first charts come out next Monday.</div>'; return; }
  const dated = `<div class="muted small" style="margin:-2px 0 8px">Charts dated ${G.D.fmt(wk, { month: 'long', day: 'numeric', year: 'numeric' })} · new charts every Monday</div>`;
  if (grp === 'mine') { body.innerHTML = dated + mine(); return; }
  const list = on.filter(c => c.grp === grp);
  const cur = list.find(c => c.id === pick[grp]) || list[0]; pick[grp] = cur.id;
  const rows = CH.chartRows(cur.id), shown = all ? rows : rows.slice(0, 40), me = rows.filter(r => r.me);
  body.innerHTML = dated + `<div class="opts" style="margin-bottom:8px">${list.map(c => `<button class="opt chp${c.id === cur.id ? ' on' : ''}" data-c="${c.id}">${esc(CH.chartName(c))}</button>`).join('')}</div>
    ${me.length ? `<div class="card" style="border-color:var(--ice)"><b>You this week</b>${me.map(row).join('')}</div>` : `<div class="muted small" style="margin-bottom:6px">You're not on the ${esc(CH.chartName(cur))} this week.</div>`}
    <div class="card">${shown.map(row).join('')}${rows.length > shown.length ? `<button class="btn ghost" id="chAll" style="width:100%;margin-top:8px">Show all ${rows.length}</button>` : ''}</div>`;
  body.querySelectorAll('.chp').forEach(b => b.onclick = () => { pick[grp] = b.dataset.c; all = false; panel(body); });
  if ($('chAll')) $('chAll').onclick = () => { all = true; panel(body); };
}
function mine() {
  const S = G.state(), me = CH.myEntries();
  let h = `<div class="card"><h3>Where you are</h3>${me.length ? me.map(r => `<div class="kv"><span>${esc(r.cname)}<div class="muted small ell">${esc(r.t)}</div></span><b>#${r.r} ${mv(r)}</b></div>`).join('') : '<div class="muted small">Nothing of yours is charting this week.</div>'}</div>`;
  const drops = CH.upcomingDrops().filter(d => d.date >= S.date).slice(0, 5);
  if (drops.length) h += `<div class="card"><h3>Big albums coming</h3><div class="muted small" style="margin-bottom:4px">Releasing the same week as one of these makes No. 1 harder.</div>${drops.map(d => { const clash = S.projects.find(p => p.status === 'open' && p.release && Math.abs(G.D.diff(p.release, d.date)) <= 6); return `<div class="kv"><span><b>${esc(d.title)}</b><div class="muted small">${esc(d.artist)}${clash ? ` · <span style="color:var(--warn)">same week as ${esc(clash.title)}</span>` : ''}</div></span><b>${G.D.fmt(d.date)}</b></div>`; }).join('')}</div>`;
  const aw = AW.upcoming();
  if (aw.length) h += `<div class="card"><h3>Award season</h3>${aw.map(c => `<div class="kv"><span><b>${esc(c.name)}</b><div class="muted small">${c.noms.length} nomination${c.noms.length > 1 ? 's' : ''} · ${c.go ? (c.perf ? 'going and performing' : 'going') : c.busy ? 'watching from the road' : 'watching from home'}</div></span><b>${G.D.fmt(c.date)}</b></div>`).join('')}</div>`;
  // best runs
  const recs = [];
  for (const o of S.songs.concat(S.projects)) if (o.cpk) for (const [c, [pk, wks]] of Object.entries(o.cpk)) recs.push({ c, pk, wks, t: o.title, alb: !o.pid });
  const best = {}; for (const r of recs) if (!best[r.c] || r.pk < best[r.c].pk || (r.pk === best[r.c].pk && r.wks > best[r.c].wks)) best[r.c] = r;
  const ord = CH.CHARTS.filter(c => best[c.id]);
  if (ord.length) h += `<div class="card"><h3>Career best</h3>${ord.map(c => { const b = best[c.id], n1 = recs.filter(r => r.c === c.id && r.pk === 1).length; return `<div class="kv"><span>${esc(CH.chartName(c))}<div class="muted small ell">${b.alb ? esc(b.t) : `"${esc(b.t)}"`} · ${b.wks} weeks</div></span><b>#${b.pk}${n1 > 1 ? ` <span class="muted small">(${n1} No. 1s)</span>` : ''}</b></div>`; }).join('')}</div>`;
  return h;
}

export function topLine() { const me = CH.myEntries().filter(r => r.chart === 'hot100' || r.chart === 'bb200').sort((a, b) => a.r - b.r)[0]; return me ? `${esc(me.t)}: #${me.r} on the ${me.chart === 'hot100' ? 'Hot 100' : 'Billboard 200'}` : ''; }

// ---------- chart day ----------
export async function chartDay(info) {
  const rows = CH.chartRows('hot100').slice(0, 10).reverse(), me = CH.myEntries().filter(r => r.chart === 'hot100' || r.chart === 'bb200');
  const no1 = info.lines.some(l => /No\. 1 /.test(l));
  if (no1) SFX.play('fanfare'); else SFX.play('good');
  return new Promise(done => {
    const m = modal(`<div class="muted small">Chart day · ${G.D.fmt(info.week, { month: 'long', day: 'numeric', year: 'numeric' })}</div><h2>${no1 ? '🏆 Number one!' : '📈 This week\'s charts'}</h2>
      ${info.lines.map(l => `<div class="card" style="border-color:var(--gold);margin:6px 0"><b>${esc(l)}</b></div>`).join('')}
      <div class="lbl">Hot 100 · the top 10, counting down</div><div id="cdl"></div>
      ${me.length ? `<div class="lbl">Your entries</div>${me.map(r => `<div class="kv"><span>${esc(r.cname)}<div class="muted small ell">${esc(r.t)}</div></span><b>#${r.r} ${mv(r)}</b></div>`).join('')}` : ''}
      <button class="btn" id="cdX" style="width:100%;margin-top:12px">Nice</button>`);
    const box = $('cdl'); let i = 0;
    const tick = () => { if (!$('cdl') || i >= rows.length) return; box.insertAdjacentHTML('afterbegin', row(rows[i]).replace('class="chart', 'class="chart cdin')); if (rows[i].me) SFX.play('hit'); else SFX.play('tick'); i++; setTimeout(tick, rows[i - 1].r <= 3 ? 700 : 320); };
    tick();
    $('cdX').onclick = () => { close(); done(); };
  });
}

// ---------- award shows ----------
export async function nominations(key) {
  const c = AW.nomsFor(key); if (!c) return;
  SFX.play('fanfare');
  return new Promise(done => {
    let perf = c.perform;
    const m = modal(`<div class="muted small">${esc(c.name)} · ${G.D.fmt(c.date, { month: 'long', day: 'numeric', year: 'numeric' })}</div><h2>You're nominated!</h2>
      <div class="muted small" style="margin-bottom:6px">${c.noms.length} nomination${c.noms.length > 1 ? 's' : ''}. Here's who you're up against.</div>
      ${c.noms.map(n => `<div class="card" style="margin:6px 0"><b>${esc(n.cat)}</b><div style="color:var(--ice);font-weight:700">${esc(n.mine)}</div><div class="muted small">${n.others.map(esc).join(' · ')}</div></div>`).join('')}
      ${c.busy ? `<div class="card" style="border-color:var(--warn)">You're booked that night (${esc(c.busy)}). You'll watch from the road.</div>` : c.perform ? `<label class="row" style="gap:8px;margin:8px 0"><input type="checkbox" id="nmP" checked> <span><b>They want you to perform.</b><div class="muted small">A great performance boosts hype and fans. A shaky one doesn't.</div></span></label>` : ''}
      <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${c.busy ? '<button class="btn" id="nmH">OK</button>' : '<button class="btn" id="nmGo">I\'ll be there</button><button class="btn ghost" id="nmH">Watch from home</button>'}</div>`);
    if ($('nmP')) $('nmP').onchange = e => { perf = e.target.checked; };
    if ($('nmGo')) $('nmGo').onclick = () => { AW.rsvp(key, true, perf); close(); toast(`The ${c.short} are on your calendar for ${G.D.fmt(c.date)}.`, 'good'); render(); done(); };
    $('nmH').onclick = () => { AW.rsvp(key, false); close(); render(); done(); };
  });
}
function chooseLook(c) {
  return new Promise(res => {
    const m = modal(`<div class="muted small">${esc(c.name)} · red carpet</div><h2>What are you wearing?</h2>
      <div style="display:flex;flex-direction:column;gap:6px">${AW.LOOKS.map(l => `<button class="opt lk" data-k="${l.id}" style="text-align:left"><b>${esc(l.name)}</b><small>${esc(l.desc)}</small></button>`).join('')}</div>`);
    m.querySelectorAll('.lk').forEach(b => b.onclick = () => { close(); res(b.dataset.k); });
  });
}
// Hit the beat three times as the light sweeps across.
function performGame(c) {
  return new Promise(res => {
    const m = modal(`<div class="muted small">${esc(c.name)} · live on TV</div><h2>Your performance</h2>
      <div class="muted small">Tap when the light hits the gold zone. Three big moments.</div>
      <div id="pfBar" style="position:relative;height:46px;border-radius:14px;background:rgba(255,255,255,.08);margin:16px 0;overflow:hidden"><div style="position:absolute;left:42%;width:16%;top:0;bottom:0;background:rgba(242,193,74,.35);border-left:2px solid var(--gold);border-right:2px solid var(--gold)"></div><div id="pfDot" style="position:absolute;top:6px;width:34px;height:34px;border-radius:50%;background:#fff;box-shadow:0 0 18px #fff"></div></div>
      <div id="pfMsg" class="small" style="min-height:20px;text-align:center"></div><button class="btn" id="pfTap" style="width:100%;margin-top:8px">Tap!</button>`);
    let t0 = performance.now(), sc = [], speed = 1.1, raf;
    const pos = () => { const x = ((performance.now() - t0) / 1000 * speed) % 2; return x < 1 ? x : 2 - x; };
    const draw = () => { const d = $('pfDot'); if (!d) return; d.style.left = `calc(${pos() * 100}% - ${pos() * 34}px)`; raf = requestAnimationFrame(draw); };
    draw();
    $('pfTap').onclick = () => {
      const x = pos(), err = Math.abs(x - .5), s = clampN(1 - err / .35); sc.push(s); speed += .35;
      $('pfMsg').innerHTML = s > .8 ? '<b style="color:var(--gold)">Perfect!</b>' : s > .5 ? '<b style="color:var(--good)">Great</b>' : s > .2 ? 'Okay' : '<span style="color:var(--bad)">Missed it</span>';
      SFX.play(s > .5 ? 'hit' : 'tick');
      if (sc.length >= 3) { cancelAnimationFrame(raf); setTimeout(() => { close(); res(sc.reduce((a, b) => a + b, 0) / 3); }, 600); }
    };
  });
}
const clampN = v => Math.max(0, Math.min(1, v));
export async function ceremony(key) {
  const c = AW.nomsFor(key); if (!c || c.res) return;
  const look = await chooseLook(c);
  const perf = c.perf ? await performGame(c) : null;
  const r = AW.resolve(key, { look, perf });
  const L = AW.LOOKS.find(x => x.id === look);
  await cinematic({
    set: 'awards', anim: 'pose', fx: ['spot'], costume: AW.carpetLook(look), kicker: G.D.fmt(c.date, { month: 'long', day: 'numeric', year: 'numeric' }), title: c.name,
    lines: [`The red carpet. You're wearing your ${L.name.toLowerCase()}.`, r.carpet === 'best' ? 'You top every best-dressed list tonight.' : r.carpet === 'worst' ? 'The fashion critics are not kind. Fans love it anyway.' : 'The cameras flash. A good look.'],
    after: async (say, st, mid) => {
      if (r.perf != null) { st.artist.setAnim('sing'); st.setFX(['spot', 'lights']); st.setCrowdEnergy(r.perf / 100); SFX.play('crowd', r.perf / 100); await say(`You perform. ${r.perf >= 85 ? 'A standing ovation. The moment of the night.' : r.perf >= 65 ? 'A strong performance.' : 'A few shaky moments, but you get through it.'}<br><span style="color:var(--ice);font-weight:800">Performance ${r.perf}%${r.perfFans ? ` · ${r.perfFans >= 0 ? '+' : '−'}${G.fmtN(Math.abs(r.perfFans))} fans` : ''}</span>`); }
      st.setFX(['spot']); st.artist.setAnim('clap');
      for (const n of c.noms) {
        await say(`<b>${esc(n.cat)}</b><br><span class="muted">The nominees are:</span><br>${[n.mine].concat(n.others).sort().map(x => x === n.mine ? `<b style="color:var(--ice)">${esc(x)}</b>` : esc(x)).join('<br>')}`);
        mid.innerHTML = '<div class="sub" style="font-size:24px">And the award goes to…</div>'; SFX.play('tick'); await wait(1500);
        st.artist.setAnim(n.won ? 'trophy' : 'clap'); st.setCrowdEnergy(n.won ? 1 : .5);
        if (n.won) { st.setFX(['spot', 'confetti']); SFX.play('fanfare'); } else { st.setFX(['spot']); SFX.play('down'); }
        await say(n.won ? `<b style="font-size:26px;color:var(--gold)">${esc(n.mine)}!</b><br>You win ${esc(n.cat)}.` : `<b style="font-size:20px">${esc(n.winner)}</b><br>Not this time. You clap and smile for the cameras.`);
      }
      await say(r.wins.length ? `<b style="color:var(--gold);font-size:22px">${r.wins.length} win${r.wins.length > 1 ? 's' : ''} tonight</b><br>${r.wins.map(esc).join('<br>')}` : `<b>No wins tonight.</b><br>${c.noms.length} nomination${c.noms.length > 1 ? 's' : ''} is still a big night.`);
    },
  });
  G.save();
}

// ---------- a big rival album lands on your release week ----------
export async function clash(info) {
  const S = G.state(), p = info.p, c = info.c, rise = S.mode === 'rise';
  SFX.play('bad');
  return new Promise(done => {
    const early = G.D.add(p.release, -7), canEarly = rise && G.D.diff(S.date, early) > 10;
    modal(`<div class="muted small">Release clash</div><h2>${esc(c.artist)} is dropping</h2>
      <div class="card"><b>${esc(c.title)}</b> by ${esc(c.artist)} comes out ${G.D.fmt(c.date, { month: 'long', day: 'numeric' })}: the same week as <b>${esc(p.title)}</b> (${G.D.fmt(p.release, { month: 'long', day: 'numeric' })}). ${c.size > 4 ? 'It\'s one of the biggest albums of the year.' : 'It\'s a big one.'}</div>
      <div class="muted small" style="margin:6px 0">${rise ? 'Going head to head splits the attention: expect a smaller first week and a harder fight for No. 1.' : 'Your release date is set by history, so you hold your ground. The charts will be a fight.'}</div>
      <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
        ${rise ? `${canEarly ? `<button class="btn ghost" id="clE">Move a week earlier (${G.D.fmt(early)})</button>` : ''}<button class="btn ghost" id="clL">Move a week later (${G.D.fmt(G.D.add(p.release, 7))})</button>` : ''}
        <button class="btn" id="clH">Hold the date</button></div>`);
    const fin = msg => { close(); if (msg) toast(msg, 'good'); render(); done(); };
    if ($('clE')) $('clE').onclick = () => { G.moveRelease(p, -7); fin(`${p.title} now comes out ${G.D.fmt(p.release)}.`); };
    if ($('clL')) $('clL').onclick = () => { G.moveRelease(p, 7); fin(`${p.title} now comes out ${G.D.fmt(p.release)}.`); };
    $('clH').onclick = () => fin();
  });
}
