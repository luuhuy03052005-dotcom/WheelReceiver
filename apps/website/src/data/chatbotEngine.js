import { GUIDE_CHAPTERS } from './guideLibrary.js';

export const GAME_QUICK_PROMPTS = [
  { id: 'ets2', label: 'ETS2 / ATS (Xe tải)', prompt: 'Hướng dẫn cài đặt chi tiết cho Euro Truck Simulator 2 / ATS' },
  { id: 'forza', label: 'Forza Horizon / Motorsport', prompt: 'Cách cài đặt Forza Horizon không bị lỗi driver và đánh lái mượt' },
  { id: 'beamng', label: 'BeamNG.drive / Assetto Corsa', prompt: 'Thiết lập BeamNG.drive và Assetto Corsa (1:1 & H-pattern)' },
  { id: 'f1', label: 'F1 / Dirt Rally', prompt: 'Cài đặt góc quay và Xbox Joystick / Nút cho F1 hoặc Dirt' },
  { id: 'wheel', label: 'Chỉnh Vô-lăng & 1:1', prompt: 'Cách chỉnh Lock-to-Lock, Deadzone, Độ nhạy và Trả lái mượt 1:1' },
  { id: 'hud', label: 'Chỉnh Bố cục & Lưu nút', prompt: 'Hướng dẫn thêm/xóa nút, chỉnh kích thước và lưu Bố cục HUD' },
  { id: 'fix', label: 'Sửa lỗi / Alt-Tab / 50%', prompt: 'Game không nhận tay cầm, kẹt 50% ga hoặc Alt-Tab bị dừng phải làm sao?' }
];

