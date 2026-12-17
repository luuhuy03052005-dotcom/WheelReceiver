# WheelReceiver Graphics Kit

Kit runtime và source chỉnh sửa được cho vô lăng, cần số và các nút phụ của controller. Bàn đạp không thuộc đợt này.

## Cấu trúc

- `runtime/`: PNG hiện dùng trực tiếp, đã đổi sang tên semantic.
- `source/icons/`: SVG source cho icon phụ.
- `source/tokens/graphics-kit.css`: màu, trạng thái và touch target 44px.
- `manifest.json`: mapping `component/action/state`, alias asset cũ, breakpoint và tiêu chí kiểm thử.
- `preview/`: trang preview kiểm tra nhanh asset và trạng thái.

## Quy tắc tích hợp

1. Giữ callback, hit-area và logic pointer hiện tại của controller.
2. Dùng manifest để map asset; không tạo mapping theo game profile nếu không có khác biệt hình ảnh thật.
3. Giữ các trạng thái `pressed`, `active`, `disabled`, `focus-visible`, `hover`, `loading`, `error` đúng với state thật.
4. Chạy preview ở 360–430px, 768px và 1280px; kiểm tra alias legacy trước khi thay đường dẫn cũ.
