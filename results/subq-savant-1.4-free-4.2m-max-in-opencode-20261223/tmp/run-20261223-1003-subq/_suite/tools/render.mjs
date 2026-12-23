#!/usr/bin/env node
// Render a Snapshot DSL file through the Open Snapshot service and log the request.
// Usage (from suite root):
//   node tmp/<run_id>/_suite/tools/render.mjs --dsl <dsl> --out <png> --log <requests.jsonl> --id <req-id> [--task A01]
// Paths are relative to the current working directory (suite root) or absolute.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const dslPath = arg('dsl');
const outPath = arg('out');
const logPath = arg('log');
const reqId = arg('id', `req-${Date.now()}`);
const taskId = arg('task', '');
const baseUrl = process.env.SNAPSHOT_URL || 'https://open-snapshot.muedsa.com';

if (!dslPath || !outPath) {
  console.error('missing --dsl or --out');
  process.exit(2);
}

function ts(d) {
  const pad = (n) => String(n).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

const dsl = readFileSync(dslPath, 'utf8');
const started = new Date();
const t0 = performance.now();
let record = {
  id: reqId,
  task_id: taskId || null,
  request_type: 'snapshot_render',
  method: 'POST',
  url: `${baseUrl}/snapshot`,
  started_at: ts(started),
  ended_at: null,
  duration_ms: null,
  dsl_path: dslPath,
  response_path: null,
  http_status: null,
  content_type: null,
  request_id_header: null,
  server_timing: null,
  error: null,
};
try {
  const res = await fetch(`${baseUrl}/snapshot`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    body: dsl,
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const ct = res.headers.get('content-type') || '';
  record.http_status = res.status;
  record.content_type = ct;
  record.request_id_header = res.headers.get('x-request-id');
  record.server_timing = res.headers.get('server-timing');
  mkdirSync(dirname(outPath), { recursive: true });
  if (res.ok && ct.startsWith('image/')) {
    // Keep raw service bytes untouched.
    writeFileSync(outPath, buf);
    record.response_path = outPath;
  } else {
    const errPath = outPath.replace(/\.[a-z]+$/i, '') + '.error.json';
    writeFileSync(errPath, buf);
    record.response_path = errPath;
    record.error = `HTTP ${res.status} ${ct}: ${buf.toString('utf8').slice(0, 500)}`;
  }
} catch (e) {
  record.error = String(e && e.message ? e.message : e);
}
const ended = new Date();
record.ended_at = ts(ended);
record.duration_ms = Math.round(performance.now() - t0);
if (logPath) {
  mkdirSync(dirname(logPath), { recursive: true });
  appendFileSync(logPath, JSON.stringify(record) + '\n');
}
console.log(JSON.stringify(record, null, 2));
process.exit(record.error ? 1 : 0);
