// Writes the B03 work plan from cases.mjs (before any render).
import { writeFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const now = process.env.PLAN_TIME || new Date().toISOString().replace(/\.\d+Z$/, '+00:00');
const plan = {
  schema_version: 1, task_id: 'B03', path_base: 'suite_root',
  project: 'B03 creative-frontier collection: ten technique-led works, each in a real use scenario',
  plan_version: 'plan-v1', created_at: now,
  note: 'recorded before the first B03 render; criteria are checked against the actual PNGs',
  cases: CASES.map((c) => ({
    id: c.id, title: c.title, audience: c.audience, use_context: c.use, user_goal: c.goal,
    content_basis: c.basis, visual_intent: c.intent, dimensions: c.dims, technique: c.technique,
    criteria: [
      { id: 'K1', condition: `all required content present: ${c.required.join(' / ')}`, method: 'text search in the final DSL + visual check' },
      { id: 'K2', condition: 'no reserved text frame overlaps another', method: 'axis-aligned frame intersection in the checks script' },
      { id: 'K3', condition: `body text >= ${c.minBody}px at the target size`, method: 'font sizes extracted from the final DSL' },
      ...((c.dataChecks || []).length ? [{ id: 'K4', condition: c.dataChecks.join('; '), method: 'recomputed from the source data in the generator' }] : []),
      { id: 'K5', condition: 'final PNG viewed and every observed defect fixed', method: 'image tool inspection of final.png' },
      { id: 'K6', condition: `the declared technique (${c.technique}) is actually used and visibly contributes`, method: 'inspect the final DSL for the tags and the PNG for the effect' },
    ],
  })),
};
writeFileSync('tmp/run-20261223-1003-subq/B03/build/plan-v1.json', JSON.stringify(plan, null, 2));
console.log('wrote B03 plan-v1.json at', now, 'with', plan.cases.length, 'cases');
