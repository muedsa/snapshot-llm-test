#!/usr/bin/env python3
"""Measure anchor geometry from the public reference.png by color transitions.

Observation only: the reference image is read, never embedded or cropped into the output.
Usage: python tmp/<run_id>/A15/build/measure-reference.py
"""
import json
import numpy as np
from PIL import Image

im = np.asarray(Image.open('tasks/A15-reference-reconstruction/inputs/reference.png').convert('RGB')).astype(int)
H, W, _ = im.shape
R, G, B = im[..., 0], im[..., 1], im[..., 2]

light = (R > 235) & (G > 235) & (B > 235)
white = (R > 248) & (G > 248) & (B > 248)
dark_text = (R < 90) & (G < 100) & (B < 120)
blue = (B > 150) & (B - R > 70) & (B - G > 30)
sidebar_dark = (R < 45) & (G < 60) & (B < 85)


def first_run(mask_line, lo, hi, min_len=3):
    runs = []
    start = None
    for x in range(lo, hi):
        if mask_line[x]:
            if start is None:
                start = x
        else:
            if start is not None and x - start >= min_len:
                runs.append([start, x - 1])
            start = None
    if start is not None and hi - start >= min_len:
        runs.append([start, hi - 1])
    return runs


def bbox(x0, y0, x1, y1, mask):
    sub = mask[y0:y1, x0:x1]
    ys, xs = np.where(sub)
    if len(xs) == 0:
        return None
    return [int(xs.min() + x0), int(ys.min() + y0), int(xs.max() + x0), int(ys.max() + y0)]


out = {}
# 1 sidebar right edge at row 450
row = sidebar_dark[450]
x = 0
while x < W and row[x]:
    x += 1
out['sidebar_right_edge_x'] = x

# 2 selected nav box: lighter panel inside the dark sidebar
sel = (R > 25) & (R < 70) & (G > 45) & (G < 90) & (B > 75) & (B < 130)
out['nav_selected_bbox'] = bbox(0, 100, 220, 180, sel)

# 3 title glyph bbox
out['title_glyph_bbox'] = bbox(240, 15, 800, 75, dark_text)

# 4 KPI cards: white runs on row 200
runs = first_run(white[150], 230, 1420, 50)
kpis = []
for a, b in runs:
    col = white[:, (a + b) // 2]
    y = 100
    while y < 400 and not col[y]:
        y += 1
    y2 = y
    while y2 < 400 and col[y2]:
        y2 += 1
    kpis.append([a, y, b, y2 - 1])
out['kpi_card_boxes'] = kpis

# 5 chart card box (row 450)
runs = first_run(white[325], 230, 1420, 50)
chart = [r for r in runs if r[1] < 1010]
if chart:
    a, b = chart[0]
    col = white[:, a + 20]
    y = 300
    while y < 700 and not col[y]:
        y += 1
    y2 = y
    while y2 < 700 and col[y2]:
        y2 += 1
    out['chart_card_bbox'] = [a, y, b, y2 - 1]

# 6 zero line: bottom gridline in the chart, left endpoint
x0, y0, x1, y1 = out['chart_card_bbox']
grid = np.zeros_like(white)
sub = im[y0:y1, x0:x1]
grid_rows = []
for yy in range(sub.shape[0]):
    rowpix = sub[yy]
    grayish = (np.abs(rowpix[:, 0] - rowpix[:, 1]) < 12) & (np.abs(rowpix[:, 1] - rowpix[:, 2]) < 14) & (rowpix[:, 0] > 200) & (rowpix[:, 0] < 245)
    if grayish.sum() > 300:
        grid_rows.append(yy + y0)
zero_y = max(grid_rows) if grid_rows else None
out['gridline_rows'] = grid_rows
out['zero_line_y'] = zero_y
if zero_y:
    rowpix = im[zero_y]
    grayish = (np.abs(rowpix[:, 0] - rowpix[:, 1]) < 12) & (np.abs(rowpix[:, 1] - rowpix[:, 2]) < 14) & (rowpix[:, 0] > 200) & (rowpix[:, 0] < 245)
    xs = [x for x in range(x0 + 70, x1) if grayish[x]]
    out['zero_line_left_x'] = min(xs) if xs else None

# 7 last bar (Sep) top center
bb = bbox(850, 360, 960, 560, blue)
out['sep_bar_bbox'] = bb
if bb:
    out['sep_bar_top_center'] = [(bb[0] + bb[2]) / 2, bb[1]]

# 8 team activity card (right, row 450)
runs = first_run(white[325], 1000, 1420, 50)
if runs:
    a, b = runs[0]
    col = white[:, a + 20]
    y = 300
    while y < 700 and not col[y]:
        y += 1
    y2 = y
    while y2 < 700 and col[y2]:
        y2 += 1
    out['activity_card_bbox'] = [a, y, b, y2 - 1]

# 9 projects table card (row 700)
runs = first_run(white[640], 230, 1420, 50)
if runs:
    a, b = runs[0]
    col = white[:, a + 20]
    y = 600
    while y < 880 and not col[y]:
        y += 1
    y2 = y
    while y2 < 880 and col[y2]:
        y2 += 1
    out['projects_card_bbox'] = [a, y, b, y2 - 1]

# 10 Done pill (green) bbox
pill = (G > 225) & (R > 190) & (R < 235) & (B > 210) & (B < 245) & (G - R > 12)
out['done_pill_bbox'] = bbox(1000, 770, 1200, 840, pill)

# extra: export button bbox
out['export_button_bbox'] = bbox(1100, 30, 1420, 110, blue)

print(json.dumps(out, indent=2))

