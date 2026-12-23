// B01: K1 required-copy check and K2 reserved-frame intersection check for the final DSLs.
import { readFileSync, writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const B = 'tmp/run-20261223-1003-subq/B01/build';
const FINAL = {
  'case-01': ['case-01/triage-board-v3.snapshot', 'triage-board-v3'],
  'case-02': ['case-02/festival-poster-v5.snapshot', 'festival-poster-v5'],
  'case-03': ['case-03/boarding-pass-v2.snapshot', 'boarding-pass-v2'],
  'case-04': ['case-04/stargazing-guide-v2.snapshot', 'stargazing-guide-v2'],
  'case-05': ['case-05/coffee-brew-card-v3.snapshot', 'coffee-brew-card-v3'],
  'case-06': ['case-06/last-trains-v2.snapshot', 'last-trains-v2'],
  'case-07': ['case-07/museum-label-v3.snapshot', 'museum-label-v3'],
  'case-08': ['case-08/bank-statement-v2.snapshot', 'bank-statement-v2'],
  'case-09': ['case-09/plant-care-card-v3.snapshot', 'plant-care-card-v3'],
  'case-10': ['case-10/release-notes-v2.snapshot', 'release-notes-v2'],
};

// text width estimate: CJK/full-width ~ 1.0em, ASCII ~ 0.55em (conservative upper for digits/upper)
const charW = (ch) => (ch.codePointAt(0) > 0x2000 ? 1.0 : 0.6);
const estW = (s, fs) => [...s].reduce((a, ch) => a + charW(ch) * fs, 0);

const results = {};
for (const c of CASES) {
  const [rel, tag] = FINAL[c.id];
  const dsl = readFileSync(`${B}/${rel}`, 'utf8');
  // K1: decode visible text content (CDATA handled minimally)
  const texts = [...dsl.matchAll(/<Text[^>]*>([\s\S]*?)<\/Text>/g)].map((m) => m[1].replace(/<!\[CDATA\[|\]\]>/g, ''));
  const joined = texts.join('\n');
  const missing = c.required.filter((r) => !joined.includes(r));
  // K2: frames of Positioned-wrapped Text
  const frames = [];
  const re = /<Positioned ([^>]*)>((?:(?!<\/Positioned>)[\s\S])*?)<\/Positioned>/g;
  let m;
  let idx = 0;
  while ((m = re.exec(dsl))) {
    const attrs = m[1];
    const inner = m[2];
    const t = inner.match(/<Text ([^>]*)>([\s\S]*?)<\/Text>/);
    if (!t) continue;
    const left = Number((attrs.match(/left="([\d.]+)"/) || [])[1]);
    const top = Number((attrs.match(/top="([\d.]+)"/) || [])[1]);
    const width = (attrs.match(/width="([\d.]+)"/) || [])[1];
    const fs = Number((t[1].match(/fontSize="([\d.]+)"/) || [])[1]);
    const content = t[2].replace(/<!\[CDATA\[|\]\]>/g, '');
    if (Number.isNaN(left) || Number.isNaN(top) || Number.isNaN(fs)) continue;
    const w = width ? Number(width) : estW(content, fs);
    frames.push({ id: `${tag}-t${idx++}`, text: content.slice(0, 22), box: [left, top, left + w, top + fs * 1.3] });
  }
  const inter = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const collisions = [];
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++) if (inter(frames[i].box, frames[j].box)) collisions.push([frames[i].id, frames[i].text, frames[j].id, frames[j].text]);
  results[c.id] = { dsl: rel, k1: { required: c.required.length, missing, passed: missing.length === 0 }, k2: { frames: frames.length, collisions, passed: collisions.length === 0 } };
  console.log(c.id, '| K1', missing.length ? `MISSING ${JSON.stringify(missing)}` : 'pass', '| K2 frames', frames.length, collisions.length ? `COLLISIONS ${JSON.stringify(collisions)}` : 'pass');
}
writeFileSync(`${B}/checks-v1.json`, JSON.stringify(results, null, 2));
console.log('wrote checks-v1.json');
