/* Headliner shared toolkit for the newer games. Plain script, exposes window.HL.
   Saves, random helpers, formatting, modals, toasts, sound, version check,
   and the Headliner Universe registry that ties every game together. */
(function () {
const HL = window.HL = {};

// ---------------------------------------------------------------- random + maths
HL.rand = (a, b) => a + Math.random() * (b - a);
HL.int = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
HL.pick = a => a[Math.floor(Math.random() * a.length)];
HL.chance = p => Math.random() < p;
HL.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
HL.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
HL.sample = (a, n) => HL.shuffle(a).slice(0, n);
HL.uid = () => Math.random().toString(36).slice(2, 9);
HL.sum = a => a.reduce((s, x) => s + x, 0);
HL.avg = a => a.length ? HL.sum(a) / a.length : 0;
HL.weighted = (items, w) => { const ws = items.map(w); let r = Math.random() * HL.sum(ws); for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; };

// ---------------------------------------------------------------- formatting
HL.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
HL.num = n => { n = Number(n) || 0; const a = Math.abs(n); if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B'; if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M'; if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K'; return String(Math.round(n)); };
HL.money = n => (n < 0 ? '-$' : '$') + HL.num(Math.abs(n));
HL.pct = n => Math.round(n) + '%';
HL.ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || 'th');
HL.initials = s => String(s).split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
HL.hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
HL.av = (name, size) => `<div class="av" style="background:hsl(${HL.hue(name)} 65% 70%)${size ? `;width:${size}px;height:${size}px` : ''}">${HL.esc(HL.initials(name))}</div>`;
HL.stars = (v, of = 5) => { const n = Math.round(HL.clamp(v, 0, of)); return '★'.repeat(n) + '☆'.repeat(of - n); };
HL.meter = (label, v, max = 100, cls = '', shown) => `<div class="meter ${cls}"><div class="top"><span>${HL.esc(label)}</span><b>${shown != null ? shown : Math.round(v)}</b></div><div class="tr"><div class="fl" style="width:${HL.clamp(v / max * 100, 0, 100)}%"></div></div></div>`;
HL.grade = s => s >= 92 ? 'A+' : s >= 85 ? 'A' : s >= 78 ? 'B+' : s >= 70 ? 'B' : s >= 62 ? 'C+' : s >= 54 ? 'C' : s >= 45 ? 'D' : 'F';

// ---------------------------------------------------------------- storage
HL.store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  keys() { try { return Object.keys(localStorage); } catch (e) { return []; } }
};
HL.slots = (prefix, n = 3) => ({
  n,
  key: i => prefix + 'slot' + i,
  list() { return Array.from({ length: n }, (_, i) => { const s = HL.store.get(prefix + 'slot' + i, null); return s ? { i, label: s._label || 'Saved game', when: s._saved || 0 } : { i, empty: true }; }); },
  load(i) { return HL.store.get(prefix + 'slot' + i, null); },
  save(i, st, label) { st._label = label; st._saved = Date.now(); return HL.store.set(prefix + 'slot' + i, st); },
  del(i) { HL.store.del(prefix + 'slot' + i); }
});
HL.when = t => { if (!t) return ''; const d = new Date(t); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };

// ---------------------------------------------------------------- dom
HL.$ = s => document.querySelector(s);
/* Delegated listener tied to the root's current content: once the root's innerHTML is replaced,
   the old handler switches itself off, so re-rendered screens never stack up stale handlers. */
HL.on = (root, sel, ev, fn) => {
  const tok = root.firstChild;
  const h = e => { if (root.firstChild !== tok) { root.removeEventListener(ev, h); return; } const t = e.target.closest(sel); if (t && root.contains(t)) fn(e, t); };
  root.addEventListener(ev, h);
};

let toastBox;
HL.toast = (msg, kind = '') => {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.id = 'toasts'; document.body.appendChild(toastBox); }
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; toastBox.appendChild(t);
  setTimeout(() => t.remove(), 2800);
};

/* modal({ title, body (html), stage: fn(el) to mount 3D, choices: [{ t, sub, cls, fn, disabled, keep }], close: true })
   A choice's fn runs, then the modal closes unless keep is true. Returns a handle with close() and el. */
