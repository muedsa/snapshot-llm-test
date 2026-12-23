import io
import re

p = r'tmp/run-20261223-1003-subq/B06/build/b06-b.mjs'
lines = io.open(p, encoding='utf-8').read().split('\n')
fixed = 0
for i, l in enumerate(lines):
    s = l.rstrip()
    if s.endswith('});') and s.lstrip().startswith('els.push(pos('):
        # count parens outside strings
        depth = 0
        ins = False
        q = None
        esc = False
        for ch in s:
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
            elif ch == '(':
                depth += 1
            elif ch == ')':
                depth -= 1
        if depth == 1:
            lines[i] = s[:-2] + '));'
            fixed += 1
            print('fixed line', i + 1, lines[i].strip()[:80])
io.open(p, 'w', encoding='utf-8').write('\n'.join(lines))
print('fixed', fixed)
