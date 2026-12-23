// Writes the B06 work plan from cases.mjs (before any render).
import { writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const now = process.env.PLAN_TIME || new Date().toISOString().replace(/\.\d+Z$/, '+00:00');
const plan = {
  schema_version: 1, task_id: 'B06', path_base: 'suite_root',
  project: 'B06: ten everyday information problems reinvented as clear static artifacts (fictional examples, no field research claimed)',
  plan_version: 'plan-v1', created_at: now,
  note: 'recorded before the first B06 render; criteria are checked against the actual PNGs',
  cases: CASES.map((c) => ({
    id: c.id, title: c.title, dimensions: c.dims,
    criteria: [
      { id: 'K1', condition: `all required content present: ${c.required.join(' / ')}`, method: 'text search in the final DSL + visual check' },
      { id: 'K2', condition: 'no reserved text frame overlaps another', method: 'axis-aligned frame intersection in the checks script' },
      { id: 'K3', condition: `body text >= ${c.minBody}px at the target size`, method: 'font sizes extracted from the final DSL' },
      ...((c.dataChecks || []).length ? [{ id: 'K4', condition: c.dataChecks.join('; '), method: 'recomputed from the source data in the generator' }] : []),
      { id: 'K5', condition: 'final PNG viewed and every observed defect fixed', method: 'image tool inspection of final.png' },
    ],
  })),
};
writeFileSync('tmp/run-20261223-1003-subq/B06/build/plan-v1.json', JSON.stringify(plan, null, 2));
console.log('wrote B06 plan-v1.json at', now, 'with', plan.cases.length, 'cases');
