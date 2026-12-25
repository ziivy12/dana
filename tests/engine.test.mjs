import test from 'node:test';
import assert from 'node:assert/strict';
import { reduce, createState, teamPick, publicState, restore, everyoneIn, timeLeft, ballot, LEVELS } from '../src/engine.js';

let n = 0;
const env = { now: 1000, rnd: () => 0.5, offers: () => ['a', 'b', 'c'], draw: (c, l) => ({ id: `q${n++}`, text: 'س', opts: ['0', '1', '2', '3'], correct: 2 }) };
const run = (s, ...cmds) => cmds.reduce((a, c) => reduce(a, typeof c === 'string' ? { type: c } : c, env), s);
const vote = (s, pid, v) => run(s, { type: 'vote', pid, turn: s.turn, v });
const setup = () => {
  let s = run(createState('1234'), { type: 'setCfg', dives: 3 });
  for (let i = 0; i < 2; i++) s = run(s, { type: 'join', pid: `p${i}`, name: `ل${i}`, team: i });
  return s;
};
/** جولة سؤال كاملة: answers[i] جواب الفريق i */
const ask = (s, answers) => {
  s = run(s, 'open');
  for (const [i, v] of Object.entries(answers)) s = vote(s, `p${i}`, v);
  return run(s, 'reveal');
};

test('الصح يزيد السلة، والوحيد ياخذ الضعف، والغلط يضيّع السلة', () => {
  let s = run(setup(), 'start', 'dive');
  assert.equal(s.phase, 'read'); assert.equal(s.level, 1);
  s = ask(s, { 0: 2, 1: 2 });
  assert.deepEqual(s.teams.map((t) => t.basket), [1, 1]);
  s = vote(vote(s, 'p0', 'go'), 'p1', 'go'); s = run(s, 'go');
  assert.equal(s.level, 2);
  s = ask(s, { 0: 2, 1: 0 });
  assert.equal(s.teams[0].basket, 1 + 2 * 2);
  assert.equal(s.result.alone, 0);
  assert.equal(s.teams[1].st, 'lost'); assert.equal(s.teams[1].basket, 0); assert.equal(s.teams[1].bank, 0);
  assert.equal(s.result.teams[1].lost, 1);
});

test('الطلوع يحفظ السلة، وبدون قرار يطلع الفريق بأمان', () => {
  let s = ask(run(setup(), 'start', 'dive'), { 0: 2, 1: 2 });
  s = vote(s, 'p1', 'go'); s = run(s, 'go');
  assert.equal(s.teams[0].st, 'up'); assert.equal(s.teams[0].bank, 1);
  assert.deepEqual(s.moves, { up: [0], go: [1] });
});

test('الفريق اللي فوق يتوقّع ويكسب لولوة', () => {
  let s = ask(run(setup(), 'start', 'dive'), { 0: 2, 1: 2 });
  s = run(vote(s, 'p1', 'go'), 'go', 'open');
  assert.equal(ballot(s, 0), 'bet'); assert.equal(ballot(s, 1), 'answer');
  s = run(vote(vote(s, 'p0', 'no'), 'p1', 0), 'reveal');
  assert.equal(s.teams[0].bank, 2);
  assert.equal(s.result.bets[0].ok, true);
});

test('الأدوات: المفلقة ونفس ثاني والحبّار مرة وحدة', () => {
  let s = run(setup(), 'start', 'dive', 'open');
  s = run(s, { type: 'tool', pid: 'p0', tool: 'cut', turn: s.turn });
  assert.equal(s.cut[0].length, 2); assert.ok(!s.cut[0].includes(2));
  assert.equal(vote(s, 'p0', s.cut[0][0]), s);
  assert.equal(run(s, { type: 'tool', pid: 'p0', tool: 'cut', turn: s.turn }), s);
  s = run(s, { type: 'tool', pid: 'p1', tool: 'ink', turn: s.turn }, { type: 'tool', pid: 'p1', tool: 'air', turn: s.turn });
  assert.deepEqual(s.ink.targets, [0]);
  s = run(vote(s, 'p1', 0), 'reveal');
  assert.equal(s.teams[1].st, 'down'); assert.equal(s.result.teams[1].saved, true);
  assert.equal(s.teams[0].st, 'lost');
});

test('تصويت الفريق بالأغلبية، والتعادل للأسبق، وتثبيت النوخذة يغلب', () => {
  let s = run(setup(), { type: 'join', pid: 'x', name: 'x', team: 0 }, 'start', 'dive', 'open');
  s = reduce(s, { type: 'vote', pid: 'x', turn: s.turn, v: 3 }, { ...env, now: 5 });
  s = reduce(s, { type: 'vote', pid: 'p0', turn: s.turn, v: 1 }, { ...env, now: 9 });
  assert.equal(teamPick(s, 0), 3);
  assert.equal(everyoneIn(s), false);
  s = run(s, { type: 'pick', team: 0, v: 2 }, { type: 'pick', team: 1, v: 0 });
  assert.equal(teamPick(s, 0), 2); assert.equal(everyoneIn(s), true);
});