const KEYWORD_RULES = [
  {
    chapterId: 'game-ets2-ats',
    keywords: ['ets2', 'ets', 'ats', 'euro truck', 'american truck', 'xe tải', 'range', 'splitter', 'xi-nhan', 'đèn'],
    title: 'Thiết lập chuẩn cho Euro Truck Simulator 2 (ETS2) & ATS',
    onReceiver: [
      'Chọn Profile: Euro Truck Simulator 2 (hoặc ATS), Đầu ra = vJoy (để dùng đủ 4 trục + 70 nút + hộp số sàn H).',
      'Cài đặt Vô-lăng: Góc quay Lock-to-Lock = 900° (hoặc 720°/1080° tùy thích), Deadzone vô-lăng = 0%, Độ nhạy = 1.0.',
      'Chọn Hộp số = H nếu muốn gạt cần số chữ H (6+R) và bật công tắc RANGE (1-6 ↔ 7-12) / SPLIT (L ↔ H).'
    ],
    inGame: [
      'Options → Controls: chọn Controller = Keyboard + vJoy Device.',
      'Kéo Steering Deadzone = 0, Steering Non-linearity = 0 để bánh lái xoay trùng 1:1.',
      'Vào Keys & Buttons để chạm trực tiếp các nút trên điện thoại (Xi-nhan, Đèn, Còi, Phanh đỗ, Số 1–6) để game nhận ánh xạ.'
    ],
    tip: 'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: nếu quay đầu xe tải thấy cần xoay nhiều vòng quá, bạn có thể hạ góc trên Receiver xuống 720° hoặc tăng nhẹ Độ nhạy lên 1.15 rồi bấm "💾 Lưu cảm giác".'
  },
  {
    chapterId: 'game-forza-f1',
    keywords: ['forza', 'horizon', 'motorsport', 'f1', 'dirt', 'rally', 'xinput', 'xbox', 'joystick', 'nút bấm', 'nút trái'],
    title: 'Thiết lập chuẩn cho Forza Horizon / Motorsport & F1 / Dirt',
    onReceiver: [
      'Chọn Đầu ra = XInput (ViGEmBus · Tay cầm Xbox 360) — Forza nhận cực kỳ ổn định chuẩn này thay vì vJoy.',
      'Góc quay nếu lái bằng Vô-lăng xoay: đặt 360° hoặc 540° để phản xạ vào cua nhanh.',
      'Có thể chạm 1 lần trên tiêu đề khung lái để đổi giữa 🛞 Lái / 🕹️ Joy (Joystick) / ◀▶ Nút (chỉnh Độ mượt nút 60–140 ms trong Cài đặt).'
    ],
    inGame: [
      'Vào Settings → Controls → Advanced Controls trong Forza.',
      'Đặt Steering Axis Deadzone Inside = 0 (hoặc 2 nếu thích có khoảng nghỉ nhỏ), Deadzone Outside = 100.',
      'Với Nút ◀▶ trên điện thoại: không cần tăng thêm Deadzone trong game để tránh trễ nhịp đánh lái.'
    ],
    tip: 'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: mỗi dòng xe (Drift / GT / Rally) hợp độ mượt ramp & góc quay khác nhau — hãy thử vài đoạn cua rồi tinh chỉnh dần.'
  },
  {
    chapterId: 'game-beamng-ac-fix',
    keywords: ['beamng', 'beam', 'assetto', 'corsa', 'acc', 'drift', 'sim'],
    title: 'Thiết lập chuẩn cho BeamNG.drive & Assetto Corsa / ACC',
    onReceiver: [
      'Chọn Profile tương ứng (Auto hoặc Thủ công), Đầu ra = vJoy (nếu thích nhiều nút/H-pattern) hoặc XInput (gọn nhẹ).',
      'Cài đặt Vô-lăng: Góc quay 900° cho xe phố / drift trên BeamNG & Assetto Corsa, hoặc 360°–540° cho xe GT trên ACC.',
      'Giữ Deadzone vô-lăng = 0%, Độ nhạy = 1.0, Tần số yêu cầu = 60 Hz hoặc 120 Hz (nếu màn hình điện thoại hỗ trợ).'
    ],
    inGame: [
      'Trong BeamNG / Assetto Controls → Axis Settings: chọn Steering Axis (vJoy X hoặc Xbox Left X), đặt Deadzone = 0% và Linearity = 1.0 (hoặc Gamma = 1.0 ở Assetto).',
      'Kiểm tra xem Ga/Phanh có bị đảo ngược trục (Inverted) không — nếu có thì tick đảo chiều ngay tại phần axis của game.'
    ],
    tip: 'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: chỉnh tốc độ Trả lái (Auto-center 250–600 ms) trên điện thoại giúp cảm giác tự trả vô-lăng sau khi drift mượt hơn.'
  },
  {
    chapterId: 'sync-1to1-steering',
    keywords: ['vô-lăng', 'vo lang', 'góc quay', '900', '1080', 'deadzone', 'độ nhạy', 'curve', 'trả lái', 'cân tâm', '1:1', 'mượt'],
    title: 'Tinh chỉnh Vô-lăng & Đồng bộ 1:1',
    onReceiver: [
      'Lock-to-Lock (90°–1080°): đổi nhanh qua pill góc quay ở chân thẻ hoặc thanh trượt trong Cài đặt.',
      'Deadzone = 0% & Độ nhạy = 1.0 cho tuyến tính 1:1; muốn đánh lái gắt hơn ở tâm có thể chỉnh Độ nhạy 1.1–1.5.',
      'Trả lái (100–1200 ms, mặc định 400 ms): chỉnh tốc độ tự hồi vô-lăng về 0° khi thả tay. Nút "Cân tâm" đưa gốc lệch về 0°.'
    ],
    inGame: [
      'Luôn đặt Deadzone = 0 và Non-linearity = 0 trong phần Controls của mọi game đua xe.',
      'Chỉnh góc xoay vô-lăng trong game trùng khớp với giá trị Lock-to-Lock trên điện thoại.'
    ],
    tip: 'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất: đừng quên bấm nút "💾 Lưu cảm giác" cuối thẻ Cảm giác điều khiển sau khi chỉnh.'
  },
  {
    chapterId: 'transmission-hud-layout',
    keywords: ['bố cục', 'bo cuc', 'thêm nút', 'xóa nút', 'lưu', 'save', 'hộp số', 'h-pattern', 'chữ h', 'danh sách nút', 'kích thước'],
    title: 'Tùy biến Bố cục HUD, Danh sách nút & Hộp số',
    onReceiver: [
      'Bấm "Bố cục" → kéo trực tiếp 3 khối chính (Vô-lăng, Hộp số, Bàn đạp) hoặc các nút phụ.',
      'Bấm "➕ Danh sách nút" để mở Modal tìm kiếm & lọc theo nhóm, thêm/xóa hoặc nhân bản nút.',
      'Chạm vào nút trên màn hình để chỉnh cỡ (36–140 px), độ mờ, tỉ lệ khối chính (50%–180%) hoặc bấm dấu ✕ đỏ để xóa nhanh. Luôn bấm "💾 Lưu & Xong" được ghim ở góc phải trên cùng.'
    ],
    inGame: [
      'Bố cục được tách riêng hoàn toàn giữa chế độ Xbox (:xinput) và vJoy (:vjoy) nên bạn yên tâm chỉnh không bị lẫn nút.',
      'Với cần số chữ H: gán số 1..6 và R (kèm Range/Splitter nếu chơi xe tải) trực tiếp trong phần Bindings của game.'
    ],
    tip: 'Khi đổi điện thoại mới hoặc xóa cache trình duyệt, bấm "📥 Tải PC" trong thanh Bố cục để kéo lại layout đã lưu trên máy tính.'
  },
  {
    chapterId: 'driver-vigem-vjoy',
    keywords: ['lỗi', 'không nhận', 'kẹt', '50%', 'alt-tab', 'dừng', 'driver', 'vigem', 'vjoy', 'usb', 'wifi', 'pin', 'giật'],
    title: 'Khắc phục lỗi Driver, Kẹt 50%, Mất focus & Kết nối',
    onReceiver: [
      'Nếu game không nhận vJoy hoặc ga/phanh giữ sẵn 50%: mở tab "Driver & Hệ thống" trên Receiver PC → bấm "Áp dụng cấu hình chuẩn" (4 trục X,Y,Z,Rx · 70 nút).',
      'Nếu bị dừng giữa chừng khi bấm Alt-Tab: cơ chế an toàn (watchdog 150 ms + focus check) tự nhả ga về 0. Hãy bấm chuột vào cửa sổ game trên PC rồi nhấn Bắt đầu lại trên điện thoại.',
      'Nếu mạng Wi‑Fi chập chờn: cắm cáp bật USB tethering rồi kết nối qua địa chỉ adapter USB.'
    ],
    inGame: [
      'Với game không nằm trong danh sách tự động: chọn Profile = Thủ công, điền tên file .exe chính xác và bấm "Lưu & áp dụng profile".',
      'Nếu nút tay cầm ảo bị trùng phím bàn phím, chỉ giữ 1 nguồn ánh xạ hoặc dùng phần Ánh xạ chức năng của Receiver.'
    ],
    tip: 'Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất — kiểm tra tab "Cấu hình Game & Kiểm tra" trên PC để chắc chắn trục/nút nhảy đúng trước khi vào game.'
  }
];

