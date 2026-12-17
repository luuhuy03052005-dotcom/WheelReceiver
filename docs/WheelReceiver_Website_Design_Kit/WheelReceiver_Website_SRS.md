# SRS — Website giới thiệu và tải WheelReceiver

**Phiên bản tài liệu:** 1.0 · **Ngày:** 08/10/2026 · **Trạng thái:** Đặc tả đề xuất, chờ chốt nội dung phát hành.

## 1. Mục đích và phạm vi

Website giúp người mới hiểu WheelReceiver dùng để làm gì, biết máy của mình có đáp ứng yêu cầu không, tìm đúng bộ cài và biết bước tiếp theo sau khi tải. Công nghệ bắt buộc: JavaScript, ReactJS; tổ chức component đơn giản; phong cách glassmorphism.

MVP là một landing page tiếng Việt, responsive, có các điểm neo: Giới thiệu, Cách kết nối, Tải xuống, Câu hỏi thường gặp. Tài liệu này đặc tả website công khai; giao diện điều khiển điện thoại và Receiver trên Windows là hai sản phẩm riêng. Website không tạo phiên điều khiển, PIN hoặc QR kết nối giả.

**Trong MVP:** nội dung sản phẩm, minh họa, yêu cầu hệ thống, bản tải được xác minh, hướng dẫn bắt đầu, FAQ, liên kết mã nguồn và báo lỗi.

**Ngoài MVP:** tài khoản, thanh toán, trang quản trị, backend riêng, điều khiển xe trực tiếp, tự cập nhật phần mềm, telemetry trong game, phiên bản đa ngôn ngữ. Các phần này cần đặc tả riêng nếu bổ sung.

## 2. Cơ sở nội dung và giả định

- Sản phẩm: WheelReceiver, kho mã nguồn https://github.com/luuhuy03052005-dotcom/WheelReceiver.
- Kiến trúc trong source: giao diện web/PWA trên điện thoại → Gateway trong mạng nội bộ → Bridge trên Windows → đầu ra controller ảo theo cấu hình.
- Có các cụm vô lăng, bàn đạp, cần số và profile. Khả năng hoạt động với từng game, điện thoại và driver cần kiểm thử thực tế trước khi đưa vào danh sách “đã hỗ trợ”.
- Source đề cập USB tethering, không chứng minh kết nối USB trực tiếp chỉ bằng việc cắm cáp. Nội dung MVP ưu tiên kết nối cùng mạng nội bộ; hướng dẫn USB chỉ công bố khi đã nghiệm thu đúng thiết bị.
- Chưa xác nhận bộ cài, phiên bản Windows tối thiểu, kiến trúc CPU, dung lượng, checksum, giấy phép phân phối và quy trình cài driver. Đây là dữ liệu chặn việc bật nút tải bộ cài, không chặn thiết kế website.
- Bản kiểm tra source trước đó có lỗi chức năng cần xử lý. Website không được gắn nhãn “Ổn định”, “đã kiểm thử toàn bộ” hoặc công bố số đo độ trễ khi chưa có bằng chứng tương ứng.

**Đầu vào cần chốt trước phát hành:** tên asset chính xác; URL tải; tag/version; ngày phát hành; kênh stable/beta; OS/CPU đã kiểm tra; driver/runtime cần thiết; hướng dẫn cài; giấy phép; chính sách riêng tư thực tế; ảnh sản phẩm có quyền sử dụng. Không tự điền số liệu mẫu vào bản production.

## 3. Người dùng và mục tiêu

| Nhóm | Nhu cầu chính | Kết quả cần đạt |
|---|---|---|
| Người mới trên PC | Hiểu tác dụng, điều kiện cài đặt | Nhận ra cần Windows PC và điện thoại trước khi tải |
| Người xem trên điện thoại | Tìm hiểu và gửi link sang PC | Không bị gợi ý rằng bộ cài Windows chạy trên điện thoại |
| Người đã dùng | Tìm bản mới và thay đổi | Nhìn rõ version, kênh phát hành và release notes |
| Người gặp lỗi | Tìm hướng dẫn, báo vấn đề | Có link Issues và thông tin cần cung cấp khi báo lỗi |

