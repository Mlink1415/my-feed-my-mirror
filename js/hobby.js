// hobby.js: the "brain" of Hobby Recommendation (Beyonda, Module 2).
// Pure data and functions (no DOM, no network, nothing saved), so Node can test it.
// SAMPLE LIST: these activities are examples for the ASEP demo. A teacher must approve the real list for each school.
// zh-TW draft: must be checked by our Taiwanese teammates
(function (root) {
  'use strict';

  var IS_SAMPLE_LIST = true;
  var MAX_INTERESTS = 3;
  var CLUB_ID = 'club';

  var INTERESTS = [
    { id: 'sports',     e: '⚽', name: { en: 'Sports',      'zh-TW': '運動' } },
    { id: 'reading',    e: '📚', name: { en: 'Reading',     'zh-TW': '閱讀' } },
    { id: 'artMusic',   e: '🎨', name: { en: 'Art & music', 'zh-TW': '藝術與音樂' } },
    { id: 'science',    e: '🔬', name: { en: 'Science',     'zh-TW': '科學' } },
    { id: 'boardGames', e: '🎲', name: { en: 'Board games', 'zh-TW': '桌遊' } }
  ];

  var TIMES = [
    { id: 'lunch', e: '🍱', name: { en: 'Lunch break',  'zh-TW': '午休' } },
    { id: 'after', e: '🏫', name: { en: 'After school', 'zh-TW': '放學後' } }
  ];

  // The club is first in the list and is always recommended first.
  var ACTIVITIES = [
    { id: 'club', e: '🎲🎵', interests: ['boardGames', 'artMusic'], times: ['lunch', 'after'],
      name: { en: 'Unplug & Connect Club', 'zh-TW': '「Unplug & Connect」社團' },
      what: { en: 'Weekly, student-led board games and music. Phones away, a welcome buddy, and a short STEM corner.',
              'zh-TW': '每週一次、由學生帶領的桌遊與音樂社團。手機收起來，有迎新小夥伴，還有簡短的 STEM 角落。' },
      when: { en: 'Once a week, at lunch break or after school, with a teacher advisor.',
              'zh-TW': '每週一次，午休或放學後，由指導老師陪同。' } },
    { id: 'ballgames', e: '⚽', interests: ['sports'], times: ['lunch'],
      name: { en: 'Lunchtime ball games', 'zh-TW': '午休球類遊戲' },
      what: { en: 'Friendly football, volleyball or badminton. Everyone can join a team.', 'zh-TW': '友善的足球、排球或羽毛球，每個人都可以加入隊伍。' },
      when: { en: 'Lunch break, on the school field, with a PE teacher.', 'zh-TW': '午休時間，在學校操場，由體育老師陪同。' } },
    { id: 'teamsport', e: '🏀', interests: ['sports'], times: ['after'],
      name: { en: 'After-school sports practice', 'zh-TW': '放學後運動練習' },
      what: { en: 'Practise basketball or other team sports and learn to play together.', 'zh-TW': '練習籃球或其他團隊運動，學習一起合作。' },
      when: { en: 'After school, with a coach or PE teacher.', 'zh-TW': '放學後，由教練或體育老師陪同。' } },
    { id: 'library', e: '📚', interests: ['reading'], times: ['lunch'],
      name: { en: 'Library reading corner', 'zh-TW': '圖書館閱讀角' },
      what: { en: 'A quiet corner to read, share a favourite book or find a new one.', 'zh-TW': '一個安靜的角落，可以看書、分享喜歡的書，或找一本新書。' },
      when: { en: 'Lunch break, in the school library, with the librarian.', 'zh-TW': '午休時間，在學校圖書館，由圖書館老師陪同。' } },
    { id: 'bookclub', e: '📖', interests: ['reading'], times: ['after'],
      name: { en: 'Book club', 'zh-TW': '讀書會' },
      what: { en: 'Read the same story and talk about it together.', 'zh-TW': '一起讀同一個故事，再一起聊聊。' },
      when: { en: 'After school, once a week, with a teacher.', 'zh-TW': '放學後，每週一次，由老師陪同。' } },
    { id: 'artcorner', e: '🎨', interests: ['artMusic'], times: ['lunch'],
      name: { en: 'Art & craft corner', 'zh-TW': '美術手作角' },
      what: { en: 'Draw, paint or make something with your hands.', 'zh-TW': '畫畫、塗色，或親手做一個作品。' },
      when: { en: 'Lunch break, in the art room, with an art teacher.', 'zh-TW': '午休時間，在美術教室，由美術老師陪同。' } },
    { id: 'music', e: '🎤', interests: ['artMusic'], times: ['after'],
      name: { en: 'Choir or school band', 'zh-TW': '合唱團或學校樂團' },
      what: { en: 'Sing or play an instrument with others.', 'zh-TW': '和大家一起唱歌或演奏樂器。' },
      when: { en: 'After school, with a music teacher.', 'zh-TW': '放學後，由音樂老師陪同。' } },
    { id: 'stemcorner', e: '🔬', interests: ['science'], times: ['lunch'],
      name: { en: 'STEM corner', 'zh-TW': 'STEM 角落' },
      what: { en: 'Try My Feed, My Mirror and small science experiments with friends.', 'zh-TW': '和朋友一起玩「我的動態，我的鏡子」，做一些小小的科學實驗。' },
      when: { en: 'Lunch break, in the club or the science room, with a teacher.', 'zh-TW': '午休時間，在社團或自然教室，由老師陪同。' } },
    { id: 'robotics', e: '🤖', interests: ['science'], times: ['after'],
      name: { en: 'Science & robotics club', 'zh-TW': '科學與機器人社' },
      what: { en: 'Build, code and test simple robots and science projects.', 'zh-TW': '一起動手做、寫程式，測試簡單的機器人和科學專題。' },
      when: { en: 'After school, with a science or IT teacher.', 'zh-TW': '放學後，由自然或資訊老師陪同。' } },
    { id: 'chess', e: '♟️', interests: ['boardGames'], times: ['lunch'],
      name: { en: 'Chess & strategy table', 'zh-TW': '棋類與策略遊戲桌' },
      what: { en: 'Play chess, Chinese chess or strategy games and learn new moves.', 'zh-TW': '下西洋棋、象棋或玩策略遊戲，學習新的下法。' },
      when: { en: 'Lunch break, in a common space, with a teacher nearby.', 'zh-TW': '午休時間，在公共空間，旁邊有老師。' } },
    { id: 'puzzles', e: '🧩', interests: ['boardGames', 'science'], times: ['after'],
      name: { en: 'Puzzle & logic games', 'zh-TW': '拼圖與邏輯遊戲' },
      what: { en: 'Solve puzzles and logic games as a team.', 'zh-TW': '和隊友一起解拼圖和邏輯遊戲。' },
      when: { en: 'After school, with a teacher.', 'zh-TW': '放學後，由老師陪同。' } },
    // Activities that mix two interests, so every interest has at least 2 choices at every time.
    { id: 'dance', e: '💃', interests: ['sports', 'artMusic'], times: ['lunch'],
      name: { en: 'Dance & jump rope', 'zh-TW': '舞蹈與跳繩' },
      what: { en: 'Move to music, learn simple dances or jump rope with friends.', 'zh-TW': '跟著音樂動一動，學簡單的舞步，或和朋友一起跳繩。' },
      when: { en: 'Lunch break, in the gym, with a PE teacher.', 'zh-TW': '午休時間，在體育館，由體育老師陪同。' } },
    { id: 'comics', e: '✏️', interests: ['reading', 'artMusic'], times: ['lunch'],
      name: { en: 'Comic reading & drawing', 'zh-TW': '漫畫閱讀與繪畫' },
      what: { en: 'Read comics and try drawing your own short comic.', 'zh-TW': '看漫畫，也試著畫一篇自己的短篇漫畫。' },
      when: { en: 'Lunch break, in the library, with a teacher.', 'zh-TW': '午休時間，在圖書館，由老師陪同。' } },
    { id: 'quiz', e: '❓', interests: ['science', 'boardGames'], times: ['lunch'],
      name: { en: 'Science quiz & puzzle table', 'zh-TW': '科學問答與益智桌' },
      what: { en: 'Answer fun science questions and play quiz games in small teams.', 'zh-TW': '以小組方式回答有趣的科學問題，玩問答遊戲。' },
      when: { en: 'Lunch break, in the science room, with a teacher.', 'zh-TW': '午休時間，在自然教室，由老師陪同。' } },
    { id: 'garden', e: '🌱', interests: ['science', 'sports'], times: ['after'],
      name: { en: 'Gardening & nature club', 'zh-TW': '園藝與自然社' },
      what: { en: 'Plant, water and watch things grow, and explore nature outdoors.', 'zh-TW': '種植、澆水，觀察植物長大，也到戶外探索大自然。' },
      when: { en: 'After school, in the school garden, with a teacher.', 'zh-TW': '放學後，在學校花園，由老師陪同。' } },
    { id: 'writing', e: '📰', interests: ['reading', 'artMusic'], times: ['after'],
      name: { en: 'Story writing & class newsletter', 'zh-TW': '故事寫作與班級小報' },
      what: { en: 'Write stories, poems or news for a class newsletter.', 'zh-TW': '寫故事、短詩，或為班級小報寫新聞。' },
      when: { en: 'After school, with a language teacher.', 'zh-TW': '放學後，由語文老師陪同。' } },
    { id: 'gamedesign', e: '🛠️', interests: ['boardGames', 'artMusic'], times: ['after'],
      name: { en: 'Make your own board game', 'zh-TW': '自己設計桌遊' },
      what: { en: 'Invent rules, draw a board and test your game with friends.', 'zh-TW': '自己發明規則、畫出遊戲板，再和朋友一起試玩。' },
      when: { en: 'After school, with a teacher.', 'zh-TW': '放學後，由老師陪同。' } }
  ];

  function ids(list) { var o = {}; list.forEach(function (x) { o[x.id] = true; }); return o; }
  var KNOWN = { interests: ids(INTERESTS), times: ids(TIMES) };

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

  function result(activity, I, T, pinned) {
    return { activity: activity, pinned: pinned, interests: shared(activity.interests, I), times: shared(activity.times, T) };
  }

  // recommend(['reading', 'sports'], ['lunch']) -> 3 results: the club, then one activity for each
  // interest (in the order picked), then the best remaining match. Same choice, same answer.
  function recommend(interests, times) {
    var I = clean(interests, KNOWN.interests).slice(0, MAX_INTERESTS);
    var T = clean(times, KNOWN.times);
    if (!T.length) T = TIMES.map(function (t) { return t.id; });   // no time chosen: any time is fine

    var club = ACTIVITIES[0];
    var picks = [result(club, I, T, true)], used = {};
    used[club.id] = true;
    var atTime = ACTIVITIES.filter(function (a) { return !used[a.id] && shared(a.times, T).length; });

    // 1) one activity for each chosen interest, in the order the student picked them
    I.forEach(function (i) {
      if (picks.length >= 3) return;
      var match = atTime.filter(function (a) { return !used[a.id] && a.interests.indexOf(i) !== -1; })[0];
      if (match) { used[match.id] = true; picks.push(result(match, I, T, false)); }
    });

    // 2) fill up to 3: most shared interests first, then the order of the list
    var rest = atTime.filter(function (a) { return !used[a.id]; })
      .map(function (a, n) { return { a: a, score: shared(a.interests, I).length, n: n }; })
      .sort(function (x, y) { return y.score - x.score || x.n - y.n; });
    for (var k = 0; picks.length < 3 && k < rest.length; k++) picks.push(result(rest[k].a, I, T, false));

    return picks;
  }

  var api = { IS_SAMPLE_LIST: IS_SAMPLE_LIST, MAX_INTERESTS: MAX_INTERESTS, CLUB_ID: CLUB_ID,
              INTERESTS: INTERESTS, TIMES: TIMES, ACTIVITIES: ACTIVITIES, recommend: recommend };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_HOBBY = api;
})(typeof window !== 'undefined' ? window : this);
