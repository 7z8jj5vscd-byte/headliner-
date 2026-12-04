// Release planning: genre, forecasts and the rollout meeting.
import * as G from './game.js';
import { genreName } from './world.js';
import { esc, toast, render } from './ui.js';
import { cinematic } from './ui2.js';

let app;
export function init(a) { app = a; }
const $ = id => document.getElementById(id);
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; document.body.appendChild(n); return n; };
const modal = html => { const old = $('modal'); if (old) old.remove(); return el(`<div id="modal"><div class="box">${html}</div></div>`); };
const close = () => { const m = $('modal'); if (m) m.remove(); };
const pct = m => `${m >= 1 ? '+' : '−'}${Math.abs(Math.round((m - 1) * 100))}%`;
const title = s => s ? (s.title || `Track ${s.slot}`) : '';

// ---------- genre ----------
export function genrePicker(p) {
  return new Promise(done => {
    const draw = () => {
      const opts = G.genreOptions(p).sort((a, b) => (b.hist - a.hist) || b.mult - a.mult), cur = G.projGenre(p);
      const hot = t => t >= 1.1 ? ['Hot right now', 'var(--gold)'] : t >= .97 ? ['Popular', 'var(--good)'] : t >= .85 ? ['Steady', 'var(--ink)'] : ['Out of fashion', 'var(--dim)'];
      const fit = f => f >= 1 ? 'your fans\' sound' : f >= .97 ? 'a small step' : 'a big switch';
      const m = modal(`<div class="muted small">${esc(p.title)} · ${G.D.year(p.release)}</div><h2>Choose a genre</h2>
        <div class="muted small" style="margin-bottom:8px">Genres rise and fall with the times. A hot genre sells more; a big switch can lose some fans at first.${G.state().mode === 'legend' ? ' The real album\'s genre is marked.' : ''}</div>
        <div style="display:flex;flex-direction:column;gap:6px">${opts.map(o => { const h = hot(o.trend); return `<button class="opt gpk${cur === o.id ? ' on' : ''}" data-g="${o.id}" style="text-align:left"><b>${esc(o.name)}</b>${o.hist ? ' <span class="pill gold">what really happened</span>' : ''}<small><span style="color:${h[1]}">${h[0]}</span> · ${fit(o.fit)} · first week ${pct(o.mult)}</small></button>`; }).join('')}</div>
        <button class="btn ghost" id="gpX" style="width:100%;margin-top:10px">Done</button>`);
      m.querySelectorAll('.gpk').forEach(b => b.onclick = () => { G.setGenre(p, b.dataset.g); draw(); render(); });
      $('gpX').onclick = () => { close(); render(); done(); };
    };
    draw();
  });
}

// ---------- full forecast ----------
export function forecastModal(p) {
  const f = G.forecast(p), gm = G.genreMult(p), rm = G.rolloutMult(p);
  const m = modal(`<div class="muted small">${esc(p.title)} · out ${G.D.fmt(p.release, { month: 'short', day: 'numeric', year: 'numeric' })}</div><h2>Forecast</h2>
    <div class="muted small">${Math.round(f.done * 100)}% of the songs are finished, so this is ${f.done < .5 ? 'a rough guess' : f.done < .9 ? 'getting clearer' : 'a confident call'}. ${esc(f.outlook)}.</div>
    <div class="stats3" style="margin:10px 0"><div><b>${G.fmtN(f.units)}</b><small>first week (${G.fmtN(f.lo)}–${G.fmtN(f.hi)})</small></div><div><b>+${G.fmtN(f.fans)}</b><small>new fans</small></div><div><b>${f.avgQ}</b><small>expected quality</small></div></div>
    <div class="lbl">What drives it</div>
    <div class="kv"><span>Hype on release day</span><b>${f.hype}</b></div>
    <div class="kv"><span>Genre: ${esc(genreName(G.projGenre(p)))}</span><b>${pct(gm)}</b></div>
    <div class="kv"><span>Rollout plan</span><b>${p.rollout ? pct(rm) : 'not planned'}</b></div>
    <div class="kv"><span>Promo push</span><b>${p.promoBoost ? pct(p.promoBoost) : 'chosen 7 days out'}</b></div>
    <div class="lbl">Money</div>
    <div class="kv"><span>First-week revenue</span><b>${G.fmtM(f.revenue)}</b></div>
    <div class="kv"><span>First-year revenue (est.)</span><b>${G.fmtM(f.firstYear)}</b></div>
    ${f.costs.producer ? `<div class="kv"><span>Producer</span><b class="neg">−${G.fmtM(f.costs.producer)}</b></div>` : ''}
    <div class="kv"><span>Rollout</span><b class="neg">−${G.fmtM(f.costs.rollout)}</b></div>
    ${f.costs.promo ? `<div class="kv"><span>Promo</span><b class="neg">−${G.fmtM(f.costs.promo)}</b></div>` : ''}
    <div class="kv"><span><b>Profit</b></span><b class="${f.profit >= 0 ? 'pos' : 'neg'}">${G.fmtM(f.profit)}</b></div>
    <button class="btn" id="fcX" style="width:100%;margin-top:12px">Close</button>`);
  $('fcX').onclick = close;
}

