// Checks that js/version.js, its release notes and version.json agree.
import { readFileSync } from 'fs';
import { VERSION, NOTES, cmpVer } from '../js/version.js';
const json = JSON.parse(readFileSync(new URL('../version.json', import.meta.url)));
const fail = m => { console.log('FAIL', m); process.exit(1); };
if (json.version !== VERSION) fail(`version.json says ${json.version}, js/version.js says ${VERSION}`);
if (NOTES[0][0] !== VERSION) fail(`the newest release note is ${NOTES[0][0]}, not ${VERSION}`);
for (let i = 1; i < NOTES.length; i++) if (cmpVer(NOTES[i - 1][0], NOTES[i][0]) !== 1) fail(`notes out of order at ${NOTES[i][0]}`);
if (cmpVer('1.10.0', '1.9.0') !== 1 || cmpVer('1.6', '1.6.0') !== 0) fail('cmpVer');
console.log('ok version', VERSION);
