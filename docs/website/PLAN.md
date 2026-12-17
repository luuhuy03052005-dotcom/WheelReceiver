# PLAN — Website WheelReceiver

Website giúp người dùng mới hiểu WheelReceiver, xem trực tiếp ảnh chụp giao diện Controller/Receiver và biết cách bắt đầu với Receiver trên Windows. Bản đầu ưu tiên đơn giản, dễ dùng và mượt trên desktop lẫn điện thoại.

Người dùng đã duyệt toàn bộ plan ngày 09/12/2026 và yêu cầu triển khai đợt nâng cấp UI ngày 11/12/2026. Các mục được ghi rõ chưa chốt hoặc hoãn vẫn giữ trạng thái đó; production hosting và mở tải xuống chưa được phép suy diễn từ yêu cầu UI.

# 1. Phạm vi đã chốt (Cập nhật ngày 09/12/2026: Bỏ mô phỏng 3D, nâng cấp UI/UX kiểu Bento hiện đại & bổ sung Thư viện Cẩm nang)

- Công nghệ: ReactJS, Node.js và Tailwind CSS (bỏ hoàn toàn Three.js / WebGL 3D theo yêu cầu người dùng).

- Lần đầu ra mắt landing page giới thiệu sản phẩm, trình chuyển xem trước giao diện thực tế (Bento Showcase), **trang Cẩm nang riêng** tại `/cam-nang/` với đầy đủ cài đặt & mẹo xử lý lỗi, và cổng phát hành chỉ đọc; chưa bán gói, chưa triển khai thanh toán hoặc kích hoạt quyền sử dụng.

- Phong cách sáng tối giản **đúng 3 màu chủ đạo** theo mẫu người dùng chọn: Header Obsidian, Hero sáng chia hai cột, product stage Mint dùng ảnh chụp thật. Màu dùng nền trắng kem (`#FAF9F6` / `#FFFFFF`), chữ đen mực (`#0E1015`) và một màu nhấn Mint (`#00B86B` / `#00E58F`).

- Đợt nâng cấp ngày 15/12/2026 dùng **glassmorphism có kiểm soát**: lớp kính chỉ đặt trên nền Warm White/Mint đủ đặc để giữ tương phản, blur `10–18 px`, viền sáng mảnh và bóng đổ nhẹ. Không biến toàn trang thành kính trong suốt, không thêm màu ngoài palette, không dùng glass cho nội dung dài nếu làm giảm khả năng đọc.

- **Chatbot tư vấn từng game**: Nút Trợ lý nổi ở góc phải dưới, hỗ trợ kết nối Gemini (`GEMINI_API_KEY` chỉ cấu hình ở backend Express `POST /api/guide-chat`, không lộ key ra trình duyệt) kèm tự động dự phòng kho kiến thức xác thực cục bộ khi không có key hoặc mất mạng.

- **Thư viện Cẩm nang & Hỏi đáp mở rộng**: Đầy đủ hướng dẫn từng game (`ETS2`, `ATS`, `Forza Horizon/Motorsport`, `BeamNG.drive`, `Assetto Corsa/ACC`, `F1/Dirt`), toàn bộ cài đặt vô-lăng, bàn đạp, hộp số, bố cục HUD, driver và lưu ý *"điều chỉnh cả cài đặt trên game và trên Receiver tùy theo sở thích để đạt trải nghiệm mượt mà nhất"*.

- CTA chính “Mở thư viện cẩm nang”; CTA phụ “Xem bản tải Windows”.

- Landing page phải làm rõ trên iPhone/iPad: không cần tải ứng dụng điều khiển riêng từ App Store; mở địa chỉ Receiver bằng Safari và có thể dùng “Thêm vào Màn hình chính”. Hướng dẫn 4 bước đặt ngay sau Hero, ngắn gọn và không gọi biểu tượng web app là một bản cài native.

- Ba thẻ Dùng thử / Tháng / Năm đều ghi “Sắp ra mắt”. Chưa công bố giá, thời gian dùng thử hoặc quyền lợi cụ thể.

