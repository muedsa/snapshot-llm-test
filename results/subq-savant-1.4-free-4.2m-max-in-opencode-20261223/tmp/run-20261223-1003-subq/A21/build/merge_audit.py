#!/usr/bin/env python3
"""Merge the per-image A21 round-03 contrast audits into one contrast-audit.json."""
import json
import os
import sys

base = sys.argv[1]  # tmp/<run_id>/A21/build/round-03
drafts = sys.argv[2]  # tmp/<run_id>/A21/drafts/round-03
p = json.load(open(f'{base}/contrast-portrait.json', encoding='utf-8'))
w = json.load(open(f'{base}/contrast-wide.json', encoding='utf-8'))

images = []
for img in p['images'] + w['images']:
    key = img['image']
    for suffix in ('-bg-v2.png', '-bg-v1.png'):
        if os.path.exists(f'{drafts}/{key}{suffix}'):
            img['background_evidence']['path'] = f'tmp/run-20261223-1003-subq/A21/drafts/round-03/{key}{suffix}'
            break
    runs = img['full_text_runs']
    worst = min((r for r in runs if r['worst_pixel']['contrast_unrounded'] is not None), key=lambda r: r['worst_pixel']['contrast_unrounded'])
    ordered = [worst] + [r for r in runs if r is not worst][:7]
    samples = []
    for r in ordered:
        wp = r['worst_pixel']
        lf, lb = wp['foreground_luminance'], wp['background_luminance']
        hi, lo = max(lf, lb), min(lf, lb)
        samples.append({
            'run': r['id'], 'text': r['text'], 'at': [wp['x'], wp['y']],
            'foreground': r['foreground']['color'], 'background': wp['background'],
            'foreground_luminance': lf, 'background_luminance': lb,
            'calculation': f'({hi:.6f}+0.05)/({lo:.6f}+0.05) = {wp["contrast_unrounded"]:.4f}',
            'contrast_unrounded': wp['contrast_unrounded'], 'threshold': 4.5, 'passed': r['passed'],
        })
    img['detailed_samples'] = samples
    images.append(img)

out = {
    'schema_version': 1, 'task_id': 'A21', 'path_base': 'suite_root', 'round': 3,
    'images': images,
    'formula': p['formula'],
    'evidence': [{'path_base': 'suite_root', 'path': img['background_evidence']['path'], 'note': 'background-only render used for every background pixel'} for img in images]
    + [{'path_base': 'output_dir', 'path': img['final_png']['path'], 'note': 'final image the coverage was extracted from'} for img in images],
    'summary': {'images': 2, 'runs': sum(len(i['full_text_runs']) for i in images), 'all_passed': all(i['all_passed'] for i in images),
                 'worst': min((i['worst_contrast'], i['worst_run'], i['image']) for i in images)},
    'method_note': 'Foreground = the solid text color from design-tokens.json (all text is opaque). Background = the actual pixel of the text-removed render under each fully-covered glyph pixel; AA edge pixels are excluded. Ranges in each run are the min/max contrast over its covered pixels, so the worst position is included by construction.',
}
json.dump(out, open(f'{base}/contrast-audit.json', 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('merged:', out['summary'])
