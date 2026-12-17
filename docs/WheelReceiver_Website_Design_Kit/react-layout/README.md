# WheelReceiver — phác thảo React

Đây là bản đề xuất bố cục đi kèm SRS và kế hoạch, không phải bản website đã phát hành. Mặc định chưa xác minh bộ cài; không có direct download giả.

## Chạy

Yêu cầu Node >=22.12; khóa dependency trong package-lock.json.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Vite in URL local sau khi chạy. Build tạo website tĩnh trong `dist/`, đã pre-render nội dung React; không cần Node backend ở hosting. Dev dùng createRoot, bản build dùng hydrateRoot. Config base `./` phục vụ thư mục tương đối; kiểm tra lại base/domain trước deploy.

## Sửa

- Nội dung: `src/content.js`.
- Bản tải: `src/release.js`. Đọc SRS trước khi đổi thành verified. Hàm validator kiểm tra shape/origin/tag, không xác nhận nội dung remote binary.
- Thiết kế: `src/styles.css`.
- Bố cục: `src/App.jsx` và 7 section trong `src/components/`.

Chỉ thay dữ liệu release sau khi tải thử file thật, xác nhận OS/CPU, requirements, giấy phép và nghiệm thu phần mềm. Fixture trong tests là dữ liệu tổng hợp, không phải bản phát hành thực tế.

Ảnh `public/wheel.png` lấy từ kho WheelReceiver cho phác thảo; cần xác nhận quyền sử dụng trước phát hành. Prototype dùng system font, không gọi Google Fonts, không analytics/API.

## Trước production

Chốt nội dung/giấy phép/bộ cài; kiểm tra trạng thái beta/stable bằng dữ liệu thật; hoàn thiện canonical/OG theo domain thật; kiểm tra accessibility, browser và performance; thiết lập deploy và rollback. Chưa tuyên bố đạt WCAG hoặc Core Web Vitals chỉ từ prototype này.
