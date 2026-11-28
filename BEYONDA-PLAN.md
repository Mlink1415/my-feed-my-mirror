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

## Lộ trình (mỗi bước: sửa → test → bot kiểm tra EN + 繁中 → ảnh chụp → bạn kiểm → commit)

| Bước | Nội dung | Trạng thái |
|---|---|---|
| 0 | Nhánh `beyonda`, tag `v1`, bộ kiểm tra tự động trong `tests/` | ✅ |
| 1 | Đổi tên hiển thị → Beyonda (EN + 繁中, README) | ✅ |
| 2 | Home 3 thẻ + nút Giới thiệu & Hướng dẫn (thẻ mới tạm mở trang “đang xây”, chỉ trên nhánh) | ✅ |
| 3 | Gỡ Tree Hole cũ + chữ + test của nó | ⏳ |
| 4 | Bộ não Hobby (`js/hobby.js`) + test trước | |
| 5 | 3 màn Hobby Recommendation | |
| 6 | AI Buddy STEM (viết sẵn) + phần nhìn lại + thẻ “Cần giúp đỡ?” | |
| 7 | Nối vòng lặp: My Feed → Hobby (CLB đầu tiên) → Buddy nhìn lại; thay thẻ “Real Me Break” | |
| 8 | Kiểm tra tổng: test, 3 cỡ màn hình, chế độ trình chiếu, file offline, quét riêng tư | |
| 9 | Phát hành: gộp vào `main`, đẩy lên (chuyển tài khoản `gh auth switch -u Mlink1415`), kiểm link + QR | |

## Cách chạy kiểm tra

```
node tests/algorithm.test.js
node tests/treehole.test.js
node tests/i18n.test.js
python3 tests/run_browser_audit.py
```
