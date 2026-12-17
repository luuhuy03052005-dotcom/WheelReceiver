const repo = 'https://github.com/luuhuy03052005-dotcom/WheelReceiver';

export const links = {
  source: repo,
  releases: `${repo}/releases`,
  issues: `${repo}/issues`
};

export const product = {
  name: 'WheelReceiver',
  headline: {
    intro: 'Điện thoại của bạn.',
    accent: 'Tay lái của bạn.'
  },
  description: 'Vô lăng, bàn đạp và cần số trên màn hình cảm ứng. Ghép nối điện thoại với PC Windows qua mạng nội bộ.',
};

export const features = [
  {
    label: '01 / ĐIỀU KHIỂN',
    title: 'Vô lăng cảm ứng & Bàn đạp',
    text: 'Vô lăng cảm ứng góc quay rộng mượt mà, bàn đạp Ga / Phanh / Côn phản hồi đa điểm cùng tính năng cân tâm góc lái 1 chạm.',
    image: './controller-at.png',
    alt: 'Ảnh chụp thực tế chế độ điều khiển vô lăng và bàn đạp trên điện thoại'
  },
  {
    label: '02 / HỘP SỐ & CỤM NÚT',
    title: 'Hộp số sàn H-Pattern & Số AT',
    text: 'Hộp số sàn 6 cấp H-pattern kèm số lùi R hoặc chế độ số tự động P-R-N-D. Tích hợp nút Start/Stop engine viền LED và xi-nhan.',
    image: './controller-h-pattern.png',
    alt: 'Ảnh chụp thực tế chế độ hộp số H-pattern và các nút điều khiển trên điện thoại'
  },
  {
    label: '03 / KẾT NỐI PC',
    title: 'Trung tâm Receiver trên Windows',
    text: 'Ứng dụng máy tính tự động nhận diện game, xuất tín hiệu XInput/vJoy độ trễ thấp, kết nối mượt qua Wi-Fi nội bộ hoặc cáp USB Tethering.',
    image: './setup-receiver.png',
    alt: 'Ảnh chụp thực tế ứng dụng WheelReceiver trên máy tính Windows'
  },
];

