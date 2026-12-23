#!/usr/bin/env python3
"""A13 checks: 32x32 premultiplied-alpha Lanczos previews + pure-black RGBA audit.

Usage (from suite root):
  python tmp/<run_id>/A13/build/check-a13.py <symbol-color.png> <symbol-black.png> <out_dir>
"""
import sys
import numpy as np
from PIL import Image

src_color, src_black, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]


def load_rgba(path):
    return np.asarray(Image.open(path).convert('RGBA')).astype(np.float64)


def lanczos_resize(channel, size):
    # channel: HxW float64; resize each plane with PIL 'F' + LANCZOS (kernel a=3)
    im = Image.fromarray(channel.astype(np.float32), mode='F')
    return np.asarray(im.resize((size, size), Image.LANCZOS)).astype(np.float64)


def preview32(path):
    rgba = load_rgba(path)
    alpha = rgba[..., 3] / 255.0
    prem = rgba[..., :3] * alpha[..., None]
    out = np.zeros((32, 32, 4), dtype=np.float64)
    for c in range(3):
        out[..., c] = lanczos_resize(prem[..., c], 32)
    out[..., 3] = lanczos_resize(alpha, 32) * 255.0
    a = out[..., 3:4] / 255.0
    rgb = np.where(a > 1e-6, out[..., :3] / np.maximum(a, 1e-6), 0.0)
    out[..., :3] = np.clip(rgb, 0, 255)
    out[..., 3] = np.clip(out[..., 3], 0, 255)
    return Image.fromarray(out.astype(np.uint8), mode='RGBA')


def on_light(img, bg=(241, 245, 249)):
    base = Image.new('RGBA', img.size, bg + (255,))
    base.alpha_composite(img)
    return base.convert('RGB')


def black_audit(path):
    rgba = load_rgba(path)
    alpha = rgba[..., 3]
    viol = (alpha > 0) & ((rgba[..., 0] != 0) | (rgba[..., 1] != 0) | (rgba[..., 2] != 0))
    nz = alpha > 0
    return {
        'decoded_size': [rgba.shape[1], rgba.shape[0]],
        'alpha_range_nonzero': [int(alpha[nz].min()), int(alpha[nz].max())] if nz.any() else None,
        'alpha_range_all': [int(alpha.min()), int(alpha.max())],
        'pixels_alpha_gt_0': int(nz.sum()),
        'violations_rgb_nonzero_where_alpha_gt_0': int(viol.sum()),
        'max_rgb_where_violation': [int(rgba[..., c][viol].max()) if viol.any() else 0 for c in range(3)],
    }


color = preview32(src_color)
black = preview32(src_black)
color.save(f'{out_dir}/preview-32-color.png')
black.save(f'{out_dir}/preview-32-black.png')
on_light(color).save(f'{out_dir}/preview-32-color-on-light.png')
on_light(black).save(f'{out_dir}/preview-32-black-on-light.png')
color.resize((256, 256), Image.NEAREST).save(f'{out_dir}/preview-32-color-8x.png')
black.resize((256, 256), Image.NEAREST).save(f'{out_dir}/preview-32-black-8x.png')

import json
print(json.dumps({
    'tool': f'Pillow {Image.__version__ if hasattr(Image, "__version__") else "10.0.0"} + numpy',
    'resampling': 'premultiplied alpha, Lanczos (a=3) per plane, then un-premultiply',
    'previews': {
        'color': f'{out_dir}/preview-32-color.png',
        'color_on_light': f'{out_dir}/preview-32-color-on-light.png',
        'black': f'{out_dir}/preview-32-black.png',
        'black_on_light': f'{out_dir}/preview-32-black-on-light.png',
    },
    'black_check': black_audit(src_black),
}, indent=2))
