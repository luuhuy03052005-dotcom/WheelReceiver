# ACCEPTANCE — Website WheelReceiver

Tiêu chí thực thi [PLAN.md](PLAN.md), liên kết bước tại [TASKS.md](TASKS.md). Plan đã duyệt ngày 09/12/2026; đã chạy nghiệm thu build, unit/API và trình duyệt Chromium/WebKit ngày 09/12/2026 trên môi trường preview cục bộ (`127.0.0.1:4177`). Các hạng mục chưa có môi trường chạy thật (Firefox, thiết bị di động thật, Core Web Vitals ngoài production, domain public) được ghi rõ **Not run**.

## Quy tắc ghi kết quả

- Mỗi AC-ID ghi pass / fail / not run, môi trường, thao tác/lệnh và bằng chứng.
- Mock hoặc emulation phải được ghi đúng tên. Browser test không chứng minh phần cứng/game thực hoạt động.
- Mục tiêu hiệu năng là ngưỡng cần đo, không phải lời khẳng định website đã đạt.
- Kiểm tra tài liệu/wireframe là bằng chứng thiết kế; chỉ runtime check mới chứng minh website đã hoạt động.
- Không mở tải chỉ vì fixture beta/stable đã pass test.
- Nhãn nghiệp vụ phải phân biệt “đã xác minh”, “được phép tải”, “đã kiểm thử” và “có hồ sơ điều khiển”; không thay chúng bằng từ marketing rộng hơn. WEB-11.

## Nội dung và giao diện

| ID | Tình huống kiểm tra | Kết quả bắt buộc |
|---|---|---|
| AC-01 | Đọc trang như người mới | Hiểu điện thoại điều khiển game trên PC Windows qua mạng nội bộ; một H1, tiếng Việt; không claim latency, giấy phép, tương thích hoặc driver chưa có căn cứ. |
| AC-02 | Xem ba gói | Đúng Dùng thử / Tháng / Năm, tất cả “Sắp ra mắt”; không giá, số ngày dùng thử, quyền lợi chưa chốt, nút mua/kích hoạt hoặc nhãn phổ biến giả. WEB-03. |
| AC-03 | Đối chiếu layout | Header Obsidian, Hero sáng chia hai cột, CTA chính Mở thư viện cẩm nang, phụ Xem bản tải Windows. Product Stage dùng ảnh thật. Khối iPhone/iPad và Kết nối 3 bước lần lượt nằm sau Hero. |
| AC-04 | Kiểm tra tài nguyên/nội dung sản phẩm | Ảnh có nguồn và quyền sử dụng; WebP chỉ là bản tối ưu từ PNG thật; không ảnh sinh AI, QR/PIN giả hoặc trạng thái kết nối giả; profile khác với game đã kiểm chứng; ghi USB tethering. |
| AC-05 | Màn hình 320/390/768/1440 px | Không tràn ngang; CTA, gói và yêu cầu Windows không bị che; text thân bài ≥16 px, vùng chạm mục tiêu 44–48 px; mobile không bị ép landscape. |
| AC-21 | Đợt nâng cấp Product Stage ngày 11/12/2026 | Giữ 4 tab sản phẩm; ảnh Controller dùng khung điện thoại CSS, Receiver dùng khung PC; tab hỗ trợ Arrow/Home/End; không thay API, release gate hoặc content schema. |
| AC-22 | Đợt nâng cấp Glassmorphism/Bento ngày 15/12/2026 | Header/Product Stage controls/Kết nối/Bento/Cẩm nang/Gói/Tải/FAQ/Chatbot dùng glass có nền đỡ và fallback đủ đặc; “Câu chuyện” là Bento bất đối xứng trên desktop, một cột trên mobile; không thêm màu ngoài palette, claim, testimonial, API hoặc hành vi nghiệp vụ mới. |
| AC-23 | Tách Cẩm nang và làm rõ iOS ngày 15/12/2026 | Trang chủ nêu rõ iPhone/iPad không cần App Store, có 4 bước thêm biểu tượng bằng Safari và 4 câu hỏi thường gặp. `/cam-nang/` có HTML pre-render với danh mục 10 chương, nội dung chương mặc định, 8 câu hỏi và nút mở trợ lý. Kiểm tra canonical và liên kết mở đúng chương. |

## Showcase ảnh sản phẩm (3D đã loại khỏi phạm vi)

| ID | Tình huống kiểm tra | Kết quả bắt buộc |
|---|---|---|
| AC-06 | Mở trang mới và kiểm tra network | Không tải Three.js/model/WebGL; ảnh Hero ưu tiên WebP responsive và có PNG fallback; kích thước ảnh được khai báo. |
| AC-07 | Chọn lần lượt 4 tab Hero | Ảnh, caption, badge và loại khung điện thoại/PC đổi đúng; không tự xoay carousel. |
| AC-08 | Chuột, touch và keyboard | Tab dùng được bằng click/tap và Arrow/Home/End; focus rõ; trang vẫn cuộn tự nhiên. |
| AC-09 | Chuyển tab lặp, đổi viewport và quay lại | `aria-selected`, tab focus và ảnh hoạt động vẫn nhất quán; không render panel trùng. |
| AC-10 | Trình duyệt không hỗ trợ WebP hoặc chặn nguồn WebP | PNG thật vẫn là fallback; alt text, navigation, nội dung và khu tải vẫn hoạt động. |
| AC-11 | Reduced motion, tab ẩn và cuộn khỏi Hero | Không có carousel/marquee tự chạy; không animation loop hoặc tài nguyên WebGL nền. |