export const gameGuides = [
  {
    id: 'forza',
    name: 'Forza Horizon 5 / 4',
    badge: 'Đua xe thế giới mở',
    backend: 'XInput (Xbox 360 controller)',
    mode: 'Số tự động AT hoặc MT (Lên/Xuống số)',
    steerRange: '540° – 720°',
    appSettings: {
      tickRate: '100 Hz',
      smoothing: '15% – 20%',
      deadzone: '0%',
      recommendation: 'Dùng chuẩn XInput để Forza tự động nhận diện như tay cầm Xbox chính thức mà không cần cài thêm driver phức tạp.'
    },
    gameSettings: [
      { label: 'Steering Linearity (Độ tuyến tính góc lái)', value: '50 (Chuẩn tỷ lệ 1:1)' },
      { label: 'Steering Deadzone Inside (Vùng chết trong)', value: '0 (Phản hồi nhạy ngay khi chạm)' },
      { label: 'Steering Deadzone Outside (Vùng chết ngoài)', value: '100 (Hết hành trình)' },
      { label: 'Controller Layout (Sơ đồ tay cầm)', value: 'Default Gamepad Layout 1' },
      { label: 'Acceleration & Deceleration Deadzone', value: '0 Inside / 100 Outside' }
    ],
    proTip: 'Trong menu Settings -> Advanced Controls của Forza, việc kéo Steering Deadzone Inside về 0 sẽ triệt tiêu hoàn toàn độ trễ ảo, giúp xe đánh lái tức thì theo từng chuyển động ngón tay.'
  },
  {
    id: 'ets2',
    name: 'Euro Truck Simulator 2 / ATS',
    badge: 'Mô phỏng xe tải đường dài',
    backend: 'vJoy (Hỗ trợ 70 nút & trục mở rộng)',
    mode: 'H-Pattern (Hộp số sàn Range / Splitter)',
    steerRange: '900° – 1080°',
    appSettings: {
      tickRate: '60 Hz – 100 Hz',
      smoothing: '25% (Êm ái cho vô lăng xe tải lớn)',
      deadzone: '0%',
      recommendation: 'Chọn Profile ETS2 trong WheelReceiver để mở khóa các nút chức năng xe tải: Cần gạt xi-nhan, gạt mưa, đèn pha/cos, phanh động cơ Retarder.'
    },
    gameSettings: [
      { label: 'Kiểu điều khiển (Controller Type)', value: 'Vô lăng (Wheel) qua vJoy Device' },
      { label: 'Steering Sensitivity (Độ nhạy vô lăng)', value: '100% (Kéo tối đa sang phải)' },
      { label: 'Steering Non-Linearity (Phi tuyến)', value: '0% (Kéo kịch sang trái để góc quay 1:1)' },
      { label: 'Kiểu hộp số (Transmission Type)', value: 'H-Shifter (Range-Splitter 12–18 số)' },
      { label: 'Trục côn (Clutch Axis)', value: 'vJoy Slider 1 (Centered/Inverted)' }
    ],
    proTip: 'Kéo thanh Steering Non-Linearity về 0% là thiết lập cốt lõi: góc xoay 900° trên điện thoại sẽ khớp từng milimet với vô lăng trong cabin xe tải, hoàn toàn không bị giật lệch tâm.'
  },
  {
    id: 'beamng',
    name: 'BeamNG.drive',
    badge: 'Vật lý phá hủy & Mô phỏng xe hơi',
    backend: 'vJoy hoặc XInput',
    mode: 'H-Pattern 6 cấp + Côn tay (MTC)',
    steerRange: '900°',
    appSettings: {
      tickRate: '100 Hz (Tần số phản hồi vật lý cao)',
      smoothing: '10% – 15%',
      deadzone: '0%',
      recommendation: 'Kích hoạt bàn đạp Côn và hộp số 6 cấp để cảm nhận điểm bắt côn (clutch bite point), đề-pa dốc và chết máy thực tế.'
    },
    gameSettings: [
      { label: 'Steering Filter (Bộ lọc góc lái)', value: 'Direct (Khuyến nghị) hoặc Gamepad Smooth' },
      { label: 'Steering Linearity', value: '1.0' },
      { label: 'Steering Deadzone', value: '0.00' },
      { label: 'Clutch / Gearbox Behavior', value: 'Realistic Manual (Số sàn chân thực)' },
      { label: 'Force Feedback Filter', value: 'Tắt (Tránh xung đột tín hiệu ảo)' }
    ],
    proTip: 'Trong menu Controls -> Hardware của BeamNG, chọn bộ lọc Direct thay vì Keyboard/Gamepad để thuật toán vật lý của BeamNG nhận tín hiệu góc xoay thô trực tiếp, phản hồi cua cực kỳ sắc sảo.'
  },
  {
    id: 'assetto',
    name: 'Assetto Corsa / Dirt Rally',
    badge: 'Mô phỏng đua xe thể thao (Sim Racing)',
    backend: 'vJoy hoặc XInput',
    mode: 'H-Pattern hoặc MT Sequential (Lên/xuống số)',
    steerRange: '900° (Hoặc 540° cho Dirt Rally)',
    appSettings: {
      tickRate: '100 Hz – 120 Hz',
      smoothing: '10% (Tối đa hóa độ nhạy)',
      deadzone: '0%',
      recommendation: 'Khuyến nghị kết nối qua cáp USB Tethering để đạt độ trễ phản hồi dưới 2ms khi drift hoặc ôm cua ở tốc độ 200+ km/h.'
    },
    gameSettings: [
      { label: 'Steering Gamma (Hệ số cong)', value: '1.0 (Hoàn toàn tuyến tính)' },
      { label: 'Steering Filter', value: '0%' },
      { label: 'Speed Sensitivity (Giảm lái theo tốc độ)', value: '0 (Tránh bị game can thiệp góc cua)' },
      { label: 'Brake Gamma (Độ nén phanh)', value: '1.8 – 2.4 (Cảm giác đạp phanh mút dần)' },
      { label: 'Deadzone Ga & Phanh', value: '0%' }
    ],
    proTip: 'Hãy tắt Speed Sensitivity về 0 trong Content Manager / Game Settings. Điều này giúp bạn kiểm soát góc lái độc lập 100% thay vì bị game can thiệp tự động giảm góc lái khi chạy tốc độ cao.'
  }
];

export const steps = [
  {
    step: '01',
    tag: 'Receiver trên Windows',
    title: 'Khởi chạy Receiver trên PC',
    text: 'Mở ứng dụng WheelReceiver trên PC Windows. Ứng dụng tự động phát hiện IP máy tính, tạo cầu nối virtual gamepad và hiển thị mã PIN kết nối an toàn.',
    image: './setup-receiver.png',
    alt: 'Ảnh chụp thực tế ứng dụng WheelReceiver trên máy tính Windows'
  },
  {
    step: '02',
    tag: 'Quét QR hoặc Nhập PIN',
    title: 'Ghép nối điện thoại với PC',
    text: 'Dùng camera điện thoại quét mã QR hoặc gõ địa chỉ IP vào trình duyệt. Nhập mã PIN 6 số hiển thị trên PC để ghép nối mã hóa an toàn qua Wi-Fi hoặc USB Tethering.',
    image: './setup-qr.png',
    alt: 'Ảnh chụp thực tế giao diện nhập PIN và kết nối thiết bị trên điện thoại'
  },
  {
    step: '03',
    tag: 'Vào game & Trải nghiệm',
    title: 'Kiểm tra tín hiệu & Lái xe',
    text: 'Giao diện vô lăng, chân ga, phanh và cần số lập tức kích hoạt. Chọn profile tựa game tương ứng, vào game và cảm nhận từng góc cua chân thực.',
    image: './setup-gameplay.png',
    alt: 'Ảnh chụp thực tế giao diện điều khiển WheelReceiver trong trạng thái hoạt động'
  },
];

