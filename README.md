# Beyonda

*Beyond the Feed. Into Your World.* An ASEP 2026 student project (Taiwan × Viet Nam).
Theme: *Breaking the Algorithm, Rewriting Youth: Youth Building a Safer Campus Ecosystem*.

Beyonda is the online layer of a hybrid online-to-offline idea: the app helps students understand their feed and find real activities,
and the Unplug & Connect Club is the real place to go. Live app: https://mlink1415.github.io/my-feed-my-mirror/ · decisions and history: `BEYONDA-PLAN.md`.

## Module 1: My Feed, My Mirror (E-learning game). Who Am I Beyond the Likes?

A small, offline, bilingual (English / Traditional Chinese zh-TW) web app that **simulates** a social-media feed.
Players see how their own actions change what the feed shows next, why each post appeared, what may be hidden behind a "perfect" post, and what the feed thinks they like (Mirror Check).

Made by Grade 7–8 students for ASEP 2026 (theme: *Breaking the Algorithm, Rewriting Youth: Youth Building a Safer Campus Ecosystem*).

> **This is a simplified teaching model made by students. It is NOT the real algorithm of any app.**

## How to run

Double-click `index.html`. That is all. It works offline, with Wi-Fi turned off.

- **One file:** `my-feed-my-mirror-offline.html` has everything inside. Copy it (or email it) to any computer and double-click it. Download email attachments first; do not open them in a mail preview window, which cannot run JavaScript.
- **Guides:** `HUONG-DAN.html` (Vietnamese) and `GUIDE-EN-zh-TW.html` (English + Traditional Chinese, with appendices for checking the zh-TW text).

- Add `?presenter=1` to the address (for example `index.html?presenter=1`) for bigger text and slower animations when screen-recording.
- Switch language with the **EN | VI | 繁中** button at the top. Vietnamese (VI) covers My Feed, My Mirror (Home, intro, Learn, Quiz time, Feed, Mirror Check) and the "About Beyonda" page. Reconnect and AI Buddy still show English in VI. A missing Vietnamese text always falls back to English. The Vietnamese text is a draft and must be read by a Vietnamese teacher.
- **Restart** goes back to the start screen. Reloading the page also resets everything.

To run the tests (needs Node.js, nothing else to install):

```
node tests/algorithm.test.js
node tests/hobby.test.js
node tests/buddy.test.js
node tests/quiz.test.js
node tests/clubs.test.js
node tests/i18n.test.js
node tests/vi.test.js
python3 tests/run_browser_audit.py             # robot clicks every screen (needs Google Chrome)
python3 tools/build_offline.py && python3 tests/run_browser_audit.py --offline   # the one-file copy, no network
```

## Privacy and safety (by design)

- No login, no accounts, no names, no analytics, no cookies.
- Nothing is saved: no `localStorage`, `sessionStorage` or IndexedDB. All state is in memory.
- No network requests: no `fetch`, no CDN, no external fonts or images.
- Every post is **fictional**. No photos of people, no real names, creators or brands. All 40 posts show AI-made pictures (pets, food, rooms, science, selfies, clubs) kept inside `js/photos.js`; their "Behind the post" says they were made by AI. The Start screen says the same: the people and pictures are fictional, made by AI, not real people and not copied from anyone.
- Appearance posts stay gentle: no body size or weight, diets or insults.

**Review of the current version (screenshots, checks, open points):** `review/index.html`, online at https://mlink1415.github.io/my-feed-my-mirror/review/

## The three features (Home screen)

The app opens on a **Home** screen with three cards and an **About Beyonda & how to use** button:

1. **E-learning Game: My Feed, My Mirror** (Learn · Play): learn how algorithms work and how we use social media so we do not get nudged without noticing. Described below.
2. **Reconnect `<8-9-10 Community>`** (was Hobby Recommendation): **Let's go** → choose your school (Doan Thi Diem or Taren) → the school's real clubs: groups, when they meet, where, how to register, who to ask. Doan Thi Diem: 16 clubs, forms and club-teacher phone numbers from the school's public post (Course 1, 2026–2027). Taren: 7 clubs, Friday 16:05–17:00, register through the Student Affairs Office (information from the Taiwan team). The Unplug & Connect Club is an idea of the Taren team. Check each school every course. **The 8-9-10 rule** button (on the Reconnect intro and the school choice) opens a page that explains the team's own idea (8 hours of sleep, 9 minutes of TABLE talk, 10 minutes of reading), why it can help, a call to join, a tick-list for today and a Book corner (The Anxious Generation, plus a small card to share your own book). Nothing is saved: ticks and the card live in memory only.
3. **AI Buddy** (Ask · Learn): a STEM question helper (robots, science, coding, algorithms) with pre-written answers. It is not a real AI. 

## The screens of My Feed, My Mirror