## API, bản tải và an toàn

| ID | Tình huống kiểm tra | Kết quả bắt buộc |
|---|---|---|
| AC-12 | Đọc API plans/health; kiểm tra schema tại build/server/client | trial/monthly/year, coming_soon, price/trialDays null; không có account/payment/write API; health không lộ cấu hình nội bộ. |
| AC-13 | Bảng dữ liệu release bên dưới | Chỉ dữ liệu hợp lệ đã duyệt mới tạo direct-download anchor; beta ghi thử nghiệm, stable chỉ theo dữ liệu được duyệt. WEB-04/05. |
| AC-14 | Bấm tải hợp lệ bằng fixture; kiểm tra mobile; kiểm tra file thật khi mở tải | Không báo đã tải/cài thành công từ click; hiện OS/CPU, driver, version, channel, file, size, date, notes. Checksum chỉ dùng giá trị đã kiểm tra; không gọi checksum là chữ ký số. |
| AC-15 | Tắt JavaScript hoặc đọc HTML pre-render; ngắt API | Nội dung giới thiệu/gói vẫn đọc được từ HTML/snapshot; API lỗi không bật tải từ release snapshot cũ; không mất trang. |
| AC-18 | Rà diff, network và public payload | Không kết nối Gateway/bridge/Named Pipe; không lộ token/IP LAN/secret; không đổi protocol, watchdog, driver, updater, pairing hoặc root PWA routing; không analytics/cookie marketing thêm ngoài phạm vi. |

### Ma trận dữ liệu release cho AC-13

| Input | Direct download | Hiển thị |
|---|---|---|
| unverified hoặc chưa approval | Không | Chưa sẵn sàng/chưa xác minh |
| Thiếu version, channel, date, file, size, OS/CPU, driver requirements, notes hoặc approval | Không | Thông tin chưa đủ; không suy đoán |
| URL không HTTPS, sai host/path cho phép hoặc sai version/filename ghim | Không | Không có link tải trực tiếp |
| verified + approved beta + metadata đúng | Có trong test | Nhãn thử nghiệm và metadata đầy đủ |
| verified + approved stable + metadata đúng | Có trong test | Nhãn ổn định và metadata đầy đủ |
| API timeout/lỗi hoặc payload sai schema | Không | Giữ section, thông báo chưa lấy được thông tin |
| Source ZIP hoặc asset không đúng loại bộ cài được chọn | Không | Không thay source thành installer |

Giữ dữ liệu thử trong test, không đưa vào public JSON. Khi nguồn approval bị rút, cache policy phải cho phép ẩn link sau khi dữ liệu được làm mới; không giữ quyền tải vô hạn bằng snapshot cũ. URL hợp lệ về hình thức chưa chứng minh file đã nghiệm thu.

## Hiệu năng và khả năng truy cập

| ID | Tình huống kiểm tra | Kết quả và bằng chứng |
|---|---|---|
| AC-16 | Đo bản production, điều kiện mạng/thiết bị ghi rõ | Mục tiêu LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms; JS ban đầu nén khoảng ≤200 KB; ảnh Hero dùng WebP responsive và khai báo kích thước. Nếu không đo được chỉ số thì not run, không suy từ điểm Lighthouse. |
| AC-17 | Chromium/Firefox/WebKit; keyboard, screen reader smoke, reduced motion, tương phản | Menu/FAQ/anchor dùng được; menu đóng không để tab vào nội dung ẩn, Escape đóng và focus hợp lý; heading không bị header che; không keyboard trap; giảm animation trang trí; text thường mục tiêu 4.5:1, text lớn/UI 3:1. Không tuyên bố đạt WCAG chỉ từ kiểm tra tự động. |

Phải có ảnh ít nhất desktop 1440 px và mobile 390 px, cùng kết quả reflow 320 px. Ghi rõ thiết bị thật hay emulation. Bổ sung một Android hoặc iPhone thật trước khi tuyên bố đã kiểm chứng trên thiết bị đó; nếu chưa có, ghi giới hạn trong bàn giao.

## Triển khai và bàn giao

