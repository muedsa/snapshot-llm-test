import io

B = 'tmp/run-20261223-1003-subq/B06/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if s.count(old) != 1:
            raise SystemExit(f'expected exactly one match in {path}, got {s.count(old)}: {old[:80]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/b06-b.mjs', [
    # case-06: small labels and notes raised to 16
    ("txt('日期', { fs: 15", "txt('日期', { fs: 16"),
    ("txt('地点', { fs: 15", "txt('地点', { fs: 16"),
    ("{ fs: 15, color: C.muted }), { left: X, top: 900", "{ fs: 16, color: C.muted }), { left: X, top: 900"),
    ("txt('示例机构与号码 · 虚构。', { fs: 14", "txt('示例机构与号码 · 虚构。', { fs: 16"),
    # case-07: required copy says 保险支付, the legend said 保险付
    ("txt('保险付', { fs: 16 })", "txt('保险支付', { fs: 16 })"),
    # case-08: code/subtitle conservative-box touch, and two 15px lines
    ("rect(X, 166, 512, 150, C.ink, 'borderRadius=\"14\"')", "rect(X, 166, 512, 164, C.ink, 'borderRadius=\"14\"')"),
    ("{ left: X + 30, top: 288 }", "{ left: X + 30, top: 300 }"),
    ("txt('在柜机屏幕上输入，不要发给别人', { fs: 15", "txt('在柜机屏幕上输入，不要发给别人', { fs: 16"),
    ("txt('超时包裹会退回，需重新寄', { fs: 15", "txt('超时包裹会退回，需重新寄', { fs: 16"),
    # case-09: 14px source note and 15px card numbers raised to 16
    ("txt('本图为信息设计示例，学校、姓名与日期均为虚构。', { fs: 14", "txt('本图为信息设计示例，学校、姓名与日期均为虚构。', { fs: 16"),
    ("mono(`0${i + 1}`, { fs: 15", "mono(`0${i + 1}`, { fs: 16"),
    # case-10: headline nudge below the big E3, and the 14px footer raised
    ("txt('机门没关好，或衣物偏向一侧', { fs: 26, style: 'BOLD' }), { left: X, top: 216 }",
     "txt('机门没关好，或衣物偏向一侧', { fs: 26, style: 'BOLD' }), { left: X, top: 228 }"),
    ("txt('先别报修 —— 三分钟通常能自己解决。', { fs: 18, color: C.muted }), { left: X, top: 258 }",
     "txt('先别报修 —— 三分钟通常能自己解决。', { fs: 18, color: C.muted }), { left: X, top: 268 }"),
    ("txt('客服 0000-000000（示例）· 本图为信息设计示例，机型与号码为虚构。', { fs: 14", "txt('客服 0000-000000（示例）· 本图为信息设计示例，机型与号码为虚构。', { fs: 16"),
])
print('patched B06 checks feedback (b06-b)')