/**
 * Generates compact verified system prompt for Gemini API (when GEMINI_API_KEY is configured on server).
 */
export function buildGeminiSystemPrompt() {
  const chapterSummary = GUIDE_CHAPTERS.map(
    c => `[${c.badge}] ${c.title}: ${c.summary} | Specs: ${c.specs.map(s => `${s.label}=${s.value}`).join('; ')}`
  ).join('\n');

  return [
    'Bạn là Trợ lý Cẩm nang kỹ thuật chính thức của ứng dụng WheelReceiver (biến điện thoại thành tay lái cho PC Windows).',
    'Nguyên tắc bắt buộc:',
    '1. Trả lời bằng tiếng Việt rõ ràng, súc tích, chia 3 phần ngắn: (A) Cài đặt trên WheelReceiver (Điện thoại & PC), (B) Cài đặt trong Controls của Game, (C) Mẹo tối ưu theo sở thích.',
    '2. CHỈ dùng đúng các thông số có thật trong dữ liệu dưới đây. Tuyệt đối KHÔNG bịa thông số độ trễ (ms RTT cụ thể), không hứa hẹn tương thích mọi game, không bịa tính năng không tồn tại.',
    '3. KHÔNG dùng ký tự Markdown như dấu **, * hay ###; chỉ dùng chữ thuần, số 1/2/3 hoặc dấu • đầu dòng.',
    '4. Luôn nhắc rõ: "Lưu ý setting trên cả game và trên Receiver tùy theo sở thích để có trải nghiệm mượt mà nhất."',
    '',
    'Dữ liệu kỹ thuật WheelReceiver xác thực:',
    chapterSummary
  ].join('\n');
}

/**
 * Deterministic smart local guide matcher used both directly and as resilient fallback when Gemini is unconfigured/unavailable.
 */
export function matchGuideQuery(message, gameHint = '') {
  const combined = `${gameHint || ''} ${message || ''}`.trim().toLowerCase();
  let bestRule = KEYWORD_RULES[KEYWORD_RULES.length - 1];
  let bestScore = -1;

  for (const rule of KEYWORD_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        score += kw.length > 4 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestScore <= 0 && !combined) {
    bestRule = KEYWORD_RULES[0];
  }

  return {
    title: bestRule.title,
    suggestedChapterId: bestRule.chapterId,
    onReceiver: bestRule.onReceiver,
    inGame: bestRule.inGame,
    tip: bestRule.tip,
    answer: [
      `${bestRule.title}`,
      '',
      '1) Trên WheelReceiver (Điện thoại & PC):',
      ...bestRule.onReceiver.map(line => `• ${line}`),
      '',
      '2) Trong cài đặt Controls của Game:',
      ...bestRule.inGame.map(line => `• ${line}`),
      '',
      `💡 ${bestRule.tip}`
    ].join('\n')
  };
}
