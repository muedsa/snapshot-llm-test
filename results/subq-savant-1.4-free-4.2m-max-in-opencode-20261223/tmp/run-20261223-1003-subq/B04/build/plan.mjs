// Writes the B04 work plan from cases.mjs (before any render).
import { writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const now = process.env.PLAN_TIME || new Date().toISOString().replace(/\.\d+Z$/, '+00:00');
const plan = {
  schema_version: 1, task_id: 'B04', path_base: 'suite_root',
  project: 'B04 visual special: deep-sea bioluminescence (sources: Wikipedia Bioluminescence + NOAA pages, see sources.json)',
  plan_version: 'plan-v1', created_at: now,
  note: 'recorded before the first B04 render; criteria are checked against the actual PNGs',
  cases: CASES.map((c) => ({
    id: c.id, title: c.title, dimensions: c.dims,
    criteria: [
      { id: 'K1', condition: `all required content present: ${c.required.join(' / ')}`, method: 'text search in the final DSL + visual check' },
      { id: 'K2', condition: 'no reserved text frame overlaps another', method: 'axis-aligned frame intersection in the checks script' },
      { id: 'K3', condition: `body text >= ${c.minBody}px at the target size`, method: 'font sizes extracted from the final DSL' },
      { id: 'K5', condition: 'final PNG viewed and every observed defect fixed', method: 'image tool inspection of final.png' },
      { id: 'K7', condition: 'every factual claim links to a source_id and a locatable passage in sources.json', method: 'claims table cross-checked against the quoted source text' },
    ],
  })),
};
writeFileSync('tmp/run-20261223-1003-subq/B04/build/plan-v1.json', JSON.stringify(plan, null, 2));
console.log('wrote B04 plan-v1.json at', now, 'with', plan.cases.length, 'cases');
