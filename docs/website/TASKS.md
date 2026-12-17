# TASKS — Website WheelReceiver

Plan đã duyệt ngày 09/12/2026. Người dùng đã yêu cầu triển khai website ngày 09/12/2026 (xóa `apps/website/` cũ trước khi dựng mới từ W01 → W07). Mục chưa kiểm chứng trên thiết bị thật / trình duyệt ngoài / domain production giữ trạng thái chưa tick và ghi rõ tại bảng bằng chứng.

Đọc [PLAN.md](PLAN.md), [ACCEPTANCE.md](ACCEPTANCE.md) và [AGENTS.md](../../AGENTS.md) trước khi bắt đầu. Chỉ thực thi sau khi người dùng yêu cầu triển khai.

## Cách sử dụng

- Thực hiện theo thứ tự W01 → W02 → W03 → W04 → W05 → W06 → W07.
- Đọc source và git status trước khi sửa; giữ các thay đổi có sẵn của người dùng.
- Đánh dấu checkbox chỉ sau khi đạt điều kiện hoàn thành và ghi bằng chứng. Không đánh dấu cả bước nếu vẫn còn điều kiện chưa kiểm chứng.
- Ghi trạng thái mỗi bước: chưa bắt đầu / đang làm / bị chặn / hoàn thành. Chỉ ghi “bị chặn” khi nêu được điều kiện còn thiếu và phần công việc bị ảnh hưởng.
- Test fixture không được dùng làm dữ liệu production. Không tự bật download, giá hoặc quyền lợi từ dữ liệu mẫu.
- Khi một quyết định thay đổi phạm vi hoặc hành vi đã duyệt, hỏi người dùng. Agent tự giải quyết chi tiết kỹ thuật thông thường trong phạm vi.
- Build thành công không thay thế kiểm tra UI, tương tác hay hiệu năng.
- Nếu cần sửa cấu hình workspace ở root khi triển khai, chỉ thêm phần cần cho website; không thay routing PWA, control path hoặc build Receiver.

## W01 — Nội dung, tài nguyên và wireframe

Phụ thuộc: có yêu cầu triển khai từ người dùng.

- [x] Rà nội dung source và thiết kế cũ; bỏ claim không có bằng chứng về latency, game, driver, giấy phép và telemetry.
- [x] Chuẩn bị nội dung tiếng Việt cho header, hero/demo, ba nhóm tính năng, cách kết nối, gói, tải, FAQ/footer.
- [x] Chốt wireframe và bố cục desktop/mobile với CTA “Trải nghiệm 3D” chính, “Xem bản tải Windows” phụ, kết hợp ảnh thật giao diện điện thoại & Receiver Windows.
- [x] Chọn token nền than (`#0c1012`), chữ trắng ngà (`#f3f6f4`), mint (`#00e58f`); font hỗ trợ tiếng Việt, trạng thái focus và reduced motion.
- [x] Tạo model xe procedural không logo trong `src/demo/carModel.js` và ảnh chụp thật sản phẩm trong `public/images/` kèm ghi nguồn tại `public/images/SOURCES.md`.
- [x] Ghi các thông tin chưa xác minh và trạng thái hiển thị tương ứng (`coming_soon`, `unverified`).

Hoàn thành khi: nội dung, wireframe và tài nguyên đủ để dựng prototype; AC-01, AC-02, AC-03, AC-04 có bằng chứng phù hợp giai đoạn. Không ghi UI runtime đã pass ở bước wireframe.

## W02 — Prototype demo để kiểm tra rủi ro

Phụ thuộc: W01.

- [x] Thử một model xe trung tính (`src/demo/carModel.js`) với điều khiển lái, ga/phanh và nút Đặt lại.
- [x] Kiểm tra hướng bánh trước, tự trả lái, tăng/giảm tốc quay và phanh ưu tiên khi cùng nhấn ga (`tests/unit-and-api.test.js`).
- [x] Thử pointer/touch/keyboard; kiểm tra điều khiển đồng thời (`tests/acceptance.spec.js`).
- [x] Thử loading/error, mất/lỗi tải chunk 3D và ảnh dự phòng (`tests/acceptance.spec.js`).
- [x] Đo kích thước gói 3D lazy (`DemoViewport-*.js`: `518.9 KB raw / 135.0 KB gzip`, không dùng texture ngoài).
- [ ] Đo FPS thực tế trên thiết bị điện thoại mục tiêu (`not run`).