test('الجواب والخيارات ما تطلع من جوال النوخذة قبل وقتها', () => {
  let s = run(setup(), 'start', 'dive');
  assert.equal(publicState(s, 0).q.opts, null); assert.equal(publicState(s, 0).q.correct, null);
  s = run(s, 'open');
  assert.equal(publicState(s, 1000).q.correct, null); assert.equal(publicState(s, 1000).used, undefined);
  s = run(s, 'reveal');
  assert.equal(publicState(s, 1000).q.correct, 2);
});

test('أوامر متأخرة أو مزوّرة ما تأثر', () => {
  const s = run(setup(), 'start', 'dive', 'open');
  assert.equal(run(s, { type: 'vote', pid: 'p0', turn: s.turn - 1, v: 2 }), s);
  assert.equal(run(s, { type: 'vote', pid: 'nope', turn: s.turn, v: 2 }), s);
  assert.equal(run(s, { type: 'constructor' }), s);
  const locked = run(s, 'lock');
  assert.equal(vote(locked, 'p0', 2), locked);
});

test('الدانة: القاع السادس، والغوصة الأخيرة مضاعفة، والتعادل يفتح غوصة فاصلة', () => {
  let s = run(setup(), 'start');
  for (let d = 0; d < 2; d++) s = run(s, 'dive', 'endDive', 'next');
  assert.equal(s.dive, 3);
  s = run(s, 'dive');
  for (let l = 1; l <= 6; l++) {
    s = ask(s, { 0: 2, 1: 2 });
    if (l < 6) { s = vote(vote(s, 'p0', 'go'), 'p1', 'go'); s = run(s, 'go'); }
  }
  const all = LEVELS.reduce((a, l) => a + l.pearls, 0) * 2;
  s = run(s, 'go');
  assert.equal(s.phase, 'summary'); assert.equal(s.teams[0].bank, all); assert.equal(s.teams[0].danat, 1);
  s = run(s, 'next');
  assert.equal(s.phase, 'hayr'); assert.equal(s.extra, true);
  s = ask(run(s, 'dive'), { 0: 2, 1: 0 });
  s = run(vote(s, 'p0', 'up'), 'go', 'next');
  assert.equal(s.phase, 'finale'); assert.deepEqual(s.winners, [0]);
  s = run(s, 'again');
  assert.equal(s.phase, 'lobby'); assert.equal(s.teams[0].bank, 0); assert.equal(Object.keys(s.players).length, 2);
});

test('الوقت: إيقاف واستئناف وزيادة، وتراجع يبقي اللاعبين', () => {
  let s = run(setup(), 'start', 'dive');
  const before = s;
  s = run(s, 'open');
  assert.equal(timeLeft(s, 6000), 15000);
  s = reduce(s, { type: 'pause' }, { ...env, now: 6000 });
  assert.equal(timeLeft(s, 99000), 15000);
  s = reduce(s, { type: 'pause' }, { ...env, now: 10000 });
  s = reduce(s, { type: 'addTime' }, { ...env, now: 11000 });
  assert.equal(timeLeft(s, 11000), 24000);
  s = run(s, { type: 'join', pid: 'late', name: 'متأخر', team: 1 });
  const back = restore(before, s, 0);
  assert.equal(back.phase, 'read'); assert.ok(back.players.late); assert.ok(back.turn > s.turn);
});

test('استبدال السؤال يرجّع أدوات السؤال نفسه', () => {
  let s = run(setup(), 'start', 'dive', 'open');
  s = run(s, { type: 'tool', pid: 'p0', tool: 'air', turn: s.turn }, 'swap');
  assert.equal(s.teams[0].tools.air, 1); assert.equal(s.phase, 'read');
});

test('كل فريق يسمّي محمله قبل البداية فقط، وبدون تكرار اسم الخصم', () => {
  let s = run(setup(), { type: 'ship', pid: 'p0', name: '  نسر   البحر ' });
  assert.equal(s.teams[0].name, 'نسر البحر'); assert.equal(s.teams[1].name, 'السنبوك');
  assert.equal(run(s, { type: 'ship', pid: 'p1', name: 'نسر البحر' }), s);
  assert.equal(run(s, { type: 'ship', pid: 'ghost', name: 'x' }), s);
  s = run(s, 'start');
  assert.equal(run(s, { type: 'ship', pid: 'p0', name: 'تأخرت' }), s);
  assert.equal(run(s, { type: 'rename', team: 0, name: 'من المضيف' }).teams[0].name, 'من المضيف');
});

test('أكثر من لاعب في الفريق نفسه: كلهم يصوّتون والأغلبية تحسم', () => {
  let s = setup();
  for (let i = 0; i < 6; i++) s = run(s, { type: 'join', pid: `m${i}`, name: `عضو ${i}`, team: 0 });
  s = run(s, 'start', 'dive', 'open');
  for (const [p, v] of [['p0', 1], ['m0', 2], ['m1', 2], ['m2', 1], ['m3', 2], ['m4', 0]]) s = vote(s, p, v);
  assert.equal(teamPick(s, 0), 2); assert.equal(everyoneIn(s), false);
  s = vote(vote(s, 'm5', 2), 'p1', 0); assert.equal(everyoneIn(s), true);
  s = run(s, 'reveal'); assert.equal(s.result.teams[0].ok, true); assert.equal(s.teams[0].basket, 2);
});
