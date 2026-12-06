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
      more: { en: 'And more: the school may add or change clubs each course.', 'zh-TW': '還有其他社團：學校每一期可能會增加或調整。' },
      campuses: [
        { id: 'c1', name: { en: 'Campus 1', 'zh-TW': '第 1 校區' }, where: { en: '48 Luu Huu Phuoc, Nam Tu Liem, Ha Noi', 'zh-TW': '河內，南從廉，Luu Huu Phuoc 街 48 號' } },
        { id: 'c2', name: { en: 'Campus 2', 'zh-TW': '第 2 校區' }, where: { en: 'Nguyen Dinh Tu, Dong Ngac ward, Ha Noi', 'zh-TW': '河內，東岳坊，Nguyen Dinh Tu 街' } }
      ],
      slots: [
        { e: '☀️', name: { en: 'Saturday morning clubs', 'zh-TW': '週六早上社團' },
          when: { en: 'Slot 1: 8:00–9:30 · Slot 2: 9:40–11:00', 'zh-TW': '第 1 節：8:00–9:30 · 第 2 節：9:40–11:00' } },
        { e: '🌆', name: { en: 'Afternoon clubs (Wednesday; Thursday too at Campus 1)', 'zh-TW': '下午社團（週三；第 1 校區週四也有）' },
          when: { en: '16:30–18:00', 'zh-TW': '16:30–18:00' } }
      ],
      how: [
        { en: 'Look at the club groups and choose what you love.', 'zh-TW': '看看社團分類，選出你喜歡的。' },
        { en: 'Choose up to 2 clubs (a few clubs fill both slots).', 'zh-TW': '最多選 2 個社團（少數社團會佔滿兩個時段）。' },
        { en: 'Ask a parent or guardian to fill in the online form for your campus. The links are in the school’s post.', 'zh-TW': '請爸爸媽媽或監護人，為你的校區填寫線上表單。連結在學校的公告裡。' },
        { en: 'A parent or guardian pays the fee as the school says (at the accounting office or by bank transfer).', 'zh-TW': '由爸爸媽媽或監護人依學校的說明繳費（到會計室，或銀行轉帳）。' },
        { en: 'Questions? Ask the club teachers. Their names and numbers are in the school’s post.', 'zh-TW': '有問題？請問社團老師。老師的姓名和電話在學校的公告裡。' }
      ],
      know: [
        { en: 'A club opens only when at least 10 students join.', 'zh-TW': '社團要至少 10 位學生報名才會開班。' },
        { en: 'You cannot change clubs in the middle of a course, so look carefully first.', 'zh-TW': '一期中途不能換社團，所以要先看清楚。' },
        { en: 'Registration has a short time window each course.', 'zh-TW': '每一期的報名時間都很短。' }
      ],
      source: { en: 'Source: Doan Thi Diem Secondary School, post “Register for Talent & Foreign-language Clubs, Course 1, 2026–2027”. School website: thcs-doanthidiem.edu.vn/posts/hoat-dong-ngoai-khoa',
                'zh-TW': '資料來源：Doan Thi Diem 國中公告「才藝與外語社團第 1 期（2026–2027 學年）報名」。學校網站：thcs-doanthidiem.edu.vn/posts/hoat-dong-ngoai-khoa' }
    },
    {
      id: 'taren', ready: false, e: '🏫',
      name: { en: 'Taren Junior High School (Kaohsiung)', 'zh-TW': 'Taren Junior High School（高雄）' },
      soon: { en: 'Coming soon. Our Taiwan team will add the clubs of Taren: which clubs there are, when they meet and how to join.',
              'zh-TW': '即將推出。我們的台灣團隊會補上 Taren 的社團：有哪些社團、什麼時候活動、怎麼加入。' }
    }
  ];

  var api = { SCHOOLS: SCHOOLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_CLUBS = api;
})(typeof window !== 'undefined' ? window : this);
