import io
p = r'tmp/run-20261223-1003-subq/B06/build/checks.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("'case-01': ['case-01/med-leaflet-v1.snapshot', 'med-leaflet-v1']", "'case-01': ['case-01/med-leaflet-v5.snapshot', 'med-leaflet-v5']"),
    ("'case-02': ['case-02/power-bill-v1.snapshot', 'power-bill-v1']", "'case-02': ['case-02/power-bill-v5.snapshot', 'power-bill-v5']"),
    ("'case-06': ['case-06/appointment-v1.snapshot', 'appointment-v1']", "'case-06': ['case-06/appointment-v6.snapshot', 'appointment-v6']"),
    ("'case-07': ['case-07/deductible-v4.snapshot', 'deductible-v4']", "'case-07': ['case-07/deductible-v6.snapshot', 'deductible-v6']"),
    ("'case-08': ['case-08/parcel-pickup-v1.snapshot', 'parcel-pickup-v1']", "'case-08': ['case-08/parcel-pickup-v6.snapshot', 'parcel-pickup-v6']"),
    ("'case-09': ['case-09/school-notice-v4.snapshot', 'school-notice-v4']", "'case-09': ['case-09/school-notice-v6.snapshot', 'school-notice-v6']"),
    ("'case-10': ['case-10/error-code-v1.snapshot', 'error-code-v1']", "'case-10': ['case-10/error-code-v6.snapshot', 'error-code-v6']"),
]
for old, new in pairs:
    if s.count(old) != 1:
        raise SystemExit('bad context: ' + old[:60])
    s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('checks.mjs final map updated')