Hoàn thành khi: có bằng chứng prototype đáp ứng AC-07, AC-08, AC-10, AC-16; biết rõ giới hạn trên thiết bị đã thử. Chưa coi prototype là website hoàn chỉnh.

## W03 — Khung website React và Tailwind

Phụ thuộc: W02.

- [x] Tạo workspace `apps/website` mới gồm `src`, `src/demo`, `server`, `data`, `public`, `tests` và script build.
- [x] Dựng các section theo PLAN; menu mobile, anchor, FAQ, skip link và focus.
- [x] Dựng giao diện và kiểm tra responsive 320/390/768/1440 px (`tests/acceptance.spec.js`).
- [x] Render nội dung/SEO trước khi tải demo bằng `scripts/build.mjs` (SSR pre-render vào `dist/index.html`); ảnh đặt kích thước `width/height`.
- [x] Dựng ba gói `coming_soon` không giá; tải phần mềm mặc định `unverified`.
- [x] Bổ sung lệnh `dev`, `build`, `preview`, `test`, `test:browser` trong `apps/website/package.json`.

Hoàn thành khi: AC-01 đến AC-06, AC-15, AC-17 được kiểm tra cho khung trang; không cần 3D để đọc nội dung.

## W04 — Tích hợp và hoàn thiện demo

Phụ thuộc: W03 và prototype W02.

- [x] Dynamic import `DemoViewport.jsx` (chỉ tải Three.js sau click CTA); không tải sớm trước tương tác.
- [x] Tích hợp ảnh xem trước → loading → ready / error + Retry tại chỗ.
- [x] Khóa click lặp (`loadingLockRef`) không tạo nhiều canvas hoặc tải trùng.
- [x] Hoàn thiện thanh trượt đánh lái, nút giữ Phanh/Ga, Đặt lại, pointer capture/cancel và bàn phím (`A/D`, `W/S`, phím mũi tên).
- [x] Neutralize khi blur/ẩn tab/mất tương tác; mở lại bắt đầu trung tính.
- [x] Dừng render ngoài viewport/tab ẩn; dispose geometry/material/renderer/listener khi đóng.
- [x] Không nối Gateway, bridge, game hoặc giả vờ có telemetry.

Hoàn thành khi: AC-06 đến AC-11 và AC-16 pass trong browser; các hạn chế thiết bị thật phải được ghi rõ.

## W05 — Node API, dữ liệu và điều kiện tải

Phụ thuộc: W04.

- [x] API đọc `/api/plans`, `/api/releases/current`, `/api/health`; không database/account/payment.
- [x] JSON schema thống nhất server/client (`src/release.js`); ba gói `trial`/`monthly`/`yearly` với `price`/`trialDays` null.
- [x] Snapshot nội dung tại build; API lỗi vẫn đọc trang nhưng không bật tải từ release snapshot cũ.
- [x] Manifest website riêng (`data/release.json`); xác thực nguồn HTTPS (R2 + GitHub), file/version ghim, metadata và approval.
- [x] Giữ dữ liệu production `unverified` đến khi bộ cài trên R2 được xác minh.
- [x] Viết test các trạng thái unverified, thiếu metadata, URL sai, beta/stable hợp lệ, API lỗi.
- [x] Không tái sử dụng Gateway làm public server; không lộ pairing token/IP LAN/secret.

Hoàn thành khi: AC-12, AC-13, AC-14, AC-18 pass; không yêu cầu bộ cài thật để hoàn thành trạng thái tải bị khóa.

## W06 — Nghiệm thu tích hợp

Phụ thuộc: W05.

- [x] Chạy build (`node apps/website/scripts/build.mjs`) và toàn bộ unit/API + Playwright test trên máy.
- [x] Chạy browser checks **Chromium 1248** và **WebKit 2388** trên desktop/mobile (`6/6 PASS`).
- [ ] Chạy kiểm tra trên **Firefox** và thiết bị điện thoại vật lý Android/iPhone (`not run` — không cài Firefox/chưa thử máy thật).
- [x] Kiểm tra bàn phím, touch/pointer, `prefers-reduced-motion` CSS, menu/FAQ, lọc Cẩm nang và lỗi API (`tests/acceptance.spec.js`).
- [x] Kiểm tra 0 request tải `three`/WebGL, trình chuyển 4 màn hình sản phẩm, bộ lọc tìm kiếm 10 chương Cẩm nang (theo từng game, vô-lăng, HUD, hộp số, bàn đạp, Xbox, driver, LAN/USB, sửa lỗi) và Chatbot `/api/guide-chat`.
- [x] Chụp ảnh kiểm chứng desktop 1440px, cẩm nang cài đặt, Chatbot đang mở và mobile 390px; đo dung lượng entry JS (`90.5 KB gzip`, CSS `6.94 KB gzip`).
- [ ] Đo chỉ số Core Web Vitals (`LCP/CLS/INP`) ngoài production (`not run`).
- [x] Đối chiếu `ACCEPTANCE.md`; giữ `root/vercel.json` và Receiver/Gateway không đổi vì website.