| ID | Tình huống kiểm tra | Kết quả bắt buộc |
|---|---|---|
| AC-19 | Preview/production thực tế | Website có project/domain riêng; HTML/assets/API cùng origin hoạt động qua cấu hình đã chọn; HTTPS/canonical/OG theo URL thật; không đổi routing PWA; kiểm tra link và 404. Chưa xác minh bộ cài vẫn được ra mắt với tải bị khóa. |
| AC-20 | Kiểm tra bàn giao | Có commands build/test/preview thật, commit/build triển khai, hướng dẫn config và rollback; log/ảnh/kết quả AC; ghi lỗi và not run; không gọi preview là production hoặc source inspection là runtime verification. |

## Cổng hoàn thành

1. W01–W05 hoàn thành chức năng theo các AC tương ứng.
2. W06 kiểm tra toàn bộ luồng nội dung/demo/API và tình huống lỗi; sửa lỗi blocking, không che giấu kiểm tra chưa chạy.
3. W07 kiểm tra môi trường thực và bàn giao. Domain/hosting, quyền tài nguyên phải được giải quyết trước production; không tự tạo tài nguyên có phí.
4. Không cần bản tải verified để ra mắt website. Mở tải là đợt sau, phải kiểm tra file thật và metadata trước.

## Nhật ký nghiệm thu

| AC-ID | Kết quả | Ngày/môi trường | Lệnh hoặc bước kiểm tra | Bằng chứng | Giới hạn/lỗi |
|---|---|---|---|---|---|
| AC-01..AC-05, AC-21 | Pass (Emulation) | 2026-12-11 · Win11 · Chromium 1248 & WebKit 2388 | `npm run test:browser` (`320/390/768/1440 px`, Product Stage, 3 gói, 8 FAQ, ảnh thật) | `6 passed`; `artifacts/website-ui-audit/v5-desktop-hero-1440.png`, `v5-mobile-390.png` + `public/images/SOURCES.md` | Chỉ chạy viewport emulation, chưa thử trên điện thoại vật lý |
| AC-06..AC-11 | Pass (Showcase ảnh thật) | 2026-12-11 · Chromium 1248 & WebKit 2388 | Kiểm tra 0 request `three`, WebP responsive + PNG fallback, 4 tab Hero, ArrowRight, Cẩm nang và Chatbot | `acceptance.spec.js` (`6 passed`) + `v5-desktop-guide-1440.png`, `v5-chatbot-open-1440.png` | Không còn 3D/WebGL; fallback ảnh mạng bị chặn hoàn toàn chưa kiểm tra thủ công |
| AC-12, AC-13, AC-18 | Pass | 2026-12-15 · Node v24.11.1 | `npm test` | `5 passed` (Cẩm nang/FAQ, Gemini + fallback, release matrix, isolation và hồi quy dev middleware không chặn Vite `/`) | Bản v1.0.11 hiện `verified` và `approvedForWebsite`; API lỗi hoặc metadata không hợp lệ vẫn phải ẩn liên kết tải (`WEB-04`) |
| AC-14, AC-15 | Pass (Fixture & Route mock) | 2026-12-10 · Chromium 1248 & WebKit 2388 | Giả lập API lỗi (`route.abort`) và fixture stable hợp lệ (`route.fulfill`) | `acceptance.spec.js` (`6 passed`) | Dùng mock API route cho download; chưa test tải file thật trên R2 qua website |
| AC-16 | Pass (Gzip bundle) / Not run (CWV thật) | 2026-12-11 · Vite 7.3.8 build | `npm run build` | `index-DUyA7Hbs.js` = `92.1 KB gzip` theo build script (`<=200 KB`), CSS = `8.50 KB gzip`; WebP đầy đủ + 720px | LCP/CLS/INP thực địa trên production là **not run** |
| AC-17 | Partial Pass | 2026-12-11 · Chromium 1248 & WebKit 2388 | Mobile drawer Escape, Hero tab keyboard, Chatbot Escape & ARIA, focus outline, CSS `prefers-reduced-motion` | `acceptance.spec.js` (`6 passed`) | Firefox, screen reader thủ công và kiểm tra tương phản thủ công toàn trang là **not run** |
| AC-19, AC-20 | Pass (Preview cục bộ) / Not run (Production URL) | 2026-12-10 · Express preview | `node apps/website/server/index.js` + `unit-and-api.test.js` | `server` phục vụ SSR + `/api/plans` + `/api/releases/current` + `POST /api/guide-chat` cùng origin `127.0.0.1` | Chưa deploy hosting/domain production |
| AC-21..AC-23 | Pass (Preview cục bộ, viewport mô phỏng) | Windows · Chromium & WebKit | `npm run build`, `npm test` (5 pass), `npm run test:browser` (6 pass) | `/cam-nang/` mở đúng chương từ Hero, trợ lý bỏ bộ lọc khi mở chương, HTML pre-render có canonical riêng. Ảnh `v7-desktop-hero-1440.png`, `v7-mobile-390.png`, `v7-desktop-ios-steps.png`, `v7-desktop-bento.png`, `v7-desktop-guide-1440.png` trong `artifacts/website-ui-audit/`. | Thao tác Safari trên iPhone/iPad thật chưa chạy. Browser test dùng cẩm nang cục bộ cho trợ lý. |

