import test from 'node:test';
import assert from 'node:assert/strict';
import { pearls, fathoms, players, rightAnswers } from '../src/words.js';
test('العدد والمعدود', () => {
  assert.deepEqual([0, 1, 2, 3, 10, 11, 67, 100, 103].map((n) => pearls(n)), ['لا شيء', 'لؤلؤة واحدة', 'لؤلؤتان', '3 لآلئ', '10 لآلئ', '11 لؤلؤة', '67 لؤلؤة', '100 لؤلؤة', '103 لآلئ']);
  assert.equal(pearls(2, true), 'لؤلؤتين');
  assert.deepEqual([3, 9, 12, 18].map(fathoms), ['3 أبواع', '9 أبواع', '12 باعًا', '18 باعًا']);
  assert.deepEqual([1, 2, 3, 11].map((n) => players(n)), ['لاعب واحد', 'لاعبان', '3 لاعبين', '11 لاعبًا']);
  assert.equal(rightAnswers(10), '10 إجابات صحيحة');
});
