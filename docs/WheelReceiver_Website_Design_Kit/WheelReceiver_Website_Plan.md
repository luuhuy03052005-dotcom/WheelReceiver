# Kế hoạch triển khai website WheelReceiver

Ngày 08/10/2026 · Công nghệ JavaScript + React · Landing page glassmorphism.

## 1. Quyết định thiết kế

Một trang, một mục tiêu chính: giúp người dùng tìm đúng bản phần mềm và biết cách bắt đầu. CTA của hero/header dẫn tới phần Tải xuống để người dùng thấy yêu cầu trước khi tải. Không đưa cấu hình kỹ thuật nội bộ như IPC/packet vào landing page.

Phong cách: nền tối xanh đen, điểm nhấn mint, panel kính có độ đậm đủ đọc, viền mảnh, bóng nhẹ; ảnh vô lăng lấy từ asset sản phẩm. Một hiệu ứng gradient tĩnh phía sau minh họa là đủ. Giao diện không phụ thuộc vào blur để có tương phản.

Nội dung đề xuất:

- H1: **Biến điện thoại thành tay lái.**
- Mô tả: **Điều khiển game đua xe trên PC qua mạng nội bộ. Vô lăng, bàn đạp và cần số trên giao diện cảm ứng của WheelReceiver.**
- CTA chính: **Xem bản tải xuống**.
- CTA phụ: **Cách kết nối**.
- Nhãn nền tảng: **Receiver trên Windows · Controller trên điện thoại**.
- Khi chưa chốt asset: **Chưa có bộ cài được xác minh cho website. Xem danh sách Releases để kiểm tra bản phát hành hiện có.**

Không tự thêm “miễn phí”, “open-source theo giấy phép X”, số lượt tải, đánh giá, game logos được chứng nhận hoặc “độ trễ 2ms”. Xác nhận giấy phép và kiểm thử rồi mới viết các thông tin này.

## 2. Các giai đoạn

Ước lượng **5–7 ngày làm việc cho một frontend developer**, sau khi có đủ nội dung và bộ cài được duyệt. Đây là ước lượng triển khai website, không bao gồm sửa WheelReceiver hoặc nghiệm thu driver/game.

| Bước | Thời gian | Việc làm | Đầu ra / điều kiện hoàn thành |
|---|---|---|---|
| 1. Chốt nội dung | 0.5–1 ngày | Đọc source/docs; chốt OS, asset, kênh release, giấy phép; viết content | Content sheet được duyệt; thông tin chưa xác nhận có owner và trạng thái |
| 2. Chốt bố cục | 0.5–1 ngày | Desktop/mobile; luồng CTA; trạng thái download; kiểm tra contrast | Wireframe + token + thứ tự nội dung; không chặn trên mobile |
| 3. Dựng React | 1–2 ngày | Vite; 7 section component; CSS responsive; menu/FAQ/anchors; pre-render | Build chạy, source dễ đọc, CSS fallback, không console error |
| 4. Gắn download thật | 0.5–1 ngày | Manifest; validator; verified/unverified/beta/stable; requirements và notes | Tải đúng asset trong test thủ công; metadata khớp release |
| 5. Nghiệm thu | 1 ngày | Mobile/browser/keyboard/screen reader; Playwright; performance; review copy | FR P0 đạt; lỗi blocking bằng 0; báo cáo có giới hạn |
| 6. Triển khai | 0.5 ngày | GitHub Pages/domain/HTTPS; base path; SEO; test sau deploy; rollback | URL production, asset hoạt động, link/checksum đối chiếu lại |

**Thứ tự phụ thuộc:** Bước 1 → 2 → 3 → 4 → 5 → 6. Có thể dựng UI trong lúc chủ sản phẩm hoàn tất asset; nút tải vẫn giữ unverified đến khi Bước 4 đủ dữ liệu.

## 3. Backlog ưu tiên

### P0 — cần trước launch

1. Các section và copy đúng sản phẩm.
2. Manifest bản tải; điều kiện bật CTA; nhãn beta; metadata/yêu cầu.
3. Responsive 320–1440px; keyboard/menu/FAQ; tương phản và reduced motion.
4. SEO cơ bản, ảnh không gây layout shift, fallback CSS, asset đúng base path.
5. Release validation, test hành vi chính, kiểm tra link thật.
6. Deploy tĩnh, ghi nhận commit, quy trình rollback.

### P1 — sau khi MVP dùng được

1. Lấy metadata Releases ở build-time; vẫn có cơ chế duyệt.
2. Hướng dẫn có ảnh chụp đúng phiên bản và trang troubleshooting riêng nếu nội dung dài.
3. Tiếng Anh khi có nhu cầu.
4. Đo hành vi tải theo chính sách dữ liệu đã chốt; khảo sát usability.

Không bổ sung thư viện state, animation, router hoặc backend chỉ để mở menu/FAQ.

