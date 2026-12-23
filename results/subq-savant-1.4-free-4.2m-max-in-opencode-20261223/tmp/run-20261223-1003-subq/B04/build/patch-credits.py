import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-b.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("{ left: X, top: 210, width: 520 }", "{ left: X, top: 246, width: 520 }"),
    ("['S04', 'Johnsen, S. · Bioluminescence and Vision on the Deep Seafloor 2015', 'archive.oceanexplorer.noaa.gov'],",
     "['S04', 'Johnsen, S. · 2015 深海海底背景文', 'archive.oceanexplorer.noaa.gov'],"),
    ("['S05', 'NOAA Deep Ocean Education · Bioluminescence factsheet', 'oceanexplorer.noaa.gov'],",
     "['S05', 'NOAA · Bioluminescence factsheet', 'oceanexplorer.noaa.gov'],"),
    ("els.push(pos(txt(title, { fs: 17 }), { left: SX + 44, top: y, width: 450 }));",
     "els.push(pos(txt(title, { fs: 16 }), { left: SX + 44, top: y, width: 470 }));"),
    ("els.push(pos(mono(url, { fs: 14, color: C.faint }), { left: SX + 44, top: y + 24, width: 450 }));",
     "els.push(pos(mono(url, { fs: 13, color: C.faint }), { left: SX + 44, top: y + 24, width: 470 }));"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing ' + a[:60])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('case-10 patched')
