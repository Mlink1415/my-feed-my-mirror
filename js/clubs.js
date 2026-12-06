// clubs.js: the "School clubs" directory of Reconnect (Beyonda, Module 2). Pure data, no DOM, nothing saved.
// TRIAL CONTENT: taken from the school's own public post "Dang ky CLB Nang khieu & Ngoai ngu, Khoa 1, nam hoc 2026-2027".
// Dates and clubs change every course. We do NOT copy phone numbers or bank accounts into the app.
// zh-TW draft: must be checked by our Taiwanese teammates.
(function (root) {
  'use strict';

  var SCHOOLS = [
    {
      id: 'dtd', ready: true, e: '🏫',
      name: { en: 'Doan Thi Diem Secondary School (Ha Noi)', 'zh-TW': 'Doan Thi Diem 國中（河內）' },
      course: { en: 'Talent & Foreign-language Clubs · Course 1 · school year 2026–2027', 'zh-TW': '才藝與外語社團 · 第 1 期 · 2026–2027 學年' },
      intro: {
        en: 'After-school clubs for students of both campuses. Each club is a place to learn, enjoy and grow a hobby.',
        'zh-TW': '兩個校區的學生都可以參加的課後社團。每個社團都是學習、玩樂和培養興趣的地方。' },
      groups: [
        { id: 'sport', e: '⚽', name: { en: 'Sports', 'zh-TW': '運動' },
          clubs: { en: ['Football', 'Basketball', 'Badminton', 'Pickleball', 'Taekwondo'], 'zh-TW': ['足球', '籃球', '羽毛球', '匹克球', '跆拳道'] } },
        { id: 'stem', e: '🤖', name: { en: 'Science, technology & thinking', 'zh-TW': '科學、科技與思考' },
          clubs: { en: ['Robotics', 'Programming', 'STEM', 'Science'], 'zh-TW': ['機器人', '程式設計', 'STEM', '科學'] } },
        { id: 'art', e: '🎨', name: { en: 'Arts & creativity', 'zh-TW': '藝術與創作' },
          clubs: { en: ['Painting', 'Fashion design', 'Modern dance', 'DIY workshop', 'Young Chefs'], 'zh-TW': ['繪畫', '服裝設計', '現代舞', 'DIY 工坊', '小小廚師'] } },
        { id: 'lang', e: '🗣️', name: { en: 'Languages & communication', 'zh-TW': '語言與溝通' },
          clubs: { en: ['Minds Speak (English communication)', 'Second foreign language'], 'zh-TW': ['Minds Speak（英語溝通）', '第二外語'] } }
      ],
      quick: [
        { en: 'Ask a parent or guardian to open the registration post on the school’s website or fanpage.', 'zh-TW': '請爸爸媽媽或監護人打開學校網站或粉絲專頁上的報名公告。' },
        { en: 'They fill in the online form below for your club, in the short registration window.', 'zh-TW': '在短短的報名時間內，為你的社團填寫下面的線上表單。' },
        { en: 'They pay the fee as the school says (the account numbers are in the school’s post).', 'zh-TW': '依學校的說明繳費（帳號在學校的公告裡）。' }
      ],
      more: { en: 'And more: the school may add or change clubs each course.', 'zh-TW': '還有其他社團：學校每一期可能會增加或調整。' },
      campuses: [
        { id: 'c1', name: { en: 'Campus 1', 'zh-TW': '第 1 校區' }, where: { en: '48 Luu Huu Phuoc, Nam Tu Liem, Ha Noi', 'zh-TW': '河內，南從廉，Luu Huu Phuoc 街 48 號' },
          forms: { en: ['Saturday morning clubs', 'Wednesday & Thursday afternoon clubs', 'Second foreign language club', 'Minds Speak club'],
                   'zh-TW': ['週六早上社團', '週三、週四下午社團', '第二外語社團', 'Minds Speak 社團'] },
          contacts: [
            { who: { en: 'Talent clubs: Thầy Thọ', 'zh-TW': '才藝社團：Thọ 老師' }, phone: '0879 625 888' },
            { who: { en: 'Talent clubs: Thầy Thắng', 'zh-TW': '才藝社團：Thắng 老師' }, phone: '0968 779 066' },
            { who: { en: 'Second foreign language & Minds Speak: Cô Tâm', 'zh-TW': '第二外語與 Minds Speak：Tâm 老師' }, phone: '0377 055 852' }] },
        { id: 'c2', name: { en: 'Campus 2', 'zh-TW': '第 2 校區' }, where: { en: 'Nguyen Dinh Tu, Dong Ngac ward, Ha Noi', 'zh-TW': '河內，東岳坊，Nguyen Dinh Tu 街' },
          forms: { en: ['Saturday morning and Wednesday afternoon clubs (one form)', 'Minds Speak club (English communication)'],
                   'zh-TW': ['週六早上與週三下午社團（同一份表單）', 'Minds Speak 社團（英語溝通）'] },
          contacts: [
            { who: { en: 'Clubs: Thầy Dũng', 'zh-TW': '社團：Dũng 老師' }, phone: '0866 191 475' },
            { who: { en: 'Clubs: Thầy Quân', 'zh-TW': '社團：Quân 老師' }, phone: '0977 280 838' },
            { who: { en: 'Minds Speak: Cô Tâm', 'zh-TW': 'Minds Speak：Tâm 老師' }, phone: '0377 055 852' }] }
      ],
      slots: [
        { e: '☀️', name: { en: 'Saturday morning clubs', 'zh-TW': '週六早上社團' },
          when: { en: 'Slot 1: 8:00–9:30 · Slot 2: 9:40–11:00', 'zh-TW': '第 1 節：8:00–9:30 · 第 2 節：9:40–11:00' } },
        { e: '🌆', name: { en: 'Afternoon clubs (Wednesday; Thursday too at Campus 1)', 'zh-TW': '下午社團（週三；第 1 校區週四也有）' },
          when: { en: '16:30–18:00', 'zh-TW': '16:30–18:00' } }
      ],
      how: [
        { en: 'Look at the club groups and choose what you love. You can choose up to 2 clubs (a few clubs fill both slots).', 'zh-TW': '看看社團分類，選出你喜歡的。最多可以選 2 個社團（少數社團會佔滿兩個時段）。' },
        { en: 'Check which campus you study at. Each campus has its own online forms (listed below).', 'zh-TW': '確認你在哪個校區。每個校區有自己的線上表單（列在下面）。' },
        { en: 'Ask a parent or guardian to open the registration post on the school’s website or fanpage and fill in the online form for your campus and club type.', 'zh-TW': '請爸爸媽媽或監護人打開學校網站或粉絲專頁上的報名公告，為你的校區和社團類型填寫線上表單。' },
        { en: 'Register in the registration window of the course. It is short, so do not wait.', 'zh-TW': '要在該期的報名時間內報名。時間很短，不要拖。' },
        { en: 'A parent or guardian pays the fee at the school accounting office or by bank transfer. The account numbers are in the school’s post. In the transfer note write: student’s name_class_club_day.', 'zh-TW': '由爸爸媽媽或監護人到學校會計室繳費，或用銀行轉帳。帳號在學校的公告裡。轉帳備註寫：學生姓名_班級_社團_星期。' },
        { en: 'Questions before you register? Call the club teachers of your campus (numbers below).', 'zh-TW': '報名前有問題？請打電話給你所在校區的社團老師（電話在下面）。' }
      ],
      know: [
        { en: 'A club opens only when at least 10 students join.', 'zh-TW': '社團要至少 10 位學生報名才會開班。' },
        { en: 'You cannot change clubs in the middle of a course, so look carefully first.', 'zh-TW': '一期中途不能換社團，所以要先看清楚。' },
        { en: 'Registration has a short time window each course. The numbers and forms are for Course 1, 2026–2027: always check the school’s newest post.', 'zh-TW': '每一期的報名時間都很短。這裡的電話和表單是第 1 期（2026–2027）的，請務必看學校最新的公告。' }
      ],
      source: { en: 'Source: Doan Thi Diem Secondary School, post “Register for Talent & Foreign-language Clubs, Course 1, 2026–2027”. School website: thcs-doanthidiem.edu.vn/posts/hoat-dong-ngoai-khoa',
                'zh-TW': '資料來源：Doan Thi Diem 國中公告「才藝與外語社團第 1 期（2026–2027 學年）報名」。學校網站：thcs-doanthidiem.edu.vn/posts/hoat-dong-ngoai-khoa' }
    },
    {
      id: 'taren', ready: true, e: '🏫',
      name: { en: 'Taren Junior High School (Kaohsiung)', 'zh-TW': 'Taren Junior High School（高雄）' },
      course: { en: 'School clubs · every Friday', 'zh-TW': '學校社團 · 每週五' },
      intro: { en: 'Seven clubs at school. Every club has a goal. For example, the goal of the Science Experiment Club is to learn science through hands-on experiments.',
               'zh-TW': '學校有七個社團。每個社團都有目標。例如科學實驗社的目標，是透過動手做實驗來學科學。' },
      groups: [
        { id: 'sport', e: '⚽', name: { en: 'Sports', 'zh-TW': '運動' },
          clubs: { en: ['Ball Sports Club', 'Weightlifting Club'], 'zh-TW': ['球類運動社', '舉重社'] } },
        { id: 'stem', e: '🧪', name: { en: 'Science', 'zh-TW': '科學' },
          clubs: { en: ['Science Experiment Club'], 'zh-TW': ['科學實驗社'] } },
        { id: 'art', e: '💃', name: { en: 'Dance', 'zh-TW': '舞蹈' },
          clubs: { en: ['Dance Club'], 'zh-TW': ['舞蹈社'] } },
        { id: 'games', e: '🎲', name: { en: 'Board games', 'zh-TW': '桌遊' },
          clubs: { en: ['Board Game Club'], 'zh-TW': ['桌遊社'] } },
        { id: 'culture', e: '🌏', name: { en: 'Culture & community', 'zh-TW': '文化與社群' },
          clubs: { en: ['Vietnamese Culture Club', 'Scout Club'], 'zh-TW': ['越南文化社', '童軍社'] } }
      ],
      campuses: [
        { id: 'taren', name: { en: 'Taren', 'zh-TW': 'Taren' }, where: { en: 'Different clubs meet in different places.', 'zh-TW': '不同的社團在不同的地點活動。' } }
      ],
      slots: [
        { e: '🌆', name: { en: 'Friday clubs', 'zh-TW': '週五社團' }, when: { en: '16:05–17:00', 'zh-TW': '16:05–17:00' } }
      ],
      quick: [
        { en: 'Go to the Student Affairs Office and say which club you want to join.', 'zh-TW': '到學務處，說出你想參加的社團。' },
        { en: 'Clubs meet on Fridays, 16:05–17:00.', 'zh-TW': '社團每週五 16:05–17:00 活動。' },
        { en: 'Each club meets in its own place: ask where yours meets.', 'zh-TW': '每個社團在自己的地點活動：請問你的社團在哪裡。' }
      ],
      how: [
        { en: 'Look at the clubs and choose what you love.', 'zh-TW': '看看有哪些社團，選出你喜歡的。' },
        { en: 'Register through the Student Affairs Office.', 'zh-TW': '透過學務處報名。' },
        { en: 'Go on Friday, 16:05–17:00, to the place of your club.', 'zh-TW': '週五 16:05–17:00，到你社團的地點。' }
      ],
      know: [
        { en: 'Different clubs meet in different places, so ask where yours meets.', 'zh-TW': '不同社團的地點不一樣，請問清楚你的社團在哪裡。' },
        { en: 'Only the Science Experiment Club’s goal is written here so far. The others will be added.', 'zh-TW': '目前這裡只寫了科學實驗社的目標，其他社團的目標之後會補上。' }
      ],
      trial: { en: 'Information from our Taiwan team. Clubs, days and places can change: always check with the Student Affairs Office.',
               'zh-TW': '這是我們台灣團隊提供的資訊。社團、日期和地點可能會改變，請務必向學務處確認。' },
      source: { en: 'Source: club information from our Taiwan team (Taren Junior High School). Please check with the Student Affairs Office.',
                'zh-TW': '資料來源：我們台灣團隊提供的社團資訊（Taren Junior High School）。請向學務處確認。' }
    }
  ];

  var api = { SCHOOLS: SCHOOLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_CLUBS = api;
})(typeof window !== 'undefined' ? window : this);
