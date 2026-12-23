// A17 DSL tag balance checker (ignores CDATA content and self-closing tags).
// Usage: node tmp/<run_id>/A17/build/check-balance.mjs <snapshot...>
import { readFileSync } from 'node:fs';

const TAG = /<(\/?)([A-Za-z][A-Za-z0-9_]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;

for (const file of process.argv.slice(2)) {
  const src = readFileSync(file, 'utf8').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, 'CDATA');
  const stack = [];
  let m;
  let bad = 0;
  while ((m = TAG.exec(src))) {
    const [, close, name, , self] = m;
    if (self === '/') continue;
    if (close === '/') {
      const top = stack.pop();
      if (top !== name) { console.log(`${file}: MISMATCH at offset ${m.index}: expected </${top}> got </${name}>`); bad++; }
    } else stack.push(name);
  }
  console.log(`${file}: ${bad === 0 && stack.length === 0 ? 'balanced' : `unbalanced, remaining [${stack.join(',')}]`}`);
}
