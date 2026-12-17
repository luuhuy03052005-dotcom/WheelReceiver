# Bố cục và hệ thống UI — WheelReceiver

Phác thảo đề xuất, 08/10/2026. Phong cách glassmorphism tối, mint accent. Các ảnh trong `previews/` minh họa cùng một trang responsive, không phải screenshot của ứng dụng Receiver.

## 1. Thứ tự và phân bố

| Khối | Desktop | Mobile | Vai trò |
|---|---|---|---|
| Header | Brand trái, nav giữa/phải, CTA phải | Brand + nút menu; menu mở inline | Tìm đường và đi tới tải |
| Hero | Text khoảng 55%, minh họa khoảng 45% | Text → CTA → minh họa | Hiểu sản phẩm trước khi thao tác |
| Features | Ba khối cùng chiều cao | Ba khối xếp dọc | Giải thích ba giá trị ngắn gọn |
| Setup | Ba bước ngang, số thứ tự rõ | Xếp dọc | Nói rõ PC và điện thoại phải kết nối thế nào |
| Download | Bản tải trái, yêu cầu phải, trong một panel nổi bật | Nội dung/yêu cầu giữ đủ trước hành động tải thật | Quyết định tải có thông tin |
| FAQ | Heading trái, câu hỏi phải hoặc full width | Full width | Giải quyết băn khoăn trước cài |
| Footer | Brand + source/Releases/Issues | Wrap/xếp dọc | Nguồn đáng tin và hỗ trợ |

Container desktop tối đa 1160px; lề ngang 24–32px. Mobile lề 20px, xuống 16px ở 320px. Khoảng cách giữa section 80–96px desktop, 56px mobile. Header cao khoảng 76px desktop; khi mobile mở menu cho chiều cao tự nhiên.

Không cố đưa toàn bộ trang vào một màn hình. Fold đầu ưu tiên H1, mô tả, CTA, dấu hiệu nền tảng và minh họa sản phẩm. Nội dung yêu cầu/tải nằm sau phần giải thích nhưng có thể tới trực tiếp bằng CTA.

## 2. Token đề xuất

| Token | Giá trị gợi ý | Công dụng |
|---|---|---|
| background | `#080D15` | Nền toàn trang |
| surface | `#121C29` | Panel đặc / fallback |
| glass | `rgba(18,28,41,.84)` | Panel kính; không dùng độ trong suốt thấp cho đoạn dài |
| text | `#F2F6FA` | Chữ chính |
| muted | `#B1BDCD` | Mô tả/metadata |
| accent | `#8FEFCB` | CTA, dấu hiệu nhận diện |
| on-accent | `#09271C` | Chữ trên CTA mint |
| border | `rgba(218,237,255,.16)` | Viền trang trí, không dùng làm focus duy nhất |
| focus | `#D0FFF0` | Outline tương phản rõ |
| radius-card | `24px` | Khối lớn |
| radius-control | `12px` | Nút và link CTA |
| blur | `14–18px` | Một số panel; không lồng nhiều lớp blur |

Các cặp màu là đề xuất, phải đo cả trạng thái hover/focus/disabled và nền glass tổng hợp. Viền trang trí mờ không thay cho ranh giới cần nhận biết hoặc focus indicator.

## 3. Chữ và khoảng cách

- H1: khoảng 60–68px desktop, 38–44px mobile; weight 700; line-height 1.06–1.12.
- H2: 36–40px desktop, 28–32px mobile. H3: 20–22px.
- Body: 16–18px, line-height 1.55–1.7. Label nhỏ: 13–14px; không dùng cho hướng dẫn quan trọng.
- Một font sans rõ dấu tiếng Việt. Prototype dùng system font để mở offline; nếu chọn font riêng, self-host và kiểm tra subset/weight phù hợp.
- Spacing theo bội số 4/8: 8, 12, 16, 24, 32, 48, 64, 80. Không ép đều khoảng cách nếu nội dung có hierarchy khác.
- CTA chính mint đặc, CTA phụ nền panel/viền; mỗi khối chỉ một hành động chính. Label cụ thể “Xem bản tải xuống”, không chỉ “Bắt đầu”.

## 4. Glassmorphism có kiểm soát

Gradient mint/xanh tĩnh phía sau khu minh họa và một điểm nền ở khu tải. Chữ đặt trên panel có nền tối đủ đậm. Ảnh vô lăng giữ tỉ lệ, không quay/nhấp nháy. Không thêm một dashboard telemetry tưởng tượng hoặc con số ms chưa đo.

```css
.glass {
  background: #121c29;
  border: 1px solid rgba(218,237,255,.16);
  border-radius: 24px;
}
@supports (backdrop-filter: blur(1px)) {
  .glass {
    background: rgba(18,28,41,.84);
    backdrop-filter: blur(16px);
  }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; }
}
```

Không áp dụng backdrop-filter lên cả body hoặc mọi phần tử con. CSS filter không hỗ trợ không được làm mất nội dung.

## 5. Hành vi và trạng thái

| Thành phần | Hành vi |
|---|---|
| Header CTA | Đi tới `#download`; không bỏ qua yêu cầu |
| Mobile menu | `button` có aria-controls/expanded; menu inline; Escape/nhấn link đóng |
| FAQ | `details/summary` native; tiêu đề ngắn, nội dung không bị cắt |
| Link tải unavailable | Không tạo anchor tới file; trạng thái bằng text và link Releases dự phòng |
| Link tải verified | Có OS/CPU/version/kênh trước khi bấm; beta ghi rõ |
| Hover/focus | Tăng nền/viền nhẹ; outline riêng; không di chuyển layout |
| Anchor target | `scroll-margin-top` phù hợp header; kiểm tra cả menu mobile |

Nếu thêm sticky download bar về sau, nó phải không che nội dung/focus và giữ đủ metadata quan trọng. MVP không cần sticky CTA ở mobile.

## 6. Checklist đánh giá phác thảo

- Nhìn 5 giây có hiểu giá trị và nền tảng không?
- Bấm CTA chính có thấy yêu cầu trước link file không?
- Tất cả các trạng thái tải có thiết kế và câu chữ tương ứng không?
- Ở 320px có tràn ngang hoặc mất metadata không?
- Tab có nhìn thấy focus, dùng được menu và FAQ không?
- Bỏ blur và bật reduced motion còn đọc/thao tác được không?
- Có chi tiết nào trông như dữ liệu/tính năng thật nhưng chỉ là minh họa không?
- Link hỗ trợ, code và release có nguồn chính thức không?

Ảnh desktop/mobile và bộ React đi kèm là điểm khởi đầu để duyệt bố cục. Các bản verified beta/stable cần được kiểm tra khi dữ liệu thật được điền, không chỉ đánh giá trạng thái unverified đang minh họa.
