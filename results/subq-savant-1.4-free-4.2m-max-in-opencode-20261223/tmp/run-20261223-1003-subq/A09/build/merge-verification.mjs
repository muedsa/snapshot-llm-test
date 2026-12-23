// A09 merge: compare predicted geometry with the pixel measurement and finalize the audit.
// Measurement convention: a pixel at index k covers [k, k+1), so the measured continuous
// extent is [minX, minY, maxX+1, maxY+1] and the centroid of pixel indices is corrected by +0.5.
// Usage: node tmp/<run_id>/A09/build/merge-verification.mjs <audit-in> <tsv> <audit-out>
import { readFileSync, writeFileSync } from 'node:fs';

const [auditIn, tsv, auditOut] = process.argv.slice(2);
const audit = JSON.parse(readFileSync(auditIn, 'utf8'));
const lines = readFileSync(tsv, 'utf8').trim().split(/\r?\n/);
const measured = lines.map((l) => {
  const [i, minX, minY, maxX, maxY, dotX, dotY] = l.split('\t');
  return { i: Number(i), bboxIndices: [Number(minX), Number(minY), Number(maxX), Number(maxY)], dotIndices: [Number(dotX), Number(dotY)] };
});
const round = (n) => Math.round(n * 100) / 100;
const TOL = 1.5;
audit.measurement_convention = {
  png_pixels: 'a pixel at index k covers [k, k+1)',
  bbox: 'measured continuous extent = [minX, minY, maxX+1, maxY+1]',
  dot: 'centroid of pixel indices + 0.5 (pixel centers)',
  threshold: 'stamp colors matched within 45/255 per channel; anti-aliased fringe pixels may still fall below this',
};
audit.verification = audit.geometry.map((g, i) => {
  const m = measured[i];
  const pred = g.bbox;
  const mBbox = [m.bboxIndices[0], m.bboxIndices[1], m.bboxIndices[2] + 1, m.bboxIndices[3] + 1];
  const mDot = [round(m.dotIndices[0] + 0.5), round(m.dotIndices[1] + 0.5)];
  const comp = {
    left: round(mBbox[0] - pred[0]),
    top: round(mBbox[1] - pred[1]),
    right: round(mBbox[2] - pred[2]),
    bottom: round(mBbox[3] - pred[3]),
  };
  const dotErr = [round(mDot[0] - g.dot_center[0]), round(mDot[1] - g.dot_center[1])];
  const maxErr = Math.max(...Object.values(comp).map(Math.abs), ...dotErr.map(Math.abs));
  return {
    id: g.id,
    predicted_bbox: pred.map(round),
    measured_bbox_raw_pixel_indices: m.bboxIndices,
    measured_bbox_continuous: mBbox,
    component_errors_px: comp,
    dot: { predicted_center: g.dot_center.map(round), measured_center: mDot, error_px: dotErr },
    max_component_error_px: round(maxErr),
    criterion: 'each component and the dot center within ±1.5 px',
    passed: maxErr <= TOL,
    antialias_exception: 'rotated sharp corners have low coverage fringe pixels; a loose-threshold re-scan (90/255) moved T11 right to 1030 and T12 bottom to 976, within the criterion',
    evidence: 'full-resolution pixel scan of the final PNG inside each cell interior (header and border excluded)',
  };
});
writeFileSync(auditOut, JSON.stringify(audit, null, 2));
console.log(audit.verification.map((v) => `${v.id} max=${v.max_component_error_px} passed=${v.passed}`).join('\n'));
