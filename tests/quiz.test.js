// Tests for Quiz time (the question bank and its rules). Run with: node tests/quiz.test.js
// The 12 questions come from QUIZ-DRAFT.md, based on the JRC report "Addictive online design" (2026).
const assert = require('assert');
const Q = require('../js/quiz.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);
const words = s => s.trim().split(/\s+/).length;
const text = (o, l) => o[l];

test('12 questions: 4 topics (A to D) with 3 questions each', () => {
  assert.strictEqual(Q.QUESTIONS.length, 12);
  assert.deepStrictEqual(Q.TOPICS.map(t => t.id), ['A', 'B', 'C', 'D']);
  Q.TOPICS.forEach(t => assert.strictEqual(Q.QUESTIONS.filter(q => q.topic === t.id).length, 3, t.id));
  assert.deepStrictEqual(Q.QUESTIONS.map(q => q.id), ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'D1', 'D2', 'D3']);
});

test('every question has 3 options and exactly one correct answer', () => {
  Q.QUESTIONS.forEach(q => {
    assert.strictEqual(q.options.length, 3, q.id);
    assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 2, q.id + ' correct index');
  });
});

test('the correct answer is spread evenly over the 3 places (4 / 4 / 4)', () => {
  const n = [0, 0, 0];
  Q.QUESTIONS.forEach(q => n[q.correct]++);
  assert.deepStrictEqual(n, [4, 4, 4]);
});

test('no "longest answer is right" trick (English): correct is longest in at most 4 of 12, never tied', () => {
  let longest = 0, shortest = 0;
  Q.QUESTIONS.forEach(q => {
    const w = q.options.map(o => words(o.en)), c = w[q.correct];
    const max = Math.max.apply(null, w);
    assert.ok(c !== max || w.filter(x => x === max).length === 1, q.id + ': the correct answer ties for longest');
    assert.notStrictEqual(new Set(w).size, 1, q.id + ': all options have the same length');
    if (c === Math.max.apply(null, w)) longest++;
    if (c === Math.min.apply(null, w)) shortest++;
  });
  assert.ok(longest <= 4, 'correct is the longest in ' + longest + ' questions');
  assert.ok(shortest >= 2, 'correct is the shortest in ' + shortest + ' questions: guessing "the shortest" must not work either, but it should happen');
  assert.ok(shortest <= 5, 'correct is the shortest in ' + shortest + ' questions');
});

test('no "longest answer is right" trick (Chinese): correct is longest in at most 5 of 12', () => {
  let longest = 0;
  Q.QUESTIONS.forEach(q => {
    const w = q.options.map(o => o['zh-TW'].length), c = w[q.correct];
    if (c === Math.max.apply(null, w)) longest++;
  });
  assert.ok(longest <= 5, 'correct is the longest in ' + longest + ' questions (zh-TW)');
});

test('every text exists in both languages, and Chinese really is Chinese', () => {
  const check = (o, label) => LANGS.forEach(l => assert.ok(o && typeof o[l] === 'string' && o[l].trim(), label + ' ' + l));
  Q.TOPICS.forEach(t => { check(t.name, t.id + ' name'); check(t.intro, t.id + ' intro'); });
  Q.QUESTIONS.forEach(q => {
    check(q.q, q.id + ' q'); check(q.why, q.id + ' why'); check(q.src, q.id + ' src');
    q.options.forEach((o, i) => check(o, q.id + ' option ' + i));
    [q.q, q.why, ...q.options].forEach(o => { assert.ok(cjk(o['zh-TW']), q.id + ' zh-TW has no Chinese: ' + o['zh-TW']); assert.ok(!cjk(o.en), q.id + ' en has Chinese'); });
  });
});

test('every question names its source with a page (JRC pages, or the Learn card it repeats)', () => {
  Q.QUESTIONS.forEach(q => {
    assert.ok(/JRC 2026/.test(q.src.en) || /Learn card/.test(q.src.en), q.id + ' source: ' + q.src.en);
    assert.ok(/p\.\s?\d+|Learn card \d/.test(q.src.en), q.id + ' needs a page: ' + q.src.en);
    assert.ok(/\d/.test(q.src['zh-TW']), q.id + ' zh source needs a page');
  });
});

test('the full source (JRC report) is given with its DOI and licence', () => {
  assert.ok(/Addictive online design/.test(Q.SOURCE.title));
  assert.strictEqual(Q.SOURCE.doi, '10.2760/9900781');
  assert.strictEqual(Q.SOURCE.licence, 'CC BY 4.0');
});

test('steps: each topic starts with an intro, then its 3 questions (16 steps)', () => {
  assert.strictEqual(Q.STEPS.length, 16);
  assert.deepStrictEqual(Q.STEPS.slice(0, 4), [{ type: 'intro', topic: 'A' }, { type: 'q', id: 'A1' }, { type: 'q', id: 'A2' }, { type: 'q', id: 'A3' }]);
  assert.strictEqual(Q.STEPS.filter(s => s.type === 'q').length, 12);
});

test('check(): right answer, wrong answer, and bad input', () => {
  const q = Q.QUESTIONS[0];
  assert.deepStrictEqual(Q.check(q.id, q.correct), { ok: true, correct: q.correct });
  const wrong = (q.correct + 1) % 3;
  assert.deepStrictEqual(Q.check(q.id, wrong), { ok: false, correct: q.correct });
  [Q.check('Z9', 0), Q.check(q.id, 3), Q.check(q.id, -1), Q.check(q.id, '1'), Q.check(q.id, null), Q.check(undefined, 0)]
    .forEach(r => assert.strictEqual(r, null));
});

test('every question can be answered right, and only the right answer scores', () => {
  Q.QUESTIONS.forEach(q => [0, 1, 2].forEach(i => assert.strictEqual(Q.check(q.id, i).ok, i === q.correct)));
});

test('verdict(): kind messages only, no failing grade', () => {
  assert.strictEqual(Q.verdict(12, 12), 'top');
  assert.strictEqual(Q.verdict(10, 12), 'top');
  assert.strictEqual(Q.verdict(9, 12), 'good');
  assert.strictEqual(Q.verdict(7, 12), 'good');
  assert.strictEqual(Q.verdict(6, 12), 'keep');
  assert.strictEqual(Q.verdict(0, 12), 'keep');
  assert.strictEqual(Q.verdict(-3, 12), 'keep');
  assert.strictEqual(Q.verdict(99, 12), 'top');
  assert.strictEqual(Q.verdict(NaN, 12), 'keep');
});

test('nothing in the bank blames or labels the student ("addicted", "lazy", "stupid", "your fault")', () => {
  const all = JSON.stringify(Q.QUESTIONS) + JSON.stringify(Q.TOPICS);
  assert.ok(!/addict|stupid|lazy|weak-willed|your fault|你的錯|懶/i.test(all.replace(/Addictive online design/g, '')), 'blaming word found');
});

test('the questions stay inside the sources: platform claims are not invented numbers', () => {
  // Only the question, options and explanation: page and section numbers in `src` are checked in another test.
  const all = JSON.stringify(Q.QUESTIONS.map(q => ({ q: q.q, options: q.options, why: q.why })));
  const nums = (all.match(/\b\d+\b/g) || []).filter(n => !/^(30)$/.test(n));   // the only number: a 30-day streak (C2)
  assert.deepStrictEqual(nums, [], 'unexpected numbers: ' + nums.join(','));
});

console.log('\n' + passed + ' tests passed');
