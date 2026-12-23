import io

p = 'tmp/run-20261223-1003-subq/B01/build/checks.mjs'
s = io.open(p, encoding='utf-8').read()
repl = {
    "'case-01': ['case-01/triage-board-v1.snapshot', 'triage-board-v1']": "'case-01': ['case-01/triage-board-v3.snapshot', 'triage-board-v3']",
    "'case-02': ['case-02/festival-poster-v3.snapshot', 'festival-poster-v3']": "'case-02': ['case-02/festival-poster-v5.snapshot', 'festival-poster-v5']",
    "'case-03': ['case-03/boarding-pass-v1.snapshot', 'boarding-pass-v1']": "'case-03': ['case-03/boarding-pass-v2.snapshot', 'boarding-pass-v2']",
    "'case-05': ['case-05/coffee-brew-card-v2.snapshot', 'coffee-brew-card-v2']": "'case-05': ['case-05/coffee-brew-card-v3.snapshot', 'coffee-brew-card-v3']",
    "'case-09': ['case-09/plant-care-card-v2.snapshot', 'plant-care-card-v2']": "'case-09': ['case-09/plant-care-card-v3.snapshot', 'plant-care-card-v3']",
}
for a, b in repl.items():
    if a not in s:
        raise SystemExit('missing ' + a)
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('checks manifest updated')