- Website có thể ra mắt trước bộ cài. Chỉ bật tải trực tiếp sau khi bộ cài và thông tin phát hành được xác minh.

# 2. Bố cục và luồng người dùng

Đề xuất một trang tiếng Việt, cuộn tự nhiên theo thứ tự sau. Giữ trình xem giao diện và cẩm nang làm trọng tâm để người mới hiểu ngay cách dùng từ điện thoại tới game PC.

| Khu vực | Nội dung và hành động |
|---|---|
| Header | Logo/tên WheelReceiver; liên kết Tổng quan, Cẩm nang, Cách kết nối, Các gói, Tải xuống, FAQ; CTA tới Cẩm nang. Mobile dùng menu gọn. |
| Hero + Product Stage | Một H1 “Biến điện thoại thành tay lái.”; mô tả điện thoại + PC Windows + mạng nội bộ; CTA chính tới Cẩm nang, CTA phụ tới thông tin Windows; trình chuyển 4 ảnh chụp sản phẩm thật trong khung thiết bị CSS. |
| iPhone/iPad | Đặt ngay sau Hero. Mở địa chỉ Receiver bằng Safari, mở Chia sẻ, chọn Thêm vào Màn hình chính rồi xác nhận. Bật “Mở dưới dạng ứng dụng web” nếu Safari hiển thị tùy chọn. |
| Cách kết nối | Đặt sau hướng dẫn iPhone/iPad. Mở Receiver → kết nối điện thoại qua Wi‑Fi/USB tethering → kiểm tra tín hiệu rồi vào game. Không tạo QR/PIN hoặc trạng thái kết nối giả. |
| Điểm nổi bật (Bento Grid) | Ba nhóm bất đối xứng: vô lăng & 3 kiểu lái Xbox; hộp số AT/MT/H-pattern & tùy biến HUD; Receiver Windows (ViGEmBus/vJoy & Auto-profile). |
| Trang Cẩm nang (`/cam-nang/`) | Tài liệu tra cứu riêng có tìm kiếm & lọc nhóm: Kết nối LAN/USB tethering, Driver ViGEm/vJoy, Đồng bộ 1:1, 3 kiểu lái Xbox, Hộp số & HUD, tự nhận diện game và sửa lỗi. |
| Các gói | Ba thẻ cùng mức nhấn, nhãn “Sắp ra mắt”. Một dòng chung: giá và điều kiện sẽ công bố khi mở bán. |
| Tải xuống | Yêu cầu Windows/driver và trạng thái bản tải. Khi chưa được xác minh: thông báo rõ, không có nút tải giả. |
| FAQ + footer | Nền tảng, LAN/USB tethering, driver, game/profile, trạng thái các gói; liên kết nhanh. |

**Desktop:** Hero chia nội dung bên trái và product stage bên phải; ảnh Controller ở khung điện thoại, ảnh Receiver ở khung cửa sổ PC. **Mobile:** nội dung và CTA trước, ảnh đang chọn sau; tab 4 màn hình xếp 2 cột. Website không ép điện thoại xoay ngang như PWA điều khiển.

Luồng chính: mở trang → hiểu ngay iOS không cần App Store → xem ảnh sản phẩm thật → xem 4 bước thêm vào Màn hình chính và quy trình kết nối → mở trang Cẩm nang khi cần chi tiết → xem trạng thái tải. Người đã biết sản phẩm có thể đi thẳng đến khu tải.

Khi tải chưa sẵn sàng, trang chỉ giải thích trạng thái. Đề xuất không thêm form chờ, popup marketing hoặc bộ đếm lượt tải trong bản đầu.

# 3. Thiết kế giao diện đề xuất

