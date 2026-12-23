import io
import json
import re

B = 'tmp/run-20261223-1003-subq/B01/build'
FINAL = {
    'case-01': ('case-01/triage-board-v3.snapshot', 16),
    'case-02': ('case-02/festival-poster-v5.snapshot', 18),
    'case-03': ('case-03/boarding-pass-v2.snapshot', 14),
    'case-04': ('case-04/stargazing-guide-v2.snapshot', 16),
    'case-05': ('case-05/coffee-brew-card-v3.snapshot', 16),
    'case-06': ('case-06/last-trains-v2.snapshot', 16),
    'case-07': ('case-07/museum-label-v3.snapshot', 18),
    'case-08': ('case-08/bank-statement-v2.snapshot', 14),
    'case-09': ('case-09/plant-care-card-v3.snapshot', 18),
    'case-10': ('case-10/release-notes-v2.snapshot', 15),
}
out = {}
for cid, (rel, planned) in FINAL.items():
    s = io.open(f'{B}/{rel}', encoding='utf-8').read()
    sizes = sorted({int(x) for x in re.findall(r'fontSize="(\d+)"', s)})
    mn = min(sizes)
    out[cid] = {'dsl': rel, 'planned_min': planned, 'min_font': mn, 'sizes': sizes, 'passed': mn >= planned}
    print(cid, 'min', mn, 'planned', planned, 'PASS' if mn >= planned else 'FAIL', sizes)
json.dump(out, io.open(f'{B}/font-check.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
