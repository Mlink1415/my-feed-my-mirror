// Tests for the School clubs directory. Run with: node tests/clubs.test.js
const assert = require('assert');
const C = require('../js/clubs.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);
const both = (o, label) => LANGS.forEach(l => assert.ok(o && typeof o[l] === 'string' && o[l].trim(), label + ' ' + l));
const ready = C.SCHOOLS.filter(s => s.ready);

test('two schools: Doan Thi Diem (ready) and Taren (coming soon)', () => {
  assert.deepStrictEqual(C.SCHOOLS.map(s => s.id), ['dtd', 'taren']);
  assert.deepStrictEqual(C.SCHOOLS.map(s => s.ready), [true, false]);
  both(C.SCHOOLS[1].soon, 'taren soon');
});

test('Doan Thi Diem: 4 groups with clubs, same number of clubs in EN and zh-TW', () => {
  const s = ready[0];
  assert.strictEqual(s.groups.length, 4);
  s.groups.forEach(g => { both(g.name, g.id); assert.ok(g.clubs.en.length >= 2 && g.clubs.en.length === g.clubs['zh-TW'].length, g.id); });
});

test('the club names are exactly those named in the school post (nothing invented)', () => {
  const names = ready[0].groups.reduce((a, g) => a.concat(g.clubs.en), []).join('|');
  ['Football', 'Basketball', 'Badminton', 'Pickleball', 'Taekwondo', 'Robotics', 'Programming', 'STEM', 'Science', 'Painting', 'Fashion design',
   'Modern dance', 'DIY workshop', 'Young Chefs', 'Minds Speak', 'Second foreign language'].forEach(n => assert.ok(names.includes(n), n));
  assert.strictEqual(ready[0].groups.reduce((a, g) => a + g.clubs.en.length, 0), 16);
});

test('every text exists in both languages, and Chinese really is Chinese', () => {
  const s = ready[0];
  [s.name, s.course, s.intro, s.more, s.source, ...s.how, ...s.know, ...s.slots.map(x => x.name), 
   ...s.campuses.map(c => c.name), ...s.campuses.map(c => c.where)].forEach((o, i) => { both(o, 'text ' + i); assert.ok(cjk(o['zh-TW']), 'zh-TW has no Chinese: ' + o['zh-TW']); });
  s.slots.forEach(x => both(x.when, 'when'));
  assert.ok(s.groups.every(g => g.clubs['zh-TW'].every(c => c.trim())));
});

test('schedule and rules match the post: Saturday morning 8:00-9:30 and 9:40-11:00, afternoon 16:30-18:00, 10 students, 2 clubs', () => {
  const s = ready[0], all = JSON.stringify(s);
  assert.ok(/8:00–9:30/.test(all) && /9:40–11:00/.test(all) && /16:30–18:00/.test(all));
  assert.ok(/at least 10 students/.test(all) && /up to 2 clubs/.test(all) && /middle of a course/.test(all));
  assert.strictEqual(s.slots.length, 2);
});

test('privacy: no phone numbers, bank accounts, e-mails or form links; a parent does the form and payment', () => {
  const all = JSON.stringify(C.SCHOOLS);
  assert.ok(!/\b0\d{2,3}[ .]?\d{3}[ .]?\d{3,4}\b/.test(all), 'phone number');
  assert.ok(!/\b\d{10,}\b/.test(all), 'long number (bank account?)');
  assert.ok(!/forms\.gle|drive\.google|@|https?:/i.test(all), 'link or e-mail');
  assert.ok(/parent or guardian/.test(JSON.stringify(ready[0].how)));
});

test('no invented dates: nothing but the course year and the times above', () => {
  const all = JSON.stringify(ready[0]).replace(/2026–2027/g, '').replace(/\d{1,2}:\d{2}/g, '');
  assert.deepStrictEqual((all.match(/\b\d+\b/g) || []).filter(n => !/^(1|2|10|48)$/.test(n)), [], 'unexpected number');
});

console.log('\n' + passed + ' tests passed');