**Luồng chính:** vào trang → đọc giá trị sản phẩm → xem cách kết nối/yêu cầu → xem trạng thái phát hành → tải đúng asset → làm theo hướng dẫn cài → mở Receiver để kết nối điện thoại.

**Luồng khi chưa có bộ cài xác minh:** vào khu Tải xuống → thấy thông báo rõ → xem danh sách Releases hoặc source. Không có nút tải giả, thông báo “tải thành công” giả hoặc chuyển source ZIP thành bộ cài.

## 4. Cấu trúc trang và nội dung

1. **Header:** logo/tên, 3–4 link neo, CTA “Xem bản tải”. Menu thu gọn trên màn hình nhỏ; có skip link tới nội dung chính.
2. **Hero:** một H1 “Biến điện thoại thành tay lái.”; mô tả một đến hai câu; CTA chính tới khu tải; CTA phụ “Cách kết nối”; minh họa từ asset sản phẩm. Không dùng minh họa làm bằng chứng tính năng đã nghiệm thu.
3. **Điểm nổi bật:** ba khối ngắn về điều khiển cảm ứng, lựa chọn cụm điều khiển, kết nối mạng nội bộ. Mọi tuyên bố hỗ trợ game phải có bảng nghiệm thu.
4. **Cách bắt đầu:** cài và mở Receiver trên PC → mở địa chỉ/QR do Receiver cung cấp trên điện thoại → ghép nối và kiểm tra input trước khi vào game.
5. **Tải xuống và yêu cầu:** thông tin bản tải, loại file, OS/CPU, dung lượng, ngày, release notes; yêu cầu driver/runtime và link hướng dẫn. Trạng thái chưa sẵn sàng hiển thị ngay trong khối này.
6. **FAQ:** nền tảng, cách kết nối, driver, khả năng hỗ trợ game, cáp USB; câu trả lời ngắn, có link tìm hiểu thêm.
7. **Footer:** source, Releases, Issues; giấy phép và quyền riêng tư chỉ thêm khi có nội dung chính xác. Không gắn nút mạng xã hội hoặc email chưa tồn tại.

## 5. Yêu cầu chức năng

P0 = bắt buộc trước launch; P1 = nên có sau MVP. Mỗi yêu cầu phải có bằng chứng nghiệm thu.

