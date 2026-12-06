// hobby.js: the "brain" of Reconnect's matching (Beyonda, Module 2).
// Pure data and functions (no DOM, no network, nothing saved), so Node can test it.
// The real clubs below are the club names in the school's own public post (Doan Thi Diem, Course 1, 2026-2027).
// The post does not say which club meets on which day, so we do NOT match by day: we match by interest, and the
// student picks a campus (the registration forms and contacts are different for each campus).
// zh-TW draft: must be checked by our Taiwanese teammates
(function (root) {
  'use strict';

  var IS_SAMPLE_LIST = false;
  var MAX_INTERESTS = 3;
  var CLUB_ID = 'club';

  var INTERESTS = [
    { id: 'sports',    e: '⚽', name: { en: 'Sports',               'zh-TW': '運動' } },
    { id: 'science',   e: '🤖', name: { en: 'Science & technology', 'zh-TW': '科學與科技' } },
    { id: 'art',       e: '🎨', name: { en: 'Arts & creativity',    'zh-TW': '藝術與創作' } },
    { id: 'languages', e: '🗣️', name: { en: 'Languages',            'zh-TW': '語言' } }
  ];

  var CAMPUSES = [
    { id: 'c1', e: '🏫', name: { en: 'Campus 1', 'zh-TW': '第 1 校區' } },
    { id: 'c2', e: '🏫', name: { en: 'Campus 2', 'zh-TW': '第 2 校區' } }
  ];

  var WHEN = { en: 'Saturday morning or an afternoon, with the club teacher. The school’s post gives the day of each club.',
               'zh-TW': '週六早上或某個下午，由社團老師陪同。學校的公告會寫每個社團的日子。' };
  var WHAT = {
    sports:    { en: 'A sports club of the school. Ask the club teacher what you will practise.', 'zh-TW': '學校的運動社團。可以問社團老師會練習什麼。' },
    science:   { en: 'A science and technology club of the school. Ask the club teacher what you will build or try.', 'zh-TW': '學校的科學與科技社團。可以問社團老師會做什麼、試什麼。' },
    art:       { en: 'An arts and creativity club of the school. Ask the club teacher what you will make.', 'zh-TW': '學校的藝術與創作社團。可以問社團老師會做什麼作品。' },
    languages: { en: 'A language club of the school, to practise talking with confidence.', 'zh-TW': '學校的語言社團，練習有自信地開口說。' }
  };
  function real(id, e, interest, en, zh) {
    return { id: id, e: e, interests: [interest], campuses: ['c1', 'c2'], name: { en: en, 'zh-TW': zh }, what: WHAT[interest], when: WHEN };
  }

  // The club is first in the list and is always recommended first. The STEM corner lives inside the club (never matched on its own).
  var ACTIVITIES = [
    { id: 'club', e: '🎲🎵', interests: [], campuses: ['c1', 'c2'],
      name: { en: 'Unplug & Connect Club', 'zh-TW': '「Unplug & Connect」社團' },
      what: { en: 'Our own weekly, student-led club: games, music and a short STEM corner. Phones away, and a welcome buddy for everyone.',
              'zh-TW': '我們自己的每週社團，由學生帶領：遊戲、音樂和簡短的 STEM 角落。手機收起來，每個人都有迎新小夥伴。' },
      when: { en: 'Once a week, with a teacher advisor.', 'zh-TW': '每週一次，由指導老師陪同。' } },
    { id: 'stemcorner', e: '🔬', interests: [], campuses: ['c1', 'c2'],
      name: { en: 'STEM corner', 'zh-TW': 'STEM 角落' },
      what: { en: 'A corner inside our club: try My Feed, My Mirror and small science experiments with friends.', 'zh-TW': '我們社團裡的一個角落：和朋友一起玩「我的動態，我的鏡子」，做一些小小的科學實驗。' },
      when: { en: 'During the club, with the teacher advisor.', 'zh-TW': '社團時間，由指導老師陪同。' } },
    real('football', '⚽', 'sports', 'Football', '足球'),
    real('basketball', '🏀', 'sports', 'Basketball', '籃球'),
    real('badminton', '🏸', 'sports', 'Badminton', '羽毛球'),
    real('pickleball', '🏓', 'sports', 'Pickleball', '匹克球'),
    real('taekwondo', '🥋', 'sports', 'Taekwondo', '跆拳道'),
    real('robotics', '🤖', 'science', 'Robotics', '機器人'),
    real('programming', '💻', 'science', 'Programming', '程式設計'),
    real('stem', '🧩', 'science', 'STEM', 'STEM'),
    real('science', '🧪', 'science', 'Science', '科學'),
    real('painting', '🎨', 'art', 'Painting', '繪畫'),
    real('fashion', '👗', 'art', 'Fashion design', '服裝設計'),
    real('dance', '💃', 'art', 'Modern dance', '現代舞'),
    real('diy', '🛠️', 'art', 'DIY workshop', 'DIY 工坊'),
    real('chefs', '🍳', 'art', 'Young Chefs', '小小廚師'),
    real('mindsspeak', '🗣️', 'languages', 'Minds Speak (English communication)', 'Minds Speak（英語溝通）'),
    real('language2', '🌏', 'languages', 'Second foreign language', '第二外語')
  ];

  function ids(list) { var o = {}; list.forEach(function (x) { o[x.id] = true; }); return o; }
  var KNOWN = { interests: ids(INTERESTS), campuses: ids(CAMPUSES) };

  // Keep only known ids, no repeats, in the order the student picked them.
  function clean(list, known) {
    var seen = {};
    return (Array.isArray(list) ? list : []).filter(function (id) {
      if (!known[id] || seen[id]) return false;
      seen[id] = true;
      return true;
    });
  }

  function shared(a, list) { return a.filter(function (x) { return list.indexOf(x) !== -1; }); }

  function result(activity, I, pinned) { return { activity: activity, pinned: pinned, interests: shared(activity.interests, I) }; }

  // recommend(['sports', 'languages']) -> 3 results: the club, then real school clubs, taking turns between the
  // interests in the order the student picked them. Same choice, same answer.
  function recommend(interests) {
    var I = clean(interests, KNOWN.interests).slice(0, MAX_INTERESTS);
    if (!I.length) I = INTERESTS.map(function (x) { return x.id; });   // nothing chosen: take turns over all
    var picks = [result(ACTIVITIES[0], I, true)], used = {};
    used[ACTIVITIES[0].id] = true;
    var pools = I.map(function (i) { return ACTIVITIES.filter(function (a) { return a.interests.indexOf(i) !== -1; }); });
    for (var round = 0; picks.length < 3 && round < 20; round++) {
      pools.forEach(function (pool) {
        if (picks.length >= 3) return;
        var next = pool.filter(function (a) { return !used[a.id]; })[0];
        if (next) { used[next.id] = true; picks.push(result(next, I, false)); }
      });
    }
    return picks;
  }

  var api = { IS_SAMPLE_LIST: IS_SAMPLE_LIST, MAX_INTERESTS: MAX_INTERESTS, CLUB_ID: CLUB_ID,
              INTERESTS: INTERESTS, CAMPUSES: CAMPUSES, ACTIVITIES: ACTIVITIES, recommend: recommend };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_HOBBY = api;
})(typeof window !== 'undefined' ? window : this);
