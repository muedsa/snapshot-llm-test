// A10 finalize: fill measured sample values and visual checks into the audit.
// Usage: node tmp/<run_id>/A10/build/finalize-audit.mjs <audit-in> <audit-out>
import { readFileSync, writeFileSync } from 'node:fs';

const [auditIn, auditOut] = process.argv.slice(2);
const audit = JSON.parse(readFileSync(auditIn, 'utf8'));
// Measured on the final PNG with System.Drawing GetPixel at the recorded canvas indices.
const measured = {
  1: { rgb: [127, 63, 191], alpha: 255 },
  2: { rgb: [126, 126, 255], alpha: 255 },
};
audit.samples = audit.samples.map((s) => {
  const m = measured[s.panel];
  const err = s.theoretical_float_rgb.map((v, i) => Math.abs(v - m.rgb[i]));
  const rounded = s.theoretical_float_rgb.map((v) => Math.floor(v + 0.5));
  return {
    ...s,
    rounded_rgb: rounded,
    actual_rgb_from_png: m.rgb,
    actual_alpha: m.alpha,
    per_channel_abs_error: err.map((e) => Math.round(e * 100) / 100),
    tolerance_per_channel: 3,
    passed: m.alpha === 255 && err.every((e) => e <= 3),
    pending_reason: null,
    measurement_method: 'decoded final service PNG, System.Drawing.Bitmap.GetPixel(origin_x+180, origin_y+100); no screenshot or thumbnail',
    note: s.panel === 2 ? 'Opacity 0.5 in 8-bit compositing yields 126 rather than the ideal 127.5 rounded to 128; error 1.5 is inside the ±3 tolerance and is not adjusted.' : 'exact match after rounding',
  };
});
audit.visual_checks = [
  {
    panel: 3, effect_node: 'ClipRRect > BackdropFilter(sigma 6) > tint; sharp text/shape overlay',
    text_clarity: 'sharp: SHARP / BLUR is crisp and fully legible on the dark chip',
    background_blur: 'blurred: stripe edges inside the rounded card are soft while the same stripes outside stay sharp',
    spill_outside_card: 'none observed: the rounded clip confines the blur; the card border stays crisp',
    evidence: 'full board and the card region of the final PNG',
    doc_source: 'parser-tags.md BackdropFilter (reads existing background, pair with ClipRect/ClipOval/ClipRRect)',
    judged_from_actual_image: true,
  },
  {
    panel: 4, effect_node: 'ClipRRect > ImageFiltered(sigma 6) > full card subtree',
    text_clarity: 'blurred: the text and chip are smeared and unreadable, unlike panel ③',
    background_blur: 'blurred: same stripes as ③ but the whole card content is soft',
    spill_outside_card: 'none observed: stripes outside the rounded card remain sharp',
    evidence: 'full board and the card region of the final PNG',
    doc_source: 'parser-tags.md ImageFiltered (subtree gaussian blur)',
    judged_from_actual_image: true,
  },
  {
    panel: 5, effect_node: 'ClipRect > ColorFiltered(#F6B94A, MULTIPLY) > ImageFiltered(sigma 6)',
    text_clarity: 'n/a (no text in this scene)',
    background_blur: 'blurred: shapes, shadow and yellow bar have soft edges at sigma 6',
    spill_outside_panel: 'none: the panel ClipRect bounds the blur; the amber MULTIPLY also colors transparent gaps within the subtree boundary, which is visible as the amber field',
    evidence: 'full board and the panel region of the final PNG',
    doc_source: 'parser-tags.md ColorFiltered (some blend modes color transparent gaps inside the boundary) and ImageFiltered',
    judged_from_actual_image: true,
  },
  {
    panel: 6, effect_node: 'ClipOval(200x200 at local 60,20) > ColorFiltered > ImageFiltered',
    text_clarity: 'n/a',
    background_blur: 'blurred inside the circle; outside the circle the panel stays white',
    clip_boundary: 'clearly visible: the yellow bar is cut exactly at x=260 (circle right edge) and the amber field ends on the circle',
    spill_outside_circle: 'none observed; the circle is centered at (160,120) with radius 100',
    evidence: 'full board and the panel region of the final PNG',
    doc_source: 'parser-tags.md ClipOval',
    judged_from_actual_image: true,
  },
];
audit.shared_parameters_note = '③④ share stripes/card/text/shape/layers and differ only in the blur target layer; ⑤⑥ share scene, colors, shadow, ColorFiltered color and sigma and differ only by the ClipOval.';
writeFileSync(auditOut, JSON.stringify(audit, null, 2));
console.log(audit.samples.map((s) => `P${s.panel}: actual ${s.actual_rgb_from_png} err ${s.per_channel_abs_error} passed=${s.passed}`).join('\n'));