| ID | Mức | Yêu cầu | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-01 | P0 | Giới thiệu đúng sản phẩm | Có một H1, mô tả Windows PC + điện thoại + mạng nội bộ; không có số liệu/đánh giá giả |
| FR-02 | P0 | Điều hướng theo điểm neo | Mọi link header/hero trỏ tới ID tồn tại; tiêu đề đích không bị header che |
| FR-03 | P0 | Menu mobile | Mở/đóng bằng bàn phím và touch; aria-expanded đúng; Escape đóng; khi đóng không còn tab tới link ẩn |
| FR-04 | P0 | Hiển thị yêu cầu hệ thống | OS, kiến trúc, driver/runtime có dữ liệu hoặc nhãn cần xác nhận; không có “hỗ trợ” suy đoán |
| FR-05 | P0 | Hiển thị metadata bản tải | Bản verified có version, kênh, ngày, tên asset, dung lượng, OS/CPU, link release notes |
| FR-06 | P0 | Tải đúng asset | Chỉ bật tải trực tiếp khi asset đã được duyệt và thuộc repo chính thức; tải installer/portable đã chọn, không lấy phần tử đầu danh sách tùy ý |
| FR-07 | P0 | Xử lý chưa có bản tải | Không có direct-download anchor khi manifest không đủ điều kiện; thông báo dễ đọc và link Releases thay thế |
| FR-08 | P0 | Phân biệt beta/stable | Beta có nhãn và giải thích cạnh CTA; stable chỉ hiển thị khi chủ sản phẩm đã nghiệm thu và xác nhận |
| FR-09 | P0 | Hướng dẫn sau tải | Có ít nhất ba bước và điểm neo “Cách kết nối”; không tự nhận biết đã cài xong hoặc ghép nối thành công |
| FR-10 | P0 | FAQ và hỗ trợ | FAQ sử dụng disclosure truy cập được; link Issues về đúng repo; nội dung phân biệt profile có sẵn với game đã kiểm tra |
| FR-11 | P0 | Giữ thông tin tải trên mobile | Không ẩn yêu cầu Windows hoặc kênh beta; thứ tự đọc là nội dung → yêu cầu → CTA |
| FR-12 | P0 | Liên kết an toàn | Chỉ URL HTTPS được duyệt; link mở tab mới có thông báo phù hợp và rel an toàn; không có token GitHub trong client |
| FR-13 | P0 | SEO và chia sẻ | Title, description, lang=vi, canonical theo domain thật, Open Graph ảnh có quyền; không có cấu trúc rating/download count giả |
| FR-14 | P1 | Lịch sử phát hành | Có link notes hoặc danh sách rút gọn từ manifest đã duyệt; không giả vờ changelog mẫu là dữ liệu thật |
| FR-15 | P1 | Theo dõi lượt bấm tải | Chỉ đếm “bấm link tải”; không quy thành đã tải/cài thành công; triển khai sau khi chốt chính sách dữ liệu |

## 6. Quy tắc nghiệp vụ cho download

- **BR-01:** Link hero là điều hướng tới khu tải, không quyết định asset theo phỏng đoán từ user-agent.
- **BR-02:** Một lựa chọn file phải mô tả rõ OS/CPU và installer hay portable. Nếu có nhiều file, người dùng chọn rõ; không tự đổi kiến trúc.
- **BR-03:** `approvedForWebsite` và metadata hợp lệ là điều kiện cần để bật nút tải; đây là phê duyệt nội dung thủ công, không phải chỉ nhờ URL đúng định dạng.
- **BR-04:** Beta và stable có trạng thái riêng. GitHub `/releases/latest` không phải nguồn chọn beta mặc định. Dùng asset/version được ghim và kiểm tra.
- **BR-05:** Khi người dùng bấm link tải khác origin, website không biết file đã lưu thành công. Không hiện “Tải thành công” hoặc tăng chỉ số cài đặt.
- **BR-06:** SHA-256 chỉ hiển thị nếu có giá trị đã tính và kiểm tra. Có checksum không đồng nghĩa bộ cài đã được ký số hay an toàn tuyệt đối.
- **BR-07:** Hướng dẫn driver/runtime phải khớp gói thực tế và dẫn tới nguồn chính thức; không yêu cầu tắt bảo vệ hệ thống hàng loạt.
- **BR-08:** Nội dung website giới thiệu tính năng đã kiểm chứng. Tính năng dự kiến ghi rõ trạng thái và không đặt trong nhóm “đã hỗ trợ”.

### Ma trận trạng thái tải

| Trạng thái | Nội dung | Hành động |
|---|---|---|
| Unverified / chưa xác minh | Giải thích chưa có link bộ cài được duyệt | Link danh sách GitHub Releases; direct download không xuất hiện |
| Verified beta | Version/OS/file + nhãn thử nghiệm | CTA “Tải bản thử nghiệm…”; hướng dẫn và ghi chú rủi ro đã biết |
| Verified stable | Đầy đủ metadata + nhãn ổn định đã được duyệt | CTA “Tải cho Windows…” |
| Không có asset phù hợp | Release có source hoặc file nền tảng khác | Hướng dẫn xem notes; không đổi source ZIP thành bộ cài |
| Nguồn metadata lỗi (P1 API) | Dữ liệu cũ còn verified hoặc thông báo tạm thời | Không xóa yêu cầu/đổi asset tùy tiện; có link Releases dự phòng |

