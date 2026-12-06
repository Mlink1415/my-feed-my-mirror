// app.js: screens, buttons and drawing. The rules themselves live in algorithm.js.
(function () {
  'use strict';

  var M = window.MFMM, POSTS = window.MFMM_CONTENT.POSTS, I = window.MFMM_I18N, HB = window.BEYONDA_HOBBY, BD = window.BEYONDA_BUDDY, CL = window.BEYONDA_CLUBS, QZ = window.BEYONDA_QUIZ, PH = window.MFMM_PHOTOS || {};
  var ACTIONS = [['watch', '👀'], ['like', '❤️'], ['share', '🔁'], ['skip', '⏭️'], ['notInterested', '🚫']];
  var $app = document.getElementById('app'), $top = document.getElementById('topbar');

  // Everything the app remembers lives here, in memory only. Reload = fresh start.
  // screen is one of: home, guide, about1, about2, about3, hobby, clubs, buddy, start, learn, quiz, feed, mirror, end
  function freshRule() { return { done: {}, title: '', line: '', card: null, need: false }; }
  var S = { lang: 'en', screen: 'home', game: null, current: null, prevMix: null, card: 0,
            buddy: freshBuddy(),              // AI Buddy: ask or reflect, the topic, the question and the feeling picked
            quiz: freshQuiz(),                // Quiz time: which step, the pick, if it was checked, how many were right
            rule: freshRule(),                // 8-9-10 page: today's ticks and the book card (memory only, never saved)
            open: {} };                       // which How-to-use boxes are open

  // The Learn cards. Facts come ONLY from the sources below (names stay in English).
  var SRC = {
    ig: 'Instagram, “Instagram Ranking Explained” (May 2023)',
    tt: 'TikTok Newsroom, “How TikTok recommends videos #ForYou” (June 2020)',
    yt: 'YouTube Help, “How YouTube recommendations work”',
    moe: 'Taiwan Ministry of Education, K-12 Education Administration news, 26 Oct 2026, 「走進學生生活日常 深耕媒體素養教育」',
    jrc: 'European Commission, Joint Research Centre, “Addictive online design” (2026), doi:10.2760/9900781, CC BY 4.0'
  };
  var LEARN = [
    { e: '📡', src: ['ig', 'tt', 'yt'] },
    { e: '🔮', src: ['ig'] },
    { e: '🔁', src: ['moe'], loop: true },
    { e: '🌈', src: ['ig', 'tt'] },
    { e: '🎛️', src: ['ig', 'tt', 'yt'], list: 5 },
    { e: '🕵️', src: ['moe'], detective: true }
  ];

  if (/[?&]presenter=1/.test(location.search)) document.documentElement.classList.add('presenter');

  // t('key', {x: 1}) gives the text in the chosen language.
  function t(key, p) {
    var s = (I[S.lang] && I[S.lang][key]) || I.en[key] || key;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return p && k in p ? p[k] : m; });
  }
  var clubSchool = null;   // Reconnect: no school chosen yet
  function freshQuiz() { return { step: 0, picked: null, checked: false, right: 0 }; }
  function freshBuddy() { return { mode: 'ask', topic: 'robotics', q: null, felt: null }; }

  // L(text) picks the right language from a { en, 'zh-TW' } pair (for bilingual data files).
  function L(o) { return o[S.lang] || o.en; }
  function formatLikes(n) {
    if (S.lang === 'zh-TW') return n >= 10000 ? (Math.round(n / 1000) / 10) + ' 萬' : String(n);
    return n >= 1000 ? (Math.round(n / 100) / 10) + 'k' : String(n);
  }
  var topicName = function (id) { return t('topic.' + id); };

  // Turn one reason from algorithm.js into a sentence in the chosen language.
  function reasonText(r) {
    var pts = (r.points > 0 ? '+' : '') + r.points;
    if (r.code === 'explore') return t('r.explore', { topic: topicName(r.topic) });
    if (r.code === 'popular') return t('r.popular', { pts: pts });
    if (r.code === 'chance') return t('r.chance');
    if (r.code === 'diversity') return t('r.div.' + r.kind, { topic: topicName(r.topic) });
    return t('r.' + r.code, { n: r.n, posts: r.n === 1 ? 'post' : 'posts', topic: topicName(r.topic), pts: pts });
  }

  // ---- drawing ----
  function brandName() {
    if (S.screen === 'home') return t('brand.home');
    var name = { guide: 'guide.title', about2: 'home.f2.title', about3: 'home.f3.title', hobby: 'home.f2.title', clubs: 'clubs.title', rule: 'rl.title',
                 buddy: 'home.f3.title' }[S.screen] || 'app';
    return t('brand.home') + ' · ' + t(name);   // e.g. "Beyonda · My Feed, My Mirror"
  }

  function renderTopbar() {
    $top.innerHTML =
      '<div class="lhs">' + (S.screen === 'home' ? '' : '<button class="ghost" data-act="home">🏠 ' + t('nav.home') + '</button>') +
      '<span class="brandblock"><span class="brand">' + brandName() + '</span>' +
      (S.screen === 'home' ? '<span class="theme">' + t('brand.theme') + '</span>' : '') + '</span></div><div class="tools">' +
      '<div class="seg" role="group" aria-label="' + t('lang.label') + '">' +
      ['en', 'vi', 'zh-TW'].map(function (l) {
        return '<button data-act="lang" data-lang="' + l + '" aria-pressed="' + (S.lang === l) + '">' +
               (l === 'en' ? 'EN' : l === 'vi' ? 'VI' : '繁中') + '</button>';
      }).join('') + '</div><button class="ghost" data-act="restart">' + t('btn.restart') + '</button></div>';
  }

  // ---- Home, and the intro of "My Feed, My Mirror" ----
  function renderHome() {
    function card(n, em) {
      var k = 'home.f' + n + '.';
      return '<article class="hcard c' + n + '" data-act="open' + n + '"><span class="tag">' + t(k + 'tag') + '</span>' +
        '<div class="stick" aria-hidden="true">' + em + '</div>' +
        (n === 1 ? '<p class="kicker">' + t('home.f1.kicker') + '</p>' : '') +
        '<h2>' + t(k + 'title') + '</h2><p>' + t(k + 'desc') + '</p>' +
        '<button class="btn" data-act="open' + n + '">' + t('home.open') + ' →</button></article>';
    }
    return '<section class="home"><div class="sparkles" aria-hidden="true">✨ 🌸 ⭐ 🍀 ☁️</div><h1>' + t('home.title') + '</h1>' +
      '<p class="sub">' + t('home.sub') + '</p><p class="pickline">' + t('home.pick') + '</p>' +
      '<div class="home-grid three">' + card(1, '📱🪞') + card(2, '🎨⚽') + card(3, '🤖🔬') + '</div>' +
      '<button class="big alt guide-btn" data-act="guide">' + t('home.guide') + '</button></section>';
  }

  // Intro pages of Hobby Recommendation (2) and AI Buddy (3). Words: "hobby.*" and "buddy2.*" in i18n.js.
  var INTRO = { 2: { k: 'hobby.', em: '🎨⚽' }, 3: { k: 'buddy2.', em: '🤖🔬' } };
  function renderFeatureIntro(n) {
    var k = INTRO[n].k;
    return '<section class="page wide about"><div class="hero" aria-hidden="true">' + INTRO[n].em + '</div><h1>' + t('home.f' + n + '.title') + '</h1>' +
      '<p class="lead">' + t(k + 'lead') + '</p>' +
      '<div class="goalcard"><h2>🎯 ' + t('about1.goal.title') + '</h2><p>' + t(k + 'goal') + '</p></div>' +
      '<div class="panel left"><h2>' + t('about1.you') + '</h2>' + olist([k + 'l1', k + 'l2', k + 'l3']) + '</div>' +
      '<div class="panel left safecard"><h2>' + t(k + 'safe.title') + '</h2><p>' + t(k + 'safe') + '</p></div>' +
      (n === 2 ? '<p class="disclaimer">' + t('hobby.note') + '</p>' : '') +
      (n === 2 ? '<div class="row"><button class="big alt" data-act="rule">' + t('btn.rule') + '</button></div>' : '') +
      '<div class="row"><button class="ghost" data-act="home">' + t('btn.back') + '</button>' +
      '<button class="btn" data-act="go' + n + '">' + t('btn.go') + '</button></div></section>';
  }

  // ---- Reconnect: School clubs directory (data in clubs.js) ----
  function renderClubs() {
    var sc = CL.SCHOOLS.filter(function (x) { return x.id === clubSchool; })[0];
    var html = '<section class="page wide clubs"><div class="hero" aria-hidden="true">🏫</div><h1>' + t('clubs.title') + '</h1><p class="lead">' + t('clubs.lead') + '</p>' +
      '<p class="small">' + t('clubs.pick') + '</p>';
    if (!sc) {
      html += '<div class="pickgrid two-picks">' + CL.SCHOOLS.map(function (x) { return pickButton('c-school', x, false, 0, false); }).join('') + '</div>' +
        '<div class="row"><button class="ghost" data-act="open2">' + t('clubs.back') + '</button>' +
        '<button class="btn" data-act="rule">' + t('btn.rule') + '</button></div></section>';
      return html;
    }
    html += '<div class="samples modes">' + CL.SCHOOLS.map(function (x) {
      return '<button class="chip' + (x.id === clubSchool ? ' on' : '') + '" data-act="c-school" data-id="' + x.id + '" aria-pressed="' + (x.id === clubSchool) + '">' + x.e + ' ' + L(x.name) + '</button>';
    }).join('') + '</div>';
    html += '<div class="goalcard"><h2>' + L(sc.name) + '</h2><p><b>' + L(sc.course) + '</b></p><p>' + L(sc.intro) + '</p></div>' +
      '<div class="panel left"><h2>' + t('clubs.groups') + '</h2><div class="cgroups">' + sc.groups.map(function (g) {
        return '<div class="cgroup"><h3><span aria-hidden="true">' + g.e + '</span> ' + L(g.name) + '</h3><ul class="clist">' +
          L(g.clubs).map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>' + (sc.more ? '<p class="small">' + L(sc.more) + '</p>' : '') + '</div>' +
      '<div class="panel left"><h2>🗓️ ' + t('clubs.when') + '</h2><ul class="clist">' + sc.slots.map(function (x) {
        return '<li><span aria-hidden="true">' + x.e + '</span> <b>' + L(x.name) + '</b>: ' + L(x.when) + '</li>'; }).join('') + '</ul>' +
      '<h3>📍 ' + t('clubs.where') + '</h3><ul class="clist">' + sc.campuses.map(function (c) {
        return '<li><b>' + L(c.name) + '</b>: ' + L(c.where) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="panel left"><h2>✅ ' + t('clubs.how') + '</h2><ol class="how">' + sc.how.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ol></div>' +
      (sc.campuses[0].forms ? '<div class="panel left"><h2>📝 ' + t('clubs.forms') + '</h2><div class="cgroups">' + sc.campuses.map(function (c) {
        return '<div class="cgroup"><h3>' + L(c.name) + '</h3><p class="small">' + t('clubs.forms.hint') + '</p><ul class="clist">' +
          L(c.forms).map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
          '<p class="small"><b>☎️ ' + t('clubs.call') + '</b></p><ul class="clist">' +
          c.contacts.map(function (k) { return '<li>' + L(k.who) + ': <b>' + k.phone + '</b></li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></div>' : '') +
      '<div class="panel left safecard"><h2>💡 ' + t('clubs.know') + '</h2><ul class="clist">' + sc.know.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul></div>' +
      '<p class="src">' + L(sc.source) + '</p><p class="disclaimer">' + (sc.trial ? L(sc.trial) : t('clubs.trial')) + '</p>' +
      '<div class="row"><button class="ghost" data-act="open2">' + t('clubs.back') + '</button>' +
      '<button class="ghost" data-act="rule">' + t('btn.rule') + '</button>' +
      '<button class="btn" data-act="b-reflect">' + t('hb.reflect') + '</button></div></section>';
    return html;
  }

  // ---- Reconnect: the 8-9-10 rule (the team's own idea): three daily challenges, a checklist, and the book corner ----
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var RULE_ITEMS = [{ id: '8', n: 8, em: '😴', c: 'c8' }, { id: '9', n: 9, em: '💬', c: 'c9' }, { id: '10', n: 10, em: '📖', c: 'c10' }];
  function renderRule() {
    var R = S.rule, done = RULE_ITEMS.filter(function (x) { return R.done[x.id]; }).length;
    var cards = RULE_ITEMS.map(function (x, i) {
      return '<article class="rcard r' + x.n + '"><div class="rnum" aria-hidden="true">' + x.n + '</div><div class="rbody"><span class="rtag">' + t('rl.mission', { n: i + 1 }) + '</span>' +
        '<h3><span aria-hidden="true">' + x.em + '</span> ' + t('rl.' + x.c + '.name') + ' <span class="runit">' + x.n + ' ' + t('rl.unit' + x.n) + '</span></h3>' +
        '<p>' + t('rl.' + x.c + '.do') + '</p><p class="small">' + t('rl.' + x.c + '.harm') + '</p></div></article>';
    }).join('');
    var ticks = RULE_ITEMS.map(function (x) {
      var on = !!R.done[x.id];
      return '<li><button class="rtick r' + x.n + (on ? ' on' : '') + '" data-act="r-tick" data-id="' + x.id + '" aria-pressed="' + on + '">' +
        '<span class="box" aria-hidden="true">' + (on ? '✓' : '') + '</span><span class="rtx"><b>' + x.em + ' ' + x.n + '</b> ' + t('rl.k' + x.n) + '</span></button></li>';
    }).join('');
    var whys = [['🎯', 'rl.w1'], ['🆓', 'rl.w2'], ['✅', 'rl.w3'], ['🤝', 'rl.w4'], ['🎒', 'rl.w5']].map(function (w) {
      return '<li class="wtile"><span class="wem" aria-hidden="true">' + w[0] + '</span><span>' + t(w[1]) + '</span></li>';
    }).join('');
    var book = R.card
      ? '<div class="bookcard"><p class="small">' + t('rl.card') + '</p><p class="btitle">' + esc(R.card.title) + '</p>' + (R.card.line ? '<p>“' + esc(R.card.line) + '”</p>' : '') +
        '<p class="small">' + t('rl.card.hint') + '</p></div><div class="row"><button class="ghost" data-act="r-again">' + t('rl.again') + '</button></div>'
      : '<p class="small">' + t('rl.share.hint') + '</p>' +
        '<label class="flabel" for="bkTitle">' + t('rl.l.title') + '</label><input id="bkTitle" class="finput" type="text" maxlength="60" autocomplete="off" value="' + esc(R.title) + '">' +
        '<label class="flabel" for="bkLine">' + t('rl.l.line') + '</label><input id="bkLine" class="finput" type="text" maxlength="140" autocomplete="off" value="' + esc(R.line) + '">' +
        (R.need ? '<p class="small" role="alert">' + t('rl.need') + '</p>' : '') +
        '<div class="row"><button class="btn" data-act="r-make">' + t('rl.make') + '</button></div>';
    return '<section class="page wide rule">' +
      '<div class="rhero"><div class="hero" aria-hidden="true">😴 💬 📖</div><h1>' + t('rl.hero') + '</h1><p class="lead">' + t('rl.lead') + '</p>' +
      '<button class="big" data-act="r-go">' + t('rl.start') + '</button></div>' +
      '<div class="rcards">' + cards + '</div>' +
      '<div class="panel left"><h2>💬 ' + t('rl.h.table') + '</h2><ul class="clist">' + olistItems(['rl.tb.t', 'rl.tb.a', 'rl.tb.b', 'rl.tb.l', 'rl.tb.e']) + '</ul></div>' +
      '<div class="panel left safecard"><h2>✨ ' + t('rl.h.why') + '</h2><ul class="wgrid">' + whys + '</ul><p class="small">' + t('rl.caution') + '</p></div>' +
      '<div class="goalcard"><h2>🙌 ' + t('rl.h.join') + '</h2><p>' + t('rl.join') + '</p></div>' +
      '<div class="panel left" id="rlCheck" tabindex="-1"><h2>✅ ' + t('rl.h.check') + '</h2><p class="small">' + t('rl.check.hint') + '</p><ul class="rticks">' + ticks + '</ul>' +
      '<p class="rprog" role="status">' + t('rl.progress', { n: done }) + (done === 3 ? ' · ' + t('rl.all') : done > 0 ? ' · ' + t('rl.some') : '') + '</p>' +
      '<div class="row"><button class="ghost" data-act="r-reset">' + t('rl.reset') + '</button></div></div>' +
      '<div class="panel left"><h2>📚 ' + t('rl.h.book') + '</h2><p>' + t('rl.book.intro') + '</p>' +
      '<div class="bookfeat"><span class="rtag">' + t('rl.bk.tip') + '</span><p class="btitle">' + t('rl.bk.title') + '</p><p class="small">' + t('rl.bk.by') + '</p><p>' + t('rl.bk.what') + '</p>' +
      '<p class="small">' + t('rl.bk.ask') + '</p><p class="small">👨‍👩‍👧 ' + t('rl.bk.help') + '</p></div>' +
      '<h3>' + t('rl.h.share') + '</h3>' + book + '</div>' +
      '<div class="row"><button class="ghost" data-act="open2">' + t('clubs.back') + '</button>' +
      '<button class="btn" data-act="go2">' + t('btn.go') + '</button></div></section>';
  }
  function olistItems(keys) { return keys.map(function (k) { return '<li>' + t(k) + '</li>'; }).join(''); }

  // A big button to pick or unpick. `order` shows "✓ 1", "✓ 2" because the first pick comes first.
  function pickButton(act, x, on, order, disabled) {
    return '<button class="pick' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + x.id + '" aria-pressed="' + on + '"' +
      (disabled ? ' disabled' : '') + '><span class="pe" aria-hidden="true">' + x.e + '</span>' + L(x.name) +
      (on && order ? '<span class="tick">✓ ' + order + '</span>' : '') + '</button>';
  }

  // Pick or unpick one id in a list; `max` stops a 4th interest.
  function toggle(list, id, max) {
    var i = list.indexOf(id);
    if (i !== -1) list.splice(i, 1);
    else if (!max || list.length < max) list.push(id);
  }

  // Redraw without moving the focus away from the button that was pressed.
  function redrawKeepFocus(selector) {
    render();
    var el = $app.querySelector(selector);
    if (el) el.focus({ preventScroll: true });
  }

  // ---- AI Buddy: pick a STEM question (pre-written answers in buddy.js), or reflect after the club ----
  function chip(act, id, label, on) {
    return '<button class="chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + id + '" aria-pressed="' + on + '">' + label + '</button>';
  }

  // "📍 Where: STEM corner. Lunch break, ..." for an activity id from hobby.js.
  function activityLine(id) {
    var a = HB.ACTIVITIES.filter(function (x) { return x.id === id; })[0];
    return '<p class="where">' + t('bd.where', { name: a.e + ' ' + L(a.name), when: L(a.when) }) + '</p>';
  }

  function renderBuddy() {
    var b = S.buddy, left, right, wait = '<p class="placeholder">' + t('bd.wait') + '</p>';
    var tabs = '<div class="samples modes">' + [['ask', 'bd.mode.ask'], ['reflect', 'bd.mode.reflect']].map(function (m) {
      return '<button class="chip' + (b.mode === m[0] ? ' on' : '') + '" data-act="b-mode" data-mode="' + m[0] + '" aria-pressed="' + (b.mode === m[0]) + '">' + t(m[1]) + '</button>';
    }).join('') + '</div>';
    if (b.mode === 'ask') {
      var qa = BD.QA.filter(function (x) { return x.id === b.q; })[0];
      left = '<div class="bubble"><span class="mascot" aria-hidden="true">🤖</span><p>' + t('bd.hello') + '</p></div>' +
        '<p class="small">' + t('bd.topic') + '</p><div class="samples">' +
        BD.TOPICS.map(function (tp) { return chip('b-topic', tp.id, tp.e + ' ' + L(tp.name), b.topic === tp.id); }).join('') + '</div>' +
        '<p class="small">' + t('bd.pickq') + '</p><div class="qlist">' +
        BD.QA.filter(function (x) { return x.topic === b.topic; }).map(function (x) { return chip('b-q', x.id, L(x.q), b.q === x.id); }).join('') + '</div>';
      right = !qa ? wait :
        '<div class="bubble answer"><span class="mascot" aria-hidden="true">🤖</span><div><h3>' + L(qa.q) + '</h3><p>' + L(qa.a) + '</p></div></div>' +
        '<div class="trybox"><h3>' + t('bd.try') + '</h3><p>' + L(qa.try) + '</p>' + activityLine(qa.activity) + '</div>';
    } else {
      var f = BD.FEELINGS.filter(function (x) { return x.id === b.felt; })[0];
      left = '<div class="bubble"><span class="mascot" aria-hidden="true">🤖</span><p><b>' + t('bd.reflect.q') + '</b><br>' + t('bd.reflect.hint') + '</p></div>' +
        '<div class="qlist">' + BD.FEELINGS.map(function (x) { return chip('b-felt', x.id, x.e + ' ' + L(x.label), b.felt === x.id); }).join('') + '</div>';
      right = !f ? wait :
        '<div class="bubble answer"><span class="mascot" aria-hidden="true">🤖</span><div><p>' + L(f.reply) + '</p></div></div>' +
        '<div class="trybox"><h3>' + t('bd.reflect.next') + '</h3>' + activityLine(f.activity) +
        '<button class="btn" data-act="go2">' + t('bd.find') + '</button></div>';
    }
    return '<section class="page wide buddy"><h1>' + t('home.f3.title') + '</h1>' + tabs +
      '<div class="two"><div>' + left + '</div><div id="bOut" aria-live="polite">' + right + '</div></div>' +
      '<div class="talkbox helpcard"><h3>' + t('bd.help.title') + '</h3><p>' + t('bd.help.body') + '</p><p><b>' + t('bd.help.lines') + '</b></p></div>' +
      '<p class="disclaimer">' + t('bd.note') + '</p>' +
      '<div class="row"><button class="ghost" data-act="open3">' + t('hb.back') + '</button></div></section>';
  }

  // "About Beyonda & how to use": the loop, then each feature with its steps.
  function renderGuide() {
    var feats = [[1, '📱🪞', ['about1.how1', 'about1.howq', 'about1.how2', 'about1.how3']],
                 [2, '🎨⚽', ['hobby.l1', 'hobby.l2', 'hobby.l3']],
                 [3, '🤖🔬', ['buddy2.l1', 'buddy2.l2', 'buddy2.l3']]];
    return '<section class="page wide guidepage"><div class="hero" aria-hidden="true">📖</div><h1>' + t('guide.title') + '</h1>' +
      '<p class="lead">' + t('guide.intro') + '</p><h2>' + t('guide.loop.title') + '</h2><ol class="loop">' +
      [1, 2, 3, 4].map(function (i) { return '<li style="--i:' + (i - 1) + '">' + t('guide.loop' + i) + '</li>'; }).join('') + '</ol>' +
      '<div class="gcards">' + feats.map(function (f) {
        return '<div class="gcard c' + f[0] + '"><div class="gem" aria-hidden="true">' + f[1] + '</div><h2>' + t('home.f' + f[0] + '.title') + '</h2>' +
          '<p>' + t('home.f' + f[0] + '.desc') + '</p><h3>' + t('ui.how') + '</h3>' + olist(f[2]) +
          '<button class="btn" data-act="open' + f[0] + '">' + t('home.open') + ' →</button></div>';
      }).join('') + '</div><p class="teaser">' + t('guide.note') + '</p>' +
      '<div class="row"><button class="ghost" data-act="home">🏠 ' + t('nav.home') + '</button></div></section>';
  }

  // A Purpose / How-to-use box that opens when clicked. `key` remembers if it was open.
  function dtl(key, label, inner) {
    return '<details class="dtl" data-key="' + key + '"' + (S.open[key] ? ' open' : '') + '><summary>' + label +
           '</summary><div class="dtl-body">' + inner + '</div></details>';
  }
  function olist(keys) {
    return '<ol class="how">' + keys.map(function (k) { return '<li>' + t(k) + '</li>'; }).join('') + '</ol>';
  }

  function renderAbout1() {
    return '<section class="page wide about"><div class="hero" aria-hidden="true">📱🪞</div><h1>' + t('about1.title') + '</h1>' +
      '<p class="lead">' + t('about1.lead') + '</p>' +
      '<div class="goalcard"><h2>🎯 ' + t('about1.goal.title') + '</h2><p>' + t('about1.goal') + '</p></div>' +
      '<div class="panel left"><h2>' + t('about1.you') + '</h2><ul class="clist"><li>' + t('about1.l1') + '</li><li>' + t('about1.l2') +
      '</li><li>' + t('about1.l3') + '</li></ul></div>' +
      '<p class="disclaimer">' + t('about1.src') + ' ' + t('about1.srcline') + '</p>' +
      '<div class="panel left refs"><h2>' + t('about1.refs.title') + '</h2><p>' + t('about1.refs.intro') + '</p><ul class="clist">' +
      ['ig', 'tt', 'yt', 'moe', 'jrc'].map(function (id) { return '<li><b>' + SRC[id] + '</b>: ' + t('about1.refs.' + id) + (id === 'jrc' ? '<br><span class="small">' + t('about1.refs.jrc.link') + ' https://publications.jrc.ec.europa.eu/repository/handle/JRC148512</span>' : '') + '</li>'; }).join('') +
      '</ul><p class="small">' + t('about1.refs.note') + '</p></div>' +
      '<div class="guide">' + dtl('about1:how', t('ui.how'), olist(['about1.how1', 'about1.howq', 'about1.how2', 'about1.how3'])) + '</div>' +
      '<div class="row"><button class="ghost" data-act="home">' + t('btn.back') + '</button>' +
      '<button class="btn" data-act="go1">' + t('btn.go') + '</button></div></section>';
  }

  function renderStart() {
    return '<section class="start"><div class="hero" aria-hidden="true">📱🪞</div><h1>' + t('app') + '</h1>' +
      '<p class="sub">' + t('subtitle') + '</p><p>' + t('start.line1') + '</p><p>' + t('start.line2') + '</p>' +
      '<div class="row"><button class="big alt" data-act="learn">' + t('btn.learn') + '</button>' +
      '<button class="big alt" data-act="quiz">🧠 ' + t('btn.quiz') + '</button>' +
      '<button class="big" data-act="play">' + t('btn.play') + '</button></div></section>';
  }

  // ---- Quiz time: 12 questions in 4 topics. The question bank and its rules live in quiz.js (tested on their own). ----
  function renderQuiz() {
    var z = S.quiz, step = QZ.STEPS[z.step];
    if (!step) return renderQuizResult();
    var total = QZ.QUESTIONS.length, answered = QZ.STEPS.slice(0, z.step).filter(function (x) { return x.type === 'q'; }).length;
    var topic = QZ.TOPICS.filter(function (x) { return x.id === (step.topic || QZ.find(step.id).topic); })[0];
    var tn = QZ.TOPICS.indexOf(topic) + 1;
    var dots = '<div class="dots" aria-hidden="true">' + QZ.QUESTIONS.map(function (x, i) {
      return '<span class="dot' + (i < answered || (step.type === 'q' && i === answered) ? ' on' : '') + '"></span>'; }).join('') + '</div>';

    if (step.type === 'intro') {
      return '<section class="page wide quiz"><p class="step">' + t('btn.quiz') + ' · ' + t('quiz.topic', { n: tn }) + '</p>' + dots +
        '<div class="hero" aria-hidden="true">' + topic.e + '</div><h1>' + L(topic.name) + '</h1><p class="lead">' + L(topic.intro) + '</p>' +
        '<div class="row"><button class="ghost" data-act="q-exit">' + t('quiz.exit') + '</button>' +
        '<button class="btn" data-act="q-begin">' + t('quiz.begin') + ' →</button></div></section>';
    }

    var q = QZ.find(step.id), res = z.checked ? QZ.check(q.id, z.picked) : null;
    var opts = q.options.map(function (o, i) {
      var cls = 'qopt' + (z.checked ? (i === q.correct ? ' good' : i === z.picked ? ' miss' : '') : (i === z.picked ? ' on' : ''));
      return '<button class="' + cls + '" data-act="q-pick" data-i="' + i + '" aria-pressed="' + (i === z.picked) + '"' + (z.checked ? ' disabled' : '') + '>' +
        '<span class="ql" aria-hidden="true">' + 'ABC'.charAt(i) + '</span><span class="qt">' + L(o) + '</span>' +
        (z.checked && i === q.correct ? '<span class="qm" aria-hidden="true">✓</span>' : '') + '</button>';
    }).join('');
    var fb = '';
    if (res) {
      fb = '<div class="qfb ' + (res.ok ? 'ok' : 'almost') + '" id="qfb" tabindex="-1" role="status"><h2>' + t(res.ok ? 'quiz.right' : 'quiz.almost') + '</h2>' +
        (res.ok ? '' : '<p><b>' + t('quiz.best', { a: L(q.options[q.correct]) }) + '</b></p>') +
        '<p>' + L(q.why) + '</p><p class="qsrc">' + t('source.label') + ' ' + L(q.src) + '</p></div>';
    }
    var last = z.step === QZ.STEPS.length - 1;
    var action = z.checked
      ? '<button class="btn" data-act="q-next">' + t(last ? 'quiz.seeres' : 'quiz.next') + ' →</button>'
      : '<button class="btn" data-act="q-check"' + (z.picked === null ? ' disabled' : '') + '>' + t('quiz.check') + '</button>';
    return '<section class="page wide quiz"><p class="step">' + t('btn.quiz') + ' · ' + t('quiz.step', { n: answered + 1, total: total }) + '</p>' + dots +
      '<div class="qcard"><p class="qtopic"><span aria-hidden="true">' + topic.e + '</span> ' + L(topic.name) + '</p><h1 class="qtext">' + L(q.q) + '</h1>' +
      '<div class="qopts">' + opts + '</div>' + (z.checked ? '' : '<p class="small qhint">' + t('quiz.pick') + '</p>') + fb + '</div>' +
      '<div class="row"><button class="ghost" data-act="q-exit">' + t('quiz.exit') + '</button>' + action + '</div></section>';
  }

  function renderQuizResult() {
    var z = S.quiz, total = QZ.QUESTIONS.length;
    return '<section class="page wide quiz"><div class="hero" aria-hidden="true">🧠</div><h1>' + t('quiz.res.title') + '</h1>' +
      '<p class="qscore" aria-live="polite">' + t('quiz.res.score', { n: z.right, total: total }) + '</p>' +
      '<p class="lead">' + t('quiz.res.' + QZ.verdict(z.right, total)) + '</p><p class="small">' + t('quiz.res.nojudge') + '</p>' +
      '<div class="panel left srccard"><h2>' + t('quiz.src.title') + '</h2><p>' + t('quiz.src.body') + '</p><p class="small">' + t('quiz.src.note') + '</p></div>' +
      '<div class="talkbox helpcard"><h3>' + t('bd.help.title') + '</h3><p>' + t('bd.help.body') + '</p><p><b>' + t('bd.help.lines') + '</b></p></div>' +
      '<div class="row"><button class="ghost" data-act="q-again">' + t('quiz.again') + '</button>' +
      '<button class="btn" data-act="play">' + t('quiz.toplay') + '</button>' +
      '<button class="btn" data-act="go2">' + t('end.find') + '</button></div></section>';
  }

  function renderLearn() {
    var n = S.card + 1, c = LEARN[S.card], k = 'learn.' + n + '.', last = n === LEARN.length, a = M.CONFIG.actions, body;
    if (c.loop) {
      body = '<p>' + t(k + 'body') + '</p><ol class="loop">' + [1, 2, 3, 4, 5].map(function (i) {
        return '<li style="--i:' + (i - 1) + '">' + t('loop.' + i) + '</li>';
      }).join('') + '</ol>';
    } else if (c.list) {
      body = '<p>' + t(k + 'intro') + '</p><ul class="clist">' + [1, 2, 3, 4, 5].map(function (i) {
        return '<li>' + t(k + 'i' + i) + '</li>';
      }).join('') + '</ul>';
    } else if (c.detective) {
      body = '<p>' + t(k + 'intro') + '</p><ul class="qs bigq"><li>' + t('mirror.q1') + '</li><li>' + t('mirror.q2') + '</li></ul>' +
        '<p class="habit">' + t(k + 'habit') + '</p><p>' + t(k + 'habit.body') + '</p>';
    } else {
      body = '<p>' + t(k + 'body') + '</p>';
    }
    if ((k + 'ours') in I.en) {
      body += '<p class="ours">' + t(k + 'ours', { w: a.watch, l: a.like, s: a.share, k: a.skip, x: a.notInterested }) + '</p>';
    }
    return '<section class="page learn"><p class="step">' + t('learn.title') + ' · ' + t('learn.step', { n: n, total: LEARN.length }) + '</p>' +
      '<div class="learn-card"><div class="lemoji" aria-hidden="true">' + c.e + '</div><h1>' + t(k + 'title') + '</h1>' + body +
      '<p class="src">' + t('source.label') + ' ' + c.src.map(function (id) { return SRC[id]; }).join('; ') + '</p></div>' +
      '<div class="dots" aria-hidden="true">' + LEARN.map(function (x, i) { return '<span class="dot' + (i === S.card ? ' on' : '') + '"></span>'; }).join('') + '</div>' +
      '<div class="row">' + (S.card > 0 ? '<button class="ghost" data-act="back">' + t('btn.back') + '</button>' : '') +
      (last ? '<button class="btn" data-act="toplay">' + t('btn.toplay') + '</button>'
            : '<button class="btn" data-act="next">' + t('btn.next') + '</button>') + '</div>' +
      '<p class="disclaimer">' + t('disclaimer') + '</p><p class="disclaimer">' + t('learn.note') + '</p></section>';
  }

  function renderBehind(p) {
    var inner = p.behind.length
      ? '<p>' + t('behind.intro') + '</p><ul>' + p.behind.map(function (b) { return '<li>' + L(b) + '</li>'; }).join('') + '</ul>'
      : '<p>' + t('behind.nothing') + '</p>';
    return '<h3>' + t('link.behind') + '</h3>' + inner +
           '<button class="ghost" data-act="flipback">' + t('behind.back') + '</button>';
  }

  // The bars slide from `from` (default: the last drawn mix) to `mix`.
  function renderMeter(mix, from) {
    var prev = from || S.prevMix || {};
    return M.TOPICS.map(function (id) {
      var pct = Math.round(mix[id]);
      return '<div class="mrow"><span>' + topicName(id) + '</span><span class="mpct">' + pct + '%</span>' +
        '<div class="track"><div class="fill tp-' + id + '" data-w="' + pct + '" style="width:' + Math.round(prev[id] || 0) + '%"></div></div></div>';
    }).join('');
  }

  function renderFeed() {
    var p = S.current.post, mix = M.mix(S.game);
    var html =
      '<div class="stage"><section class="phone"><div class="flip" id="flip"><div class="flip-inner">' +
      '<div class="face front" id="front" aria-live="polite">' +
        '<div class="head"><span class="avatar" aria-hidden="true">' + p.avatarEmoji + '</span>' + p.creator + '</div>' +
        '<div class="visual tp-' + p.topic + '" aria-hidden="true">' + (PH[p.id] ? "<img alt='' src='" + PH[p.id] + "'>" : p.visual) + '</div>' +
        '<div class="caption">' + L(p.caption) + '</div>' +
        '<div class="likes">❤️ ' + t('likes', { n: formatLikes(p.likes) }) + '</div>' +
        '<div class="links"><button class="link" data-act="why">' + t('link.why') + '</button>' +
        '<button class="link" data-act="behind">' + t('link.behind') + '</button></div></div>' +
      '<div class="face back" id="back" inert>' + renderBehind(p) + '</div></div></div>' +
      '<div class="actions">' + ACTIONS.map(function (a) {
        return '<button class="act" data-act="action" data-action="' + a[0] + '"><span class="em" aria-hidden="true">' + a[1] +
               '</span><span class="lb">' + t('act.' + a[0]) + '</span></button>';
      }).join('') + '</div></section>' +
      renderSide(mix) + '</div>';
    return { html: html, mix: mix };
  }

  // Right-hand panel: meter, counter, and the button that leads to the next screen.
  function renderSide(mix) {
    var n = S.game.actionCount;
    return '<aside class="side">' +
      '<div class="panel"><h2>' + t('meter.title') + '</h2>' + renderMeter(mix) + '</div>' +
      '<p class="counter">' + t('counter', { n: n }) + '</p>' +
      (n >= 10 ? '<button class="btn" data-act="mirror">' + t('btn.mirror') + '</button>' : '') +
      '<p class="disclaimer">' + t('disclaimer') + '</p></aside>';
  }

  // Mirror Check for Grade 6: two plain answers, one sentence that says same / different, and one small table.
  //   "You chose most" = the topic with the most points (what the player DID);
  //   "The feed showed you most" = the topic with the most posts among the last 10 shown.
  function renderMirror() {
    var g = S.game, mix = M.mix(g), top = M.mirror(g), known = g.scores[top] > 0;
    var maxMix = Math.max.apply(null, M.TOPICS.map(function (id) { return mix[id]; }));
    var topShown = M.TOPICS.filter(function (id) { return mix[id] === maxMix; });
    var even = topShown.length >= 3;
    var maxPts = Math.max.apply(null, M.TOPICS.map(function (id) { return g.scores[id]; }));
    var verdict = !known ? '' : even ? '<p class="mcompare same">' + t('mirror.evenv') + '</p>'
      : topShown.indexOf(top) !== -1 ? '<p class="mcompare same">' + t('mirror.same') + '</p>'
      : '<p class="mcompare diff">' + t('mirror.diff', { a: topicName(top), b: topicName(topShown[0]) }) + '</p>';
    var rows = M.TOPICS.map(function (id) {
      var pts = Math.round(g.scores[id]), n = Math.round(mix[id] / 10);
      return '<tr><th scope="row"><span class="dotc tp-' + id + '" aria-hidden="true"></span>' + topicName(id) + '</th>' +
        '<td class="' + (known && g.scores[id] === maxPts ? 'best' : '') + '">' + (pts > 0 ? '+' : '') + pts + '</td>' +
        '<td class="' + (mix[id] === maxMix ? 'best' : '') + '">' + n + '</td></tr>';
    }).join('');
    return '<section class="page wide"><h1>' + t('mirror.title') + '</h1>' +
      '<div class="mirror-grid">' +
      '<div class="mirror-frame' + (known ? ' tint-' + top : '') + '"><p>' + t('mirror.a.title') + '</p><p class="mirror-topic">' + (known ? topicName(top) : t('mirror.unknown')) + '</p></div>' +
      '<div class="mirror-frame"><p>' + t('mirror.b.title') + '</p><p class="mirror-topic">' + (even ? t('mirror.even') : topicName(topShown[0])) + '</p></div></div>' +
      verdict +
      '<table class="mtable"><thead><tr><th scope="col">' + t('mirror.table.topic') + '</th><th scope="col">' + t('mirror.table.did') + '</th><th scope="col">' + t('mirror.table.shown') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="small">' + t('mirror.legend') + '</p>' +
      '<p class="question">' + t('mirror.question') + '</p>' +
      '<ul class="qs"><li>' + t('mirror.q1') + '</li><li>' + t('mirror.q2') + '</li></ul>' +
      '<div class="row"><button class="btn" data-act="finish">' + t('btn.finish') + '</button>' +
      '<button class="ghost" data-act="keep">' + t('btn.keep') + '</button></div>' +
      '<p class="disclaimer">' + t('mirror.source') + '</p></section>';
  }

  function renderEnd() {
    return '<section class="page"><div class="hero" aria-hidden="true">🪞</div><h1>' + t('end.line') + '</h1>' +
      '<p class="teaser">🎲🎵 ' + t('end.teaser') + '</p>' +
      '<div class="row"><button class="big" data-act="go2">' + t('end.find') + '</button>' +
      '<button class="big alt" data-act="again">' + t('btn.playagain') + '</button></div></section>';
  }

  function render() {
    document.documentElement.lang = S.lang;
    document.title = brandName();
    renderTopbar();
    if (S.screen === 'feed') {
      var f = renderFeed();
      $app.innerHTML = f.html;
      S.prevMix = f.mix;
    } else {
      $app.innerHTML = { home: renderHome, guide: renderGuide, about1: renderAbout1, buddy: renderBuddy,
                         about2: function () { return renderFeatureIntro(2); }, about3: function () { return renderFeatureIntro(3); },
                         clubs: renderClubs,
                         start: renderStart, learn: renderLearn, quiz: renderQuiz,
                         mirror: renderMirror, rule: renderRule, end: renderEnd }[S.screen]();
    }
    requestAnimationFrame(function () {   // let the bars slide to their new size
      $app.querySelectorAll('.fill').forEach(function (el) { el.style.width = el.dataset.w + '%'; });
    });
  }

  // ---- doing things ----
  function goto(screen) {
    S.screen = screen;
    render();
    var h = $app.querySelector('h1');   // screen readers and keyboards land on the new title
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  function learnMove(d) {
    var next = Math.max(0, Math.min(LEARN.length - 1, S.card + d));
    if (next !== S.card) { S.card = next; goto('learn'); }
  }

  function startGame() {
    S.game = M.createState(POSTS);
    S.current = M.pickNext(S.game);
    S.prevMix = null;
    goto('feed');
  }

  function doAction(action) {
    M.applyAction(S.game, action, S.current.post);   // 1. the topic gains or loses points
    S.current = M.pickNext(S.game);                   // 2. the model picks the next post
    render();
    $app.querySelector('.act').focus({ preventScroll: true });
  }

  function flip(on) {
    document.getElementById('flip').classList.toggle('flipped', on);
    document.getElementById('front').inert = on;
    document.getElementById('back').inert = !on;
  }

  function showWhy(opener) {
    var wrap = document.createElement('div');
    wrap.className = 'backdrop';
    wrap.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="whyTitle">' +
      '<h2 id="whyTitle">' + t('why.title') + '</h2><ul>' +
      S.current.reasons.map(function (r) { return '<li>' + reasonText(r) + '</li>'; }).join('') +
      '</ul><p class="note">' + t('why.note') + '</p><button class="ghost" data-act="closewhy">' + t('btn.close') + '</button></div>';
    document.body.appendChild(wrap);
    wrap.querySelector('button').focus();
    showWhy.opener = opener;
  }
  function closeWhy() {
    var w = document.querySelector('.backdrop');
    if (w) w.remove();
    if (showWhy.opener && document.contains(showWhy.opener)) showWhy.opener.focus();
  }

  document.addEventListener('click', function (e) {
    if (e.target.classList.contains('backdrop')) return closeWhy();
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.dataset.act;
    if (a === 'play') startGame();
    else if (a === 'restart' || a === 'home') { S.game = null; if (a === 'restart') S.rule = freshRule(); goto('home'); }
    else if (a === 'again') { S.game = null; goto('start'); }
    else if (a === 'open1') goto('about1');
    else if (a === 'go1') goto('start');
    else if (a === 'open2') goto('about2');
    else if (a === 'c-open') { clubSchool = el.dataset.id; goto('clubs'); }
    else if (a === 'c-school') { clubSchool = el.dataset.id; redrawKeepFocus('[data-act="c-school"][data-id="' + clubSchool + '"]'); }
    else if (a === 'open3') goto('about3');
    else if (a === 'rule') { goto('rule'); window.scrollTo(0, 0); }
    else if (a === 'r-tick') { S.rule.done[el.dataset.id] = !S.rule.done[el.dataset.id]; redrawKeepFocus('[data-act="r-tick"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'r-go') { var ck = document.getElementById('rlCheck'); if (ck) { ck.scrollIntoView({ behavior: 'smooth', block: 'start' }); ck.focus({ preventScroll: true }); } }
    else if (a === 'r-reset') { S.rule.done = {}; redrawKeepFocus('[data-act="r-reset"]'); }
    else if (a === 'r-make') {
      var bt = document.getElementById('bkTitle'), bl = document.getElementById('bkLine');
      S.rule.title = bt.value.trim(); S.rule.line = bl.value.trim();
      if (!S.rule.title) { S.rule.need = true; redrawKeepFocus('#bkTitle'); }
      else { S.rule.need = false; S.rule.card = { title: S.rule.title, line: S.rule.line }; redrawKeepFocus('[data-act="r-again"]'); }
    }
    else if (a === 'r-again') { S.rule.card = null; S.rule.title = ''; S.rule.line = ''; redrawKeepFocus('#bkTitle'); }
    else if (a === 'guide') goto('guide');
    else if (a === 'go2') { clubSchool = null; goto('clubs'); }
    else if (a === 'go3') { S.buddy = freshBuddy(); goto('buddy'); }
    else if (a === 'b-reflect') { S.buddy = freshBuddy(); S.buddy.mode = 'reflect'; goto('buddy'); }   // the loop: club -> reflect
    else if (a === 'b-mode') { S.buddy.mode = el.dataset.mode; redrawKeepFocus('[data-act="b-mode"][data-mode="' + el.dataset.mode + '"]'); }
    else if (a === 'b-topic') { S.buddy.topic = el.dataset.id; S.buddy.q = null; redrawKeepFocus('[data-act="b-topic"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'b-q') { S.buddy.q = el.dataset.id; redrawKeepFocus('[data-act="b-q"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'b-felt') { S.buddy.felt = el.dataset.id; redrawKeepFocus('[data-act="b-felt"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'learn') { S.card = 0; goto('learn'); }
    else if (a === 'quiz' || a === 'q-again') { S.quiz = freshQuiz(); goto('quiz'); window.scrollTo(0, 0); }
    else if (a === 'q-begin' || a === 'q-next') { S.quiz.step += 1; S.quiz.picked = null; S.quiz.checked = false; goto('quiz'); window.scrollTo(0, 0); }
    else if (a === 'q-pick') { if (!S.quiz.checked) { S.quiz.picked = +el.dataset.i; redrawKeepFocus('[data-act="q-pick"][data-i="' + el.dataset.i + '"]'); } }
    else if (a === 'q-check') {
      var st = QZ.STEPS[S.quiz.step], r = st && st.type === 'q' && S.quiz.picked !== null && !S.quiz.checked ? QZ.check(st.id, S.quiz.picked) : null;
      if (r) { S.quiz.checked = true; if (r.ok) S.quiz.right += 1; render(); $app.querySelector('#qfb').focus({ preventScroll: true }); }
    }
    else if (a === 'q-exit') goto('start');
    else if (a === 'next') learnMove(1);
    else if (a === 'back') learnMove(-1);
    else if (a === 'toplay') startGame();
    else if (a === 'mirror') goto('mirror');
    else if (a === 'keep') goto('feed');
    else if (a === 'finish') goto('end');
    else if (a === 'lang') { S.lang = el.dataset.lang; render(); }
    else if (a === 'action') doAction(el.dataset.action);
    else if (a === 'why') showWhy(el);
    else if (a === 'closewhy') closeWhy();
    else if (a === 'behind') { flip(true); document.querySelector('[data-act="flipback"]').focus(); }
    else if (a === 'flipback') { flip(false); document.querySelector('[data-act="behind"]').focus(); }
  });
  // Remember which How-to-use boxes are open (the toggle event does not bubble, so listen while capturing).
  // Keep what the student is typing in the book form if the page is redrawn.
  document.addEventListener('input', function (e) {
    if (e.target.id === 'bkTitle') S.rule.title = e.target.value;
    else if (e.target.id === 'bkLine') S.rule.line = e.target.value;
  });
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.tagName === 'DETAILS' && d.dataset.key) S.open[d.dataset.key] = d.open;
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeWhy();
    if (S.screen === 'learn' && !document.querySelector('.backdrop')) {
      if (e.key === 'ArrowRight') learnMove(1);
      if (e.key === 'ArrowLeft') learnMove(-1);
    }
  });

  // Swipe a Learn card: drag left for next, right for back.
  var swipeX = null;
  document.addEventListener('pointerdown', function (e) { swipeX = e.target.closest('.learn-card') ? e.clientX : null; });
  document.addEventListener('pointerup', function (e) {
    if (swipeX === null || S.screen !== 'learn') return;
    var dx = e.clientX - swipeX;
    swipeX = null;
    if (dx < -50) learnMove(1); else if (dx > 50) learnMove(-1);
  });

  render();
})();
