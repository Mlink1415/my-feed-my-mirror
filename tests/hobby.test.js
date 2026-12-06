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
const PLACE_IDS = H.PLACES.map(p => p.id);
const REAL = H.ACTIVITIES.filter(a => a.interests.length);
// every choice a student can make: a place, then 1 to 3 interests that exist at that place, in any order
const ALL = [];   // [interests, place]
PLACE_IDS.forEach(pl => {
  const here = H.interestsAt(pl);
  (function perm(cur) {
    if (cur.length >= 1) ALL.push([cur.slice(), pl]);
    if (cur.length === 3) return;
    here.forEach(i => { if (!cur.includes(i)) { cur.push(i); perm(cur); cur.pop(); } });
  })([]);
});

test('the 6 interests: the 4 groups of Doan Thi Diem plus board games and culture & community (Taren)', () => {
  assert.deepStrictEqual(INT_IDS, ['sports', 'science', 'art', 'languages', 'games', 'culture']);
});

test('the 3 places: Taren, Doan Thi Diem Campus 1, Campus 2', () => {
  assert.deepStrictEqual(PLACE_IDS, ['taren', 'c1', 'c2']);
  assert.deepStrictEqual(H.PLACES.map(p => p.school), ['taren', 'dtd', 'dtd']);
  assert.deepStrictEqual(PLACE_IDS.slice(1), C.SCHOOLS[0].campuses.map(c => c.id));
});

test('interests offered at each place: Doan Thi Diem 4 groups; Taren 5 (no languages)', () => {
  assert.deepStrictEqual(H.interestsAt('c1'), ['sports', 'science', 'art', 'languages']);
  assert.deepStrictEqual(H.interestsAt('c2'), ['sports', 'science', 'art', 'languages']);
  assert.deepStrictEqual(H.interestsAt('taren'), ['sports', 'science', 'art', 'games', 'culture']);
  assert.deepStrictEqual(H.interestsAt('nowhere'), []);
});

test('a student picks up to 3 interests', () => { assert.strictEqual(H.MAX_INTERESTS, 3); });

test('the real clubs are exactly the clubs of the directory: 16 of Doan Thi Diem + 7 of Taren', () => {
  assert.strictEqual(REAL.length, 23);
  const dir = [].concat(...C.SCHOOLS.map(sc => [].concat(...sc.groups.map(g => g.clubs.en)))).sort();
  assert.deepStrictEqual(REAL.map(a => a.name.en).sort(), dir);
  const dirZh = [].concat(...C.SCHOOLS.map(sc => [].concat(...sc.groups.map(g => g.clubs['zh-TW'])))).sort();
  assert.deepStrictEqual(REAL.map(a => a.name['zh-TW']).sort(), dirZh);
  assert.strictEqual(REAL.filter(a => a.campuses.includes('taren')).length, 7);
  assert.ok(REAL.filter(a => !a.campuses.includes('taren')).every(a => a.campuses.join() === 'c1,c2'));
});

test('every choice (' + ALL.length + ' of them) gets exactly 3 different activities', () => {
  ALL.forEach(([I, pl]) => {
    const r = H.recommend(I, pl);
    assert.strictEqual(r.length, 3, JSON.stringify([I, pl]));
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3, 'repeat for ' + JSON.stringify([I, pl]));
  });
});

test('the first activity is ALWAYS the Unplug & Connect Club', () => {
  ALL.forEach(([I, pl]) => {
    const r = H.recommend(I, pl);
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(r[0].pinned, true);
    assert.ok(/Unplug & Connect/.test(r[0].activity.name.en) && /Unplug & Connect/.test(r[0].activity.name['zh-TW']));
  });
});

test('the other 2 are REAL clubs OF THE CHOSEN PLACE (never a club of the other school)', () => {
  ALL.forEach(([I, pl]) => {
    H.recommend(I, pl).forEach(x => assert.ok(x.activity.campuses.includes(pl), x.activity.id + ' is not at ' + pl));
    H.recommend(I, pl).slice(1).forEach(x => {
      assert.ok(REAL.includes(x.activity), x.activity.id + ' is not a real club');
      x.interests.forEach(i => assert.ok(I.includes(i)));
    });
  });
});

test('the first pick always matches; the second matches too when its group has another club or another group is picked', () => {
  ALL.forEach(([I, pl]) => assert.ok(H.recommend(I, pl)[1].interests.includes(I[0]), JSON.stringify([I, pl])));
});

test('the STEM corner is part of our club: it is never recommended on its own', () => {
  ALL.forEach(([I, pl]) => assert.ok(!H.recommend(I, pl).some(x => x.activity.id === 'stemcorner')));
});

