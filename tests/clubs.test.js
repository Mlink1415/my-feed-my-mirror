// Tests for the School clubs directory. Run with: node tests/clubs.test.js
const assert = require('assert');
const C = require('../js/clubs.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);
const both = (o, label) => LANGS.forEach(l => assert.ok(o && typeof o[l] === 'string' && o[l].trim(), label + ' ' + l));
const ready = C.SCHOOLS.filter(s => s.ready);
const D = C.SCHOOLS[0];

test('two schools, both with real clubs: Doan Thi Diem and Taren', () => {
  assert.deepStrictEqual(C.SCHOOLS.map(s => s.id), ['dtd', 'taren']);
  assert.deepStrictEqual(C.SCHOOLS.map(s => s.ready), [true, true]);
});

test('Taren: the 7 clubs, Friday 16:05-17:00, register through the Student Affairs Office, different places', () => {
  const t = C.SCHOOLS[1], all = JSON.stringify(t);
  assert.deepStrictEqual([].concat(...t.groups.map(g => g.clubs.en)).sort(),
    ['Ball Sports Club', 'Board Game Club', 'Dance Club', 'Science Experiment Club', 'Scout Club', 'Vietnamese Culture Club', 'Weightlifting Club']);
  assert.deepStrictEqual([].concat(...t.groups.map(g => g.clubs['zh-TW'])).length, 7);
  assert.ok(/16:05–17:00/.test(all) && /Student Affairs Office/.test(all) && /different places/i.test(all));
  assert.ok(/learn science through hands-on experiments/.test(all));
  [t.name, t.course, t.intro, t.source, t.trial, ...t.how, ...t.know, ...t.quick].forEach((o, i) => { both(o, 'taren text ' + i); assert.ok(cjk(o['zh-TW']) || /^[\d:–]+$/.test(o['zh-TW']), 'zh ' + i); });
  assert.strictEqual(t.how.length, 3); assert.strictEqual(t.quick.length, 3);
  assert.ok(!t.campuses[0].contacts && !t.campuses[0].forms, 'no invented phone numbers or forms for Taren');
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

test('contacts: only the 5 phone numbers of the school post, nothing else private', () => {
  const s = ready[0], all = JSON.stringify(C.SCHOOLS);
  const phones = [].concat(...s.campuses.map(c => c.contacts.map(k => k.phone)));
  assert.deepStrictEqual(phones.slice().sort(), ['0866 191 475', '0879 625 888', '0968 779 066', '0977 280 838', '0377 055 852', '0377 055 852'].sort());
  s.campuses.forEach(c => { assert.ok(c.contacts.length >= 3 && c.forms.en.length === c.forms['zh-TW'].length && c.forms.en.length >= 2, c.id); c.contacts.forEach(k => both(k.who, 'who')); });
  const rest = all.replace(/\b0\d{3} \d{3} \d{3}\b/g, '');
  assert.ok(!/\b\d{9,}\b/.test(rest), 'bank account or other long number');
  assert.ok(!/forms\.gle|drive\.google|@|https?:/i.test(all), 'link or e-mail');
  assert.ok(/parent or guardian/.test(JSON.stringify(s.how)) && /account numbers are in the school/.test(JSON.stringify(s.how)));
  assert.strictEqual(s.how.length, 6);
});

test('no invented dates: nothing but the course year and the times above', () => {
  const all = JSON.stringify(ready[0]).replace(/\b0\d{3} \d{3} \d{3}\b/g, '').replace(/2026–2027/g, '').replace(/\d{1,2}:\d{2}/g, '');
  assert.deepStrictEqual((all.match(/\b\d+\b/g) || []).filter(n => !/^(1|2|10|48)$/.test(n)), [], 'unexpected number');
});

console.log('\n' + passed + ' tests passed');
