#!/usr/bin/env python3
"""A21 round-03 contrast audit.

For every text run: compare the final PNG against a text-removed background render,
keep the fully-covered glyph pixels (final pixel == the run's solid foreground color),
and compute WCAG contrast of the foreground against the ACTUAL background pixel under
each of those pixels. Anti-aliased partial-coverage pixels are excluded.

Usage:
  python tmp/<run_id>/A21/build/contrast_audit.py <final.png> <bg.png> <text-runs.json> <image-key> <out.json> [mask-out.png]
"""
import json
import sys

import numpy as np
from PIL import Image


def srgb_to_linear(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def luminance(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_from_lum(l1, l2):
    hi = np.maximum(l1, l2)
    lo = np.minimum(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgbhex(t):
    return '#%02X%02X%02X' % tuple(int(v) for v in t)


final_path, bg_path, runs_path, image_key, out_path = sys.argv[1:6]
mask_path = sys.argv[6] if len(sys.argv) > 6 else None

final = np.asarray(Image.open(final_path).convert('RGB')).astype(np.int16)
bg_img = np.asarray(Image.open(bg_path).convert('RGB')).astype(np.int16)
runs = json.load(open(runs_path, encoding='utf-8'))['images'][image_key]

bg_lin = srgb_to_linear(bg_img)
bg_lum = luminance(bg_lin)
changed = (np.abs(final - bg_img).max(axis=2) > 0)

results = []
for r in runs:
    l, t, rr, b = r['box']
    l, t, rr, b = max(0, int(round(l))), max(0, int(round(t))), min(final.shape[1], int(round(rr))), min(final.shape[0], int(round(b)))
    fg = np.array(hexrgb(r['color']), dtype=np.int16)
    sub_final = final[t:b, l:rr]
    sub_bg = bg_img[t:b, l:rr]
    sub_changed = changed[t:b, l:rr]
    exact = (np.abs(sub_final - fg).max(axis=2) == 0) & sub_changed
    n_exact = int(exact.sum())
    method = 'fully-covered glyph pixels (final == solid foreground color, AA edges excluded)'
    if n_exact == 0:
        exact = sub_changed
        n_exact = int(exact.sum())
        method = 'no fully-covered pixel found; conservative bound over all changed (glyph+AA) pixels'
    ys, xs = np.nonzero(exact)
    fg_lin = srgb_to_linear(fg.astype(np.float64))
    fg_lum = float(luminance(fg_lin))
    if n_exact:
        bgpix = sub_bg[ys, xs].astype(np.float64)
        cont = contrast_from_lum(fg_lum, luminance(srgb_to_linear(bgpix)))
        i = int(np.argmin(cont))
        worst = cont[i]
        wx, wy = int(xs[i]) + l, int(ys[i]) + t
        wpix = sub_bg[ys[i], xs[i]]
        wbg_lum = float(luminance(srgb_to_linear(wpix.astype(np.float64))))
        min_c, max_c = float(cont.min()), float(cont.max())
        passed = bool(worst >= 4.5)
    else:
        worst = min_c = max_c = None
        wx = wy = None
        wpix = None
        wbg_lum = None
        passed = False
    results.append({
        'id': r['id'], 'text': r['text'], 'font_size': r['fontSize'], 'family': r['family'],
        'text_box': [l, t, rr, b],
        'foreground': {'color': rgbhex(fg), 'source': 'design-tokens.json text color (opaque, no alpha)'},
        'background_source': 'text-removed background render (identical DSL without Text), actual pixels under the glyphs',
        'coverage': {'method': method, 'checked_pixels': n_exact, 'aa_edge_pixels_excluded': int(sub_changed.sum()) - n_exact},
        'worst_pixel': {'x': wx, 'y': wy, 'background': rgbhex(wpix) if wpix is not None else None,
                         'foreground_luminance': round(fg_lum, 6),
                         'background_luminance': round(wbg_lum, 6) if wbg_lum is not None else None,
                         'contrast_unrounded': worst},
        'contrast_range': [min_c, max_c],
        'threshold': 4.5,
        'passed': passed,
    })

all_ok = all(r['passed'] for r in results)
worst_run = min((r for r in results if r['worst_pixel']['contrast_unrounded'] is not None), key=lambda r: r['worst_pixel']['contrast_unrounded'])
samples = [r for r in results if r is worst_run] + [r for r in results if r is not worst_run][:7]

audit = {
    'schema_version': 1, 'task_id': 'A21', 'path_base': 'suite_root', 'round': 3,
    'images': [{
        'image': image_key,
        'final_png': {'path_base': 'output_dir', 'path': f'round-03/{image_key}.png'},
        'background_evidence': {'path_base': 'suite_root', 'path': f'tmp/run-20261223-1003-subq/A21/drafts/round-03/{image_key}-bg-v2.png', 'note': 'rendered from the identical DSL with every Text element removed'},
        'full_text_runs': results,
        'worst_run': worst_run['id'],
        'worst_contrast': worst_run['worst_pixel']['contrast_unrounded'],
        'all_passed': all_ok,
    }],
    'formula': {
        'normalization': 'c = channel / 255 (8-bit sRGB)',
        'linearization': 'c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4',
        'relative_luminance': 'L = 0.2126*R + 0.7152*G + 0.0722*B (linear channels)',
        'contrast': '(max(L_text,L_bg)+0.05) / (min(L_text,L_bg)+0.05)',
        'threshold': 4.5,
        'rounding': 'all checks on unrounded floats; JSON stores unrounded values',
        'transparent_text': 'no text uses alpha in this round; every foreground is an opaque hex color',
        'background': 'actual composited pixels from the text-removed render (includes decor circles and the brand mark layers)',
    },
    'evidence': [
        {'path_base': 'suite_root', 'path': f'tmp/run-20261223-1003-subq/A21/drafts/round-03/{image_key}-bg-v2.png', 'note': 'background-only render used for every background pixel'},
        {'path_base': 'output_dir', 'path': f'round-03/{image_key}.png', 'note': 'final image the coverage was extracted from'},
    ],
    'summary': {'runs': len(results), 'all_passed': all_ok, 'worst_run': worst_run['id'], 'worst_contrast': worst_run['worst_pixel']['contrast_unrounded']},
}
json.dump(audit, open(out_path, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)

if mask_path:
    Image.fromarray((changed * 255).astype(np.uint8)).save(mask_path)

for r in results:
    print(f"{r['id']:14s} {r['text'][:18]:20s} n={r['coverage']['checked_pixels']:6d} worst={r['worst_pixel']['contrast_unrounded']:.3f} {r['passed']}")
print('worst overall:', worst_run['id'], worst_run['worst_pixel']['contrast_unrounded'])
