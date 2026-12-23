#!/usr/bin/env python3
"""A19 equivalence: compare two PNGs as decoded 8-bit unpremultiplied RGBA.

Usage: python tmp/<run_id>/A19/build/equivalence.py <A.png> <B.png> <out.json>
"""
import hashlib
import json
import sys

import numpy as np
from PIL import Image

a_path, b_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
a_img = Image.open(a_path)
b_img = Image.open(b_path)
a = np.asarray(a_img.convert('RGBA')).astype(np.int16)
b = np.asarray(b_img.convert('RGBA')).astype(np.int16)
same_size = a.shape == b.shape
diff = a != b
diff_pixels = int(diff.any(axis=2).sum()) if same_size else None
max_channel = int(np.abs(a - b).max()) if same_size else None
res = {
    'decoder': f'Pillow {Image.__version__ if hasattr(Image, "__version__") else "10.0.0"} / {getattr(Image, "core", None).__name__ if getattr(Image, "core", None) else "Pillow"} PNG -> 8-bit unpremultiplied RGBA',
    'file_sha256': {
        'A': hashlib.sha256(open(a_path, 'rb').read()).hexdigest(),
        'B': hashlib.sha256(open(b_path, 'rb').read()).hexdigest(),
    },
    'file_hashes_equal': hashlib.sha256(open(a_path, 'rb').read()).digest() == hashlib.sha256(open(b_path, 'rb').read()).digest(),
    'sizes': {'A': list(a_img.size), 'B': list(b_img.size)},
    'same_size': same_size,
    'pixel_array_sha256': {'A': hashlib.sha256(a.astype(np.uint8).tobytes()).hexdigest(), 'B': hashlib.sha256(b.astype(np.uint8).tobytes()).hexdigest()},
    'different_pixels': diff_pixels,
    'max_channel_difference': max_channel,
    'conclusion': 'pixel-equivalent' if same_size and diff_pixels == 0 else 'NOT equivalent',
    'note': 'comparison is on the decoded unpremultiplied RGBA arrays (background not composited, no resizing, alpha and RGB of transparent pixels included); file hashes are recorded for provenance only',
}
json.dump(res, open(out_path, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print(json.dumps(res, indent=2))