MVP đọc manifest cục bộ, không có trạng thái tải API giả. Nếu tích hợp API ở build-time sau này, cần kiểm tra metadata, chọn asset theo tên/OS/CPU và duyệt trước deploy.

## 7. Yêu cầu UI/UX và phi chức năng

### 7.1 Thiết kế và accessibility

- Mục tiêu **WCAG 2.2 mức AA** cho phạm vi website; phải đánh giá thực tế trước khi tuyên bố đạt. Text thường tương phản ít nhất 4.5:1, text lớn 3:1; thành phần tương tác và thông tin trạng thái không chỉ phân biệt bằng màu.
- Với glass, đo tương phản trên nền tổng hợp xấu nhất sau blur. Dùng nền panel đủ đậm và lớp nền đặc phía sau nội dung tải/metadata; không dùng chữ xám nhạt trên ánh sáng đổi màu.
- Mục tiêu dự án: vùng bấm **tối thiểu 44×44 CSS px**, CTA cao 48px. Đây là chuẩn tiện dụng chọn cho dự án; WCAG 2.2 AA Target Size Minimum là 24×24 hoặc các ngoại lệ hợp lệ, không phải 44px bắt buộc.
- Toàn bộ chức năng sử dụng được bằng Tab, Shift+Tab, Enter/Space và Escape phù hợp. Focus nhìn thấy, không bị header che; thứ tự focus trùng thứ tự đọc.
- HTML semantic: header/nav/main/section/footer, button dùng cho hành động, anchor dùng cho điều hướng; một H1, heading không nhảy bậc vô lý. `alt` mô tả đúng ý nghĩa ảnh; ảnh trang trí dùng alt rỗng.
- FAQ dùng `details/summary`; menu là disclosure inline thay vì modal để tránh quản lý focus phức tạp không cần thiết.
- Font thân bài tối thiểu 16px, line-height khoảng 1.5; đoạn văn không dài quá khoảng 65–75 ký tự một dòng. Zoom 200% không làm mất nội dung; kiểm tra reflow tương đương rộng 320 CSS px.
- Hỗ trợ `prefers-reduced-motion`; không tự phát video, không parallax/cursor tùy biến. Không có hiệu ứng sáng nhấp nháy.
- Khi trình duyệt không hỗ trợ `backdrop-filter`, dùng panel nền đặc đủ tương phản; bố cục/chức năng giữ được.

### 7.2 Responsive

| Khoảng rộng | Bố cục |
|---|---|
| ≥1024px | Hero 2 cột, features 3 cột, setup 3 bước ngang; download/yêu cầu 2 cột |
| 768–1023px | Container co giãn; hero có thể 1 cột; features/requirements theo khoảng trống thực tế |
| 320–767px | Một cột; menu thu gọn; CTA rộng; metadata và checklist xếp dọc; không có scroll ngang |

Breakpoint là gợi ý triển khai, ưu tiên nội dung thực tế. Website giới thiệu đọc theo chiều dọc trên mobile; không ép xoay ngang như màn hình lái.

### 7.3 Hiệu năng, bảo mật và vận hành

