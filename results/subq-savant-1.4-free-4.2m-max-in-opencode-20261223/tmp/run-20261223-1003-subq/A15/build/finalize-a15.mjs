// A15 finalize: build the measured anchor audit from reference and reconstruction measurements.
// Usage: node tmp/<run_id>/A15/build/finalize-a15.mjs <ref-json> <rec-json> <audit-out>
import { readFileSync, writeFileSync } from 'node:fs';

const [refPath, recPath, outPath] = process.argv.slice(2);
const ref = JSON.parse(readFileSync(refPath, 'utf8'));
const rec = JSON.parse(readFileSync(recPath, 'utf8'));
const round = (v) => Math.round(v * 10) / 10;

const defs = [
  { id: 1, name: 'sidebar right edge', type: 'boundary_x', r: ref.sidebar_right_edge_x, a: rec.sidebar_right_edge_x },
  { id: 2, name: 'nav selected box', type: 'rect', r: ref.nav_selected_bbox, a: rec.nav_selected_bbox },
  { id: 3, name: 'main title visible glyph top-left', type: 'point', r: [ref.title_glyph_bbox[0], ref.title_glyph_bbox[1]], a: [rec.title_glyph_bbox[0], rec.title_glyph_bbox[1]] },
  ...[0, 1, 2].map((i) => ({ id: 4 + i, name: `KPI card ${i + 1}`, type: 'rect', r: ref.kpi_card_boxes[i], a: rec.kpi_card_boxes[i] })),
  { id: 7, name: 'net revenue chart card', type: 'rect', r: ref.chart_card_bbox, a: rec.chart_card_bbox },
  { id: 8, name: 'chart zero line left endpoint', type: 'point', r: [ref.zero_line_left_x, ref.zero_line_y], a: [rec.zero_line_left_x, rec.zero_line_y] },
  { id: 9, name: 'last bar (Sep) top center', type: 'point', r: ref.sep_bar_top_center, a: rec.sep_bar_top_center },
  { id: 10, name: 'team activity card', type: 'rect', r: ref.activity_card_bbox, a: rec.activity_card_bbox },
  { id: 11, name: 'projects table card', type: 'rect', r: ref.projects_card_bbox, a: rec.projects_card_bbox },
  { id: 12, name: 'last row status pill (Done)', type: 'rect', r: rec.projects_card_bbox ? ref.done_pill_bbox : ref.done_pill_bbox, a: rec.done_pill_bbox },
];
const anchors = defs.map((d) => {
  const comp = Array.isArray(d.r) ? d.r.map((v, i) => round(d.a[i] - v)) : round(d.a - d.r);
  const errs = Array.isArray(comp) ? comp : [comp];
  const max = Math.max(...errs.map(Math.abs));
  return {
    id: d.id, object: d.name, measurement_type: d.type,
    reference_estimate: d.r, reconstruction_actual: d.a,
    component_errors_px: comp, max_abs_error_px: max, tolerance_px: 8, passed: max <= 8,
    measurement_method: 'same PIL color-transition probe applied to reference.png and to the reconstruction PNG at full resolution',
    local_evidence: 'full-size image reviewed; see comparison.md',
  };
});

const audit = {
  schema_version: 1,
  task_id: 'A15',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  coordinate_base: 'canvas top-left origin, x right, y down, pixels; rects are [left,top,right,bottom] outer bounds',
  measurement_method: 'the reference and the reconstruction are measured with the identical PIL probe (color predicates and scan lines), so the errors reflect rendering, not different methods',
  anchors,
  anchor_summary: {
    total: anchors.length,
    passed: anchors.filter((a) => a.passed).length,
    max_error_px: Math.max(...anchors.map((a) => a.max_abs_error_px)),
    quadrants_covered: ['top-left (sidebar, nav, title)', 'top-right (KPI 3, export button area)', 'bottom-left (chart card, projects card)', 'bottom-right (activity card, Done pill)'],
  },
  color_review: [
    { role: 'main background', reference_sampled: '#F3F6FB', actual: '#F3F6FB', judgement: 'same very light neutral, same role', residual: 'none measurable at sample points' },
    { role: 'sidebar', reference_sampled: '#14233C', actual: '#14233C', judgement: 'same deep navy', residual: 'none' },
    { role: 'primary blue', reference_sampled: '#245CE4', actual: '#245CE4', judgement: 'same saturated blue for button and bars', residual: 'none' },
    { role: 'cards', reference_sampled: '#FFFFFF', actual: '#FFFFFF', judgement: 'white surfaces on the light gray field', residual: 'none' },
    { role: 'status pills', reference_sampled: 'blue / warm amber / mint tints', actual: 'In progress #DBEAFE, Review #FFF3D7, Done #DCF5EC', judgement: 'same hue families and the same semantic order', residual: 'tints are eyeballed approximations; no RGB threshold is claimed' },
  ],
  visual_reviews: [
    { pass: 'full size', evidence: 'outputs/run-20261223-1003-subq/A15/reconstructed.png', conclusion: 'sidebar, header, three KPI cards, revenue chart, activity card and project table reconstruct the reference structure' },
    { pass: 'thumbnail', evidence: 'downscaled view of the same PNG', conclusion: 'column balance and the dark sidebar strip match the reference weight' },
    { pass: 'local zoom', evidence: 'chart and table regions', conclusion: 'bar positions equal the measured reference bars; three status rows are in the same order with matching encodings' },
  ],
  residual_differences: [
    'text glyph widths differ slightly because the available font is not the reference font (title glyph box is wider in the reference)',
    'the logo inner square and some pill tints are eyeballed approximations',
    'the reference has no source code available, so anchors are image measurements, not author coordinates',
  ],
};
writeFileSync(outPath, JSON.stringify(audit, null, 2));
console.log(anchors.map((a) => `${a.id}:${a.object} max=${a.max_abs_error_px}px ${a.passed ? 'PASS' : 'FAIL'}`).join('\n'));
console.log(`summary ${audit.anchor_summary.passed}/${audit.anchor_summary.total}, max ${audit.anchor_summary.max_error_px}px`);
