import io

p = 'tmp/run-20261223-1003-subq/B01/build/case-07.mjs'
s = io.open(p, encoding='utf-8').read()
s = s.replace("txt('\u8bf7\u52ff\u89e6\u6478 \u00b7 \u62cd\u7167\u8bf7\u5173\u95ed\u95ea\u5149\u706f', { fs: 16", "txt('\u8bf7\u52ff\u89e6\u6478 \u00b7 \u62cd\u7167\u8bf7\u5173\u95ed\u95ea\u5149\u706f', { fs: 18")
s = s.replace("txt('\u5c55\u54c1\u4e0e\u9986\u540d\u5747\u4e3a\u865a\u6784\u793a\u4f8b \u00b7 \u975e\u771f\u5b9e\u9986\u85cf', { fs: 16", "txt('\u5c55\u54c1\u4e0e\u9986\u540d\u5747\u4e3a\u865a\u6784\u793a\u4f8b \u00b7 \u975e\u771f\u5b9e\u9986\u85cf', { fs: 18")
io.open(p, 'w', encoding='utf-8').write(s)
print('case-07 patched')
