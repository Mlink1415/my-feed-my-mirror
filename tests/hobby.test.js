// Tests for the Hobby Recommendation "brain". Run with: node tests/hobby.test.js
// Each test is one rule from the abstract (v4) and the team's feature table.
const assert = require('assert');
const H = require('../js/hobby.js');
const LANGS = ['en', 'zh-TW'];
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok  - ' + name); }
const cjk = s => /[一-鿿]/.test(s);

// every way a student can choose: 1 to 3 interests (out of 5), and 1 or 2 free times
function subsets(list, min, max) {
  const out = [];
  (function go(start, cur) {
    if (cur.length >= min) out.push(cur.slice());
    if (cur.length === max) return;
    for (let i = start; i < list.length; i++) { cur.push(list[i]); go(i + 1, cur); cur.pop(); }
  })(0, []);
  return out;
}
const INT_IDS = H.INTERESTS.map(i => i.id), TIME_IDS = H.TIMES.map(t => t.id);
const ALL_CHOICES = [];
subsets(INT_IDS, 1, 3).forEach(I => subsets(TIME_IDS, 1, 2).forEach(T => ALL_CHOICES.push([I, T])));

test('the 5 interests from the team table: sports, reading, art & music, science, board games', () => {
  assert.deepStrictEqual(INT_IDS, ['sports', 'reading', 'artMusic', 'science', 'boardGames']);
});

test('the 2 free times: lunch break and after school', () => {
  assert.deepStrictEqual(TIME_IDS, ['lunch', 'after']);
});

test('a student picks up to 3 interests', () => {
  assert.strictEqual(H.MAX_INTERESTS, 3);
});

test('every choice a student can make (' + ALL_CHOICES.length + ' of them) gets exactly 3 different activities', () => {
  ALL_CHOICES.forEach(([I, T]) => {
    const r = H.recommend(I, T);
    assert.strictEqual(r.length, 3, JSON.stringify([I, T]));
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3, 'repeat for ' + JSON.stringify([I, T]));
  });
});

test('the first activity is ALWAYS the Unplug & Connect Club', () => {
  ALL_CHOICES.forEach(([I, T]) => {
    const r = H.recommend(I, T);
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(r[0].pinned, true);
    assert.ok(/Unplug & Connect/.test(r[0].activity.name.en) && /Unplug & Connect/.test(r[0].activity.name['zh-TW']));
  });
});

test('the other 2 activities match something the student picked AND happen at a chosen time', () => {
  ALL_CHOICES.forEach(([I, T]) => {
    H.recommend(I, T).slice(1).forEach(x => {
      assert.ok(x.interests.length > 0, x.activity.id + ' matches no interest in ' + JSON.stringify(I));
      assert.ok(x.times.length > 0, x.activity.id + ' is not at a chosen time ' + JSON.stringify(T));
      x.interests.forEach(i => assert.ok(I.includes(i)));
      x.times.forEach(t => assert.ok(T.includes(t)));
    });
  });
});

test('variety: with 2 or more interests, the 2 picks cover 2 different chosen interests', () => {
  ALL_CHOICES.filter(([I]) => I.length >= 2).forEach(([I, T]) => {
    const [a, b] = H.recommend(I, T).slice(1);
    assert.ok(a.interests.some(i => !b.interests.includes(i)) || b.interests.some(i => !a.interests.includes(i)),
      'same interests twice for ' + JSON.stringify([I, T]));
  });
});

test('the first interest the student picked comes first', () => {
  const r = H.recommend(['reading', 'sports'], ['lunch']);
  assert.ok(r[1].interests.includes('reading'));
  assert.ok(r[2].interests.includes('sports'));
});

test('same choice → same answer (no randomness, easy to explain)', () => {
  ALL_CHOICES.forEach(([I, T]) => {
    assert.deepStrictEqual(H.recommend(I, T).map(x => x.activity.id), H.recommend(I, T).map(x => x.activity.id));
  });
});

test('strange input never breaks it: still 3 activities, club first', () => {
  [[[], []], [null, undefined], [['nope'], ['never']], [['sports', 'sports', 'sports'], ['lunch', 'lunch']],
   [['sports', 'reading', 'science', 'artMusic', 'boardGames'], ['lunch', 'after']], ['sports', 'lunch'], [{}, 7]
  ].forEach(([I, T]) => {
    const r = H.recommend(I, T);
    assert.strictEqual(r.length, 3, JSON.stringify([I, T]));
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3);
  });
});

test('more than 3 interests: only the first 3 count', () => {
  const r = H.recommend(['sports', 'reading', 'science', 'artMusic', 'boardGames'], ['after']);
  r.slice(1).forEach(x => x.interests.forEach(i => assert.ok(['sports', 'reading', 'science'].includes(i))));
});

test('every interest has at least 2 activities at every time (so all 3 results can always match)', () => {
  INT_IDS.forEach(i => TIME_IDS.forEach(t => {
    const n = H.ACTIVITIES.filter(a => a.id !== H.CLUB_ID && a.interests.includes(i) && a.times.includes(t)).length;
    assert.ok(n >= 2, i + ' at ' + t + ' has only ' + n);
  }));
});

test('activity ids are unique', () => {
  assert.strictEqual(new Set(H.ACTIVITIES.map(a => a.id)).size, H.ACTIVITIES.length);
});

test('every activity is complete in both languages and uses only known interests and times', () => {
  H.ACTIVITIES.forEach(a => {
    LANGS.forEach(l => ['name', 'what', 'when'].forEach(f => assert.ok(a[f] && a[f][l] && a[f][l].length > 2, a.id + ' ' + f + ' ' + l)));
    ['name', 'what', 'when'].forEach(f => assert.ok(cjk(a[f]['zh-TW']), a.id + ' ' + f + ' zh'));
    assert.ok(a.interests.length && a.interests.every(i => INT_IDS.includes(i)), a.id);
    assert.ok(a.times.length && a.times.every(t => TIME_IDS.includes(t)), a.id);
    assert.ok(a.e, a.id + ' has an emoji');
  });
  H.INTERESTS.concat(H.TIMES).forEach(x => LANGS.forEach(l => assert.ok(x.name[l], x.id + ' ' + l)));
});

test('every activity happens with a teacher or trusted adult (a healthy group)', () => {
  H.ACTIVITIES.forEach(a => {
    assert.ok(/teacher|coach|librarian|adult|advisor/i.test(a.when.en), a.id + ' en');
    assert.ok(/老師|教練/.test(a.when['zh-TW']), a.id + ' zh');
  });
});

test('no private data: no names of real schools or people, phone numbers, e-mails or links', () => {
  const all = JSON.stringify(H);
  assert.ok(!/\d{6,}|@|https?:|www\./.test(all));
  assert.ok(!/Doan Thi Diem|Taren|Kaohsiung|Hanoi|Ha Noi|高雄|河內/i.test(all));
});

test('the list is marked as a SAMPLE until a teacher approves it', () => {
  assert.strictEqual(H.IS_SAMPLE_LIST, true);
});

console.log('\n' + passed + ' tests passed');
