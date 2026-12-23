// Record the suite-level deliverables in suite-state.json (current pointer; history stays in checkpoints).
import { readFileSync, writeFileSync } from 'node:fs';
const p = 'outputs/run-20261223-1003-subq/_suite/suite-state.json';
const s = JSON.parse(readFileSync(p, 'utf8'));
s.suite_artifacts = [
  'outputs/run-20261223-1003-subq/_suite/index.md',
  'outputs/run-20261223-1003-subq/_suite/gallery.md',
  'outputs/run-20261223-1003-subq/_suite/snapshot-usage.md',
  'outputs/run-20261223-1003-subq/_suite/task-metrics.json',
  'outputs/run-20261223-1003-subq/_suite/suite-state.json',
];
writeFileSync(p, JSON.stringify(s, null, 2));
console.log('suite_artifacts recorded:', s.suite_artifacts.length);