export const faqs = [
  {
    question: 'Làm sao để điều khiển mượt mà nhất, không bị trễ hay giật khựng?',
    answer: 'Cách tối ưu nhất là sử dụng cáp USB Tethering (cắm cáp sạc USB nối điện thoại với PC -> bật "Chia sẻ kết nối qua USB" trên điện thoại). Độ trễ sẽ giảm xuống dưới 2ms, tín hiệu liên tục 100Hz. Ngoài ra, trong cài đặt game hãy giảm Deadzone Inside về 0 và chỉnh Steering Linearity về 50 (hoặc 1.0) theo hướng dẫn ở mục Tối Ưu Game.'
  },
  {
    question: 'Tôi nên chọn chuẩn xuất XInput hay vJoy cho game của mình?',
    answer: 'Với các game arcade / simcade như Forza Horizon, Need for Speed, The Crew: Chọn XInput để game nhận diện như tay cầm Xbox 360 tiêu chuẩn (không cần cài driver thêm). Với các game mô phỏng nâng cao như Euro Truck Simulator 2, BeamNG.drive, Assetto Corsa: Chọn vJoy để hỗ trợ tới 70 nút, gán riêng từng vị trí hộp số sàn 6 cấp H-pattern, lẫy số, xi-nhan và cần gạt.'
  },
  {
    question: 'Điện thoại và máy tính kết nối với nhau bằng những cách nào?',
    answer: 'Bạn có thể kết nối bằng 2 cách: (1) Mạng Wi-Fi nội bộ: Điện thoại và PC kết nối chung vào 1 mạng Wi-Fi (khuyên dùng Wi-Fi 5GHz để tránh nhiễu sóng). (2) Cáp USB Tethering: Cắm dây sạc USB từ điện thoại vào PC và bật USB Tethering. Ứng dụng tự động cấp địa chỉ IP nội bộ an toàn và nhanh nhất.'
  },
  {
    question: 'Làm thế nào để quét mã QR và đăng nhập lần đầu?',
    answer: 'Khi mở WheelReceiver trên máy tính, phần mềm sẽ hiển thị một mã QR kèm địa chỉ IP và mã PIN 6 số (ví dụ: 582491). Bạn chỉ cần mở camera điện thoại quét mã QR hoặc gõ địa chỉ IP vào trình duyệt di động, sau đó nhập mã PIN là hệ thống tự động lưu token xác thực vĩnh viễn cho những lần chơi sau.'
  },
  {
    question: 'Tại sao xoay điện thoại mà trong game xe phản hồi chậm hoặc không mượt?',
    answer: 'Nguyên nhân thường do cài đặt mặc định trong game có vùng chết (Deadzone) quá lớn hoặc bật tính năng Speed Sensitivity (tự hãm góc cua theo tốc độ). Hãy vào mục Options -> Controls của game: đưa Deadzone về 0, chỉnh Linearity về 50 (hoặc 1.0) và chọn bộ lọc lái sang Direct hoặc Gamepad Smooth.'
  },
  {
    question: 'Cách dùng hộp số sàn H-Pattern và chân côn (Clutch) trong ETS2 và BeamNG?',
    answer: 'Trong WheelReceiver, bạn chuyển chế độ hộp số sang H-Pattern hoặc MTC (Manual + Clutch). Trong game (ETS2/BeamNG), vào phần cài đặt hộp số chọn kiểu "H-Shifter / Manual Realistic", sau đó gán các số 1 đến 6 và số lùi R tương ứng với các nút từ phần mềm gửi sang.'
  },
  {
    question: 'Có cần tắt Windows Defender Firewall để kết nối không?',
    answer: 'Không cần tắt toàn bộ tường lửa. Lần đầu mở WheelReceiver trên Windows, bạn chỉ cần nhấn "Allow Access" khi Windows hiển thị thông báo tường lửa. Nếu lỡ bấm chặn, bạn chỉ cần nhấn nút "Kiểm tra Firewall" trên giao diện Receiver để phần mềm tự động tạo quy tắc cho phép cổng 32178.'
  },
  {
    question: 'Tôi có thể vừa chơi vừa cắm sạc điện thoại không?',
    answer: 'Hoàn toàn được! Đặc biệt khi sử dụng kết nối qua cáp USB Tethering, máy tính sẽ vừa truyền tín hiệu điều khiển siêu tốc vừa cấp nguồn sạc liên tục cho điện thoại, bạn có thể thỏa sức lái xe nhiều giờ liền mà không lo hết pin.'
  }
];