| Thành phần | Quy ước |
|---|---|
| Nền | Header/Footer Obsidian; Hero, Kết nối và nội dung dùng trắng kem/trắng sáng với lớp Mint nhạt có kiểm soát; glass surface có nền đỡ đủ đặc, không đặt chữ trực tiếp lên vùng nhiễu. |
| Chữ | Đen mực (`#0E1015`) cho tiêu đề/nội dung chính; xám trung tính `#475569` cho mô tả phụ; tương phản dễ đọc. |
| Màu nhấn duy nhất | Xanh ngọc Mint (`#00B86B` trên nền sáng · `#00E58F` trên nền tối) + tint Mint nhạt (`#ECFDF5`). |
| Bố cục & mật độ chữ | Kể chuyện ngắn gọn theo từng cảnh trực quan; cẩm nang 10 chương chia 2 cột đọc gọn 1 mục/lần; Chatbot nổi hỗ trợ hỏi theo từng game. |
| Chuyển động | Reveal, hover card và mở/đóng Chatbot nhẹ; không tự chạy carousel/marquee; tôn trọng `prefers-reduced-motion`. |
| Khả năng sử dụng | Body tối thiểu 16 px; vùng chạm khoảng 44–48 px; focus rõ; Chatbot/FAQ/Cẩm nang hỗ trợ bàn phím. |
| Glassmorphism | Dùng cho header, Product Stage controls, thẻ kết nối/Bento, Cẩm nang, trạng thái gói/tải và Chatbot; opacity/blur có fallback nền đặc, không dùng độ trong suốt để biểu thị trạng thái nghiệp vụ. |

Màu cụ thể và mức tương phản được kiểm tra trên giao diện thật. Người bật reduced motion vẫn dùng được toàn bộ nội dung và bộ chuyển ảnh; các chuyển động trang trí không cần thiết bị tắt.

# 4. Thư viện Cẩm nang & Mẹo cài đặt (`/cam-nang/`)

Thay cho mô phỏng 3D, website cung cấp thư viện tra cứu tương tác toàn diện trực tiếp trong trang (render sẵn trong HTML để đọc được ngay cả khi tắt JS) bao gồm:

- **Tìm kiếm & lọc chuyên mục**: `Tất cả`, `Kết nối & Mạng`, `Driver ViGEm & vJoy`, `Cảm giác lái 1:1`, `3 chế độ lái Xbox`, `Hộp số & Tùy biến HUD`, `Sửa lỗi nhanh`.
- **Bảng thông số chính xác đối chiếu mã nguồn**: Góc quay `90°–1080°`, Deadzone vô-lăng `0%`, Độ nhạy `1.0`, Trả lái `100–1200 ms`, Ngưỡng nút côn `10%–90%`, Độ mượt nút Trái/Phải `0–400 ms` (mặc định `120 ms`), Tần số `60/120 Hz`, cấu hình vJoy `4 trục (X, Y, Z, Rx) · 70 nút`, watchdog `150 ms`.
- **Mẹo & xử lý lỗi thực tế**: Đồng bộ 1:1 trong ETS2/Forza/BeamNG (`Deadzone = 0`, `Non-linearity = 0`), xử lý vJoy pedal giữ 50%, chạy USB tethering ưu tiên adapter điện thoại, tách riêng bố cục `Xbox` và `vJoy`, hiểu cơ chế tự ngưng an toàn khi Alt-Tab.

# 5. Kiến trúc kỹ thuật đề xuất

| Chức năng | Kỹ thuật | Mục đích |
|---|---|---|
| Trang và nội dung | React + Vite, pre-render | Nội dung/SEO có sẵn trước khi JavaScript hydrate. |
| Responsive và token | Tailwind + CSS variables | Màu, khoảng cách, focus và breakpoint nhất quán. |
| Trình xem sản phẩm | React state + `<picture>` WebP/PNG + khung thiết bị CSS | Chuyển 4 ảnh thật, tối ưu tải và không tạo nội dung sản phẩm giả. |
| Dữ liệu công khai | Node.js + Express | Cung cấp thông tin gói và bản phát hành đã duyệt. |
| Lưu dữ liệu bản đầu | JSON trong repo | Không cần tài khoản, database hoặc CMS. |
| Kiểm thử | Test logic + browser test | Kiểm tra API/release, Product Stage, keyboard và mobile. |