// ---------- the rollout meeting ----------
// The team pitches plans; you build your own and see how it ranks against every option.
export async function rolloutMeeting(p, manual) {
  const S = G.state(), y = G.D.year(S.date), phone = y >= 2010 && (p.title.length % 2 === 0);
  if (!manual && !phone) await cinematic({ set: 'office', anim: 'think', kicker: 'Rollout meeting', title: p.title, who: ['manager', 'exec'],
    lines: [`Your team sits down to plan how ${p.title} comes out on ${G.D.fmt(p.release, { month: 'long', day: 'numeric' })}.`, 'Everyone has an opinion. The numbers will tell you who is right.'] });
  const opts = G.rolloutOptions(p), best = opts[0];
  const ss = G.projSongs(p).filter(s => !s.cut);
  const pickBy = fn => (opts.find(fn) || best).plan;
  const team = [
    ['🧑‍💼', 'Your manager', Math.random() < .6 ? best.plan : (opts[1] || best).plan],
    ['🏢', 'The label', pickBy(o => o.plan.video === 2 && o.plan.style === 'announce')],
    ['📱', 'Your social team', pickBy(o => o.plan.style === 'tease') || pickBy(o => o.plan.style === 'announce')],
  ];
  const sum = pl => pl.style === 'surprise' ? `Surprise drop, ${G.ROLL_VIDEO[pl.video].name.toLowerCase()}.` : `Lead with "${title(ss.find(s => s.id === pl.lead))}"${pl.second ? `, then "${title(ss.find(s => s.id === pl.second))}"` : ''}. ${G.ROLL_STYLES[pl.style].name}${S.mode === 'rise' ? `, single ${pl.weeks} weeks out` : ''}, ${G.ROLL_VIDEO[pl.video].name.toLowerCase()}.`;
  const plan = Object.assign({}, p.rollout || { style: 'announce', video: 1, lead: (ss.slice().sort((a, b) => G.songQ(b) - G.songQ(a))[0] || {}).id, second: null, weeks: 4 });
  const singles = S.singles.filter(sg => sg.project === p.id && !sg.rise);
  return new Promise(done => {
    const draw = () => {
      const f = G.forecast(p, plan), rk = G.rolloutRank(p, plan), surprise = plan.style === 'surprise';
      const col = rk.rank === 1 ? 'var(--gold)' : rk.rank <= Math.ceil(rk.of * .1) ? 'var(--good)' : rk.rank <= rk.of / 2 ? 'var(--warn)' : 'var(--bad)';
      const sq = s => s.w >= 100 ? G.songQ(s) : null;
      const m = modal(`${phone ? `<div class="phonechat"><div class="hdr">📱 Group chat · ${esc(p.title)} rollout</div>` : `<div class="muted small">Rollout meeting · out ${G.D.fmt(p.release)}</div><h2>${esc(p.title)}</h2>`}
        ${team.map(([av, who, pl]) => `<div class="rteam"><span class="av">${av}</span><div class="bub"><b>${who}</b>${esc(sum(pl))} <button class="btn ghost small tuse" data-w="${who}" style="padding:2px 8px;margin-top:4px">Use this</button></div></div>`).join('')}
        ${phone ? '</div>' : ''}
        <div class="fcast"><div class="row sb"><b>Your plan</b><span class="muted small">cost ${G.fmtM(G.rolloutCost(p, plan))}</span></div>
          <div class="stats3"><div><b>${G.fmtN(f.units)}</b><small>first week</small></div><div><b class="${f.profit >= 0 ? 'pos' : 'neg'}">${G.fmtM(f.profit)}</b><small>first-year profit</small></div><div><b>+${G.fmtN(f.fans)}</b><small>new fans</small></div></div>
          <div class="rrank" style="background:rgba(255,255,255,.06);color:${col}">${rk.rank === 1 ? '★ The best plan on the table' : `Ranks #${rk.rank} of ${rk.of} plans`}<div class="muted small" style="font-weight:600">The best plan makes ${G.fmtM(rk.best.f.profit)} (${G.fmtN(rk.best.f.units)} first week)</div></div></div>
        <div class="lbl">How it comes out</div><div class="opts">${G.rollStyles().map(st => `<button class="opt rst${plan.style === st.k ? ' on' : ''}" data-k="${st.k}">${esc(st.name)}<small>${esc(st.desc)}</small></button>`).join('')}</div>
        ${surprise ? '' : `<div class="lbl">Lead single</div><div class="opts">${ss.map(s => `<button class="opt rlead${plan.lead === s.id ? ' on' : ''}" data-s="${s.id}">${esc(title(s))}<small>${sq(s) != null ? 'quality ' + sq(s) : 'not written yet'}</small></button>`).join('')}</div>
        <div class="lbl">Second single</div><div class="opts"><button class="opt rsec${!plan.second ? ' on' : ''}" data-s="">None</button>${ss.filter(s => s.id !== plan.lead).map(s => `<button class="opt rsec${plan.second === s.id ? ' on' : ''}" data-s="${s.id}">${esc(title(s))}</button>`).join('')}</div>
        ${S.mode === 'rise' ? `<div class="lbl">Lead single comes out</div><div class="opts">${[2, 4, 6, 8].map(w => `<button class="opt rwk${plan.weeks === w ? ' on' : ''}" data-w="${w}">${w} weeks before</button>`).join('')}</div>`
          : singles.length ? `<div class="muted small" style="margin-top:6px">Single dates are set by history: ${singles.map(sg => `${esc(sg.label)} ${G.D.fmt(sg.release)}`).join(' · ')}.</div>` : ''}`}
        <div class="lbl">Music video for the lead single</div><div class="opts">${G.ROLL_VIDEO.map((v, i) => `<button class="opt rvid${(plan.video || 0) === i ? ' on' : ''}" data-i="${i}">${v.name}<small>${v.cost ? G.fmtM(Math.round(G.rolloutCost(p, { style: 'quiet', video: i }))) : 'free'}</small></button>`).join('')}</div>
        <div class="choices" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><button class="btn" id="rlGo">Lock it in</button>${manual ? '<button class="btn ghost" id="rlX">Not now</button>' : ''}</div>`);
      m.querySelectorAll('.tuse').forEach(b => b.onclick = () => { Object.assign(plan, team.find(t => t[1] === b.dataset.w)[2]); draw(); });
      m.querySelectorAll('.rst').forEach(b => b.onclick = () => { plan.style = b.dataset.k; draw(); });
      m.querySelectorAll('.rlead').forEach(b => b.onclick = () => { plan.lead = b.dataset.s; if (plan.second === plan.lead) plan.second = null; draw(); });
      m.querySelectorAll('.rsec').forEach(b => b.onclick = () => { plan.second = b.dataset.s || null; draw(); });
      m.querySelectorAll('.rwk').forEach(b => b.onclick = () => { plan.weeks = +b.dataset.w; draw(); });
      m.querySelectorAll('.rvid').forEach(b => b.onclick = () => { plan.video = +b.dataset.i; draw(); });
      $('rlGo').onclick = () => {
        const extra = G.rolloutCost(p, plan) - (p.rollout ? G.rolloutCost(p) : 0);
        if (extra > S.money) return toast('Not enough money for that plan.', 'bad');
        const r = G.setRollout(p, plan); close();
        toast(r === 1 ? `Best plan on the table! The team is fired up: +6 hype, +25 score.` : `Rollout locked in (#${r} of ${rk.of} plans).`, r === 1 ? 'good' : '');
        render(); done();
      };
      if ($('rlX')) $('rlX').onclick = () => { close(); done(); };
    };
    draw();
  });
}
