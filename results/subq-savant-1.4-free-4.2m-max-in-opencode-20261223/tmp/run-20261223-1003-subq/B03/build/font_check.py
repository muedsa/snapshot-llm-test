import io
import json
import re

B = 'tmp/run-20261223-1003-subq/B03/build'
FINAL = {
    'case-01': ('case-01/planetarium-poster-v3.snapshot', 18),
    'case-02': ('case-02/moving-card-v2.snapshot', 16),
    'case-03': ('case-03/zine-cover-v4.snapshot', 18),
    'case-04': ('case-04/cafe-menu-v3.snapshot', 16),
    'case-05': ('case-05/concert-ticket-v2.snapshot', 14),
    'case-06': ('case-06/weather-glass-v3.snapshot', 16),
    'case-07': ('case-07/language-flashcards-v5.snapshot', 16),
    'case-08': ('case-08/solar-terms-scroll-v3.snapshot', 14),
    'case-09': ('case-09/sleep-chart-v1.snapshot', 16),
    'case-10': ('case-10/type-specimen-v5.snapshot', 16),
}
out = {}
for cid, (rel, planned) in FINAL.items():
    s = io.open(f'{B}/{rel}', encoding='utf-8').read()
    sizes = sorted({int(x) for x in re.findall(r'fontSize="(\d+)"', s)})
    mn = min(sizes)
    out[cid] = {'dsl': rel, 'planned_min': planned, 'min_font': mn, 'sizes': sizes, 'passed': mn >= planned}
    print(cid, 'min', mn, 'planned', planned, 'PASS' if mn >= planned else 'FAIL')
json.dump(out, io.open(f'{B}/font-check.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