const openModals = [];
HL.modal = o => {
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = (o.stageHTML || '') + (o.title ? `<h2>${o.title}</h2>` : '') + (o.body || '') +
    (o.choices && o.choices.length ? `<div class="choices">${o.choices.map((c, i) => `<button class="${c.btn ? 'btn ' + (c.cls || '') + ' block' : 'choice ' + (c.cls || '')}" data-i="${i}" ${c.disabled ? 'disabled' : ''}>${c.btn ? c.t : `<b>${c.t}</b>${c.sub ? `<span>${c.sub}</span>` : ''}`}</button>`).join('')}</div>` : '');
  scrim.appendChild(m); document.body.appendChild(scrim);
  let stageHandle = null;
  const h = {
    el: m, close() { if (stageHandle && stageHandle.dispose) stageHandle.dispose(); scrim.remove(); const i = openModals.indexOf(h); if (i >= 0) openModals.splice(i, 1); if (o.onClose) o.onClose(); }
  };
  openModals.push(h);
  if (o.stage) { const box = m.querySelector('.stage3d'); if (box) stageHandle = o.stage(box); }
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b || b.disabled || !m.contains(b)) return;
    const c = o.choices[+b.dataset.i]; HL.sfx('click');
    if (!c.keep) h.close();
    if (c.fn) c.fn(h);
  });
  if (o.close !== false) scrim.addEventListener('click', e => { if (e.target === scrim) h.close(); });
  if (o.onOpen) o.onOpen(h);
  const f = m.querySelector('button:not(:disabled)'); if (f && !o.noFocus) setTimeout(() => f.focus({ preventScroll: true }), 30);
  return h;
};
HL.closeModals = () => openModals.slice().forEach(h => h.close());
HL.alert = (title, body, then) => HL.modal({ title, body: `<p>${body}</p>`, choices: [{ t: 'OK', btn: true, cls: 'primary', fn: then }] });
HL.confirm = (title, body, yes, no, yesLabel = 'Yes', noLabel = 'Cancel') => HL.modal({ title, body: `<p>${body}</p>`, choices: [{ t: yesLabel, btn: true, cls: 'primary', fn: yes }, { t: noLabel, btn: true, cls: 'ghost', fn: no }] });
// a queue so several event cards show one after another
HL.queue = (items, done) => { const next = () => { const it = items.shift(); if (!it) { if (done) done(); return; } it(next); }; next(); };

// ---------------------------------------------------------------- sound (tiny synth, no files)
let actx = null;
HL.soundOn = () => HL.store.get('hl-sound', true);
HL.setSound = v => HL.store.set('hl-sound', !!v);
HL.sfx = kind => {
  if (!HL.soundOn()) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    const tone = (f, d, type = 'sine', v = .08, at = 0) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g); g.connect(actx.destination); o.start(t + at); o.stop(t + at + d + .02); };
    if (kind === 'click') tone(660, .05, 'triangle', .04);
    else if (kind === 'good') { tone(523, .12, 'triangle'); tone(784, .18, 'triangle', .08, .09); }
    else if (kind === 'bad') { tone(220, .18, 'sawtooth', .05); tone(165, .25, 'sawtooth', .05, .12); }
    else if (kind === 'cheer') { [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, i * .07)); }
    else if (kind === 'beat') tone(110, .09, 'sine', .14);
    else if (kind === 'tick') tone(1200, .03, 'square', .03);
    else if (kind === 'flash') tone(2400, .04, 'square', .02);
  } catch (e) { }
};

// ---------------------------------------------------------------- three.js loader (optional)
HL.load3D = cb => {
  if (window.THREE) return cb(true);
  if (HL.store.get('hl-3d', true) === false) return cb(false);
  const srcs = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'];
  const tryN = i => {
    if (i >= srcs.length) return cb(false);
    const s = document.createElement('script'); s.src = srcs[i]; s.onload = () => cb(!!window.THREE); s.onerror = () => { s.remove(); tryN(i + 1); };
    document.head.appendChild(s);
  };
  tryN(0);
};

