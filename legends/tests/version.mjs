// Checks that js/version.js, its release notes, version.json and the file addresses in index.html agree.
// `node version.mjs --stamp` writes the current version into version.json and index.html.
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { VERSION, NOTES, cmpVer } from '../js/version.js';
const root = new URL('../', import.meta.url);
// index.html loads every game file as js/x.js?v=VERSION (through the import map), so a phone never mixes old and new files.
function stampedHtml(html) {
  const map = { three: 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', 'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/' };
  for (const f of readdirSync(new URL('js/', root)).filter(f => f.endsWith('.js')).sort()) map['./js/' + f] = './js/' + f + '?v=' + VERSION;
  return html.replace(/<script type="importmap">.*?<\/script>/s, `<script type="importmap">${JSON.stringify({ imports: map })}</script>`)
    .replace(/<script type="module" src="js\/main\.js[^"]*"><\/script>/, `<script type="module" src="js/main.js?v=${VERSION}"></script>`);
}
if (process.argv.includes('--stamp')) {
  writeFileSync(new URL('version.json', root), JSON.stringify({ version: VERSION }) + '\n');
  const p = new URL('index.html', root); writeFileSync(p, stampedHtml(readFileSync(p, 'utf8')));
}
const html = readFileSync(new URL('index.html', root), 'utf8');
if (stampedHtml(html) !== html) { console.log('FAIL index.html file addresses are not stamped with', VERSION, '- run: node version.mjs --stamp'); process.exit(1); }
const json = JSON.parse(readFileSync(new URL('../version.json', import.meta.url)));
const fail = m => { console.log('FAIL', m); process.exit(1); };
if (json.version !== VERSION) fail(`version.json says ${json.version}, js/version.js says ${VERSION}`);
if (NOTES[0][0] !== VERSION) fail(`the newest release note is ${NOTES[0][0]}, not ${VERSION}`);
for (let i = 1; i < NOTES.length; i++) if (cmpVer(NOTES[i - 1][0], NOTES[i][0]) !== 1) fail(`notes out of order at ${NOTES[i][0]}`);
if (cmpVer('1.10.0', '1.9.0') !== 1 || cmpVer('1.6', '1.6.0') !== 0) fail('cmpVer');
console.log('ok version', VERSION);
