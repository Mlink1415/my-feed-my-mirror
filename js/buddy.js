// buddy.js: the content of the AI Buddy (Beyonda, Module 2): a STEM question helper.
// For ASEP the Buddy uses PRE-WRITTEN answers: it is not a real AI. Students pick questions (no free typing).
// Each idea points to a real activity id from hobby.js. Pure data (no DOM), so Node can test it.
// zh-TW draft: must be checked by our Taiwanese teammates
(function (root) {
  'use strict';

  var TOPICS = [
    { id: 'robotics',   e: '🤖', name: { en: 'Robotics',   'zh-TW': '機器人' } },
    { id: 'science',    e: '🔬', name: { en: 'Science',    'zh-TW': '科學' } },
    { id: 'coding',     e: '💻', name: { en: 'Coding',     'zh-TW': '程式設計' } },
    { id: 'algorithms', e: '🧠', name: { en: 'Algorithms', 'zh-TW': '演算法' } }
  ];

  // q = question, a = short answer, try = an idea to try, activity = where to try it (id in hobby.js)
  var QA = [
    { id: 'r1', topic: 'robotics', activity: 'stemcorner',
      q: { en: 'What is a robot?', 'zh-TW': '什麼是機器人？' },
      a: { en: 'A robot is a machine that can sense the world, decide what to do, and then move or act. Most robots follow instructions written by people: sense → think → act!',
           'zh-TW': '機器人是一種能感知周圍、決定要做什麼，再移動或行動的機器。大部分機器人都照著人寫的指令做事：感知 → 思考 → 行動！' },
      try: { en: 'Play “human robot”: one friend gives step-by-step commands (2 steps forward, turn left) and the other follows them exactly.',
             'zh-TW': '玩「真人機器人」：一位朋友下一步一步的指令（向前走 2 步、向左轉），另一位完全照著做。' } },
    { id: 'r2', topic: 'robotics', activity: 'robotics',
      q: { en: 'How do robots “see”?', 'zh-TW': '機器人怎麼「看」東西？' },
      a: { en: 'Many robots use sensors: a camera for light and colour, or an ultrasonic sensor that measures distance with sound echoes, like a bat. The robot’s program turns those readings into decisions.',
           'zh-TW': '很多機器人用感測器：用相機感知光線和顏色，或用超音波感測器，像蝙蝠一樣靠回音測量距離。機器人的程式會把這些數值變成決定。' },
      try: { en: 'Close your eyes and let a friend guide you only with “closer” and “farther”: that is how a distance sensor helps a robot.',
             'zh-TW': '閉上眼睛，讓朋友只用「越來越近」和「越來越遠」來引導你：距離感測器就是這樣幫助機器人的。' } },
    { id: 'r3', topic: 'robotics', activity: 'robotics',
      q: { en: 'Can robots think like people?', 'zh-TW': '機器人能像人一樣思考嗎？' },
      a: { en: 'Not really. Robots and AI follow rules and patterns from their programs and data. They do not have feelings, and they do not understand things the way you do.',
           'zh-TW': '其實不行。機器人和 AI 是依照程式和資料裡的規則與模式運作。它們沒有感覺，也不像你一樣真正理解事情。' },
      try: { en: 'Write 5 rules for a robot that waters plants. Then ask: what could go wrong that the rules forgot?',
             'zh-TW': '幫一台澆花機器人寫 5 條規則。然後想一想：有哪些情況是規則沒想到、可能出錯的？' } },

    { id: 's1', topic: 'science', activity: 'stemcorner',
      q: { en: 'Why is the sky blue?', 'zh-TW': '天空為什麼是藍色的？' },
      a: { en: 'Sunlight has all the colours. Tiny bits of air scatter blue light much more than red light, so blue light reaches your eyes from every part of the sky.',
           'zh-TW': '陽光裡有各種顏色。空氣中很小的粒子散射藍光的程度比紅光大得多，所以從天空的每個方向都有藍光進到你的眼睛。' },
      try: { en: 'Shine a torch through a glass of water with a few drops of milk. From the side it looks a little blue; from the far end it looks orange, like a sunset.',
             'zh-TW': '用手電筒照一杯加了幾滴牛奶的水。從側面看會有一點藍；從另一頭看會偏橘色，就像夕陽。' } },
    { id: 's2', topic: 'science', activity: 'stemcorner',
      q: { en: 'How can a lemon light a bulb?', 'zh-TW': '檸檬怎麼點亮燈泡？' },
      a: { en: 'A lemon battery uses two different metals, like a copper coin and a zinc nail, with lemon juice between them. A chemical reaction pushes tiny electrons through a wire. One lemon is weak, so we join a few to light a small LED.',
           'zh-TW': '檸檬電池用兩種不同的金屬，例如銅幣和鍍鋅釘子，中間是檸檬汁。化學反應會推動很小的電子通過電線。一顆檸檬的電力很弱，所以要串連幾顆才能點亮小小的 LED 燈。' },
      try: { en: 'Ask a teacher to help you build a lemon battery with 3 or 4 lemons and a small LED.',
             'zh-TW': '請老師幫忙，用 3 到 4 顆檸檬和一顆小 LED 燈做一個檸檬電池。' } },
    { id: 's3', topic: 'science', activity: 'science',
      q: { en: 'Why do plants need light?', 'zh-TW': '植物為什麼需要光？' },
      a: { en: 'Plants make their own food from light, water and carbon dioxide. This is called photosynthesis, and it also gives off the oxygen we breathe.',
           'zh-TW': '植物用光、水和二氧化碳自己製造養分，這叫做光合作用，同時也會放出我們呼吸的氧氣。' },
      try: { en: 'Grow two bean sprouts: one in the light and one in a dark cupboard. Compare them after a week.',
             'zh-TW': '種兩株豆芽：一株放在有光的地方，一株放在黑暗的櫃子裡。一週後比較看看。' } },

    { id: 'c1', topic: 'coding', activity: 'robotics',
      q: { en: 'What is coding?', 'zh-TW': '什麼是寫程式？' },
      a: { en: 'Coding means writing clear, step-by-step instructions that a computer can follow. Computers do exactly what you say, so the order of the steps matters.',
           'zh-TW': '寫程式就是寫出清楚、一步一步的指令，讓電腦照著做。電腦會完全照你說的做，所以步驟的順序很重要。' },
      try: { en: 'Write the steps to make a sandwich, then let a friend follow them exactly. Did any step go wrong?',
             'zh-TW': '寫下做三明治的步驟，再請朋友完全照著做。有哪一步出錯了嗎？' } },
    { id: 'c2', topic: 'coding', activity: 'programming',
      q: { en: 'What is a bug?', 'zh-TW': '什麼是程式錯誤（bug）？' },
      a: { en: 'A bug is a mistake in a program that makes it do something you did not expect. Finding and fixing bugs is called debugging, and every coder does it every day.',
           'zh-TW': 'bug 是程式裡的錯誤，會讓程式做出你沒想到的事。找出並修正 bug 叫做除錯，每個寫程式的人每天都在做。' },
      try: { en: 'Swap two steps in your sandwich instructions and see what happens. Then debug them!',
             'zh-TW': '把三明治步驟裡的兩步對調，看看會發生什麼事。然後幫它除錯！' } },
    { id: 'c3', topic: 'coding', activity: 'stemcorner',
      q: { en: 'What is a loop?', 'zh-TW': '什麼是迴圈？' },
      a: { en: 'A loop repeats steps so you do not have to write them again and again. For example, “repeat 4 times: move forward, turn right” draws a square.',
           'zh-TW': '迴圈會重複執行步驟，讓你不用一直重寫。例如「重複 4 次：向前走、向右轉」就能畫出一個正方形。' },
      try: { en: 'Walk a square with a friend using a loop: repeat 4 times, take 3 steps forward, then turn right.',
             'zh-TW': '和朋友用迴圈走出一個正方形：重複 4 次，向前走 3 步，再向右轉。' } },

    { id: 'a1', topic: 'algorithms', activity: 'stemcorner',
      q: { en: 'What is an algorithm?', 'zh-TW': '什麼是演算法？' },
      a: { en: 'An algorithm is a list of steps to solve a problem, like a recipe. Apps use algorithms to sort and choose what to show you.',
           'zh-TW': '演算法是解決問題的一連串步驟，就像食譜。應用程式會用演算法來排序，並選擇要給你看什麼。' },
      try: { en: 'Play My Feed, My Mirror in the STEM corner and watch an algorithm choose your next post.',
             'zh-TW': '到 STEM 角落玩「我的動態，我的鏡子」，看看演算法怎麼選出你的下一則貼文。' } },
    { id: 'a2', topic: 'algorithms', activity: 'stemcorner',
      q: { en: 'How does a feed choose what I see?', 'zh-TW': '動態是怎麼決定我會看到什麼的？' },
      a: { en: 'In our teaching model, every like, share or long watch adds points to a topic, and the feed shows topics with more points. Real apps say they use many signals too, but their exact rules are not public and are much more complex.',
           'zh-TW': '在我們的教學模型裡，每一次按讚、分享或看很久，都會幫那個主題加分，動態就會給你看分數比較高的主題。真正的應用程式說它們也用很多訊號，但確切的規則沒有公開，而且複雜得多。' },
      try: { en: 'Open My Feed, My Mirror and press “Why am I seeing this?” to see the points.',
             'zh-TW': '打開「我的動態，我的鏡子」，按「為什麼我會看到這個？」看看分數。' } },
    { id: 'a3', topic: 'algorithms', activity: 'club',
      q: { en: 'Can I change my feed?', 'zh-TW': '我可以改變我的動態嗎？' },
      a: { en: 'Yes, a little. What you stop on, like and share sends signals. Apps say they offer tools like “Not interested”, and taking breaks helps too.',
           'zh-TW': '可以，改變一點點。你停下來看、按讚和分享的內容都會送出訊號。應用程式說它們有「不感興趣」之類的工具，適時休息也有幫助。' },
      try: { en: 'Visit the club’s STEM corner and try My Feed, My Mirror with a friend: what does your feed think you like?',
             'zh-TW': '到社團的 STEM 角落和朋友一起玩「我的動態，我的鏡子」：你的動態覺得你喜歡什麼？' } }
  ];

  // Reflection after the club: "What did I enjoy offline today?" Nothing is saved.
  var FEELINGS = [
    { id: 'game', e: '🎲', activity: 'club',
      label: { en: 'Playing a game with friends', 'zh-TW': '和朋友一起玩遊戲' },
      reply: { en: 'Games are a great way to make friends. Next time, try a new game or teach one to someone.', 'zh-TW': '玩遊戲是交朋友的好方法。下次可以試一個新遊戲，或教別人玩。' } },
    { id: 'music', e: '🎵', activity: 'dance',
      label: { en: 'Music or singing', 'zh-TW': '音樂或唱歌' },
      reply: { en: 'Music brings people together. Next time, try a new song with others.', 'zh-TW': '音樂能讓大家更靠近。下次可以和大家一起試一首新歌。' } },
    { id: 'move', e: '🏃', activity: 'football',
      label: { en: 'Moving or playing sport', 'zh-TW': '動一動或運動' },
      reply: { en: 'Moving your body helps you feel good. Next time, invite a friend to join you.', 'zh-TW': '動一動身體會讓你感覺很好。下次可以邀請朋友一起來。' } },
    { id: 'talk', e: '💬', activity: 'club',
      label: { en: 'Talking with someone new', 'zh-TW': '和新朋友聊天' },
      reply: { en: 'That takes courage! Next time, you could be the welcome buddy for someone who is alone.', 'zh-TW': '這需要勇氣！下次你也可以當迎新小夥伴，陪伴獨自一人的同學。' } },
    { id: 'stem', e: '🔬', activity: 'robotics',
      label: { en: 'Trying something in the STEM corner', 'zh-TW': '在 STEM 角落試了新東西' },
      reply: { en: 'Curious minds are great! Next time, try a bigger project with friends.', 'zh-TW': '好奇心很棒！下次可以和朋友試試更大的專題。' } },
    { id: 'notsure', e: '🤔', activity: 'club',
      label: { en: 'Not sure yet', 'zh-TW': '還不確定' },
      reply: { en: 'That is okay! Come to the Unplug & Connect Club next week and notice what feels good.', 'zh-TW': '沒關係！下週來「Unplug & Connect」社團，留意什麼讓你覺得開心。' } }
  ];

  var api = { TOPICS: TOPICS, QA: QA, FEELINGS: FEELINGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BEYONDA_BUDDY = api;
})(typeof window !== 'undefined' ? window : this);