// ---------------------------------------------------------------- version check
/* HL.version({ id, v, notes: [[v, 'text'], ...] }): shows a banner when version.json has a newer number. */
const vcmp = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) - (B[i] || 0); } return 0; };
HL.version = o => {
  HL.VER = o;
  const check = () => fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => {
    if (j && j.v && vcmp(j.v, o.v) > 0 && !document.querySelector('.verbar')) {
      const b = document.createElement('div'); b.className = 'verbar'; b.innerHTML = `<span>Version ${HL.esc(j.v)} is out</span><button>Update</button>`;
      b.querySelector('button').onclick = () => { location.replace(location.pathname + '?v=' + j.v); };
      document.body.appendChild(b);
    }
  }).catch(() => { });
  setTimeout(check, 1500); setInterval(check, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  const seen = HL.store.get(o.id + '-seen-version', null);
  if (seen && seen !== o.v) setTimeout(() => HL.whatsNew(), 600);
  HL.store.set(o.id + '-seen-version', o.v);
};
HL.whatsNew = () => { const o = HL.VER; if (!o) return; HL.modal({ title: `What's new in ${HL.esc(o.v)}`, body: `<div class="list">${o.notes.slice(0, 6).map(([v, t]) => `<div class="li"><div class="main"><b>Version ${HL.esc(v)}</b><span>${HL.esc(t)}</span></div></div>`).join('')}</div>`, choices: [{ t: 'Nice', btn: true, cls: 'primary' }] }); };
HL.settings = (extraHTML = '', onBack) => {
  const o = HL.VER || { v: '?', notes: [] };
  const h = HL.modal({
    title: 'Settings', body: `
    <div class="list">
      <div class="li"><div class="main"><b>Sound effects</b><span>Little beeps and cheers</span></div><button class="btn sm" id="hlSnd">${HL.soundOn() ? 'On' : 'Off'}</button></div>
      <div class="li"><div class="main"><b>3D scenes</b><span>Turn off if your phone gets hot</span></div><button class="btn sm" id="hl3d">${HL.store.get('hl-3d', true) ? 'On' : 'Off'}</button></div>
      <div class="li"><div class="main"><b>Version ${HL.esc(o.v)}</b><span>${HL.esc((o.notes[0] || [])[1] || '')}</span></div><button class="btn sm" id="hlNew">What's new</button></div>
    </div>${extraHTML}
    <p class="small muted" style="margin-top:12px">Part of <a href="../universe/" style="color:var(--acc)">Headliner Universe</a>. Your progress here shows up in the Universe hub.</p>`,
    choices: [{ t: 'Close', btn: true, cls: 'ghost', fn: onBack }]
  });
  h.el.querySelector('#hlSnd').onclick = e => { HL.setSound(!HL.soundOn()); e.target.textContent = HL.soundOn() ? 'On' : 'Off'; };
  h.el.querySelector('#hl3d').onclick = e => { const v = !HL.store.get('hl-3d', true); HL.store.set('hl-3d', v); e.target.textContent = v ? 'On' : 'Off'; if (!v && window.S3) S3.ok = false; };
  h.el.querySelector('#hlNew').onclick = () => { h.close(); HL.whatsNew(); };
  return h;
};

