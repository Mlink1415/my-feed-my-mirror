// quiz.js: the question bank and rules of "Quiz time" (Beyonda, inside My Feed, My Mirror).
// Pure data and functions (no DOM, no network, nothing saved), so Node can test it.
// Facts come ONLY from: European Commission, Joint Research Centre, "Addictive online design" (2026), and from the
// Learn cards of this app. Page numbers are the numbers printed on the report. The draft with notes is QUIZ-DRAFT.md.
// zh-TW draft: must be checked by our Taiwanese teammates
(function (root) {
  'use strict';

  var SOURCE = {
    title: 'Addictive online design',
    author: 'European Commission, Joint Research Centre',
    year: 2026,
    publisher: 'Publications Office of the European Union, Luxembourg',
    id: 'JRC148512',
    doi: '10.2760/9900781',
    licence: 'CC BY 4.0'
  };

  var TOPICS = [
    { id: 'A', e: '🧩',
      name: { en: 'What is an algorithm?', 'zh-TW': '演算法是什麼？' },
      intro: { en: 'An algorithm is a set of steps a computer follows. A feed algorithm uses what you do, like what you watch, like and skip, to choose what you see next.',
               'zh-TW': '演算法是電腦照著做的一組步驟。動態演算法會根據你做的事，例如你看了什麼、按讚或跳過了什麼，來決定你接下來會看到什麼。' } },
    { id: 'B', e: '⚙️',
      name: { en: 'How does it work?', 'zh-TW': '它是怎麼運作的？' },
      intro: { en: 'Apps use small design choices. Some of them remove the moments when we would naturally stop.',
               'zh-TW': '應用程式會用一些小小的設計。其中有些設計，會拿走原本讓我們自然停下來的時刻。' } },
    { id: 'C', e: '🧲',
      name: { en: 'Why is it hard to put the phone down?', 'zh-TW': '為什麼很難放下手機？' },
      intro: { en: 'The report points to well-known ideas from psychology. They are not a sign that you are weak. They are tools that designers use.',
               'zh-TW': '報告指出了一些心理學中眾所周知的想法。這並不代表你意志薄弱，而是設計者會使用的工具。' } },
    { id: 'D', e: '⚖️',
      name: { en: 'Good, not so good, and what can we do?', 'zh-TW': '好處、壞處，還有我們能做什麼？' },
      intro: { en: 'Algorithms are not all bad. The important thing is to understand them and to choose.',
               'zh-TW': '演算法不全是壞的。重點是了解它，然後自己做選擇。' } }
  ];

  // `correct` is the place (0, 1 or 2) of the right option. Places are spread 4 / 4 / 4 and the right option
  // is NOT always the longest (see tests), so students cannot guess by length.
  var QUESTIONS = [
    { id: 'A1', topic: 'A',
      q: { en: 'What does a feed algorithm do?', 'zh-TW': '動態演算法在做什麼？' },
      options: [
        { en: 'It picks posts completely at random, like rolling a dice every time you open the app.',
          'zh-TW': '它完全隨機挑貼文，像每次打開應用程式都擲一次骰子。' },
        { en: 'It uses data about what you do to choose which posts you see.',
          'zh-TW': '它根據你做過的事的資料，來決定你看到哪些貼文。' },
        { en: 'It shows every post from every account in the exact order they were made.',
          'zh-TW': '它依照每個帳號發文的先後順序，把所有貼文全部秀出來。' }],
      correct: 1,
      why: { en: 'Feed algorithms use data, such as how long you watch and what you click, to choose and order what you see. They are not random. Apps also say there is no single algorithm: Feed, Stories, Explore and Reels each rank posts in their own way.',
             'zh-TW': '動態演算法會用資料（例如你看了多久、點了什麼）來挑選並排列你看到的內容，並不是隨機的。各應用程式也說，並沒有單一的演算法：動態、限時動態、探索和 Reels 各有自己的排序方式。' },
      src: { en: 'JRC 2026, §2.2.4, p.12. Instagram, “Instagram Ranking Explained” (May 2023).',
             'zh-TW': 'JRC 2026，§2.2.4，第 12 頁。Instagram，〈Instagram Ranking Explained〉（2023 年 5 月）。' } },

    { id: 'A2', topic: 'A',
      q: { en: 'Which of these does the JRC report say algorithms can analyse?', 'zh-TW': '下面哪一項，是 JRC 報告說演算法可以分析的？' },
      options: [
        { en: 'How long you watch and what you click on.', 'zh-TW': '你看了多久、點了什麼。' },
        { en: 'What you are thinking about while you watch, even if you never say it.', 'zh-TW': '你看影片時心裡在想什麼，即使你從來沒說出口。' },
        { en: 'Your marks in maths class.', 'zh-TW': '你的數學成績。' }],
      correct: 0,
      why: { en: 'The report lists viewing time, click patterns, search history, social interactions, purchases, and location and timing patterns. Algorithms work from what you do. In our game, only the taps you make inside the game are used, and nothing is saved.',
             'zh-TW': '報告列出：觀看時間、點擊模式、搜尋紀錄、社交互動、購買行為，以及地點和時間模式。演算法是根據你「做了什麼」來運作。在我們的遊戲裡，只會用到你在遊戲內的點選，而且什麼都不會被儲存。' },
      src: { en: 'JRC 2026, §2.2.4, p.12.', 'zh-TW': 'JRC 2026，§2.2.4，第 12 頁。' } },

    { id: 'A3', topic: 'A',
      q: { en: 'A social app is free to use. Who pays the app’s owner?', 'zh-TW': '一個社群應用程式可以免費使用，那麼誰付錢給它的擁有者？' },
      options: [
        { en: 'The students who use it, through a small monthly fee.', 'zh-TW': '使用它的學生，每個月要付一小筆費用給應用程式。' },
        { en: 'The teachers at school.', 'zh-TW': '學校的老師。' },
        { en: 'Advertisers, who pay to reach people’s attention.', 'zh-TW': '廣告商，他們付錢是為了得到人們的注意力。' }],
      correct: 2,
      why: { en: 'The report says the paying customers of an online platform are its advertisers, not its users. It calls platforms “attention brokers”. That is why many apps want you to stay longer.',
             'zh-TW': '報告說，線上平台真正付錢的客戶是廣告商，不是使用者，並稱平台為「注意力掮客」。這就是為什麼許多應用程式希望你待久一點。' },
      src: { en: 'JRC 2026, §2.2, p.11.', 'zh-TW': 'JRC 2026，§2.2，第 11 頁。' } },

    { id: 'B1', topic: 'B',
      q: { en: 'You pause on three cooking videos. Soon your feed is full of cooking videos. What is happening?',
           'zh-TW': '你在三支料理影片上停了一下，不久動態裡就滿是料理影片。這是怎麼回事？' },
      options: [
        { en: 'The app has crashed and keeps sending the same videos again and again.', 'zh-TW': '應用程式當機了，一直重複傳送同樣的影片，怎麼停都停不下來。' },
        { en: 'Everyone in your class gets exactly the same cooking videos.', 'zh-TW': '班上每個人都剛好收到一模一樣的料理影片，沒有任何差別。' },
        { en: 'The app learned from your pauses and now shows more like them.', 'zh-TW': '應用程式從你的停留中學到了，現在會推更多類似的。' }],
      correct: 2,
      why: { en: 'This is the loop: you stop, the app learns a signal, it shows more like it, you see more and may stop again. Cooking videos can be fun. The question is whether you still see variety.',
             'zh-TW': '這就是迴圈：你停下來、應用程式學到一個訊號、推更多類似的內容、你看到更多，又可能再停下來。料理影片可能很有趣，重點是你是否還能看到多樣的內容。' },
      src: { en: 'Learn card 3 (our own simplified drawing). JRC 2026, §2.2.4, p.12.', 'zh-TW': '學習卡 3（我們自己簡化的示意圖）。JRC 2026，§2.2.4，第 12 頁。' } },

    { id: 'B2', topic: 'B',
      q: { en: 'Why is infinite scroll hard to stop?', 'zh-TW': '為什麼無限滾動很難停下來？' },
      options: [
        { en: 'There is no natural end point to remind you to stop.', 'zh-TW': '沒有自然的終點來提醒你該停了。' },
        { en: 'The videos are always very short, so each one is over in a few seconds.', 'zh-TW': '影片通常都很短，所以幾秒鐘就看完一支。' },
        { en: 'The phone locks the screen after one minute, so you have to unlock it again.', 'zh-TW': '手機一分鐘後就會鎖螢幕，所以你得再解鎖一次。' }],
      correct: 0,
      why: { en: 'A newspaper has a last page and a TV episode has an ending. Infinite scroll keeps loading more, so there is no pause point. People can end up using the app longer than they planned.',
             'zh-TW': '報紙有最後一頁，電視節目有結尾。無限滾動會一直載入更多內容，所以沒有可以暫停的地方。人們可能會比原本計畫的用更久。' },
      src: { en: 'JRC 2026, §3.1.2, p.17.', 'zh-TW': 'JRC 2026，§3.1.2，第 17 頁。' } },

    { id: 'B3', topic: 'B',
      q: { en: 'What does the report say can happen with autoplay?', 'zh-TW': '關於自動播放，報告說可能會發生什麼事？' },
      options: [
        { en: 'It asks you before every next video.', 'zh-TW': '它每次播下一支影片前都會先問你。' },
        { en: 'You may feel you are choosing, but a prediction system decides what plays next.', 'zh-TW': '你可能覺得是自己在選，但其實是預測系統決定下一支播什麼。' },
        { en: 'It always plays the video you like best.', 'zh-TW': '它永遠都會播你最喜歡的那支影片。' }],
      correct: 1,
      why: { en: 'Autoplay removes the moment when you decide whether to continue. The report calls the feeling of being in control an “illusion of control”.',
             'zh-TW': '自動播放拿走了你決定要不要繼續的那個時刻。報告把這種「覺得自己能掌控」的感覺，稱為「控制的錯覺」。' },
      src: { en: 'JRC 2026, §3.1.4, p.17.', 'zh-TW': 'JRC 2026，§3.1.4，第 17 頁。' } },

    { id: 'C1', topic: 'C',
      q: { en: 'Why is pull-to-refresh sometimes compared to a slot machine?', 'zh-TW': '為什麼下拉更新有時會被拿來和吃角子老虎機比較？' },
      options: [
        { en: 'Both make loud sounds and bright flashing lights every time you use them.', 'zh-TW': '兩者每次使用都會發出很大的聲音和閃亮的燈光。' },
        { en: 'You never know what you will get, so you keep trying.', 'zh-TW': '你不知道會得到什麼，所以會一直試。' },
        { en: 'Both cost money each time you use them.', 'zh-TW': '兩者每次使用都要花錢。' }],
      correct: 1,
      why: { en: 'Rewards that come sometimes, and are sometimes big and sometimes small, make people want to check again. The report calls this a variable-ratio reward.',
             'zh-TW': '獎勵有時有、有時沒有，有時大、有時小，會讓人想再看一次。報告把這稱為「變動比率獎勵」。' },
      src: { en: 'JRC 2026, §3.1.5, pp.17–18, and §3.3.1, p.21.', 'zh-TW': 'JRC 2026，§3.1.5，第 17–18 頁，以及 §3.3.1，第 21 頁。' } },

    { id: 'C2', topic: 'C',
      q: { en: 'An app shows a 30-day streak. Why might you open it even when you are tired?',
           'zh-TW': '一個應用程式顯示你已連續使用 30 天。為什麼你累了還是可能會打開它？' },
      options: [
        { en: 'Streaks give you free storage space on your phone for every week you keep going.', 'zh-TW': '連續天數每多撐一個星期，就能讓你的手機多得到免費的儲存空間。' },
        { en: 'Your friends are forced to send you a message every day that you keep it.', 'zh-TW': '只要你保住連續天數，朋友們就被迫每天傳訊息給你。' },
        { en: 'Losing what you built feels bad, so you want to keep it.', 'zh-TW': '失去自己累積的東西會讓人難受，所以想保住它。' }],
      correct: 2,
      why: { en: 'People feel a loss more strongly than a gain of the same size (loss aversion). When you have a streak, stopping can feel like failing.',
             'zh-TW': '人對損失的感受，比同樣大小的收穫更強烈（損失趨避）。有了連續天數，停下來可能會覺得像是失敗。' },
      src: { en: 'JRC 2026, §3.1.10, p.19, and §3.3.8, p.23.', 'zh-TW': 'JRC 2026，§3.1.10，第 19 頁，以及 §3.3.8，第 23 頁。' } },

    { id: 'C3', topic: 'C',
      q: { en: 'Stories disappear after a short time. How can this change how often we check an app?',
           'zh-TW': '限時動態過一小段時間就會消失。這會怎麼改變我們查看應用程式的頻率？' },
      options: [
        { en: 'We may worry about missing something and check more often (FOMO).', 'zh-TW': '我們可能會擔心錯過什麼，所以更常查看（FOMO）。' },
        { en: 'We check less, because there is nothing to see.', 'zh-TW': '我們會看得比較少，因為沒東西可看。' },
        { en: 'It makes no difference.', 'zh-TW': '完全沒有差別。' }],
      correct: 0,
      why: { en: 'FOMO means “fear of missing out”. If a post disappears, you cannot catch up later, so checking often can feel necessary.',
             'zh-TW': 'FOMO 的意思是「害怕錯過」。貼文消失後就沒辦法事後補看，所以常常查看就好像變成必要的事。' },
      src: { en: 'JRC 2026, §3.1.9, p.18, and §3.3.7, p.23.', 'zh-TW': 'JRC 2026，§3.1.9，第 18 頁，以及 §3.3.7，第 23 頁。' } },

    { id: 'D1', topic: 'D',
      q: { en: 'Which sentence is the most balanced?', 'zh-TW': '哪一句話最持平？' },
      options: [
        { en: 'Algorithms are always bad, so the best choice is to delete every single app we own right now.', 'zh-TW': '演算法永遠是壞的，所以最好的辦法，就是現在把我們所有的應用程式全部刪掉。' },
        { en: 'Algorithms are always good, because the apps are free and everyone enjoys them.', 'zh-TW': '演算法永遠是好的，因為這些應用程式是免費的，而且大家都喜歡。' },
        { en: 'Algorithms can show useful or fun things, but they are also built to keep us watching.', 'zh-TW': '演算法可以呈現有用或有趣的東西，但它們也被設計來讓我們看得更久。' }],
      correct: 2,
      why: { en: 'The report says personalised content “is not all bad” and gives a good experience, but algorithms also optimise for engagement and time on the platform. Because designers build these features, the report says it is not only a matter of personal willpower.',
             'zh-TW': '報告說個人化內容「並不全是壞的」，也能帶來好的使用體驗，但演算法同時也會為了互動和停留時間而調整。因為這些功能是設計者做出來的，所以報告說這不只是個人意志力的問題。' },
      src: { en: 'JRC 2026, §2.2.4, p.12, and §3, pp.15–16.', 'zh-TW': 'JRC 2026，§2.2.4，第 12 頁，以及 §3，第 15–16 頁。' } },

    { id: 'D2', topic: 'D',
      q: { en: 'Studies link very long social media use with lower wellbeing. How should we read this?',
           'zh-TW': '研究發現，社群媒體使用時間非常長，與較差的身心健康有關聯。我們該怎麼解讀？' },
      options: [
        { en: 'It proves that social media is the one and only cause of every problem that teenagers have today, everywhere.', 'zh-TW': '這證明社群媒體是全世界青少年今天所有問題唯一的原因，其他事情都不重要，到處都一樣。' },
        { en: 'It is a link, not simple proof of cause, but some research suggests harm, so it matters.', 'zh-TW': '這是一種關聯，不是簡單的因果證明，但有些研究顯示有傷害，所以值得重視。' },
        { en: 'It means there is no problem at all, because scientists have never found any link between the two.', 'zh-TW': '這表示根本沒有問題，因為科學家從來沒有發現兩者之間有任何關聯。' }],
      correct: 1,
      why: { en: 'The report says the evidence shows a correlation and not a clear one-to-one cause, yet some of it suggests a causal link. It also says time is only one measure: how we use apps matters too.',
             'zh-TW': '報告說證據顯示的是關聯，而不是明確的一對一因果，但也有部分證據指向因果關係。報告也說，時間只是其中一種衡量方式：我們怎麼使用應用程式也很重要。' },
      src: { en: 'JRC 2026, §6, p.39.', 'zh-TW': 'JRC 2026，§6，第 39 頁。' } },

    { id: 'D3', topic: 'D',
      q: { en: 'The report mentions “real-world alternatives” as a possible protective factor for young people. Which is an example?',
           'zh-TW': '報告提到「現實世界的替代活動」可能是對年輕人的保護因素。下面哪一項是例子？' },
      options: [
        { en: 'More sports and free play with friends in the real world.', 'zh-TW': '和朋友一起在現實世界中多運動、多自由玩耍。' },
        { en: 'A second social app on your phone.', 'zh-TW': '手機裡再多一個社群應用程式。' },
        { en: 'Longer screen time at weekends.', 'zh-TW': '週末更長的螢幕時間。' }],
      correct: 0,
      why: { en: 'The report says this is a potential protective factor, not a guarantee. This is the idea behind Beyonda: Hobby Recommendation and the Unplug & Connect Club help you find something real to do.',
             'zh-TW': '報告說這是「可能的」保護因素，不是保證。這正是 Beyonda 的想法：興趣推薦和 Unplug & Connect 社團，幫你找到真正可以做的事。' },
      src: { en: 'JRC 2026, §7.2.2.2, pp.51–52.', 'zh-TW': 'JRC 2026，§7.2.2.2，第 51–52 頁。' } }
  ];

  // The order the student sees: a short topic intro, then its questions.
  var STEPS = [];
  TOPICS.forEach(function (t) {
    STEPS.push({ type: 'intro', topic: t.id });
    QUESTIONS.filter(function (q) { return q.topic === t.id; }).forEach(function (q) { STEPS.push({ type: 'q', id: q.id }); });
  });

  function find(id) { return QUESTIONS.filter(function (q) { return q.id === id; })[0] || null; }

  // check('B2', 0) -> { ok: true, correct: 0 }. Bad input gives null (never a crash).
  function check(id, choice) {
    var q = find(id);
    if (!q || typeof choice !== 'number' || choice % 1 !== 0 || choice < 0 || choice >= q.options.length) return null;
    return { ok: choice === q.correct, correct: q.correct };
  }

  // Only kind words: 'top', 'good' or 'keep' (keep going). There is no failing grade.
  function verdict(right, total) {
    var r = +right, n = +total || QUESTIONS.length;
    if (!(r >= 0)) return 'keep';
    var share = r / n;
    return share >= 10 / 12 ? 'top' : share >= 7 / 12 ? 'good' : 'keep';
  }

  var api = { SOURCE: SOURCE, TOPICS: TOPICS, QUESTIONS: QUESTIONS, STEPS: STEPS, find: find, check: check, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_QUIZ = api;
})(typeof window !== 'undefined' ? window : this);
