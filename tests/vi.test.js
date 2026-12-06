// Tests for the Vietnamese text (js/vi.js). Run with: node tests/vi.test.js
// Plan A: only My Feed, My Mirror (Learn, Quiz, Feed, Mirror, Rewrite, Home) is translated. Everything else falls back to English.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const VI = require('../js/vi.js');
const Q = require('../js/quiz.js');
const C = require('../js/content.js');
const root = {};
new Function('window', fs.readFileSync(path.join(__dirname, '../js/i18n.js'), 'utf8').replace("})(typeof window !== 'undefined' ? window : this);", '})(window);'))(root);
const I = root.MFMM_I18N;
const enBefore = JSON.stringify(I.en), zhBefore = JSON.stringify(I['zh-TW']);
VI.apply(I, C, Q);
VI.apply(I, C, Q);   // twice must be harmless
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const vn = s => /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(s);
const ph = s => (String(s).match(/\{\w+\}/g) || []).filter(p => p !== '{posts}').filter((p, i, a) => a.indexOf(p) === i).sort().join(',');
const nums = s => (String(s).match(/\d+/g) || []).sort().join(',');
const emoji = s => (String(s).match(/[\u{1F300}-\u{1FAFF}✨✅]/gu) || []).join('');
// Parts that are NOT translated in plan A: they show English in Vietnamese mode.
const NOT_YET = /^(clubs|hobby|buddy2|hb|bd)\.|^(brand\.home|brand\.theme|home\.title|home\.f2\.title|home\.f2\.tag|home\.f3\.title|btn\.clubs)$/;

test('apply() does not change the English or the Chinese text', () => {
  assert.strictEqual(JSON.stringify(I.en), enBefore);
  assert.strictEqual(JSON.stringify(I['zh-TW']), zhBefore);
});

test('every Vietnamese key exists in English, is not empty, and has the same {placeholders}', () => {
  Object.keys(I.vi).forEach(k => {
    assert.ok(k in I.en, 'not an English key: ' + k);
    assert.ok(String(I.vi[k]).trim(), 'empty ' + k);
    assert.strictEqual(ph(I.vi[k]), ph(I.en[k]), 'placeholders differ: ' + k);
  });
});

test('every English key is translated, except the parts planned for later (they fall back to English)', () => {
  const missing = Object.keys(I.en).filter(k => !(k in I.vi) && !NOT_YET.test(k));
  assert.deepStrictEqual(missing, []);
});

test('the Vietnamese text really is Vietnamese (except brand names)', () => {
  const same = new Set(['app', 'home.f1.title']);
  Object.keys(I.vi).forEach(k => { if (!same.has(k)) assert.ok(vn(I.vi[k]), 'no Vietnamese letters: ' + k + ' = ' + I.vi[k]); });
});

test('the numbers match the English text', () => {
  // mirror.source and about1.srcline write the date as 26/10/2026 (English: 26 Oct 2026), so the month number is the one allowed difference.
  Object.keys(I.vi).filter(k => k !== 'mirror.source' && k !== 'about1.srcline').forEach(k => assert.strictEqual(nums(I.vi[k]), nums(I.en[k]), 'numbers differ: ' + k));
  assert.strictEqual(nums(I.vi['mirror.source']), '10,12,2026,26');
});

test('all 40 captions are translated and keep their emoji and numbers', () => {
  assert.strictEqual(C.POSTS.length, 40);
  C.POSTS.forEach(p => {
    assert.ok(p.caption.vi && vn(p.caption.vi), p.id + ' caption');
    assert.strictEqual(emoji(p.caption.vi), emoji(p.caption.en), p.id + ' emoji');
    assert.strictEqual(nums(p.caption.vi), nums(p.caption.en), p.id + ' numbers');
  });
});

test('all 9 "Behind the post" facts are translated', () => {
  const seen = new Set();
  C.POSTS.forEach(p => p.behind.forEach(b => { seen.add(b.en); assert.ok(b.vi && vn(b.vi), 'fact: ' + b.en); }));
  assert.strictEqual(seen.size, 9);
});

test('quiz: 4 topics and 12 questions are translated, 3 options each', () => {
  Q.TOPICS.forEach(t => { assert.ok(vn(t.name.vi) && vn(t.intro.vi), t.id); });
  Q.QUESTIONS.forEach(q => {
    [q.q, q.why, q.src, ...q.options].forEach(o => assert.ok(o.vi && o.vi.trim(), q.id + ' missing vi'));
    assert.strictEqual(q.options.length, 3);
    [q.q, q.why, ...q.options].forEach(o => assert.ok(vn(o.vi), q.id + ' not Vietnamese: ' + o.vi));
  });
});

test('quiz: numbers and source pages are the same as in English', () => {
  Q.QUESTIONS.forEach(q => {
    assert.strictEqual(nums(q.src.vi), nums(q.src.en), q.id + ' source numbers');
    assert.strictEqual(nums(q.q.vi), nums(q.q.en), q.id + ' question numbers');
    assert.strictEqual(nums(q.why.vi), nums(q.why.en), q.id + ' reason numbers');
    assert.ok(/JRC 2026|Thẻ Học/.test(q.src.vi), q.id + ' source names the JRC report or a Learn card');
  });
});

test('quiz: no "longest answer is right" trick in Vietnamese either (correct is longest in at most 5 of 12)', () => {
  let longest = 0;
  Q.QUESTIONS.forEach(q => { const w = q.options.map(o => o.vi.length); if (w[q.correct] === Math.max.apply(null, w)) longest++; });
  assert.ok(longest <= 5, 'correct is the longest in ' + longest);
});

test('nothing in the Vietnamese quiz blames or labels the student', () => {
  const all = JSON.stringify(Q.QUESTIONS.map(q => [q.q.vi, q.options.map(o => o.vi), q.why.vi]));
  assert.ok(!/nghiện|ngu ngốc|lười|lỗi của bạn/i.test(all), 'blaming word');
});

console.log('\n' + passed + ' tests passed');
