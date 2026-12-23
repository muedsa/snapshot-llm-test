import io

p = r'tmp/run-20261223-1003-subq/B06/build/b06-b.mjs'
src = io.open(p, encoding='utf-8').read()
lines = src.split('\n')
bad = []
for i, l in enumerate(lines, 1):
    depth = 0
    ins = False
    q = None
    esc = False
    for ch in l:
        if ins:
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == q:
                ins = False
            continue
        if ch in ("'", '"', '`'):
            ins = True
            q = ch
        elif ch in '([{':
            depth += 1
        elif ch in ')]}':
            depth -= 1
    if depth != 0 or ins:
        bad.append((i, depth, ins, l.strip()[:100]))
for b in bad:
    print(b)
print('total lines', len(lines), 'bad', len(bad))
