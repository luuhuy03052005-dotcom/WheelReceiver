export const GUIDE_CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'games', label: 'Theo từng Game' },
  { id: 'wheel', label: 'Cài đặt Vô-lăng' },
  { id: 'hud', label: 'Bố cục & Hộp số' },
  { id: 'pedals', label: 'Bàn đạp & Côn' },
  { id: 'xbox', label: '3 Chế độ Xbox' },
  { id: 'drivers', label: 'Driver Windows' },
  { id: 'network', label: 'Kết nối LAN/USB' },
  { id: 'troubleshoot', label: 'Hỏi đáp & Sửa lỗi' }
];

export const GUIDE_CHAPTERS = [
  {
    id: 'lan-usb-pairing',
    category: 'network',
    badge: '01 · KẾT NỐI LAN & USB',
    title: 'Kết nối Wi‑Fi nội bộ, USB Tethering & Ghép đôi PIN 6 số',
    summary:
      'Hướng dẫn nối điện thoại với PC Windows qua Wi‑Fi nội bộ hoặc cáp USB tethering với mã ghép đôi dùng 1 lần.',
    specs: [
      { label: 'Cổng mặc định Receiver', value: '32178 (mạng nội bộ)' },
      { label: 'Mã ghép đôi PIN', value: '6 chữ số · hiệu lực 120 giây (dùng 1 lần)' },
      { label: 'Thứ tự ưu tiên USB', value: 'Adapter USB tethering (NCM / RNDIS) xếp đầu' },
      { label: 'Quyền điều khiển', value: 'Tối đa 1 điện thoại chủ động tại mỗi thời điểm' }
    ],
    steps: [
      'Cắm cáp dữ liệu vào PC nếu dùng dây rồi bật USB tethering (Android) hoặc Personal Hotspot + Tin cậy máy tính (iPhone). Với Wi‑Fi, chỉ cần điện thoại và PC dùng chung mạng nội bộ.',
      'Mở WheelReceiver trên PC, ở tab Kết nối chọn địa chỉ mạng hiển thị (ưu tiên địa chỉ có nhãn USB nếu cắm cáp) rồi mở trên trình duyệt điện thoại.',
      'Nhập mã PIN 6 số để ghép đôi; token được lưu tự động để những lần sau không cần nhập lại PIN. Nếu đổi Wi‑Fi/cáp, chỉ mở địa chỉ mạng mới mà vẫn giữ nguyên bố cục nút.'
    ],
    tips: [
      'Lưu ý đường truyền: Khi Wi‑Fi nhà có nhiều người dùng nặng, chuyển qua USB tethering tách kênh truyền trực tiếp sẽ ổn định hơn rất nhiều.',
      'Khi chuyển sang mạng mới, ứng dụng tự xóa IP cũ khỏi gói bố cục nên không bị lỗi trỏ nhầm về IP trước đó.'
    ]
  },
  {
    id: 'driver-vigem-vjoy',
    category: 'drivers',
    badge: '02 · DRIVER WINDOWS',
    title: 'Chọn đúng ViGEmBus (XInput) hoặc vJoy (4 trục · 70 nút)',
    summary:
      'Phân biệt hai bộ nhận ảo trên Windows và cách xử lý triệt để các lỗi không nhận trục hay kẹt 50% bàn đạp.',
    specs: [
      { label: 'ViGEmBus (XInput)', value: 'Giả lập tay cầm Xbox 360 chuẩn cho game PC' },
      { label: 'vJoy (Device 1)', value: '4 trục (X, Y, Z, Rx) · 70 nút bấm độc lập' },
      { label: 'Định tuyến chống trùng', value: 'Hành động đã gán phím PC tự tắt khỏi gamepad (BR-OUT-01)' },
      { label: 'Kiểm tra trên Receiver', value: 'Tab "Driver & Hệ thống" + "Cấu hình Game & Kiểm tra"' }
    ],
    steps: [
      'Với game hỗ trợ tay cầm Xbox (Forza Horizon / Forza Motorsport / Dirt / F1): chọn Đầu ra = XInput (ViGEmBus).',
      'Với game mô phỏng cần nhiều nút cabin và cần số chữ H (ETS2 / ATS / BeamNG / Assetto Corsa): chọn Đầu ra = vJoy.',
      'Mở tab "Driver & Hệ thống" trên Desktop Receiver. Nếu thấy báo vJoy chưa đúng chuẩn 4 trục / 70 nút, bấm "Áp dụng cấu hình chuẩn" để đồng bộ tự động qua vJoyConfig.'
    ],
    tips: [
      'Lưu ý quan trọng: Sau khi cài vJoy trên Windows, luôn chạy "Áp dụng cấu hình chuẩn" trong Receiver để game mới mở không nhìn thấy trục Ga/Phanh đứng mặc định ở mức 50%.',
      'Khi đã gán một chức năng ra phím bàn phím trong mục Ánh xạ chức năng, Receiver sẽ chặn gửi trùng nút tay cầm ảo để tránh nhảy 2 lệnh.'
    ]
  },
  {
    id: 'sync-1to1-steering',
    category: 'wheel',
    badge: '03 · CÀI ĐẶT VÔ-LĂNG & 1:1',
    title: 'Cài đặt Vô-lăng chi tiết & Mẹo đồng bộ 1:1 với mọi game',
    summary:
      'Giải thích từng thông số trong mục Cảm giác điều khiển và lưu ý chỉnh cả trên game lẫn Receiver tùy theo sở thích để mượt mà nhất.',
    specs: [
      { label: 'Góc quay Lock-to-Lock', value: '90° – 1080° (bấm pill góc quay ngay dưới vô-lăng)' },
      { label: 'Deadzone vô-lăng', value: '0% – 20% (đặt 0% để nhận mượt từ ±1°)' },
      { label: 'Độ nhạy (Curve)', value: '0.5 – 2.5 (1.0 là tuyến tính 1:1; >1.0 nhạy hơn quanh tâm)' },
      { label: 'Trả lái (Auto-center)', value: '100 – 1200 ms (mặc định 400 ms)' },
      { label: 'Cân tâm & Tần số', value: 'Nút "Cân tâm" chốt 0° · Tần số 60 Hz hoặc 120 Hz' }
    ],
    steps: [
      'Trên điện thoại vào Cài đặt → Cảm giác điều khiển: đặt mặc định Deadzone = 0% và Độ nhạy = 1.0 nếu muốn vô-lăng trong game xoay khớp chính xác 1:1.',
      'Chỉnh góc quay Lock-to-Lock theo sở thích và thể loại xe: 900°–1080° cho xe tải / phố; 360°–540° cho đua tốc độ (hoặc chạm nhanh nút góc ở dưới vô-lăng).',
      'Trong Controls của game (ETS2 / Forza / BeamNG / Assetto): đặt Steering Deadzone = 0 và Non-linearity = 0, đồng thời đặt góc vô-lăng trong game bằng đúng góc bạn chọn trên điện thoại.',
      'Bấm "💾 Lưu cảm giác" ngay cuối thẻ cài đặt để lưu xuống điện thoại và đồng bộ lên Receiver PC.'
    ],
    tips: [
      'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: nếu thích đánh lái nhẹ hơn ở tốc độ cao hoặc đỡ mỏi cổ tay khi vuốt nhanh, bạn có thể tăng nhẹ Độ nhạy lên 1.1–1.3 hoặc giảm góc quay xuống 540°–720°.',
      'Luôn xoay theo vành vô-lăng, hạn chế quét ngang sát tâm tròn (nơi có chốt bảo vệ tránh đảo 180° bất ngờ).'
    ]
  },
  {
    id: 'pedals-and-clutch',
    category: 'pedals',
    badge: '04 · BÀN ĐẠP & CÔN',
    title: 'Thiết lập Ga, Phanh, Côn & Ngưỡng nút côn (Clutch)',
    summary:
      'Cách hoạt động của 3 bàn đạp cảm ứng đa điểm, tinh chỉnh Ngưỡng nút côn cho hộp số sàn và nguyên tắc trả về trung tính.',
    specs: [
      { label: 'Trục xuất Ga / Phanh', value: '0 – 255 (RT/LT trên Xbox hoặc trục Y/Z trên vJoy)' },
      { label: 'Ngưỡng nút côn', value: '10% – 90% (mặc định 50%)' },
      { label: 'Vị trí vô-lăng / Bàn đạp', value: 'Đổi Trái ↔ Phải hoặc kéo thả tự do trong Bố cục' },
      { label: 'An toàn chuyển chế độ', value: 'Chuyển MT → AT tự động nhả côn và số tay (BR-MODE-03)' }
    ],
    steps: [
      'Mở Cài đặt → Cảm giác điều khiển → chọn "Vị trí vô-lăng" Bên trái hoặc Bên phải tùy thuận tay cầm.',
      'Khi dùng chế độ có côn (MTC hoặc H-Pattern), trượt thanh "Ngưỡng nút côn" (mặc định 50%) để quyết định mức đạp côn tối thiểu trước khi ăn lệnh cắt côn.',
      'Nếu muốn đặt bàn đạp to hơn hoặc nhích vị trí cho vừa ngón cái phải, mở "Bố cục" → chạm trực tiếp vào khối Bàn đạp → chỉnh thanh Tỉ lệ Scale (50%–180%).'
    ],
    tips: [
      'Lưu ý trong game mô phỏng: hãy kiểm tra mục Inverted (Đảo ngược trục Ga/Phanh) trong Controls của game nếu thấy nhả tay mà xe tự tăng ga.',
      'Bấm "💾 Lưu cảm giác" sau khi đổi vị trí hay ngưỡng côn để đồng bộ sang PC.'
    ]
  },
  {
    id: 'xbox-three-modes',
    category: 'xbox',
    badge: '05 · 3 CHẾ ĐỘ XBOX',
    title: 'Vô-lăng xoay, Cần gạt Joystick & Nút bấm ◀ ▶ khi dùng XInput',
    summary:
      'Cách chuyển 3 dạng điều khiển hướng ngay trên khung lái và chỉnh độ dốc phản hồi cho nút bấm Trái / Phải.',
    specs: [
      { label: '🛞 Lái (Vô-lăng)', value: 'Xoay góc thực theo Lock-to-Lock' },
      { label: '🕹️ Joy (Joystick ngang)', value: 'Xuất trục LeftThumbX, giữ nguyên Ga RT & Phanh LT' },
      { label: '◀▶ Nút Trái / Phải', value: 'Chỉnh Độ mượt nút Trái/Phải 0 – 400 ms (mặc định 120 ms)' },
      { label: 'Nút Xbox chuẩn đi kèm', value: 'A, B, X, Y, LB, RB, Start, Back, L3, R3, D-Pad, nhìn trái/phải/sau' }
    ],
    steps: [
      'Chọn Profile có Đầu ra = XInput · gamepad. Ngay góc trên khung lái sẽ hiện 3 nút chọn nhanh: 🛞 Lái · 🕹️ Joy · ◀▶ Nút.',
      'Khi chọn Joystick hoặc Nút ◀▶, thanh Góc quay và Cân tâm ở dưới tự ẩn để mở rộng toàn bộ diện tích cảm ứng cho ngón tay.',
      'Nếu chọn Nút ◀▶: vào Cài đặt → kéo "Độ mượt nút Trái/Phải" về 0–60 ms nếu thích đánh lái gắt arcade, hoặc 140–240 ms để vào cua mượt không bị giật đuôi.'
    ],
    tips: [
      'Khi bấm "Bắt đầu", thanh Topbar và Footer tự ẩn giúp tối đa hóa diện tích màn hình; chạm nút Menu nổi ở mép trên để bấm "🎛 Đổi lái" hoặc "⏹ Dừng" nhanh.'
    ]
  },
  {
    id: 'transmission-hud-layout',
    category: 'hud',
    badge: '06 · BỐ CỤC & HỘP SỐ',
    title: 'Hướng dẫn Bố cục HUD, Danh sách nút & Cần số H-Pattern',
    summary:
      'Cách thêm/xóa nút bằng Modal tìm kiếm, thu phóng từng khối, lưu bố cục vĩnh viễn và tách riêng bố cục Xbox với vJoy.',
    specs: [
      { label: 'Nút Lưu cố định', value: '"💾 Lưu & Xong" luôn ghim ở góc phải thanh Bố cục' },
      { label: 'Kích thước nút phụ', value: '36 – 140 px · độ mờ 30% – 100% · nút ✕ xóa nhanh' },
      { label: 'Thu phóng 3 khối chính', value: 'Tỉ lệ Scale 50% – 180% cho Vô-lăng, Hộp số, Bàn đạp' },
      { label: 'Lưu riêng theo đầu ra', value: 'Tự tách kho lưu giữa :xinput (Xbox) và :vjoy' }
    ],
    steps: [
      'Bấm "Bố cục" trên thanh trên. Chạm và kéo Vô-lăng, Hộp số, Bàn đạp hoặc bất kỳ nút nào tới vị trí thuận ngón tay.',
      'Bấm "➕ Danh sách nút" để mở bảng toàn màn hình có ô tìm kiếm + tab nhóm; chạm để thêm nút, "+ Thêm nữa" hoặc "Xóa". Hoặc chạm nút ngoài màn hình rồi bấm dấu ✕ đỏ ở góc nút để xóa nhanh.',
      'Sau khi sắp xếp xong, bấm nút "💾 Lưu & Xong" ở góc phải trên cùng (hoặc nút "💾 Lưu" trên thanh chỉnh cỡ dưới đáy) để lưu và đồng bộ lên PC Receiver.'
    ],
    tips: [
      'Với hộp số sàn H-Pattern: kéo trượt núm số đi theo rãnh để vào số 1–6 và R; khi chạy ETS2/ATS dùng thêm 2 công tắc RANGE (1-6 ↔ 7-12) và SPLIT (L ↔ H).',
      'Khi cài đặt trên máy mới, bấm "📥 Tải PC" trong thanh Bố cục để khôi phục ngay giao diện đã đồng bộ trước đó.'
    ]
  },
  {
    id: 'game-ets2-ats',
    category: 'games',
    badge: '07 · GAME: ETS2 & ATS',
    title: 'Thiết lập chuẩn cho Euro Truck Simulator 2 & American Truck Simulator',
    summary:
      'Kết hợp vJoy 70 nút + góc quay 900° + H-Pattern + Range/Splitter để điều khiển xe tải mượt như vô-lăng thật.',
    specs: [
      { label: 'Đầu ra trên Receiver', value: 'vJoy (Device 1: 4 trục, 70 nút)' },
      { label: 'Góc quay gợi ý', value: '900° (hoặc 1080° tùy sở thích đánh lái xe tải)' },
      { label: 'Hộp số gợi ý', value: 'H-Pattern kèm Range (1-6 ↔ 7-12) & Splitter (L ↔ H)' },
      { label: 'Trong Controls của game', value: 'Wheel mode · Steering Deadzone = 0 · Non-linearity = 0' }
    ],
    steps: [
      'Trên Receiver & Điện thoại: bật profile "Euro Truck Simulator 2" (hoặc ATS), Đầu ra = vJoy, Hộp số = H (nếu đi số sàn) hoặc AT (số tự động).',
      'Đặt Góc quay = 900°, Deadzone = 0%, Độ nhạy = 1.0 (lưu ý: bạn có thể nâng Độ nhạy lên 1.1 hoặc giảm góc về 720° nếu muốn quay đầu xe gọn hơn theo sở thích).',
      'Trong ETS2/ATS → Options → Controls: chọn Input = Keyboard + vJoy Device; kéo Steering Sensitivity lên 1.0, Steering Non-linearity = 0, Steering Deadzone = 0.',
      'Vào Keys & Buttons trong ETS2 để gán số 1–6, R, Range/Splitter, Xi-nhan, Đèn pha/cos, Còi, Phanh đỗ bằng cách bấm trực tiếp nút trên điện thoại khi màn hình game đang mở.'
    ],
    tips: [
      'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: nếu đánh lái trong ETS2 hơi chậm ở góc rộng, chỉnh Steering Sensitivity trong game nhỉnh lên ~1.1–1.2 hoặc hạ góc Lock-to-Lock xuống 720°.',
      'Nhớ dùng Driver & Hệ thống → "Áp dụng cấu hình chuẩn" nếu mới cài vJoy lần đầu.'
    ]
  },
  {
    id: 'game-forza-f1',
    category: 'games',
    badge: '08 · GAME: FORZA & F1/DIRT',
    title: 'Thiết lập chuẩn cho Forza Horizon / Motorsport & F1 / Dirt Rally',
    summary:
      'Dùng XInput (ViGEmBus) để Forza nhận ngay tay cầm Xbox không cần gán phức tạp, linh hoạt đổi giữa Vô-lăng, Joystick và Nút ◀▶.',
    specs: [
      { label: 'Đầu ra trên Receiver', value: 'XInput (ViGEmBus · Tay cầm Xbox 360)' },
      { label: 'Góc quay gợi ý', value: '360° – 540° (lái nhanh không trễ)' },
      { label: 'Kiểu lái trên Xbox', value: '🛞 Lái / 🕹️ Joy / ◀▶ Nút (ramp 60–140 ms)' },
      { label: 'Trong Advanced Controls', value: 'Steering Deadzone Inside = 0 · Outside = 100 · Linearity = 50 (tuyến tính trên Forza)' }
    ],
    steps: [
      'Đặt Đầu ra = XInput trên Receiver/điện thoại (Forza tự nhận tay cầm Xbox 360 ảo mà không bị lỗi không nhận vJoy).',
      'Nếu dùng Vô-lăng xoay: chỉnh Góc quay 360°–540° để vào cua kịp tốc độ cao; nếu thích đua rảnh tay: chạm tab "🕹️ Joy" hoặc "◀▶ Nút" ngay trên đầu khung lái.',
      'Trong Forza → Settings → Controls → Advanced Controls: giảm Steering Axis Deadzone Inside về 0 (hoặc 2 nếu tay cầm hay nhích nhẹ), tăng Outside lên 100 để dùng hết biên đánh lái.',
      'Với game bản Microsoft Store (UWP): bật Receiver chế độ Auto (app đã hỗ trợ đọc PID con dưới ApplicationFrameHost) hoặc chọn Thủ công nếu chạy nhiều cửa sổ.'
    ],
    tips: [
      'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: Forza vốn làm mượt đầu vào cho cần analog mặc định — nếu dùng Nút ◀▶ bạn hãy để Độ mượt nút trên Receiver khoảng 60–100 ms để không bị trễ kép.',
      'Nhấn thẳng một lần vào cửa sổ Forza trước khi bấm "Bắt đầu" trên điện thoại để game giữ quyền cửa sổ chính.'
    ]
  },
  {
    id: 'game-beamng-ac-fix',
    category: 'games',
    badge: '09 · BEAMNG, ASSETTO & SỬA LỖI',
    title: 'Thiết lập BeamNG.drive, Assetto Corsa / ACC & Sửa lỗi thường gặp',
    summary:
      'Chọn đầu ra phù hợp cho sim vật lý, hiểu cơ chế ngắt an toàn 150 ms khi Alt-Tab và xử lý các lỗi kẹt tín hiệu / giao diện cũ.',
    specs: [
      { label: 'BeamNG & Assetto Corsa', value: 'Hỗ trợ cả vJoy (nhiều nút/H-pattern) hoặc XInput' },
      { label: 'Góc quay gợi ý', value: '900° (Assetto / BeamNG xe phố) · 360°–540° (xe đua GT/F1)' },
      { label: 'Watchdog an toàn C#', value: '150 ms mất tín hiệu hoặc Alt-Tab tự trả toàn bộ về 0' },
      { label: 'Tự làm mới UI điện thoại', value: 'Tự xóa cache khi Gateway báo phiên bản ứng dụng mới' }
    ],
    steps: [
      'Trong BeamNG.drive / Assetto Corsa: nếu dùng vJoy, vào Controls → Bindings gán X Axis cho Steering, Y/Z cho Throttle/Brake, Linearity = 1.0 (tuyến tính ở Assetto) và Deadzone = 0%.',
      'Với cần số chữ H: chọn Hộp số = H trên điện thoại rồi vào game gán từng khe số 1..6 và R khi nhấn giữ trên H-shifter.',
      'Nếu thấy bấm "Bắt đầu" bị khóa hoặc chuyển tab bị dừng: bấm vào cửa sổ game trên Windows một lần (để game nhận focus), sau đó bấm "Bắt đầu" lại trên điện thoại.'
    ],
    tips: [
      'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: mỗi người quen lực trả lái (Auto-center 200–600 ms) và độ dốc Curve khác nhau — hãy thử vài vòng chạy thử rồi tinh chỉnh từng bước nhỏ và bấm "💾 Lưu cảm giác".',
      'Gặp lỗi "Chưa nhận driver" hoặc xe tự rồ ga khi mới mở game: kiểm tra Driver & Hệ thống trên Receiver Desktop trước khi vào game.'
    ]
  },
  {
    id: 'troubleshoot-quickfix',
    category: 'troubleshoot',
    badge: '10 · HỎI ĐÁP & SỬA LỖI',
    title: 'Xử lý nhanh: Alt-Tab dừng xe, Kẹt 50% ga, Giật lag & Cache giao diện',
    summary:
      'Danh sách kiểm tra từng bước khi game không nhận tay cầm, mất tín hiệu khi chuyển cửa sổ, hoặc giao diện điện thoại chưa tự làm mới sau khi nâng cấp.',
    specs: [
      { label: 'Watchdog nhả ga', value: '150 ms trong cầu C# tự đưa trục & nút về 0 khi mất gói' },
      { label: 'Cửa sổ chính (Focus)', value: 'Đọc được cả game Store UWP qua ApplicationFrameHost PID' },
      { label: 'Đường dây ổn định', value: 'Ưu tiên USB tethering khi Wi‑Fi gia đình nghẽn' },
      { label: 'Tự làm mới UI mới', value: 'So khớp appVersion từ Gateway để xóa cache cũ' }
    ],
    steps: [
      'Game báo không nhận nút hoặc ga kẹt sẵn 50%: mở tab "Driver & Hệ thống" trên PC Receiver, kiểm tra ViGEmBus/vJoy báo Sẵn sàng và bấm "Áp dụng cấu hình chuẩn" cho vJoy.',
      'Đang chạy bị dừng bất chợt hoặc khóa nút Bắt đầu: nhấn chuột một lần vào cửa sổ game trên PC để game chiếm lại Focus (hết Alt-Tab), sau đó nhấn Bắt đầu trên điện thoại.',
      'Cảm giác lái bị giật cục theo nhịp: đóng tab nền nặng trên điện thoại, bật USB tethering thay cho Wi‑Fi đông người dùng, giữ màn hình điện thoại ở tần số ổn định.',
      'Nếu vừa cập nhật Desktop Receiver bản mới mà giao diện điện thoại vẫn cũ: mở lại trang từ địa chỉ Gateway hoặc tải lại trang (app tự dọn cache cũ khi khác version).'
    ],
    tips: [
      'Luôn mở tab "Cấu hình Game & Kiểm tra" trên PC để nhìn thanh trục/nút nhảy thực tế trước khi mở game — giúp tách bạch lỗi đường truyền với lỗi gán nút trong game.'
    ]
  }
];