| ID | Mục tiêu | Cách kiểm tra |
|---|---|---|
| NFR-P01 | LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 ở percentile 75 khi có dữ liệu thực tế | Trước launch dùng lab để tìm vấn đề; sau launch đo field. Một điểm Lighthouse không chứng minh Core Web Vitals thực tế |
| NFR-P02 | JS khởi tạo gzip mục tiêu ≤150KB; tổng tải đầu trang mục tiêu ≤1MB | Build report/Network; nếu vượt phải tối ưu và ghi nhận nguyên nhân |
| NFR-P03 | Ảnh hero có width/height; ưu tiên ảnh hero, lazy-load ảnh dưới fold | Không giật layout; không download video nền |
| NFR-S01 | HTTPS, link tải được duyệt, không secret trong bundle | Kiểm tra manifest, bundle và asset origin |
| NFR-S02 | Nội dung release không thực thi HTML tùy ý | Render text; nếu cần Markdown có policy riêng và sanitizer |
| NFR-O01 | Có cách khôi phục bản website trước | Deploy từ commit/tag; thử rollback quy trình hosting |
| NFR-O02 | Không chặn nội dung khi nguồn ngoài tạm lỗi | Landing page tĩnh vẫn đọc được; liên kết Releases rõ ràng |
| NFR-B01 | Chrome/Edge/Firefox/Safari desktop và Safari iOS/Chrome Android trong ma trận kiểm tra | Ghi phiên bản và thiết bị lúc nghiệm thu; fallback CSS không có blur |

### 7.4 Nội dung SEO/quyền riêng tư

Nội dung chính nên có trong HTML build để công cụ đọc/share thấy được. Với trang một route này, đề xuất pre-render cùng React vào `index.html`; khi client chạy dùng hydrate. Không tạo HTML bằng cách ghép nội dung khác với React tree. Nếu chọn SPA thuần, ghi nhận hạn chế crawler và kiểm tra HTML chia sẻ.

MVP không cần analytics/cookie không thiết yếu. Nếu bổ sung analytics, video nhúng hoặc theo dõi tải, cập nhật chính sách và cơ chế chấp thuận theo phạm vi vận hành thực tế. Giấy phép phân phối phần mềm khác với quyền sử dụng logo/ảnh; cần xác nhận cả hai.

## 8. Công nghệ và kiến trúc đề xuất

- **React + JavaScript (JSX):** section component; props truyền dữ liệu; state cục bộ chỉ cho menu. Native FAQ không cần state framework.
- **Vite:** môi trường dev và build. Dùng phiên bản ổn định đã chọn rồi khóa lockfile; Node đáp ứng `engines` của phiên bản đó.
- **CSS thuần + custom properties:** token màu, spacing, glass và breakpoint; không cần cài một UI framework để thực hiện landing page này.
- **Dữ liệu cục bộ:** `content.js`, `release.js`; không có backend hoặc global store trong MVP.
- **Hosting đề xuất:** GitHub Pages cho static website; GitHub Releases lưu bộ cài. Tính dung lượng/bandwidth và domain theo nhu cầu thật. Vercel/Netlify có thể thay thế nếu có yêu cầu hosting riêng.
- **Kiểm thử:** unit cho điều kiện download/metadata; Playwright cho các luồng chính; axe hỗ trợ phát hiện lỗi truy cập. Kiểm tra thủ công bổ sung keyboard, screen reader và contrast của glass.

### Component và trách nhiệm

| Component | Trách nhiệm | Props / state |
|---|---|---|
| App | Ghép trang, main landmark, truyền dữ liệu | Không state nghiệp vụ |
| Header | Nav, CTA và menu mobile | `navItems`; `menuOpen` cục bộ |
| Hero | Giá trị sản phẩm, hai CTA, minh họa | `product` |
| Features | Ba điểm nổi bật | `items` |
| Setup | Ba bước kết nối, link hướng dẫn | `steps` |
| Download | Metadata, yêu cầu, các trạng thái tải | `release`, `requirements`; không tự suy ra stable |
| FAQ | Các details/summary | `items` |
| Footer | Link source/Releases/Issues | `links` |

Chỉ tách thêm `SectionHeading` hoặc `ButtonLink` khi thật sự lặp cấu trúc/phong cách. Không tạo một component cho từng span hoặc đưa mọi màu/khoảng cách vào props.

### Cấu trúc source

