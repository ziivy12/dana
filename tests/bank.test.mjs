import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, makeDrawer } from '../src/bank/index.js';
import { CATS } from '../src/cats.js';

test('كل هير له 6 أعماق وكل عمق 6 أسئلة أو أكثر بأربعة خيارات مختلفة', () => {
  assert.deepEqual(Object.keys(BANK).sort(), Object.keys(CATS).sort());
  const seen = new Map(); let total = 0; const errs = [];
  for (const [c, levels] of Object.entries(BANK)) levels.forEach((qs, l) => {
    if (qs.length < 6) errs.push(`${c} عمق ${l + 1}: ${qs.length}`);
    for (const { q, opts } of qs) {
      total++;
      if (opts.length !== 4 || opts.some((o) => !o) || new Set(opts).size !== 4) errs.push(`${c}/${l + 1}: ${q} → ${opts.join('|')}`);
      if (q.length > 78) errs.push(`طويل (${q.length}): ${q}`);
      for (const o of opts) if (o.length > 26) errs.push(`خيار طويل (${o.length}): ${o}`);
      if (seen.has(q)) errs.push(`مكرر: ${q}`); seen.set(q, 1);
    }
  });
  console.log('عدد الأسئلة', total);
  assert.deepEqual(errs, []);
});

test('السحب ما يكرر، ويحط الجواب الصحيح في مكانه بعد الخلط', () => {
  const d = makeDrawer(); const used = [];
  for (let i = 0; i < 6; i++) {
    const q = d.draw('oman', 1, used);
    assert.ok(!used.includes(q.id)); used.push(q.id);
    const src = BANK.oman[0][Number(q.id.split('-')[2])];
    assert.equal(q.opts[q.correct], src.opts[0]);
  }
  assert.equal(new Set(d.offers(3, ['oman'])).size, 3);
});