Hoàn thành khi: AC-01 đến AC-18 đã có bằng chứng; lỗi blocking đã sửa. Nếu không có thiết bị thật, ghi rõ giới hạn và không tuyên bố đã kiểm chứng trên máy đó. Không tự bỏ qua lỗi hiệu năng hoặc accessibility.

## W07 — Preview, production và bàn giao

Phụ thuộc: W06; domain/hosting và quyền dùng tài nguyên được chốt trước production.

- [x] Tạo preview Express (`apps/website/server/index.js`) phục vụ cả `dist/` pre-render, API `/api/*` và `POST /api/guide-chat` (Gemini API qua biến môi trường server `GEMINI_API_KEY` kèm fallback cục bộ `matchGuideQuery()`) trên cùng origin; không đổi `vercel.json` root của controller.
- [x] Hỗ trợ `PUBLIC_ORIGIN` chèn canonical/Open Graph; kiểm tra unit/Playwright qua preview cục bộ `http://127.0.0.1:4177`.
- [ ] Chốt domain & triển khai hosting production công khai (`not run` — hoãn chờ user chọn domain/nhà cung cấp, không tạo hạ tầng trả phí).
- [x] Ghi lại lệnh chạy (`build`, `preview`, `test`, `test:browser`), kết quả kiểm tra và các hạng mục chưa chạy trong tài liệu.

Hoàn thành khi: AC-19 và AC-20 đạt; không gọi preview là production. Khu tải vẫn khóa nếu chưa có bản xác minh.

## W08 — Nâng cấp UI theo Product Stage ảnh thật

Phụ thuộc: W07; được người dùng yêu cầu triển khai ngày 11/12/2026.

- [x] Chuyển Header sang Obsidian và giữ nguyên điều hướng/CTA/mobile drawer.
- [x] Dựng Hero hai cột theo mẫu đã chọn; CTA chính vẫn tới Cẩm nang, CTA phụ chỉ tới khu thông tin Windows.
- [x] Giữ bộ chuyển 4 màn hình; Controller dùng khung điện thoại CSS, Receiver dùng khung cửa sổ PC; hỗ trợ click và Arrow/Home/End.
- [x] Chỉ dùng bốn ảnh chụp thật đã ghi nguồn; tạo `.webp` và `-720.webp` từ PNG gốc, không dùng ảnh sinh AI.
- [x] Đưa “Kết nối trong 3 bước” ngay sau Hero và đồng bộ token/card/spacing trên trang.
- [x] Cập nhật Playwright để kiểm tra section order, WebP, 4 tab, keyboard, 320/390/768/1440 px và lưu ảnh trong `artifacts/website-ui-audit/`.
- [x] Build, unit/API và Playwright Chromium/WebKit pass; Firefox, screen reader thủ công, thiết bị thật và CWV production vẫn `not run`.

Hoàn thành khi: AC-21 pass cùng các hồi quy AC-01..AC-05, AC-12..AC-18; không thay API, release gate, Gateway/Receiver hoặc root PWA.

## W09 — Glassmorphism có kiểm soát và Bento business UI

Phụ thuộc: W08; được người dùng yêu cầu triển khai ngày 15/12/2026.

- [x] Chuẩn hóa token glass dùng Warm White/Obsidian/Mint, blur `10–18 px`, nền fallback đủ đặc và shadow nhẹ.
- [x] Giữ Hero hai cột/Product Stage ảnh thật; nâng header, CTA phụ, luồng kết nối và bảng tab thành lớp kính có tương phản rõ.
- [x] Chuyển “Câu chuyện trải nghiệm” thành Bento bất đối xứng dùng ba ảnh sản phẩm thật; mobile xếp một cột.
- [x] Đồng bộ bề mặt glass cho Kết nối, Cẩm nang 10 chương, Gói, Tải xuống, FAQ và Chatbot nhưng giữ vùng đọc dài đủ đặc.
- [x] Giữ nguyên business rule: ba gói “Sắp ra mắt”, release gate, nhãn “Đã xác minh / Được phép tải”, API và toàn bộ control path.
- [x] Giữ focus, vùng chạm, `prefers-reduced-motion`, WebP/PNG fallback và không thêm Three.js/WebGL.

