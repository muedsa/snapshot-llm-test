#!/usr/bin/env node
// Update suite progress, append an event and save a numbered checkpoint.
// Usage (from suite root):
//   node tmp/<run_id>/_suite/tools/progress.mjs --task A01 --status completed \
//     --artifacts "A01/operations.png,A01/operations.snapshot" --rounds "round-01" --cases "case-01" \
//     --issues "" --notes "..." [--current A02]
// Paths recorded relative to suite root.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}
function ts(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const OUT_SUITE = `outputs/${RUN}/_suite`;
const TMP_SUITE = `tmp/${RUN}/_suite`;
const statePath = `${OUT_SUITE}/suite-state.json`;
const state = JSON.parse(readFileSync(statePath, 'utf8'));
const taskId = arg('task');
const now = ts();
const status = arg('status');
const task = state.tasks.find((t) => t.id === taskId);
if (!task) throw new Error(`unknown task ${taskId}`);

task.status = status;
if (status === 'in_progress' && !task.started_at) task.started_at = now;
if (['completed', 'partial', 'blocked'].includes(status)) task.ended_at = now;
task.output_dir = `outputs/${RUN}/${taskId}/`;
task.temp_dir = `tmp/${RUN}/${taskId}/`;
const list = (v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined);
const rounds = list(arg('rounds'));
if (rounds) task.completed_rounds = [...new Set([...task.completed_rounds, ...rounds])];
const cases = list(arg('cases'));
if (cases) task.completed_cases = [...new Set([...task.completed_cases, ...cases])];
const artifacts = list(arg('artifacts'));
if (artifacts) task.artifacts = [...new Set([...task.artifacts, ...artifacts])];
const evidence = list(arg('evidence'));
if (evidence) task.visual_review_evidence = [...new Set([...task.visual_review_evidence, ...evidence])];
const issues = arg('issues');
if (issues != null) task.unresolved_issues = list(issues) || [];
const notes = arg('notes');
if (notes != null) task.resume_notes = notes;

state.updated_at = now;
state.current_task = arg('current', status === 'completed' ? null : taskId);
if (state.current_task) {
  const cur = state.tasks.find((t) => t.id === state.current_task);
  if (cur && cur.status === 'pending') {
    cur.status = 'in_progress';
    cur.started_at = now;
  }
}
state.status = arg('suite-status', state.tasks.every((t) => t.status === 'completed') ? 'completed' : 'in_progress');

mkdirSync(`${TMP_SUITE}/checkpoints`, { recursive: true });
const existing = existsSync(`${TMP_SUITE}/checkpoints`) ? readdirSync(`${TMP_SUITE}/checkpoints`).filter((f) => /^state-\d+\.json$/.test(f)).length : 0;
const cpName = `state-${String(existing + 1).padStart(6, '0')}.json`;
const cpRel = `${TMP_SUITE}/checkpoints/${cpName}`;
writeFileSync(`${TMP_SUITE}/checkpoints/${cpName}`, JSON.stringify(state, null, 2));
state.last_checkpoint = cpRel;
writeFileSync(statePath, JSON.stringify(state, null, 2));

const event = { at: now, event: status ? `task_${status}` : 'update', task: taskId, current_task: state.current_task, checkpoint: cpRel, artifacts: artifacts || null, rounds: rounds || null, cases: cases || null, notes: notes || null };
appendFileSync(`${TMP_SUITE}/events.jsonl`, JSON.stringify(event) + '\n');
console.log(JSON.stringify(event));
