# Hướng dẫn triển khai Auto-Update (Bắt buộc cập nhật) với Cloudflare R2 (0đ/tháng)

Wheel Receiver đã tích hợp sẵn **Auto-Update + Delta Download (`.blockmap`) + Forced Update Gate (Bắt buộc cập nhật)**.
Người dùng chỉ cần cài ứng dụng **1 lần duy nhất** — từ bản `1.0.1` trở đi, app tự kiểm tra, tự tải phần chênh lệch (~5–15 MB), tự cài âm thầm và tự mở lại.

---

## Bước 1: Tạo kho lưu trữ miễn phí trên Cloudflare R2 (làm 1 lần duy nhất)

1. Đăng nhập [Cloudflare Dashboard](https://dash.cloudflare.com/) → chọn **R2 Object Storage** → bấm **Create bucket**.
2. Đặt tên bucket (ví dụ: `wheel-receiver-updates`).
3. Mở bucket → tab **Settings**:
   - **Custom Domains (Khuyên dùng cho thương mại):** gắn tên miền phụ của bạn, ví dụ `updates.tenmiencuaban.com`.
   - *(Hoặc bật **Public Development URL** dạng `https://pub-xxxx.r2.dev` để test ngay không cần mua domain).*

## Bước 2: Điền URL máy chủ vào cấu hình ứng dụng (làm 1 lần duy nhất)

Cập nhật URL bucket vào **2 file** sau (trỏ tới thư mục con `/win-x64`):

1. `apps/desktop/update-config.json`:
   ```json
   {
     "feedUrl": "https://updates.tenmiencuaban.com/win-x64",
     "mandatoryByDefault": true,
     "checkOnStartup": true,
     "checkIntervalMinutes": 60,
     "allowOfflineUse": true
   }
   ```
2. `apps/desktop/electron-builder.json` (mục `"publish"`):
   ```json
   "publish": [
     {
       "provider": "generic",
       "url": "https://updates.tenmiencuaban.com/win-x64"
     }
   ]
   ```

---

## Bước 3: Quy trình phát hành mỗi khi bạn sửa lỗi / ra bản mới

1. Tăng số phiên bản trong `package.json` (ví dụ `"version": "1.0.0"` → `"1.0.1"`).
2. Chạy lệnh build & gom gói phát hành:
   ```bash
   npm run build:desktop
   npm run release:prepare -- --mandatory --note "Sửa lỗi ổn định tín hiệu vô-lăng" --note "Cải thiện độ mượt hộp số H"
   ```
3. Mở thư mục `dist/release-upload/` — kéo thả đúng **4 file** vào thư mục `win-x64/` trên Cloudflare R2:
   - `latest.yml`
   - `manifest.json`
   - `LAN Racing Wheel Receiver Setup 1.0.1.exe`
   - `LAN Racing Wheel Receiver Setup 1.0.1.exe.blockmap`

> **Mẹo quan trọng:** Trong Cloudflare (Transform Rules / Cache Rules), đặt `Cache-Control: no-cache` cho `latest.yml` và `manifest.json` để máy khách phát hiện bản mới ngay lập tức (không bị cache cũ).

---

## Cách hoạt động trên máy khách hàng

- Mở **Wheel Receiver** → app tự kiểm tra `manifest.json` + `latest.yml`.
- Nếu có bản mới bắt buộc (`mandatory: true` hoặc `currentVersion < minRequiredVersion`):
  - App tự **tạm dừng điều khiển** và hiện hộp thoại **YÊU CẦU CẬP NHẬT PHẦN MỀM** (không thể bỏ qua).
  - Tự tải phần chênh lệch nhờ `.blockmap` (hiển thị `%`, tốc độ MB/s).
  - Tải xong, người dùng bấm **Cài đặt & khởi động lại ngay** → app tự đóng, cập nhật âm thầm trong vài giây (không cài lại vJoy/ViGEmBus, không mất hồ sơ game) và tự mở lại phiên bản mới.
- Nếu máy khách không có mạng Internet (`allowOfflineUse: true`), app vẫn cho phép sử dụng bình thường trên mạng LAN/USB.