1. **Start**: Learn first / Quiz time / Play.
2. **Learn**: 6 cards on how real recommendation systems work. Each card shows its source.
2b. **Quiz time**: 12 multiple-choice questions in 4 topics (What is an algorithm? · How does it work? · Why is it hard to put the phone down? · Good, not so good, and what can we do?). After **Check**, every answer has a reason and a source page. No timer, no streak, no ranking, nothing saved. The questions are simplified by students from the JRC report below (CC BY 4.0).
3. **Feed**: one post at a time. Buttons 👀 Keep watching, ❤️ Like, 🔁 Share, ⏭️ Skip, 🚫 Not interested. A live **feed mix meter**. Links to **Why am I seeing this?** and **Behind the post**.
4. **Mirror Check** (after 10 actions): two plain answers (what you chose most, what the feed showed most), one sentence that says same or different, and a small table. Then **Finish** or **Keep playing**.
5. **End**.

## How the teaching model works (plain English)

The model lives in `js/algorithm.js`. It is rule-based, so every choice can be explained. All numbers are in one `CONFIG` object at the top of that file.

- **Points:** each action changes the score of the post's topic (Watch +3, Like +2, Share +3, Skip −1, Not interested −4).
- **Score of a post** = topic score + 1 if the post is very popular + a tiny random number (0 to 0.5) to break ties.
- **Variety rule:** never the same creator twice in a row; never more than 2 posts of the same topic in a row.
- **Explore pick:** every 5th post comes from the topic the player has seen least.
- **No repeats** until all posts have been shown (then a new round starts).
- **Reasons:** `pickNext()` always returns the chosen post *and* a list of reasons, shown in "Why am I seeing this?".
- **Feed mix meter:** share of each topic among the last 10 posts shown.
- **Mirror Check:** "You chose most" = the topic with the highest score. "The feed showed you most" = the topic with the most posts among the last 10 shown. They can differ.

The one-page version for presenting is in `RULES.md`.

## Files

```
index.html            the page
css/style.css         looks
js/i18n.js            every word the app shows, EN + zh-TW
js/content.js         the 40 fictional posts, EN + zh-TW
js/photos.js          the 40 AI-made pictures, inside the file (works offline)
js/algorithm.js       the teaching model (no DOM; also runs in Node)
js/clubs.js           Reconnect, School clubs: Doan Thi Diem (trial content), Taren (coming soon) (no DOM)
js/hobby.js           Reconnect matching: interests, campuses, the 16 real clubs, rules (no DOM)
# interests, free times, SAMPLE activities, matching rules (no DOM)
js/buddy.js           AI Buddy: STEM questions with pre-written answers, reflection choices (no DOM)
js/vi.js              Vietnamese for My Feed, My Mirror (added next to EN and zh-TW when the page loads)
js/quiz.js            Quiz time: the 12 questions, reasons, sources and rules (no DOM)
tools/build_offline.py  builds my-feed-my-mirror-offline.html (+ .zip): everything in one file
js/app.js             screens, buttons, drawing
tests/*.test.js (algorithm, hobby, buddy, quiz, i18n), browser-audit.html (+ run_browser_audit.py [--offline])
RULES.md              "Our algorithm rules" (under 250 words)
CONTENT-REVIEW.md     checklist for a teacher to review every post
QUIZ-DRAFT.md         the 12 Quiz time questions with sources and page numbers, for review
```

## Content notes

- 40 posts, 8 for each of the 5 topics: Appearance & Comparison, Sports/Music/Art, Science & Learning, Friends & Kindness, Pets & Funny.
- "Behind the post" facts come from this list only: beauty filter, edited or retouched, one of many retakes, good lighting or angle, paid promotion, AI-generated image (plus two harmless extras: a video was cut, a sound effect was added). A post with an empty list shows "Nothing hidden: this one is just fun 🙂".
- **zh-TW text is a draft** and must be checked by our Taiwanese teammates. A teacher should tick every row of `CONTENT-REVIEW.md` before the app is shown.

## Sources for the Learn screen

The Learn screen states only these facts. Platform descriptions are what the companies say about themselves; they may be simplified and may have changed since they were published.

- Instagram, "Instagram Ranking Explained" (Adam Mosseri, May 2023): https://about.instagram.com/blog/announcements/instagram-ranking-explained
- TikTok Newsroom, "How TikTok recommends videos #ForYou" (June 2020): https://newsroom.tiktok.com/how-tiktok-recommends-videos-for-you?lang=en
- YouTube Help, "How YouTube recommendations work": https://support.google.com/youtube/answer/16089387?hl=en
- Taiwan Ministry of Education, K-12 Education Administration news, 26 Oct 2026, 「走進學生生活日常 深耕媒體素養教育」: https://www.moe.gov.tw/News_Content.aspx?n=9E7AC85F1954DDA8&s=460ADCA7F6C10978&sms=169B8E91BB75571F

- European Commission, Joint Research Centre, "Addictive online design" (Publications Office of the European Union, 2026), JRC148512, doi:10.2760/9900781, licence CC BY 4.0. Used for Quiz time (simplified by students): https://data.europa.eu/doi/10.2760/9900781

The links above are plain text for teachers to check. The app itself never opens or loads them.

## Changing the rules

Want Like to be worth more? Change the number in `CONFIG.actions` in `js/algorithm.js`, then run the tests. The Learn card "In our game" line updates by itself. If you change a number, also update `RULES.md`.