## 4. Cách chia component

```jsx
function App() {
  return <>
    <Header />
    <main id="main-content">
      <Hero product={product} />
      <Features items={features} />
      <Setup steps={steps} />
      <Download release={release} />
      <FAQ items={faqs} />
    </main>
    <Footer links={links} />
  </>;
}
```

Header sở hữu state menu. FAQ dùng `details`. Download render theo dữ liệu, không tự fetch/đổi version trong component. CSS token tập trung trong một file, class theo section; tách module khi stylesheet thật sự lớn. Mỗi section khoảng một chức năng, có thể đọc riêng mà không phải lần theo một mạng lưới abstraction.

## 5. Quy trình dành cho AI code

Mỗi vòng: cung cấp phạm vi nhỏ → AI sửa → chạy kiểm tra → xem ảnh desktop/mobile → duyệt → chuyển bước. Nếu thất bại, sửa bước hiện tại. AI không được tự thay nội dung/tính năng để làm ảnh đẹp.

### Prompt 1 — khung trang

> Dùng JavaScript, React và Vite. Đọc SRS và Layout đi kèm. Chỉ tạo cấu trúc component, nội dung, semantic HTML và CSS token. Các section: Header, Hero, Features, Setup, Download, FAQ, Footer. Header dùng state menu cục bộ; FAQ dùng details/summary. Download mặc định unverified. Không tạo số liệu, phiên bản, URL bộ cài hoặc testimonial mẫu. Hoàn thành build và kiểm tra heading/link neo trước khi báo xong.

### Prompt 2 — giao diện glassmorphism

> Áp dụng token và bố cục trong Layout. Dùng nền tối, mint và panel kính có nền đủ đậm. Không blur toàn trang hoặc đặt gradient sáng sau body text. Có fallback không backdrop-filter và prefers-reduced-motion. Kiểm tra 320, 390, 768 và 1440px; không overflow ngang, CTA 48px, text thân bài 16px trở lên. Chụp ảnh desktop/mobile và ghi lại những chỗ khác bản phác thảo.

### Prompt 3 — luồng tải

> Triển khai release manifest và validator theo FR-05 đến FR-08, BR-01 đến BR-07. Chỉ bật link tải khi metadata đầy đủ, asset đúng repo và approvedForWebsite=true. Test unverified, metadata thiếu, URL sai repo, verified beta và verified stable. Không dùng GitHub latest để chọn beta; không nhận click là tải thành công. Không đổi source ZIP thành bộ cài. Trình bày metadata và yêu cầu cạnh CTA trên desktop lẫn mobile.

### Prompt 4 — nghiệm thu

> Chạy build, các test download, và browser smoke test cho anchors/menu/FAQ. Kiểm tra keyboard, focus, reflow 320px, reduced motion, không backdrop-filter và contrast sau composite glass. Ghi rõ browser/device, những gì thực sự đã chạy và phần chưa kiểm tra. Không tuyên bố đạt WCAG hoặc Core Web Vitals chỉ từ một công cụ tự động. Báo lỗi có bước tái hiện và ảnh, sửa lỗi blocking rồi kiểm tra lại phần ảnh hưởng.

### Prompt 5 — triển khai

> Khi nội dung và bản tải đã được duyệt, cấu hình static hosting theo domain/base path thật, pre-render nội dung React và metadata SEO. Kiểm tra deep anchor, asset URL, tải bộ cài và release notes sau deploy. Bàn giao source, lệnh build, manifest release, commit triển khai và cách rollback. Không ghi token trong bundle hoặc commit.

## 6. Cổng nghiệm thu

- **Thiết kế:** người mới hiểu sản phẩm; đọc được trên nền kính; hierarchy CTA rõ; desktop và mobile cùng nội dung quan trọng.
- **Chức năng:** mọi link hoạt động; menu/FAQ đúng; download chọn đúng asset; unknown không thành stable.
- **Nội dung:** version/OS/driver/license đúng; claim game/latency có bằng chứng; ảnh không giả vờ tính năng đã có.
- **Chất lượng:** build không lỗi, không asset 404/console error; keyboard và screen reader được kiểm tra; không tràn ngang; performance có số đo và giới hạn.
- **Triển khai:** domain/base path hoạt động; có commit khôi phục; link release thật tải được.

## 7. Bộ phác thảo bàn giao

`react-layout/` là bản phác thảo có thể chạy, giúp xem bố cục và cách chia component. Trạng thái download mặc định chưa xác minh; không phải website production hay chứng nhận accessibility. Ảnh vô lăng lấy từ source để dùng trong đề xuất; quyền phân phối ảnh cần được xác nhận trước launch.

SRS là nguồn yêu cầu; Layout là nguồn token/thứ tự; kế hoạch này là nguồn trình tự triển khai. Những thông tin phát hành đang trống cần điền bằng dữ liệu thật, không bằng suy đoán của AI.
