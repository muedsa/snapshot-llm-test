// per-case request counts from the request log
import { readFileSync } from 'node:fs';
const reqs = readFileSync('tmp/run-20261223-1003-subq/B06/requests.jsonl', 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const by = {};
for (const r of reqs) {
  const m = r.dsl_path.match(/case-\d+/);
  const k = m ? m[0] : 'shared';
  by[k] = by[k] || { requests: 0, ms: 0 };
  by[k].requests++;
  by[k].ms += r.duration_ms || 0;
}
console.log(JSON.stringify(by, null, 2));
