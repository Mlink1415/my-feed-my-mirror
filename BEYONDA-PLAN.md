# Kế hoạch nâng cấp: My Feed, My Mirror → **Beyonda**

Nguồn: *ASEP_Abstract_Reconnect_2026_v4.docx* (28/11/2026) và bảng nội dung tính năng do nhóm gửi (Hobby Recommend, AI Buddy).
Nhánh làm việc: `beyonda`. Mốc quay lại: tag `v1-my-feed-my-mirror` (= commit `7f392a4`, bản đang chạy trên link demo).

## Quyết định đã chốt (28/11/2026)

1. Tên app hiển thị: **Beyonda**. Module 1 giữ tên **My Feed, My Mirror**.
2. **Giữ nguyên link** `mlink1415.github.io/my-feed-my-mirror` (đã in trong abstract và QR). Không đổi tên kho.
3. **Xóa hẳn** Tree Hole cũ (Scan & Share, AI Safety Check, The Wall, Help Map, Why It Is Safe, Buddy cũ). Lịch sử vẫn còn trong git (tag `v1-my-feed-my-mirror`).
4. AI Buddy mới thay hoàn toàn Buddy cũ. Có thẻ "Cần giúp đỡ?": người lớn tin cậy ở trường, phòng tư vấn, 1925, 110 / 119 (đã xác minh 11/11/2026).
5. Hoạt động trong Hobby Recommendation là **mẫu, cần thầy cô duyệt**. Câu lạc bộ **Unplug & Connect luôn đứng đầu**.
6. Tên tiếng Trung tạm (đội Đài Loan duyệt lại sau). **Không ghi tên trường trong app.**
7. Home có **nút "Giới thiệu & Hướng dẫn"** cho từng tính năng (bổ sung 28/11/2026).

## Home: 3 tính năng + Giới thiệu & Hướng dẫn

| Thẻ | Nhãn | Mô tả trên thẻ |
|---|---|---|
| E-learning Game: My Feed, My Mirror | Learn · Play | Learn how feeds and algorithms work, and how we use social media so we don’t get nudged without noticing. |
| Hobby Recommendation | Explore · Join | Find a real corner or club at school that matches what you love, and meet friends who share it. |
| AI Buddy | Ask · Learn | Your STEM question helper: ask about robots, science, coding and algorithms. |

## Hobby Recommendation (nội dung theo ảnh)

- **Lead:** Why look up from the screen? Your next good friend may be one corner away.
- **Goal:** Help you find healthy school activities and clubs that match your interests, so free time becomes real fun with real friends.
- **You will:** ① Pick what you love: sports, reading, art & music, science, board games. ② Pick your free time: lunch break or after school. ③ Get 3 matching corners or clubs. The first is always the **Unplug & Connect Club**.
- **🌱 Not every group is risky:** Many school groups exist to learn, create and play together. A healthy group has: a teacher or trusted adult in charge · clear, kind rules · a real goal (learning, sport, art, science) · no pressure to share personal info or photos · you can leave anytime.
- **Note:** Activities come from a teacher-approved list. You join in person, with a teacher. Nothing is saved.
- Theo abstract: 3 màn (chọn sở thích → chọn giờ rảnh → 3 hoạt động có nút “Join”); quy tắc ghép đơn giản; không dùng dữ liệu riêng tư.

## AI Buddy (nội dung theo ảnh)

- **Lead:** Got a “why” or “how” question? That is where every scientist starts.
- **Goal:** Answer STEM questions in a simple, friendly way, and point you to a real activity to try.
- **You will:** ① Ask about robotics, science, coding or algorithms. ② Get a short answer and an idea to try in the STEM corner. ③ Reflect: *“What did I enjoy offline today?”*
- **🛡️ Safe by design:** Buddy gives ideas, not therapy. If something personal worries you, talk to a trusted adult at school. For ASEP, Buddy uses pre-written answers. It is not a real AI.
- Cách làm an toàn: chỉ **bấm chọn câu hỏi có sẵn** (không có ô gõ tự do), câu trả lời viết sẵn.

## Danh sách hoạt động MẪU cho Hobby Recommendation (cần thầy cô duyệt)

Sinh tự động từ `js/hobby.js`. Luật ghép: CLB Unplug & Connect luôn đứng đầu → mỗi sở thích (theo thứ tự chọn) một hoạt động đúng khung giờ → lấp chỗ trống bằng hoạt động khớp nhiều sở thích nhất. Mỗi cặp (sở thích, khung giờ) có ít nhất 2 lựa chọn.