Workspace riêng `apps/website/` gồm `src/`, `server/`, `data/`, `public/`, `tests`. Tách section theo trách nhiệm; state menu, FAQ, Chatbot và trình chuyển ảnh đặt gần component sử dụng. Không cần global store.

Luồng dữ liệu: trình duyệt nhận HTML/CSS/JS, ảnh tĩnh và dữ liệu công khai → tab Hero chỉ đổi ảnh cục bộ → API Node phục vụ plans/release/guide-chat. Không có luồng điều khiển xe qua website công khai.

Không dùng `createGatewayServer()` làm server public: Gateway hiện có pairing, WebSocket điều khiển và API layout. Website không truy cập token pairing, IP LAN, Named Pipe hoặc bridge. Cấu hình triển khai website riêng; giữ root `vercel.json` của PWA hiện tại.

## API và dữ liệu

| API đề xuất | Dữ liệu | Khi lỗi |
|---|---|---|
| GET /api/plans | Ba ID trial/monthly/year, tên, status coming_soon; price và trialDays để null | Dùng snapshot cùng schema được kiểm tra khi build. |
| GET /api/releases/current | status, version, channel, metadata asset, requirements, approval, notes | Giữ section tải; không bật direct download từ snapshot cũ. |
| GET /api/health | Trạng thái phục vụ API | Không trả cấu hình nội bộ hoặc secret. |
| POST /api/guide-chat | `{ message, gameHint }` → Gọi Gemini API qua `process.env.GEMINI_API_KEY` kèm system prompt cẩm nang xác thực | Tự động dự phòng bộ tra cứu `chatbotEngine` cục bộ (không lỗi trang) |

Bản đầu chỉ có API đọc, không có endpoint mua gói hoặc kích hoạt. Cả server và client kiểm tra schema; build phải phát hiện dữ liệu thiếu hoặc sai. Snapshot phục vụ nội dung thông thường, còn quyền bật nút tải cần dữ liệu release hợp lệ hiện tại. Chính sách cache release phải cho phép rút link khi cần.

## Tái sử dụng source hiện tại

Bản React ở `docs/WheelReceiver_Website_Design_Kit/react-layout/` cung cấp cách chia section, pre-render và validator/test download tham khảo. Không sao chép nguyên nội dung marketing cũ.

Validator cũ chỉ nhận GitHub, còn desktop sử dụng Cloudflare R2. Manifest updater hiện tại không đủ metadata và approval để bật tải website. Đề xuất manifest website riêng, tái sử dụng đúng artifact phát hành với HTTPS host/path cho phép và tên file/version được ghim.

# 6. Business rule cho website

| ID mới | Quy tắc và cách kiểm chứng |
|---|---|
| WEB-01 | Hero chỉ dùng ảnh chụp sản phẩm thật đã ghi nguồn; không tạo kết nối điều khiển thật và không có request tới Gateway/bridge. |
| WEB-02 | Không yêu cầu đăng nhập để xem trang, ảnh sản phẩm hoặc Cẩm nang. |
| WEB-03 | Ba gói luôn coming_soon trong bản đầu; không giá 0đ giả, không mua ngay, không kích hoạt dùng thử, không tự ghi “phổ biến nhất”. |
| WEB-04 | Chỉ bật tải khi bản phát hành được duyệt, metadata hợp lệ và URL thuộc nguồn cho phép. Metadata thiếu, API lỗi hoặc unverified đều không có direct-download link. |
| WEB-05 | Metadata bản tải gồm phiên bản, kênh beta/stable, ngày, file, dung lượng, OS/CPU, driver, release notes và dấu xác nhận. Checksum chỉ hiện khi đã kiểm tra; checksum không chứng minh bộ cài được ký số. |
| WEB-06 | Click link không được báo là đã tải/cài thành công. Mobile luôn nhìn thấy đây là bộ cài Windows. |
| WEB-07 | Có profile không đồng nghĩa đã kiểm chứng mọi game. USB phải ghi USB tethering; không quảng cáo raw USB, telemetry, độ trễ hay giấy phép chưa xác minh. |
| WEB-08 | Các invariant Receiver như pairing, một chủ điều khiển, neutral start, watchdog C# 150 ms và giới hạn protocol được giữ nguyên; website không chỉnh control path. |
| WEB-09 | Dữ liệu công khai không chứa token, secret, địa chỉ nội bộ hoặc thông tin người dùng. Không thêm analytics/cookie marketing khi chưa có yêu cầu. |
| WEB-10 | Ảnh tối ưu lỗi vẫn có PNG fallback; lỗi ảnh không làm mất nội dung, điều hướng hoặc trạng thái tải phần mềm. |
| WEB-11 | Thuật ngữ trạng thái phải bám bằng chứng: “đã xác minh” chỉ dùng khi dữ liệu và tệp đã qua kiểm tra; “được phép tải” chỉ dùng khi `approvedForWebsite = true`; “đã kiểm thử” phải nêu môi trường; “có hồ sơ điều khiển (profile)” không đồng nghĩa “tương thích game”. Không dùng “an toàn”, “nhanh”, “tự động đúng” hoặc cam kết hiệu năng nếu chưa có tiêu chí và kết quả kiểm chứng. |

