import io

B = 'tmp/run-20261223-1003-subq/B03/build'
updates = {
    'case-02': ('moving-card-v1', 'moving-card-v2'),
    'case-03': ('zine-cover-v2', 'zine-cover-v4'),
    'case-04': ('cafe-menu-v1', 'cafe-menu-v3'),
    'case-06': ('weather-glass-v1', 'weather-glass-v3'),
    'case-07': ('language-flashcards-v3', 'language-flashcards-v5'),
    'case-10': ('type-specimen-v2', 'type-specimen-v5'),
}
for name in ('checks.mjs', 'font_check.py'):
    p = f'{B}/{name}'
    s = io.open(p, encoding='utf-8').read()
    for cid, (old, new) in updates.items():
        if old not in s:
            raise SystemExit(f'{name}: missing {old}')
        s = s.replace(old, new)
    io.open(p, 'w', encoding='utf-8').write(s)
print('manifests updated')