// ---------------------------------------------------------------- Headliner Universe
HL.GAMES = [
  { id: 'headliner', name: 'Headliner', url: '', blurb: 'The original: busk, tour, become a legend.', keys: ['headliner_'] },
  { id: 'legends', name: 'Headliner Legends', url: 'legends/', blurb: 'Play real artists\' careers in 3D.', keys: ['legends-'] },
  { id: 'linernotes', name: 'Platinum Rush', url: 'linernotes/', blurb: 'Week-by-week music career.', keys: ['ln-'] },
  { id: 'finalcut', name: 'Final Cut', url: 'finalcut/', blurb: 'Hollywood acting career.', keys: ['fc-'] },
  { id: 'eras', name: 'The Eras Life', url: 'eras/', blurb: 'Taylor, Beyoncé and Gaga, era by era.', keys: ['eras-'] },
  { id: 'nashville', name: 'Nashville', url: 'nashville/', blurb: 'Make it or fake it in Music City.', keys: ['nmof_', 'musiccity_'] },
  { id: 'dreamacademy', name: 'Dream Academy', url: 'dreamacademy/', blurb: 'Girl group survival story.', keys: ['da-'] },
  { id: 'idolagency', name: 'K-Pop Idol Agency', url: 'idolagency/', blurb: 'Run a K-pop agency.', keys: ['kpopagency_', 'ia-'] },
  { id: 'kpop', name: 'Debut Dream', url: 'kpop/', blurb: 'Trainee to idol.', keys: ['debutdream_'] },
  { id: 'festival', name: 'Festival Tycoon', url: 'festival/', blurb: 'Build a music festival.', keys: ['festival_'] },
  { id: 'manager', name: 'Manager: 360 Deal', url: 'manager/', blurb: 'Manage six artists.', keys: ['mgr_'] },
  { id: 'ar', name: 'A&R: The Talent Scout', url: 'ar/', blurb: 'Sign the next big thing.', keys: ['ar_'] },
  { id: 'decades', name: 'Decades', url: 'decades/', blurb: 'A band from 1965 to now.', keys: ['decades_'] },
  { id: 'comeback', name: 'Comeback Tour', url: 'comeback/', blurb: 'Reunite a broken band.', keys: ['comeback_'] },
  { id: 'onehit', name: 'One-Hit Wonder', url: 'one-hit-wonder/', blurb: 'Survive your viral hit.', keys: ['ohw_'] },
  { id: 'showrunner', name: 'Showrunner', url: 'showrunner/', blurb: 'Make a TV series last ten seasons.', keys: ['sr-'], isNew: true },
  { id: 'redcarpet', name: 'Red Carpet', url: 'redcarpet/', blurb: 'Style the stars.', keys: ['rc-'], isNew: true },
  { id: 'theedit', name: 'The Edit', url: 'theedit/', blurb: 'Produce a reality dating show.', keys: ['te-'], isNew: true },
  { id: 'openingnight', name: 'Opening Night', url: 'openingnight/', blurb: 'Produce a Broadway musical.', keys: ['on-'], isNew: true },
  { id: 'backlot', name: 'Backlot', url: 'backlot/', blurb: 'Run a studio from 1927 to today.', keys: ['bl-'], isNew: true },
  { id: 'formation', name: 'Formation', url: 'formation/', blurb: 'Choreograph tours and comebacks.', keys: ['fm-'], isNew: true },
  { id: 'childstar', name: 'Child Star', url: 'childstar/', blurb: 'Grow up famous, 8 to 40.', keys: ['cs-'], isNew: true }
];
const UK = 'hl-universe';
HL.uni = {
  all() { return HL.store.get(UK, { games: {}, news: [], ach: {} }); },
  save(u) { HL.store.set(UK, u); },
  /* register(gameId, { summary, chars: [{ name, role, look, fame, note }], hof: [{ name, title, score, look }] }) */
  register(id, data) {
    const u = HL.uni.all(); const g = u.games[id] || { chars: [], hof: [] };
    g.last = Date.now(); g.plays = (g.plays || 0) + (data.newRun ? 1 : 0);
    if (data.summary) g.summary = data.summary;
    if (data.stats) g.stats = Object.assign(g.stats || {}, data.stats);
    (data.chars || []).forEach(c => { const i = g.chars.findIndex(x => x.name === c.name); if (i >= 0) g.chars[i] = Object.assign(g.chars[i], c); else g.chars.push(c); });
    g.chars = g.chars.slice(-24);
    (data.hof || []).forEach(h => { if (!g.hof.some(x => x.name === h.name && x.title === h.title)) g.hof.push(Object.assign({ when: Date.now() }, h)); });
    g.hof = g.hof.slice(-30);
    u.games[id] = g; HL.uni.save(u);
  },
  news(id, text) { const u = HL.uni.all(); u.news.unshift({ id, text, when: Date.now() }); u.news = u.news.slice(0, 80); HL.uni.save(u); },
  ach(id, key, label) { const u = HL.uni.all(); const k = id + ':' + key; if (u.ach[k]) return false; u.ach[k] = { label, when: Date.now() }; HL.uni.save(u); HL.toast('Achievement: ' + label, 'good'); HL.sfx('cheer'); return true; },
  profile() { return HL.store.get('hl-profile', null); },
  /* characters made in other games, for cameo casting */
  cameos(exceptId) { const u = HL.uni.all(); const out = []; Object.entries(u.games).forEach(([gid, g]) => { if (gid === exceptId) return; (g.chars || []).forEach(c => out.push(Object.assign({ from: gid, fromName: (HL.GAMES.find(x => x.id === gid) || {}).name || gid }, c))); }); const p = HL.uni.profile(); if (p && p.name) out.unshift({ name: p.name, role: 'Your Universe star', look: p.look, fame: 60, from: 'universe', fromName: 'Headliner Universe' }); return out; },
  played(game) { const ks = HL.store.keys(); return game.keys.some(p => ks.some(k => k.startsWith(p))) || !!HL.uni.all().games[game.id]; }
};
})();
