# W01 — Nội dung và thiết kế

Ngày 09/12/2026. Bản triển khai local được người dùng cho phép; chưa deploy.

## Wireframe

```text
Desktop 1440
┌ Logo WheelReceiver ── Trải nghiệm / Kết nối / Các gói ── Thử 3D ┐
│ Nhãn sản phẩm             │ Phòng trưng bày 3D                  │
│ Biến điện thoại           │ Xe coupe trung tính + phone wheel  │
│ thành tay lái.            │ [ảnh trước click / canvas sau click]│
│ Mô tả + hai CTA           │ Nhãn mô phỏng + controls khi mở     │
├ Ba lợi ích ───────────────┴────────────────────────────────────┤
│ Kết nối: 01 cài Receiver → 02 ghép nối → 03 kiểm tra input      │
│ Gói: Dùng thử           Tháng                Năm               │
│ Tải Windows: chưa sẵn sàng     │ FAQ                           │
└ Footer: sản phẩm / hướng dẫn / nguồn phát hành ────────────────┘

Mobile 390 / reflow 320
Logo + Menu → H1 / mô tả → CTA → ảnh/demo → controls
→ 3 lợi ích xếp dọc → 3 bước → 3 gói xếp dọc → tải → FAQ → footer
```

## Nội dung và nguồn

- Hero: “Biến điện thoại thành tay lái.” Mô tả: “Vô lăng, bàn đạp và cần số trên màn hình cảm ứng. Kết nối điện thoại với PC Windows qua mạng nội bộ.”
- Lợi ích: điều khiển cảm ứng; AT/MT/MTC/H và bố cục; Receiver Windows với profile. Nguồn: packages/profiles/src/index.js, controller public/src, docs/BUSINESS_RULES.md.
- Kết nối: mở Receiver → QR/địa chỉ do Receiver thật cung cấp và pairing → kiểm tra tín hiệu/profile trước khi vào game. Không tạo PIN/QR trên website.
- Ba gói chỉ “Sắp ra mắt”; chưa có giá hoặc quyền lợi. Download luôn unverified trong dữ liệu production hiện tại.
- FAQ phân biệt profile với game kiểm chứng, USB tethering với raw USB, và yêu cầu driver. Không dùng claim latency, giấy phép, free, mã hóa hoặc token vĩnh viễn từ bản cũ.

## Token

Nền #101514, panel #18211e, border #35453f, text #f1f5ef, muted #b0bdb6, mint #b8f5d0, ink #14261d. Font system Segoe UI/Arial hỗ trợ tiếng Việt, không request font bên ngoài. Body 16–18 px; CTA 48 px; focus mint 3 px. Layout 1200 px; không blur lớn hoặc tự phát âm thanh.

## Tài nguyên tự tạo

Xe coupe không thương hiệu được tạo từ geometry Three.js bằng mã của project (model.js). Không tải model/texture bên thứ ba, không logo hãng. Ảnh xem trước sẽ được render từ chính scene này; ảnh dự phòng vector và logo cũng tự vẽ bằng SVG. Mọi asset này được tạo cho repo trong phiên triển khai, không nhập giấy phép tài nguyên bên ngoài và không suy ra giấy phép toàn project.

## Thông tin chưa xác minh

Bộ cài, OS tối thiểu, driver version, game/hardware acceptance chưa được xác minh trong website. Hiển thị “Chưa có bản tải được xác minh”; chỉ mô tả kiến trúc Windows/ViGEmBus/vJoy và hướng dẫn kiểm tra bản phát hành, không công bố cấu hình tối thiểu giả.