Các WEB-* là yêu cầu đề xuất cho website; không thay thế mã BR-* của Receiver. Tài liệu hiện có có chỗ lệch ID quy tắc chế độ số; khi liên quan control path phải đối chiếu nội dung rule và source, không suy diễn chỉ từ mã.

# 7. Trình tự triển khai và nghiệm thu

| Bước | Công việc | Đầu ra và điều kiện hoàn thành |
|---|---|---|
| 1. Nội dung và wireframe | Rà nội dung cũ; chọn ảnh có quyền dùng; phác desktop/mobile; chốt token | Thấy rõ hierarchy CTA, ba gói coming soon và khu tải chờ; không có claim không kiểm chứng. |
| 2. Chuẩn hóa ảnh thật | Kiểm tra nguồn ảnh, loại bỏ dữ liệu nhạy cảm, tạo WebP responsive và PNG fallback | Ảnh Controller/Receiver đọc được, không bị dựng lại hoặc gắn trạng thái giả. |
| 3. Khung website | Workspace, React/Tailwind, section, menu, FAQ, pre-render | Trang đầy đủ nội dung, anchor đúng và keyboard dùng được. |
| 4. Hoàn thiện Product Stage | Tab 4 màn hình, khung điện thoại/PC bằng CSS, keyboard, fallback ảnh | Đổi đúng ảnh; Arrow/Home/End dùng được; không carousel tự chạy và không 3D. |
| 5. API và release gate | API Node, JSON schema, snapshot, validator | Gói luôn sắp ra mắt; dữ liệu lỗi không bật tải; URL ngoài allowlist bị từ chối. |
| 6. Nghiệm thu | Browser, kích thước màn hình, reduced motion, lỗi ảnh/API và performance | Các luồng chính và case lỗi đều có bằng chứng; sửa lỗi blocking trước khi phát hành. |
| 7. Preview và triển khai | Build production, deployment riêng, domain/HTTPS, kiểm tra link/SEO/rollback | Preview hoạt động; production dùng đúng config, không ảnh hưởng PWA; tải vẫn khóa nếu chưa xác minh. |

Thứ tự đề xuất: 1 → 2 → 3 → 4 → 5 → 6 → 7. Bước 2 kiểm tra nguồn và dung lượng ảnh sớm. Không đổi code Receiver hoặc cấu hình phát hành chỉ để hoàn thành landing page.

## Ma trận nghiệm thu

- Desktop 1440 px; tablet 768 px; mobile 390 px và 320 px: không tràn ngang, CTA/nhãn trạng thái không bị che.

- Chromium, Firefox, WebKit tự động; bổ sung một Android hoặc iPhone thật trước khi gọi là đã kiểm chứng trên thiết bị đó.

- Chuột, touch và bàn phím đều truy cập được bộ chuyển ảnh; focus rõ; Arrow/Home/End, Escape/menu/FAQ đúng hành vi; không tạo keyboard trap.

