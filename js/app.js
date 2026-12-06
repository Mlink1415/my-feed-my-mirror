// app.js: screens, buttons and drawing. The rules themselves live in algorithm.js.
(function () {
  'use strict';

  var M = window.MFMM, POSTS = window.MFMM_CONTENT.POSTS, I = window.MFMM_I18N, HB = window.BEYONDA_HOBBY, BD = window.BEYONDA_BUDDY, CL = window.BEYONDA_CLUBS, QZ = window.BEYONDA_QUIZ, PH = window.MFMM_PHOTOS || {};
  var ACTIONS = [['watch', '👀'], ['like', '❤️'], ['share', '🔁'], ['skip', '⏭️'], ['notInterested', '🚫']];
  var $app = document.getElementById('app'), $top = document.getElementById('topbar');

  // Everything the app remembers lives here, in memory only. Reload = fresh start.
  // screen is one of: home, guide, about1, about2, about3, hobby, clubs, buddy, start, learn, quiz, feed, mirror, challenge, result, end
  var S = { lang: 'en', screen: 'home', game: null, current: null, prevMix: null, result: null, card: 0,
            buddy: freshBuddy(),              // AI Buddy: ask or reflect, the topic, the question and the feeling picked
            hobby: freshHobby(),              // Hobby Recommendation: step 1-3, what was picked, what was joined
            quiz: freshQuiz(),                // Quiz time: which step, the pick, if it was checked, how many were right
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
  var clubSchool = 'dtd';
  function freshHobby() { return { step: 1, interests: [], campus: null, joined: null }; }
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
    var name = { guide: 'guide.title', about2: 'home.f2.title', about3: 'home.f3.title', hobby: 'home.f2.title', clubs: 'clubs.title',
                 buddy: 'home.f3.title' }[S.screen] || 'app';
    return t('brand.home') + ' · ' + t(name);   // e.g. "Beyonda · My Feed, My Mirror"
  }

  function renderTopbar() {
    $top.innerHTML =
      '<div class="lhs">' + (S.screen === 'home' ? '' : '<button class="ghost" data-act="home">🏠 ' + t('nav.home') + '</button>') +
      '<span class="brandblock"><span class="brand">' + brandName() + '</span>' +
      (S.screen === 'home' ? '<span class="theme">' + t('brand.theme') + '</span>' : '') + '</span></div><div class="tools">' +
      '<div class="seg" role="group" aria-label="' + t('lang.label') + '">' +
      ['en', 'zh-TW'].map(function (l) {
        return '<button data-act="lang" data-lang="' + l + '" aria-pressed="' + (S.lang === l) + '">' +
               (l === 'en' ? 'EN' : '繁中') + '</button>';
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
      '<div class="row"><button class="ghost" data-act="home">' + t('btn.back') + '</button>' +
      (n === 2 ? '<button class="ghost" data-act="clubs">' + t('btn.clubs') + '</button>' : '') +
      '<button class="btn" data-act="go' + n + '">' + t('btn.go') + '</button></div></section>';
  }

  // Registration help for the place the student chose (Taren, or one campus of Doan Thi Diem). Data in clubs.js.
  function placeBox(id) {
    var pl = HB.PLACES.filter(function (x) { return x.id === id; })[0];
    if (!pl) return '';
    var sc = CL.SCHOOLS.filter(function (x) { return x.id === pl.school; })[0];
    var c = sc.campuses.filter(function (x) { return x.id === id; })[0] || sc.campuses[0];
    return '<div class="panel left regbox" id="regbox"><h2>📝 ' + t('hb.reg.title', { campus: L(pl.name) }) + '</h2>' +
      '<p class="small">📍 ' + L(c.where) + '</p><ol class="how">' + sc.quick.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ol>' +
      (c.forms ? '<p class="small">' + t('clubs.forms.hint') + '</p><ul class="clist">' + c.forms[S.lang].map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' : '') +
      (c.contacts ? '<p class="small"><b>☎️ ' + t('clubs.call') + '</b></p><ul class="clist">' +
        c.contacts.map(function (k) { return '<li>' + L(k.who) + ': <b>' + k.phone + '</b></li>'; }).join('') + '</ul>' : '') +
      '<button class="ghost" data-act="c-open" data-id="' + sc.id + '">' + t('hb.reg.all') + '</button></div>';
  }

  // ---- Reconnect: School clubs directory (data in clubs.js) ----
  function renderClubs() {
    var sc = CL.SCHOOLS.filter(function (x) { return x.id === clubSchool; })[0];
    var html = '<section class="page wide clubs"><div class="hero" aria-hidden="true">🏫</div><h1>' + t('clubs.title') + '</h1><p class="lead">' + t('clubs.lead') + '</p>' +
      '<p class="small">' + t('clubs.pick') + '</p><div class="samples modes">' + CL.SCHOOLS.map(function (x) {
        return '<button class="chip' + (x.id === clubSchool ? ' on' : '') + '" data-act="c-school" data-id="' + x.id + '" aria-pressed="' + (x.id === clubSchool) + '">' + x.e + ' ' + L(x.name) + '</button>';
      }).join('') + '</div>';
    if (!sc.ready) {
      html += '<div class="panel left"><h2>⏳ ' + t('clubs.soon.title') + '</h2><p>' + L(sc.soon) + '</p></div>';
    } else {
      html += '<div class="goalcard"><h2>' + L(sc.name) + '</h2><p><b>' + L(sc.course) + '</b></p><p>' + L(sc.intro) + '</p></div>' +
        '<div class="panel left"><h2>' + t('clubs.groups') + '</h2><div class="cgroups">' + sc.groups.map(function (g) {
          return '<div class="cgroup"><h3><span aria-hidden="true">' + g.e + '</span> ' + L(g.name) + '</h3><ul class="clist">' +
            g.clubs[S.lang].map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>';
        }).join('') + '</div>' + (sc.more ? '<p class="small">' + L(sc.more) + '</p>' : '') + '</div>' +
        '<div class="panel left"><h2>🗓️ ' + t('clubs.when') + '</h2><ul class="clist">' + sc.slots.map(function (x) {
          return '<li><span aria-hidden="true">' + x.e + '</span> <b>' + L(x.name) + '</b>: ' + L(x.when) + '</li>'; }).join('') + '</ul>' +
        '<h3>📍 ' + t('clubs.where') + '</h3><ul class="clist">' + sc.campuses.map(function (c) {
          return '<li><b>' + L(c.name) + '</b>: ' + L(c.where) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="panel left"><h2>✅ ' + t('clubs.how') + '</h2><ol class="how">' + sc.how.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ol></div>' +
        (sc.campuses[0].forms ? '<div class="panel left"><h2>📝 ' + t('clubs.forms') + '</h2><div class="cgroups">' + sc.campuses.map(function (c) {
          return '<div class="cgroup"><h3>' + L(c.name) + '</h3><p class="small">' + t('clubs.forms.hint') + '</p><ul class="clist">' +
            c.forms[S.lang].map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
            '<p class="small"><b>☎️ ' + t('clubs.call') + '</b></p><ul class="clist">' +
            c.contacts.map(function (k) { return '<li>' + L(k.who) + ': <b>' + k.phone + '</b></li>'; }).join('') + '</ul></div>';
        }).join('') + '</div></div>' : '') +
        '<div class="panel left safecard"><h2>💡 ' + t('clubs.know') + '</h2><ul class="clist">' + sc.know.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul></div>' +
        '<p class="src">' + L(sc.source) + '</p><p class="disclaimer">' + (sc.trial ? L(sc.trial) : t('clubs.trial')) + '</p>';
    }
    return html + '<div class="row"><button class="ghost" data-act="open2">' + t('clubs.back') + '</button>' +
      '<button class="btn" data-act="go2">' + t('btn.go') + '</button></div></section>';
  }

  // ---- Hobby Recommendation: 3 small screens. The matching rules live in hobby.js (tested on their own). ----
  function nameOf(list) { return function (id) { return L(list.filter(function (x) { return x.id === id; })[0].name); }; }

  function hobbyHeader(n) {
    return '<p class="step">' + t('hb.step', { n: n }) + '</p><div class="dots" aria-hidden="true">' +
      [1, 2, 3].map(function (i) { return '<span class="dot' + (i === n ? ' on' : '') + '"></span>'; }).join('') + '</div>';
  }

  // A big button to pick or unpick. `order` shows "✓ 1", "✓ 2" because the first pick comes first.
  function pickButton(act, x, on, order, disabled) {
    return '<button class="pick' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + x.id + '" aria-pressed="' + on + '"' +
      (disabled ? ' disabled' : '') + '><span class="pe" aria-hidden="true">' + x.e + '</span>' + L(x.name) +
      (on && order ? '<span class="tick">✓ ' + order + '</span>' : '') + '</button>';
  }

  function renderHobby() {
    var h = S.hobby, html = '<section class="page wide hobby">' + hobbyHeader(h.step);
    if (h.step === 1) {
      html += '<h1>' + t('hb.q1') + '</h1><p class="small">' + t('hb.q1.hint') + '</p><div class="pickgrid three-picks">' +
        HB.PLACES.map(function (x) { return pickButton('h-campus', x, h.campus === x.id, 0, false); }).join('') + '</div>' +
        '<div class="row"><button class="ghost" data-act="h-back">' + t('hb.back') + '</button>' +
        '<button class="btn" data-act="h-next"' + (h.campus ? '' : ' disabled') + '>' + t('hb.next') + '</button></div>';
    } else if (h.step === 2) {
      var full = h.interests.length >= HB.MAX_INTERESTS, here = HB.interestsAt(h.campus);
      html += '<h1>' + t('hb.q2') + '</h1><p class="small">' + t('hb.q2.hint') + '</p><div class="pickgrid">' +
        HB.INTERESTS.filter(function (x) { return here.indexOf(x.id) !== -1; }).map(function (x) {
          var pos = h.interests.indexOf(x.id);
          return pickButton('h-int', x, pos !== -1, pos + 1, pos === -1 && full);
        }).join('') + '</div><p class="hcount" aria-live="polite">' + (full ? t('hb.max') : t('hb.count', { n: h.interests.length })) + '</p>' +
        '<div class="row"><button class="ghost" data-act="h-back">' + t('hb.back') + '</button>' +
        '<button class="btn" data-act="h-see"' + (h.interests.length ? '' : ' disabled') + '>' + t('hb.see') + '</button></div>';
    } else {
      var res = HB.recommend(h.interests, h.campus), joined = null;
      html += '<h1>' + t('hb.q3') + '</h1>';
      res.forEach(function (r) { if (r.activity.id === h.joined) joined = r.activity; });
      if (joined) {
        html += '<div class="joined" id="joined" role="status" tabindex="-1"><h3>' + t('hb.joined.title', { name: L(joined.name) }) + '</h3>' +
          '<p>' + t('hb.joined.body') + '</p><button class="btn" data-act="b-reflect">' + t('hb.reflect') + '</button></div>';
      }
      html += '<div class="matches">' + res.map(function (r) {
        var a = r.activity, chosen = a.id === h.joined;
        var why = r.pinned ? t('hb.why.club') : (r.interests.length ? t('hb.why.match', { what: r.interests.map(nameOf(HB.INTERESTS)).join(', ') }) : t('hb.why.other'));
        return '<article class="match' + (r.pinned ? ' pinned' : '') + '">' + (r.pinned ? '<span class="pinbadge">' + t('hb.pinned') + '</span>' : '') +
          '<span class="me" aria-hidden="true">' + a.e + '</span><h2>' + L(a.name) + '</h2><p>' + L(a.what) + '</p>' +
          '<p>🗓️ ' + L(a.when) + '</p><p class="why">' + why + '</p>' +
          '<button class="btn" data-act="h-join" data-id="' + a.id + '" aria-pressed="' + chosen + '">' + (chosen ? t('hb.chosen') : t('hb.join')) + '</button></article>';
      }).join('') + '</div>' +
      placeBox(h.campus) + '<p class="disclaimer">' + t('hb.sample') + '</p>' +
      '<div class="row"><button class="ghost" data-act="h-back">' + t('hb.back') + '</button>' +
      '<button class="ghost" data-act="h-again">' + t('hb.again') + '</button></div>';
    }
    return html + '</section>';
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
      ? '<p>' + t('behind.intro') + '</p><ul>' + p.behind.map(function (b) { return '<li>' + b[S.lang] + '</li>'; }).join('') + '</ul>'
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
        '<div class="caption">' + p.caption[S.lang] + '</div>' +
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
    var n = S.game.actionCount, ch = S.screen === 'challenge', c = M.CONFIG.challenge;
    return '<aside class="side">' +
      (ch ? '<div class="panel goal"><h2>' + t('ch.title') + '</h2><p>' +
            t('ch.goal', { n: c.actionLimit, a: c.maxAppearancePct, k: c.minTopics, m: c.minTopicPct }) + '</p></div>' : '') +
      '<div class="panel"><h2>' + t('meter.title') + '</h2>' + renderMeter(mix) + '</div>' +
      '<p class="counter">' + (ch ? t('ch.counter', { n: n, max: c.actionLimit }) : t('counter', { n: n })) + '</p>' +
      (ch && n > 0 ? '<button class="btn" data-act="check">' + t('ch.check') + '</button>' : '') +
      (!ch && n >= 10 ? '<button class="btn" data-act="mirror">' + t('btn.mirror') + '</button>' : '') +
      '<p class="disclaimer">' + t('disclaimer') + '</p></aside>';
  }

  function renderMirror() {
    var g = S.game, mix = M.mix(g), top = M.mirror(g), known = g.scores[top] > 0;
    return '<section class="page wide"><h1>' + t('mirror.title') + '</h1><div class="mirror-grid"><div>' +
      '<div class="mirror-frame' + (known ? ' tint-' + top : '') + '"><p>' + (known ? t('mirror.care') : t('mirror.unknown')) + '</p>' +
      (known ? '<p class="mirror-topic">' + topicName(top) + '</p>' : '') + '</div>' +
      '<p class="question">' + t('mirror.question') + '</p>' +
      '<ul class="qs"><li>' + t('mirror.q1') + '</li><li>' + t('mirror.q2') + '</li></ul>' +
      '<div class="row"><button class="btn" data-act="challenge">' + t('btn.challenge') + '</button>' +
      '<button class="ghost" data-act="keep">' + t('btn.keep') + '</button></div></div>' +
      '<div class="panel"><h2>' + t('meter.title') + '</h2>' + renderMeter(mix, mix) + '</div></div>' +
      '<p class="disclaimer">' + t('mirror.source') + '</p></section>';
  }

  function renderResult() {
    var r = S.result;
    return '<section class="page"><h1>' + (r.win ? t('res.win', { n: r.actions }) : t('res.try')) + '</h1>' +
      '<p class="result-label">' + t('res.code') + '</p><p class="result-code">' + r.code + '</p>' +
      '<div class="panel"><h2>' + t('res.next') + '</h2>' + renderMeter(r.mix, r.mix) + '</div>' +
      '<div class="row"><button class="btn" data-act="challenge">' + t('btn.again') + '</button>' +
      '<button class="ghost" data-act="finish">' + t('btn.finish') + '</button></div></section>';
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
    if (S.screen === 'feed' || S.screen === 'challenge') {
      var f = renderFeed();
      $app.innerHTML = f.html;
      S.prevMix = f.mix;
    } else {
      $app.innerHTML = { home: renderHome, guide: renderGuide, about1: renderAbout1, buddy: renderBuddy,
                         about2: function () { return renderFeatureIntro(2); }, about3: function () { return renderFeatureIntro(3); },
                         hobby: renderHobby, clubs: renderClubs,
                         start: renderStart, learn: renderLearn, quiz: renderQuiz,
                         mirror: renderMirror, result: renderResult, end: renderEnd }[S.screen]();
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

  // Rewrite Challenge: a feed that already drifted toward Appearance.
  function startChallenge() {
    S.game = M.startChallenge(POSTS);
    S.current = M.pickNext(S.game);
    S.prevMix = null;
    goto('challenge');
  }

  function finishChallenge() {
    S.result = M.evaluateChallenge(S.game);
    goto('result');
  }

  function doAction(action) {
    M.applyAction(S.game, action, S.current.post);   // 1. the topic gains or loses points
    if (S.screen === 'challenge' && S.game.actionCount >= M.CONFIG.challenge.actionLimit) return finishChallenge();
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
    else if (a === 'restart' || a === 'home') { S.game = null; S.result = null; goto('home'); }
    else if (a === 'again') { S.game = null; S.result = null; goto('start'); }
    else if (a === 'open1') goto('about1');
    else if (a === 'go1') goto('start');
    else if (a === 'open2') goto('about2');
    else if (a === 'clubs') goto('clubs');
    else if (a === 'c-open') { clubSchool = el.dataset.id; goto('clubs'); }
    else if (a === 'c-school') { clubSchool = el.dataset.id; redrawKeepFocus('[data-act="c-school"][data-id="' + clubSchool + '"]'); }
    else if (a === 'open3') goto('about3');
    else if (a === 'guide') goto('guide');
    else if (a === 'go2' || a === 'h-again') { S.hobby = freshHobby(); goto('hobby'); }
    else if (a === 'go3') { S.buddy = freshBuddy(); goto('buddy'); }
    else if (a === 'b-reflect') { S.buddy = freshBuddy(); S.buddy.mode = 'reflect'; goto('buddy'); }   // the loop: club -> reflect
    else if (a === 'b-mode') { S.buddy.mode = el.dataset.mode; redrawKeepFocus('[data-act="b-mode"][data-mode="' + el.dataset.mode + '"]'); }
    else if (a === 'b-topic') { S.buddy.topic = el.dataset.id; S.buddy.q = null; redrawKeepFocus('[data-act="b-topic"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'b-q') { S.buddy.q = el.dataset.id; redrawKeepFocus('[data-act="b-q"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'b-felt') { S.buddy.felt = el.dataset.id; redrawKeepFocus('[data-act="b-felt"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'h-int') { toggle(S.hobby.interests, el.dataset.id, HB.MAX_INTERESTS); redrawKeepFocus('[data-act="h-int"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'h-campus') { if (S.hobby.campus !== el.dataset.id) S.hobby.interests = []; S.hobby.campus = el.dataset.id; redrawKeepFocus('[data-act="h-campus"][data-id="' + el.dataset.id + '"]'); }
    else if (a === 'h-next') { if (S.hobby.campus) { S.hobby.step = 2; goto('hobby'); } }
    else if (a === 'h-see') { if (S.hobby.interests.length) { S.hobby.step = 3; S.hobby.joined = null; goto('hobby'); } }
    else if (a === 'h-back') { if (S.hobby.step > 1) { S.hobby.step -= 1; goto('hobby'); } else goto('about2'); }
    else if (a === 'h-join') { S.hobby.joined = el.dataset.id; redrawKeepFocus('#joined'); }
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
    else if (a === 'challenge') startChallenge();
    else if (a === 'check') finishChallenge();
    else if (a === 'finish') goto('end');
    else if (a === 'lang') { S.lang = el.dataset.lang; render(); }
    else if (a === 'action') doAction(el.dataset.action);
    else if (a === 'why') showWhy(el);
    else if (a === 'closewhy') closeWhy();
    else if (a === 'behind') { flip(true); document.querySelector('[data-act="flipback"]').focus(); }
    else if (a === 'flipback') { flip(false); document.querySelector('[data-act="behind"]').focus(); }
  });
  // Remember which How-to-use boxes are open (the toggle event does not bubble, so listen while capturing).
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
