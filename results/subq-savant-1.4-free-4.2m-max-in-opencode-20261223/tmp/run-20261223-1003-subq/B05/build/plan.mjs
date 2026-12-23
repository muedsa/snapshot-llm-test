// Writes the B05 work plan from cases.mjs (before any render).
import { writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const now = process.env.PLAN_TIME || new Date().toISOString().replace(/\.\d+Z$/, '+00:00');
const plan = {
  schema_version: 1, task_id: 'B05', path_base: 'suite_root',
  project: 'B05 product concept: Pillight 分药灯 - a smart 7-day pill organizer with a companion app for older adults managing several medications (fictional product, sample medical content)',
  plan_version: 'plan-v1', created_at: now,
  note: 'recorded before the first B05 render; criteria are checked against the actual PNGs',
  cases: CASES.map((c) => ({
    id: c.id, title: c.title, dimensions: c.dims,
    criteria: [
      { id: 'K1', condition: `all required content present: ${c.required.join(' / ')}`, method: 'text search in the final DSL + visual check' },
      { id: 'K2', condition: 'no reserved text frame overlaps another', method: 'axis-aligned frame intersection in the checks script' },
      { id: 'K3', condition: `body text >= ${c.minBody}px at the target size`, method: 'font sizes extracted from the final DSL' },
      ...((c.dataChecks || []).length ? [{ id: 'K4', condition: c.dataChecks.join('; '), method: 'recomputed from the source data in the generator' }] : []),
      { id: 'K5', condition: 'final PNG viewed and every observed defect fixed', method: 'image tool inspection of final.png' },
      { id: 'K8', condition: 'cross-screen facts stay consistent (patient, medications, times, counts)', method: 'shared data object in one generator imported by every screen' },
    ],
  })),
};
writeFileSync('tmp/run-20261223-1003-subq/B05/build/plan-v1.json', JSON.stringify(plan, null, 2));
console.log('wrote B05 plan-v1.json at', now, 'with', plan.cases.length, 'cases');