- Không có request Three.js/WebGL/model; ảnh Hero ưu tiên WebP và có PNG fallback.

- Giả lập ảnh lỗi, API chậm/lỗi và metadata sai: trang vẫn dùng được.

- Chuyển tab Hero nhiều lần không tạo nội dung trùng, sai trạng thái chọn hoặc mất focus.

- Kiểm tra download: unverified, thiếu metadata, URL sai nguồn, beta hợp lệ, stable hợp lệ, API lỗi. Beta/stable là dữ liệu test cho validator, không tự biến thành bản tải thật.

- Mục tiêu hiệu năng đề xuất: LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms trên cấu hình đo đã ghi. Đây là mục tiêu, chưa phải kết quả đã đạt.

- Ngân sách đề xuất: JS ban đầu nén khoảng ≤200 KB; ảnh Hero dùng biến thể WebP responsive và khai báo kích thước để hạn chế CLS.

- Không tuyên bố đạt WCAG hoặc Core Web Vitals chỉ từ một lần chạy công cụ. Ghi thiết bị, browser, điều kiện mạng, số đo và giới hạn.

# 8. Ra mắt và bảo trì

Chọn hosting có thể phục vụ React pre-render cùng API Node dưới cùng origin; đây là chi tiết triển khai chưa chốt nhà cung cấp. Website dùng project/domain riêng với controller, không tái sử dụng routing root hiện tại.

Trước production cần chốt domain, ảnh chia sẻ và quyền sử dụng model. Có thể dùng URL preview để duyệt trước. Không tự tạo tài nguyên có phí. Ghi commit/build được triển khai và bản trước để rollback.

Khi bộ cài đủ điều kiện, cập nhật manifest website đã duyệt rồi chạy lại test download và kiểm tra file thực tế. Việc bật tải là đợt phát hành nội dung riêng, không bắt buộc thay Product Stage.

# 9. Phần hoãn và giới hạn bằng chứng

Thanh toán, tài khoản, kích hoạt gói, giá, dùng thử có thời hạn, giới hạn PC, offline, gia hạn và hoàn tiền thuộc giai đoạn bán gói. Chốt nghiệp vụ trước khi xây hoặc công bố các quyền lợi này.

Chưa chọn domain/hosting hay model cuối cùng; xử lý ở bước nội dung và triển khai, không chặn việc duyệt hướng sản phẩm. Kế hoạch chưa gồm trò chơi lái xe trên đường, tích hợp telemetry hoặc điều khiển Receiver từ website.

Đã khảo sát cấu trúc repo, tài liệu nghiệp vụ, các luồng chính và đối chiếu bản React/R2/Gateway/deploy. Chưa đọc và kiểm toán từng dòng toàn bộ repo; chưa chạy nghiệm thu phần cứng, game hay bộ cài trong quá trình lập plan.

# 10. Duyệt toàn bộ plan

Phạm vi nền, API và business rule website được chấp thuận ngày 09/12/2026; hướng Product Stage ảnh thật được chốt và yêu cầu triển khai ngày 11/12/2026.

Đợt UI ngày 11/12/2026 đã được triển khai trên `apps/website/`; production hosting, domain và mở tải vẫn là các bước riêng cần bằng chứng tương ứng.


## Tài liệu thực thi

- [TASKS.md](TASKS.md): thứ tự công việc, phụ thuộc và checklist.
- [ACCEPTANCE.md](ACCEPTANCE.md): ca nghiệm thu và cách ghi bằng chứng.
- [AGENTS.md](../../AGENTS.md): invariant project và hướng dẫn agent.

Nguồn duyệt: [Page kế hoạch](https://chatgpt.com/space/page_428d84e705108191a9533644799d7643). Sau lần lưu này, bộ tài liệu trong repo là nguồn thực thi cho agent; thay đổi phạm vi phải được phản ánh ở cả plan, checklist và tiêu chí liên quan. Tài liệu thiết kế website cũ chỉ dùng tham khảo, không ghi đè quyết định đã duyệt ở đây.

