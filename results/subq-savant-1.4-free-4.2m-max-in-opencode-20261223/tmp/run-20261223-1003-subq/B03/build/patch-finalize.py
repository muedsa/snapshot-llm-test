import io

p = 'tmp/run-20261223-1003-subq/B03/build/finalize.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("dsl: 'moving-card-v1', png: 'moving-card-v1'", "dsl: 'moving-card-v2', png: 'moving-card-v2'"),
    ("dsl: 'zine-cover-v2', png: 'zine-cover-v3'", "dsl: 'zine-cover-v4', png: 'zine-cover-v4'"),
    ("dsl: 'cafe-menu-v2', png: 'cafe-menu-v2'", "dsl: 'cafe-menu-v3', png: 'cafe-menu-v3'"),
    ("dsl: 'weather-glass-v2', png: 'weather-glass-v2'", "dsl: 'weather-glass-v3', png: 'weather-glass-v3'"),
    ("dsl: 'language-flashcards-v4', png: 'language-flashcards-v4'", "dsl: 'language-flashcards-v5', png: 'language-flashcards-v5'"),
    ("dsl: 'type-specimen-v4', png: 'type-specimen-v4'", "dsl: 'type-specimen-v5', png: 'type-specimen-v5'"),
    ("K1 全部出现（字号以“字号 N”标注）；K2 已消除；K3 最小 14", "K1 全部出现（字号以“字号 N”标注）；K2 仅剩一处大字号保守盒相邻；K3 最小 16"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing: ' + a)
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('finalize map updated')