Hoàn thành khi: AC-22 pass cùng hồi quy AC-01..AC-21; build, unit/API và Playwright Chromium/WebKit có bằng chứng mới. Firefox, thiết bị vật lý và CWV production vẫn ghi `not run` nếu chưa chạy.

## W10 — Tách Cẩm nang và làm rõ trải nghiệm iOS

Phụ thuộc: W09; được người dùng yêu cầu triển khai ngày 15/12/2026.

- [x] Landing page nhấn mạnh “iPhone/iPad không cần App Store” bằng ngôn ngữ phân biệt web app với ứng dụng native.
- [x] Thêm hướng dẫn 4 bước Safari → Chia sẻ → Thêm vào Màn hình chính → xác nhận Thêm; nội dung ngắn, touch target và reflow đúng.
- [x] Tách toàn bộ thư viện 10 chương sang `/cam-nang/`; pre-render HTML riêng, canonical riêng và Express phục vụ cùng origin.
- [x] Rút landing page còn 4 FAQ quan trọng; toàn bộ 8 FAQ và chatbot vẫn có trên trang Cẩm nang.
- [x] CTA/đường dẫn từ Hero, Bento, header, footer và Chatbot chuyển đúng giữa trang tổng quan và Cẩm nang.
- [x] Không thay API, release gate, dữ liệu guide, Gateway/Receiver hoặc root Controller PWA.

Hoàn thành khi: AC-23 pass cùng hồi quy AC-01..AC-22; `/` và `/cam-nang/` đều có SSR HTML, browser navigation, keyboard và responsive evidence.

## Bằng chứng thực thi

| Trường | Nội dung cần ghi |
|---|---|
| Bước và trạng thái | W01–W05: Hoàn thành; W06: Chromium + WebKit + API/Schema hoàn thành; W07: preview cục bộ hoàn thành; W08: UI Product Stage hoàn thành; W09: Glassmorphism/Bento business UI hoàn thành; W10: iOS clarity + trang Cẩm nang riêng hoàn thành. Firefox, điện thoại thật và production vẫn `not run`. |
| Phạm vi thay đổi | Header glass Obsidian; Hero hai cột với 4 ảnh thật; iOS 4 bước; Bento story; `/cam-nang/` riêng; glass surface có nền đỡ cho Kết nối/Gói/Tải/FAQ/Chatbot; token/spacing/accessibility đồng bộ. Không thay content schema, API, release gate, Receiver/Gateway hoặc PWA root. |
| Kiểm tra | 1) `npm test`<br>2) `npm run build`<br>3) `npm run test:browser` trong `apps/website` (Windows, Node v24.11.1, Chromium 1248 & WebKit 2388, ngày 2026-12-11) |
| Kết quả | Build PASS (`index-DUyA7Hbs.js` = `92.1 KB gzip` theo build script, CSS = `8.50 KB gzip`, 0 Three.js); Unit/API **5/5 PASS** (gồm hồi quy thứ tự middleware dev); Playwright **6/6 PASS** gồm responsive 320/390/768/1440, WebP + PNG fallback, thứ tự Hero → Kết nối, 4 tab Hero + keyboard, Cẩm nang, Chatbot và release fixture. |
| Bằng chứng | `artifacts/website-ui-audit/v5-desktop-hero-1440.png`, `v5-mobile-390.png`, `v5-desktop-guide-1440.png`, `v5-chatbot-open-1440.png`; `public/images/SOURCES.md`. |
| Còn lại | 1) Firefox & điện thoại Android/iPhone vật lý (`not run`); 2) Đo LCP/CLS/INP thực địa trên production (`not run`); 3) Domain/hosting production (`not run`). Ngày 2026-12-15: Đã cập nhật `data/release.json` và tải trực tiếp bộ cài `v1.0.11` lên R2 (`f3ca701b...`, `141,383,885 bytes`). |

## Đợt mở tải sau ra mắt

Đã cập nhật manifest `apps/website/data/release.json` cho phiên bản `v1.0.11` ngày 2026-12-15 với kích thước và SHA-256 thực tế từ bộ cài `dist/LAN Racing Wheel Receiver Setup 1.0.11.exe` và tải đủ 4 tệp lên bucket Cloudflare R2.