| # | Hoạt động (EN / 繁中) | Sở thích | Khung giờ | Ai đi cùng |
|---|---|---|---|---|
| 1 | 🎲🎵 Unplug & Connect Club / 「Unplug & Connect」社團 | Board games, Art & music | Lunch break, After school | Once a week, at lunch break or after school, with a teacher advisor. |
| 2 | ⚽ Lunchtime ball games / 午休球類遊戲 | Sports | Lunch break | Lunch break, on the school field, with a PE teacher. |
| 3 | 🏀 After-school sports practice / 放學後運動練習 | Sports | After school | After school, with a coach or PE teacher. |
| 4 | 📚 Library reading corner / 圖書館閱讀角 | Reading | Lunch break | Lunch break, in the school library, with the librarian. |
| 5 | 📖 Book club / 讀書會 | Reading | After school | After school, once a week, with a teacher. |
| 6 | 🎨 Art & craft corner / 美術手作角 | Art & music | Lunch break | Lunch break, in the art room, with an art teacher. |
| 7 | 🎤 Choir or school band / 合唱團或學校樂團 | Art & music | After school | After school, with a music teacher. |
| 8 | 🔬 STEM corner / STEM 角落 | Science | Lunch break | Lunch break, in the club or the science room, with a teacher. |
| 9 | 🤖 Science & robotics club / 科學與機器人社 | Science | After school | After school, with a science or IT teacher. |
| 10 | ♟️ Chess & strategy table / 棋類與策略遊戲桌 | Board games | Lunch break | Lunch break, in a common space, with a teacher nearby. |
| 11 | 🧩 Puzzle & logic games / 拼圖與邏輯遊戲 | Board games, Science | After school | After school, with a teacher. |
| 12 | 💃 Dance & jump rope / 舞蹈與跳繩 | Sports, Art & music | Lunch break | Lunch break, in the gym, with a PE teacher. |
| 13 | ✏️ Comic reading & drawing / 漫畫閱讀與繪畫 | Reading, Art & music | Lunch break | Lunch break, in the library, with a teacher. |
| 14 | ❓ Science quiz & puzzle table / 科學問答與益智桌 | Science, Board games | Lunch break | Lunch break, in the science room, with a teacher. |
| 15 | 🌱 Gardening & nature club / 園藝與自然社 | Science, Sports | After school | After school, in the school garden, with a teacher. |
| 16 | 📰 Story writing & class newsletter / 故事寫作與班級小報 | Reading, Art & music | After school | After school, with a language teacher. |
| 17 | 🛠️ Make your own board game / 自己設計桌遊 | Board games, Art & music | After school | After school, with a teacher. |

## Lộ trình (mỗi bước: sửa → test → bot kiểm tra EN + 繁中 → ảnh chụp → bạn kiểm → commit)

| Bước | Nội dung | Trạng thái |
|---|---|---|
| 0 | Nhánh `beyonda`, tag `v1`, bộ kiểm tra tự động trong `tests/` | ✅ |
| 1 | Đổi tên hiển thị → Beyonda (EN + 繁中, README) | ✅ |
| 2 | Home 3 thẻ + nút Giới thiệu & Hướng dẫn (thẻ mới tạm mở trang “đang xây”, chỉ trên nhánh) | ✅ |
| 3 | Gỡ Tree Hole cũ + chữ + test của nó | ✅ |
| 4 | Bộ não Hobby (`js/hobby.js`) + test trước | ✅ |
| 5 | 3 màn Hobby Recommendation | ✅ |
| 6 | AI Buddy STEM (viết sẵn) + phần nhìn lại + thẻ “Cần giúp đỡ?” | ✅ |
| 7 | Nối vòng lặp: My Feed → Hobby (CLB đầu tiên) → Buddy nhìn lại; thay thẻ “Real Me Break” | ✅ |
| 8 | Kiểm tra tổng: test, 3 cỡ màn hình, chế độ trình chiếu, file offline, quét riêng tư | ✅ |
| 9 | Phát hành: gộp vào `main`, đẩy lên (chuyển tài khoản `gh auth switch -u Mlink1415`), kiểm link + QR | ✅ (28/11/2026, commit 1a84ed3) |
| 10 | Quiz time: 12 câu trắc nghiệm về thuật toán (nguồn JRC 2026, có số trang), nằm giữa Learn first và Play | ✅ (6/12/2026) |

## Cách chạy kiểm tra

```
node tests/algorithm.test.js
node tests/hobby.test.js
node tests/quiz.test.js
node tests/i18n.test.js
python3 tests/run_browser_audit.py
python3 tools/build_offline.py && python3 tests/run_browser_audit.py --offline
```

## Việc còn lại sau phát hành

- Làm lại tài liệu giới thiệu (PDF / Word, EN + 繁中) cho Beyonda: thư mục `docs/` cũ đã lỗi thời và không được đưa lên.
- Đội Đài Loan duyệt toàn bộ chữ tiếng Trung.
- Thầy cô duyệt 17 hoạt động mẫu (`js/hobby.js`, đổi `IS_SAMPLE_LIST` khi đã duyệt) và 12 câu trả lời STEM (`js/buddy.js`).
- Thầy cô đọc 12 câu Quiz time (`js/quiz.js`, bản nháp `QUIZ-DRAFT.md`); đội Đài Loan duyệt chữ tiếng Trung của Quiz; mở báo cáo JRC xác nhận mục §7.2.2.2 của câu D3.
- Mỗi lần sửa sau này: chạy test + `python3 tools/build_offline.py` + kiểm tra offline, commit, rồi `gh auth switch -u Mlink1415` và `git push origin main`.

## Cập nhật 06/12/2026: gỡ AI Buddy

Theo slide, Beyonda chỉ có 2 tính năng (My Feed, My Mirror và Reconnect 8-9-10). **AI Buddy đã bị gỡ**: thẻ số 3 trên Home nay là **Thử thách 8-9-10** (trang luật 8-9-10: 3 nhiệm vụ, checklist, Góc sách). Thẻ “Cần giúp đỡ?” (1925, 110 / 119) được giữ lại ở trang 8-9-10 và trang kết quả Quiz. Các mục “AI Buddy” ở trên là lịch sử; `js/buddy.js` và `tests/buddy.test.js` đã xóa (còn trong git).
