# Đề xuất nâng cấp UI/UX — WheelReceiver Website

Ngày nghiên cứu: **11/12/2026**  
Phạm vi: đánh giá website local hiện tại và dựng prototype độc lập. Tài liệu này **không thay đổi phạm vi production đã duyệt** cho đến khi người dùng chọn hướng.

## 1. Kết luận ngắn

Website hiện tại có nền tảng tốt: nhận diện 3 màu rõ, ảnh sản phẩm thật, CTA minh bạch, release gate an toàn, responsive và keyboard flow cơ bản đã có test. Vấn đề lớn nhất không phải “thiếu hiệu ứng” mà là **mật độ và kiến trúc thông tin**.

Đo trực tiếp trên preview local hiện tại:

| Chỉ số | Desktop 1440×900 | Mobile 390×844 |
|---|---:|---:|
| Chiều dài trang | 7.530 px | 11.873 px |
| Số từ hiển thị | 1.607 | 1.586 |
| Heading | 32 | 32 |
| Button | 25 | 25 |
| Link | 27 | 27 |

Người mới phải đi qua Hero, Showcase, ba story card lớn, toàn bộ thư viện, kết nối, gói, tải và FAQ trong một trang. Trên mobile, Chatbot nổi còn che phần dưới Showcase. Vì vậy, nâng cấp nên tập trung vào **đường dẫn nhiệm vụ**, **giảm cuộn**, và **hiển thị trợ lý đúng ngữ cảnh**.

## 2. Điểm đang làm tốt

- H1 và ảnh đầu trang giải thích nhanh “điện thoại → tay lái → PC Windows”.
- CTA chính/phụ có phân cấp và không tạo nút tải giả.
- Ảnh thật tăng độ tin cậy hơn model trang trí.
- Palette Warm White / Obsidian / Mint nhất quán, tương phản tốt.
- Cẩm nang có nội dung sâu, tìm kiếm, filter và chapter reader.
- Menu, FAQ và Chatbot có Escape/focus cơ bản; reduced motion đã được tôn trọng.
- Bundle đầu nhỏ và API/Receiver được cách ly đúng business rule.

## 3. Các vấn đề UX cần ưu tiên

### P0 — Nên sửa trước khi production

1. **Rút gọn điều hướng chính**  
   Từ 7 mục xuống 4 mục: `Tổng quan`, `Cẩm nang`, `Kết nối`, `Tải Windows`. “Câu chuyện”, “Các gói”, “FAQ” vẫn tồn tại nhưng không cần cạnh tranh trong header.

2. **Đổi luồng trang thành một đường dẫn rõ**  
   `Hiểu sản phẩm → 3 bước kết nối → chọn nhiệm vụ/game → xem trạng thái tải`. Ba story card lớn hiện tại nên nén thành một story strip hoặc một section chuyển cảnh.

3. **Cẩm nang theo nhiệm vụ thay vì chỉ theo taxonomy**  
   Điểm vào đầu tiên nên là: `Kết nối lần đầu`, `Cài driver`, `Chỉnh theo game`, `Sửa lỗi nhanh`. Category kỹ thuật vẫn dùng ở cấp hai.

4. **Chatbot mobile thành bottom sheet**  
   Nút nổi hiện che nội dung trong viewport nhỏ. Mobile nên dùng nút tròn/nhãn ngắn và mở bottom sheet; desktop giữ panel phải. Khi panel mở cần `aria-modal`, focus trap, trả focus và không để background tiếp tục tab.

5. **Hoàn thiện semantics cho tab**  
   Showcase và filter đang dùng `role="tab"` nhưng chưa có roving `tabIndex`/ArrowLeft/ArrowRight/Home/End. Khi triển khai cần bổ sung hành vi này và test bằng bàn phím.

6. **Sửa ticker cho reduced motion và screen reader**  
   Clone marquee không nên được đọc hai lần. Khi reduced motion, chuyển thành static wrap/list thay vì dừng một hàng `max-content` đang bị cắt.

### P1 — Tăng tốc độ tìm thông tin