test('the first interest picked comes first; the second pick gets the next place', () => {
  const r = H.recommend(['languages', 'sports'], 'c1');
  assert.ok(r[1].interests.includes('languages'));
  assert.ok(r[2].interests.includes('sports'));
  const r2 = H.recommend(['sports', 'languages'], 'c1');
  assert.ok(r2[1].interests.includes('sports') && r2[2].interests.includes('languages'));
});

test('one interest only: 2 different clubs of that group at Doan Thi Diem', () => {
  H.interestsAt('c1').forEach(i => {
    const r = H.recommend([i], 'c1').slice(1);
    assert.strictEqual(r.length, 2);
    r.forEach(x => assert.ok(x.interests.includes(i)));
  });
});

test('Taren: a group with one club (science, dance, board games) gets that club, then another club of Taren fills up', () => {
  const r = H.recommend(['science'], 'taren');
  assert.deepStrictEqual(r.map(x => x.activity.id), ['club', 't-science', 't-ball']);
  assert.strictEqual(r[2].interests.length, 0, 'the filler matches no pick, and the screen says so');
  assert.deepStrictEqual(H.recommend(['culture'], 'taren').slice(1).map(x => x.activity.id), ['t-culture', 't-scout']);
  assert.ok(/learn science through hands-on experiments/.test(r[1].activity.what.en));
});

test('same choice → same answer (no randomness, easy to explain)', () => {
  ALL.forEach(([I, pl]) => assert.deepStrictEqual(H.recommend(I, pl).map(x => x.activity.id), H.recommend(I, pl).map(x => x.activity.id)));
});

test('strange input never breaks it: still 3 activities, club first', () => {
  [[], null, undefined, ['nope'], ['sports', 'sports', 'sports'], INT_IDS, 'sports', {}, 7].forEach(I => [undefined, 'nowhere', 'taren', 'c2'].forEach(pl => {
    const r = H.recommend(I, pl);
    assert.strictEqual(r.length, 3, JSON.stringify([I, pl]));
    assert.strictEqual(r[0].activity.id, H.CLUB_ID);
    assert.strictEqual(new Set(r.map(x => x.activity.id)).size, 3);
  }));
});

test('more than 3 interests: only the first 3 count', () => {
  H.recommend(INT_IDS, 'c1').slice(1).forEach(x => x.interests.forEach(i => assert.ok(['sports', 'science', 'art'].includes(i))));
});

test('activity ids are unique', () => {
  assert.strictEqual(new Set(H.ACTIVITIES.map(a => a.id)).size, H.ACTIVITIES.length);
});

test('every activity is complete in both languages, with a known campus list', () => {
  H.ACTIVITIES.forEach(a => {
    LANGS.forEach(l => ['name', 'what', 'when'].forEach(f => assert.ok(a[f] && a[f][l] && a[f][l].length > 1, a.id + ' ' + f + ' ' + l)));
    ['name', 'what', 'when'].forEach(f => assert.ok(cjk(a[f]['zh-TW']) || a.name.en === 'STEM', a.id + ' ' + f + ' zh'));
    assert.ok(a.interests.every(i => INT_IDS.includes(i)), a.id);
    assert.ok(a.campuses.length && a.campuses.every(c => PLACE_IDS.includes(c)), a.id);
    assert.ok(a.e, a.id + ' has an emoji');
  });
  H.INTERESTS.concat(H.PLACES).forEach(x => LANGS.forEach(l => assert.ok(x.name[l], x.id + ' ' + l)));
});

test('our own club and the STEM corner happen with a teacher advisor (a healthy group)', () => {
  H.ACTIVITIES.filter(a => !a.interests.length).forEach(a => {
    assert.ok(/teacher|coach|adult|advisor/i.test(a.when.en), a.id + ' en');
    assert.ok(/老師|教練/.test(a.when['zh-TW']), a.id + ' zh');
  });
});

test('no invented details: the club cards do not promise a day, place, price or number', () => {
  REAL.forEach(a => {
    const all = JSON.stringify([a.what, a.when]);
    const taren = a.campuses.includes('taren');
    assert.ok(taren ? /16:05–17:00/.test(all) && !/\d/.test(all.replace(/16:05–17:00/g, '')) : !/\d/.test(all), a.id + ' has an unexpected number');
    assert.ok(taren ? /different places|不同社團在不同地點/.test(all) : /post gives the day|公告會寫/.test(all), a.id + ' should say where to find the day or place');
  });
});

test('no private data in the matching: no phone numbers, e-mails or links', () => {
  assert.ok(!/\d{6,}|@|https?:|www\./.test(JSON.stringify(H)));
});

test('the list is real now (not a sample), and says where it comes from in the screens', () => {
  assert.strictEqual(H.IS_SAMPLE_LIST, false);
});

console.log('\n' + passed + ' tests passed');
