// Tests for the Reconnect matching "brain". Run with: node tests/hobby.test.js
// The clubs are the club names in the school's own public post (Doan Thi Diem, Course 1, 2026-2027).
const assert = require('assert');
const H = require('../js/hobby.js');
const C = require('../js/clubs.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);

function subsets(list, min, max) {
  const out = [];
  (function go(start, cur) {
    if (cur.length >= min) out.push(cur.slice());
    if (cur.length === max) return;
    for (let i = start; i < list.length; i++) { cur.push(list[i]); go(i + 1, cur); cur.pop(); }
  })(0, []);
  return out;
}
// every order of 1 to 3 interests (the order matters: the first pick comes first)
const INT_IDS = H.INTERESTS.map(i => i.id);
const ALL = [];
(function perm(cur) {
  if (cur.length >= 1) ALL.push(cur.slice());
  if (cur.length === 3) return;
  INT_IDS.forEach(i => { if (!cur.includes(i)) { cur.push(i); perm(cur); cur.pop(); } });
})([]);
const REAL = H.ACTIVITIES.filter(a => a.interests.length);

test('the 4 interests are the 4 club groups of the school: sports, science & technology, arts, languages', () => {
  assert.deepStrictEqual(INT_IDS, ['sports', 'science', 'art', 'languages']);
  assert.deepStrictEqual(H.INTERESTS.map(i => i.id), C.SCHOOLS[0].groups.map(g => ({ sport: 'sports', stem: 'science', art: 'art', lang: 'languages' })[g.id]));
});

test('the 2 campuses are Campus 1 and Campus 2, as in the school post', () => {
  assert.deepStrictEqual(H.CAMPUSES.map(c => c.id), ['c1', 'c2']);
  assert.deepStrictEqual(H.CAMPUSES.map(c => c.id), C.SCHOOLS[0].campuses.map(c => c.id));
});

test('a student picks up to 3 interests', () => { assert.strictEqual(H.MAX_INTERESTS, 3); });

test('the real clubs are exactly the 16 clubs of the directory (same names, same groups)', () => {
  assert.strictEqual(REAL.length, 16);
  const dir = [].concat(...C.SCHOOLS[0].groups.map(g => g.clubs.en)).sort();
  assert.deepStrictEqual(REAL.map(a => a.name.en).sort(), dir);
  const dirZh = [].concat(...C.SCHOOLS[0].groups.map(g => g.clubs['zh-TW'])).sort();
  assert.deepStrictEqual(REAL.map(a => a.name['zh-TW']).sort(), dirZh);
});

test('every choice (' + ALL.length + ' of them) gets exactly 3 different activities', () => {
  ALL.forEach(I => {
    const r = H.recommend(I);
    assert.strictEqual(r.length, 3, JSON.stringify(I));
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3, 'repeat for ' + JSON.stringify(I));
  });
});

test('the first activity is ALWAYS the Unplug & Connect Club', () => {
  ALL.forEach(I => {
    const r = H.recommend(I);
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(r[0].pinned, true);
    assert.ok(/Unplug & Connect/.test(r[0].activity.name.en) && /Unplug & Connect/.test(r[0].activity.name['zh-TW']));
  });
});

test('the other 2 are REAL school clubs that match something the student picked', () => {
  ALL.forEach(I => {
    H.recommend(I).slice(1).forEach(x => {
      assert.ok(REAL.includes(x.activity), x.activity.id + ' is not a real club');
      assert.ok(x.interests.length > 0, x.activity.id + ' matches no interest in ' + JSON.stringify(I));
      x.interests.forEach(i => assert.ok(I.includes(i)));
    });
  });
});

test('the STEM corner is part of our club: it is never recommended on its own', () => {
  ALL.forEach(I => assert.ok(!H.recommend(I).some(x => x.activity.id === 'stemcorner')));
});

test('the first interest picked comes first; the second pick gets the next place', () => {
  const r = H.recommend(['languages', 'sports']);
  assert.ok(r[1].interests.includes('languages'));
  assert.ok(r[2].interests.includes('sports'));
  const r2 = H.recommend(['sports', 'languages']);
  assert.ok(r2[1].interests.includes('sports') && r2[2].interests.includes('languages'));
});

test('one interest only: 2 different clubs of that group', () => {
  INT_IDS.forEach(i => {
    const r = H.recommend([i]).slice(1);
    assert.strictEqual(r.length, 2);
    r.forEach(x => assert.ok(x.interests.includes(i)));
  });
});

test('same choice → same answer (no randomness, easy to explain)', () => {
  ALL.forEach(I => assert.deepStrictEqual(H.recommend(I).map(x => x.activity.id), H.recommend(I).map(x => x.activity.id)));
});

test('strange input never breaks it: still 3 activities, club first', () => {
  [[], null, undefined, ['nope'], ['sports', 'sports', 'sports'], INT_IDS, 'sports', {}, 7].forEach(I => {
    const r = H.recommend(I);
    assert.strictEqual(r.length, 3, JSON.stringify(I));
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3);
  });
});

test('more than 3 interests: only the first 3 count', () => {
  H.recommend(INT_IDS).slice(1).forEach(x => x.interests.forEach(i => assert.ok(['sports', 'science', 'art'].includes(i))));
});

test('activity ids are unique', () => {
  assert.strictEqual(new Set(H.ACTIVITIES.map(a => a.id)).size, H.ACTIVITIES.length);
});

test('every activity is complete in both languages, with a known campus list', () => {
  H.ACTIVITIES.forEach(a => {
    LANGS.forEach(l => ['name', 'what', 'when'].forEach(f => assert.ok(a[f] && a[f][l] && a[f][l].length > 1, a.id + ' ' + f + ' ' + l)));
    ['name', 'what', 'when'].forEach(f => assert.ok(cjk(a[f]['zh-TW']) || a.name.en === 'STEM', a.id + ' ' + f + ' zh'));
    assert.ok(a.interests.every(i => INT_IDS.includes(i)), a.id);
    assert.ok(a.campuses.length && a.campuses.every(c => ['c1', 'c2'].includes(c)), a.id);
    assert.ok(a.e, a.id + ' has an emoji');
  });
  H.INTERESTS.concat(H.CAMPUSES).forEach(x => LANGS.forEach(l => assert.ok(x.name[l], x.id + ' ' + l)));
});

test('every activity happens with a teacher or trusted adult (a healthy group)', () => {
  H.ACTIVITIES.forEach(a => {
    assert.ok(/teacher|coach|adult|advisor/i.test(a.when.en), a.id + ' en');
    assert.ok(/老師|教練/.test(a.when['zh-TW']), a.id + ' zh');
  });
});

test('no invented details: the club cards do not promise a day, place, price or number', () => {
  REAL.forEach(a => {
    const all = JSON.stringify([a.what, a.when]);
    assert.ok(!/\d/.test(all), a.id + ' has a number');
    assert.ok(/post gives the day|公告會寫/.test(all), a.id + ' should send the student to the school post for the day');
  });
});

test('no private data in the matching: no phone numbers, e-mails or links', () => {
  assert.ok(!/\d{6,}|@|https?:|www\./.test(JSON.stringify(H)));
});

test('the list is real now (not a sample), and says where it comes from in the screens', () => {
  assert.strictEqual(H.IS_SAMPLE_LIST, false);
});

console.log('\n' + passed + ' tests passed');