- Hiện số kết quả tìm kiếm, nút xóa query và gợi ý query phổ biến.
- Desktop: sticky chapter reader + mục lục trong chương. Mobile: chapter accordion hoặc trang/detail riêng để tránh cuộn ngược giữa card và reader.
- Deep link thật cho từng chương (`/guide/ets2-ats`, `/guide/drivers-vjoy`) để mỗi trang tự giải thích được khi người dùng vào thẳng.
- Trợ lý nhận chapter/game hiện tại làm context và hiển thị rõ “Gemini” hay “Cẩm nang local”.
- Nén “Các gói” thành teaser một hàng cho đến khi nghiệp vụ giá/quyền lợi được chốt.

### P2 — Hoàn thiện cảm giác thương hiệu

- Dùng motion cho chuyển trạng thái có ý nghĩa: đổi màn hình, chọn chapter, mở trợ lý; giảm hover nâng card hàng loạt.
- Thêm current-section indicator trong header thay vì nhiều animation nền.
- Dùng một hệ radius/elevation rõ: `12 / 20 / 32 px`, ba mức shadow; tránh mọi card đều có cùng trọng lượng.
- Giữ ảnh sản phẩm thật làm bằng chứng chính; chỉ dùng đồ họa trang trí khi không che thông tin.

## 4. Ba ảnh demo đã dựng từ tài nguyên thật

Các ảnh PNG tĩnh nằm tại `docs/website/ui-ux-image-demos/`. Chúng được render từ đúng copy hiện tại và các ảnh thật trong `apps/website/public/images/`; không dùng ảnh AI và không có web demo riêng.

| Ảnh | Nội dung nâng cấp | Tài nguyên thật được giữ |
|---|---|---|
| `01-homepage-desktop-upgrade.png` | Header rút còn 4 mục, Hero gọn hơn, đưa 3 bước kết nối lên ngay dưới Hero | `hero-controller.png`, headline/copy và trạng thái tải hiện tại |
| `02-homepage-mobile-upgrade.png` | CTA full-width, Showcase gọn, nút trợ lý rút thành biểu tượng nhỏ để không che nội dung | `hero-controller.png`, palette và navigation mobile hiện tại |
| `03-guide-desktop-upgrade.png` | Search + filter gọn, chapter list rõ, reader tập trung và trợ lý theo ngữ cảnh | `receiver-pc.png`, thông số ETS2/vJoy và release gate hiện tại |

**Khuyến nghị:** dùng bố cục homepage trong ảnh 01/02 làm hướng nâng cấp landing page và dùng ảnh 03 làm hướng nâng cấp Cẩm nang. Đây là mockup hình ảnh để duyệt, chưa phải thay đổi production.

## 5. Cấu trúc production đề xuất

```text
Landing
├─ Hero + 1 ảnh sản phẩm chính
├─ 3 bước kết nối
├─ Showcase 4 màn hình
├─ 4 lối vào Cẩm nang theo nhiệm vụ
├─ Một section kỹ thuật ngắn: XInput / vJoy / watchdog
├─ Trạng thái tải Windows
└─ FAQ rút gọn

Guide
├─ Search + game/task chips
├─ Chapter index
├─ Sticky reader desktop / detail mobile
└─ Trợ lý theo chapter context
```

## 6. Tiêu chí đo sau khi chọn hướng

- Trang landing mobile mục tiêu dưới khoảng 8.000 px trước khi mở chapter chi tiết.
- Hero có một primary action, một secondary action; không quá 4 mục header chính.
- Không thành phần fixed nào che CTA hoặc control tại 320/390 px.
- Tab dùng được bằng Arrow keys; dialog/bottom sheet giữ focus đúng.
- Target tối thiểu 24×24 CSS px theo WCAG 2.2; tiếp tục giữ mục tiêu nội bộ 44–48 px cho control chính.
- Giữ LCP ≤ 2,5 s, INP < 200 ms, CLS < 0,1 khi có dữ liệu production thực.
- Release `unverified` không bao giờ tạo direct-download anchor.

## 7. Nguồn tham khảo

- Outcrowd: https://www.outcrowd.io/
- WCAG 2.2 — Focus Appearance, Dragging Movements, Target Size: https://www.w3.org/TR/WCAG22/
- Google Search Central — Core Web Vitals: https://developers.google.com/search/docs/appearance/core-web-vitals

Các nguồn trên chỉ định hướng visual/accessibility/performance. Nội dung sản phẩm, thông số và trạng thái phát hành vẫn lấy từ source WheelReceiver hiện tại.
