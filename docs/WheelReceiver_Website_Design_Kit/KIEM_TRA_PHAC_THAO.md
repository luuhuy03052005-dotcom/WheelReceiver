# Kiểm tra bộ phác thảo WheelReceiver

Ngày 08/10/2026. Đây là kiểm tra prototype website, không phải nghiệm thu lại phần mềm Receiver.

## Đã thực hiện

- Build Vite client + pre-render React: **PASS**. Nội dung chính có trong HTML build; asset dùng base path tương đối.
- `npm test`: **6/6 PASS**. Kiểm tra manifest chưa xác minh; beta/stable được duyệt; thiếu metadata/approval; URL sai; tag/file không khớp; source archive, size, CPU và checksum không hợp lệ.
- Browser headless Chromium 153 trên Linux: **12/12 kiểm tra PASS**. Không tràn ngang ở 320, 390, 768, 1440px; link neo tồn tại; menu mobile mở/đóng và Escape trả focus; CTA tới tiêu đề không bị header che; FAQ hoạt động bằng bàn phím; reduced motion; forced no-blur; skip link; không lỗi console/page/HTTP.
- Kiểm tra ảnh desktop và mobile: hero, features, setup, download/yêu cầu, FAQ và footer đều xuất hiện. Ảnh toàn trang được chụp với viewport cao để các layer kính được paint đầy đủ trong môi trường render phần mềm.
- JS client khoảng **74KB gzip**, dưới budget đề xuất 150KB. Đây là kích thước build, không phải kết quả Core Web Vitals.
- Bản HTML offline: **PASS**; ảnh được nhúng trong file, React hydrate không báo lỗi, menu mobile mở được. Dependency thực tế khóa trong lockfile: React 19.3.0, Vite 7.3.7; môi trường chạy Node 24.19.0.

## Giới hạn

- Chưa chạy trên iPhone/Android thật, Safari hoặc screen reader.
- Chưa đánh giá toàn bộ WCAG, zoom thực tế và các cặp contrast sau composite ở mọi trạng thái.
- Chưa đo hiệu năng ngoài môi trường thực tế, INP hoặc Lighthouse cho production.
- Prototype đang render trạng thái **unverified**. Các trường hợp beta/stable trong unit test là fixture tổng hợp; cần nghiệm thu UI bằng metadata thật sau này.
- Chưa xác minh URL/file bộ cài thực tế, OS/driver/license và khả năng cài/chạy WheelReceiver. Link Releases là điều hướng tới kho chính thức, không phải lời xác nhận release đã đủ điều kiện.

Bằng chứng chi tiết: `previews/layout-checks.json`. Source, tests và lockfile ở `react-layout/`. Điều kiện nghiệm thu đầy đủ ở SRS.
