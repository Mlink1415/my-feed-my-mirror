// Tests for the AI Buddy content (Beyonda, Module 2). Run with: node tests/buddy.test.js
// Rules from the team table: STEM questions (robotics, science, coding, algorithms), a short answer,
// an idea to try in the STEM corner, a reflection "What did I enjoy offline today?", ideas not therapy.
const assert = require('assert');
const B = require('../js/buddy.js');
const H = require('../js/hobby.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);
const activityIds = new Set(H.ACTIVITIES.map(a => a.id));

test('the 4 STEM topics from the team table: robotics, science, coding, algorithms', () => {
  assert.deepStrictEqual(B.TOPICS.map(t => t.id), ['robotics', 'science', 'coding', 'algorithms']);
  B.TOPICS.forEach(t => { assert.ok(t.e); LANGS.forEach(l => assert.ok(t.name[l], t.id + ' ' + l)); });
});

test('every topic has at least 3 questions, and question ids are unique', () => {
  B.TOPICS.forEach(t => assert.ok(B.QA.filter(x => x.topic === t.id).length >= 3, t.id));
  assert.strictEqual(new Set(B.QA.map(x => x.id)).size, B.QA.length);
  B.QA.forEach(x => assert.ok(B.TOPICS.some(t => t.id === x.topic), x.id + ' has a known topic'));
});

test('every question has a question, a SHORT answer and an idea to try, in both languages', () => {
  B.QA.forEach(x => LANGS.forEach(l => {
    ['q', 'a', 'try'].forEach(f => assert.ok(x[f] && x[f][l] && x[f][l].length > 3, x.id + ' ' + f + ' ' + l));
    assert.ok(x.a.en.length <= 320, x.id + ' answer is too long (' + x.a.en.length + ')');
  }));
  B.QA.forEach(x => ['q', 'a', 'try'].forEach(f => assert.ok(cjk(x[f]['zh-TW']), x.id + ' ' + f + ' zh')));
});

test('every idea points to a REAL activity from the Hobby Recommendation list', () => {
  B.QA.forEach(x => assert.ok(activityIds.has(x.activity), x.id + ' -> ' + x.activity));
  B.FEELINGS.forEach(f => assert.ok(activityIds.has(f.activity), f.id + ' -> ' + f.activity));
});

test('the reflection asks about offline fun, with a "not sure yet" choice', () => {
  assert.ok(B.FEELINGS.length >= 5);
  assert.ok(B.FEELINGS.some(f => f.id === 'notsure'), 'has a not-sure choice');
  B.FEELINGS.forEach(f => LANGS.forEach(l => {
    assert.ok(f.label[l] && f.reply[l], f.id + ' ' + l);
  }));
  B.FEELINGS.forEach(f => assert.ok(cjk(f.label['zh-TW']) && cjk(f.reply['zh-TW']), f.id + ' zh'));
  assert.strictEqual(new Set(B.FEELINGS.map(f => f.id)).size, B.FEELINGS.length);
});

test('when a student is not sure, Buddy suggests the Unplug & Connect Club', () => {
  assert.strictEqual(B.FEELINGS.find(f => f.id === 'notsure').activity, H.CLUB_ID);
});

test('ideas, not therapy: no diagnosis, medicine or therapy advice in the content', () => {
  const all = JSON.stringify(B).toLowerCase();
  ['diagnos', 'therapy', 'therapist', 'medicine', 'medication', 'depress', 'anxiety disorder', '診斷', '治療', '藥', '憂鬱症']
    .forEach(w => assert.ok(!all.includes(w), 'found "' + w + '"'));
});

test('honesty: the feed answers say they describe OUR teaching model', () => {
  const feed = B.QA.find(x => x.id === 'a2');
  assert.ok(/teaching model/.test(feed.a.en) && /教學模型/.test(feed.a['zh-TW']));
});

test('no private data: no phone numbers, e-mails, links or school names', () => {
  const all = JSON.stringify(B);
  assert.ok(!/\d{6,}|@|https?:|www\./.test(all));
  assert.ok(!/Doan Thi Diem|Taren|Kaohsiung|Hanoi|高雄|河內/i.test(all));
});

test('activities that need tools or experiments say a teacher helps', () => {
  ['s2'].forEach(id => {
    const x = B.QA.find(q => q.id === id);
    assert.ok(/teacher/.test(x.try.en) && /老師/.test(x.try['zh-TW']), id);
  });
});

console.log('\n' + passed + ' tests passed');