```text
src/
  App.jsx
  main.jsx
  styles.css
  content.js
  release.js
  components/
    Header.jsx
    Hero.jsx
    Features.jsx
    Setup.jsx
    Download.jsx
    FAQ.jsx
    Footer.jsx
scripts/
  prerender.mjs
  check-release.mjs
public/
  wheel.png
```

### Hợp đồng dữ liệu release

```js
export const release = {
  status: 'unverified', // unverified | verified
  channel: null,       // beta | stable khi đã được duyệt
  version: null,
  publishedAt: null,   // ngày ISO thật
  approvedForWebsite: false,
  approvedAt: null,
  releaseNotesUrl: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases',
  asset: null,         // { name, url, sizeBytes, os, arch, kind, sha256? }
  requirements: null,  // { osLabel, cpuLabel, dependencies, testedConfigurations }
};
```

Không có asset mặc định bằng URL demo. URL đúng origin chỉ là một bước kiểm tra; review bản phát hành thực tế vẫn bắt buộc. Dữ liệu tăng trưởng hoặc testimonials không có trong MVP.

## 9. Kế hoạch kiểm thử và điều kiện phát hành

| TC | Tình huống | Kết quả mong đợi |
|---|---|---|
| TC-01 | Người mới đọc hero trong 5–10 giây | Nói được phần mềm làm gì và cần PC/điện thoại; xác minh bằng usability test với 3–5 người |
| TC-02 | Bấm CTA header/hero | Đi tới đúng khu tải; heading không bị che |
| TC-03 | Manifest chưa xác minh hoặc thiếu asset | Không có link tải trực tiếp; có thông báo và Releases link |
| TC-04 | Verified beta/stable | Nhãn và metadata đúng; asset đúng version/OS/arch; không trộn hai kênh |
| TC-05 | URL asset sai repo hoặc metadata thiếu | Build validation báo lỗi hoặc UI giữ unavailable, không fallback sang file bất kỳ |
| TC-06 | Xem trên 320/390/768/1440px | Không tràn ngang, mất text, chồng CTA; 44px vùng bấm |
| TC-07 | Tab toàn trang, menu, FAQ | Focus nhìn thấy; không có bẫy; menu ẩn không nhận focus; Escape đúng |
| TC-08 | Zoom/reduced motion/no backdrop-filter | Nội dung vẫn đọc và thao tác được |
| TC-09 | NVDA hoặc VoiceOver | Landmark, heading, tên link/CTA và expanded state có nghĩa |
| TC-10 | Link bộ cài thật | Người kiểm tra tải thử đúng file, đối chiếu version/size/hash nếu có; không dùng unit test thay bằng chứng này |
| TC-11 | Browser console và Network | Không lỗi JS, asset 404, link trống; ảnh và app hoạt động dưới base path hosting |
| TC-12 | Đo hiệu năng và contrast | Có bản ghi lab; contrast từng trạng thái đủ; field được kiểm tra khi đủ dữ liệu |

**Definition of Done:** FR P0 đạt; các test liên quan có bằng chứng; nội dung chính xác; mọi nút có hành vi; không có placeholder production; build/deploy/rollback chạy được; OS/asset và giấy phép được chốt. Website có thể công bố ở trạng thái giới thiệu khi phần tải vẫn chưa xác minh, nếu thông báo đúng trạng thái. Không công bố download stable trước nghiệm thu phần mềm tương ứng.

## 10. Tham chiếu

Đọc ngày 08/10/2026. Các mục tiêu UI và giới hạn được chọn cho dự án, không phải chứng nhận từ các tài liệu dưới đây.

- React components/props: https://react.dev/learn/describing-the-ui ; https://react.dev/learn/passing-props-to-a-component
- Vite: https://vite.dev/guide/
- WCAG 2.2: https://www.w3.org/TR/wcag/ ; https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- CSS glass: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter
- GitHub Releases: https://docs.github.com/en/rest/releases/releases
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Core Web Vitals: https://web.dev/articles/vitals
