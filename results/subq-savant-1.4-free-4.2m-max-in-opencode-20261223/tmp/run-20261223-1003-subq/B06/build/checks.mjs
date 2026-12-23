// B06: K1 required-copy, K2 frame intersection and K3 min font for the final DSLs.
import { readFileSync, writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const B = 'tmp/run-20261223-1003-subq/B06/build';
const FINAL = {
  'case-01': ['case-01/med-leaflet-v5.snapshot', 'med-leaflet-v5'],
  'case-02': ['case-02/power-bill-v5.snapshot', 'power-bill-v5'],
  'case-03': ['case-03/lease-terms-v2.snapshot', 'lease-terms-v2'],
  'case-04': ['case-04/transfer-card-v1.snapshot', 'transfer-card-v1'],
  'case-05': ['case-05/nutrition-v3.snapshot', 'nutrition-v3'],
  'case-06': ['case-06/appointment-v6.snapshot', 'appointment-v6'],
  'case-07': ['case-07/deductible-v6.snapshot', 'deductible-v6'],
  'case-08': ['case-08/parcel-pickup-v7.snapshot', 'parcel-pickup-v7'],
  'case-09': ['case-09/school-notice-v6.snapshot', 'school-notice-v6'],
  'case-10': ['case-10/error-code-v6.snapshot', 'error-code-v6'],
};
const charW = (ch) => (ch.codePointAt(0) > 0x2000 ? 1.0 : 0.6);
const estW = (s, fs) => [...s].reduce((a, ch) => a + charW(ch) * fs, 0);
const results = {};
for (const c of CASES) {
  const id = c.id.trim();
  const [rel, tag] = FINAL[id];
  const dsl = readFileSync(`${B}/${rel}`, 'utf8');
  const texts = [...dsl.matchAll(/<Text[^>]*>([\s\S]*?)<\/Text>/g)].map((m) => m[1].replace(/<!\[CDATA\[|\]\]>/g, ''));
  const joined = texts.join('\n');
  const missing = c.required.filter((r) => !joined.includes(r));
  const sizes = [...dsl.matchAll(/fontSize="(\d+)"/g)].map((m) => Number(m[1]));
  const minFont = Math.min(...sizes);
  const frames = [];
  const re = /<Positioned ([^>]*)>((?:(?!<\/Positioned>)[\s\S])*?)<\/Positioned>/g;
  let m, idx = 0;
  while ((m = re.exec(dsl))) {
    const attrs = m[1], inner = m[2];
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
  results[id] = { dsl: rel, k1: { required: c.required.length, missing, passed: missing.length === 0 }, k2: { frames: frames.length, collisions, passed: collisions.length === 0 }, k3: { min_font: minFont, planned_min: c.minBody, passed: minFont >= c.minBody } };
  console.log(id, '| K1', missing.length ? `MISSING ${JSON.stringify(missing)}` : 'pass', '| K2', collisions.length ? `COLLISIONS ${JSON.stringify(collisions)}` : 'pass', '| K3 min', minFont, c.minBody, minFont >= c.minBody ? 'pass' : 'FAIL');
}
writeFileSync(`${B}/checks-v1.json`, JSON.stringify(results, null, 2));
console.log('wrote checks-v1.json');
