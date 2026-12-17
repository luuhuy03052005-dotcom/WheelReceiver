export const SITE_CONTENT = {
  brand: 'WheelReceiver',
  hero: {
    eyebrow: 'ĐIỀU KHIỂN LÁI XE QUA ĐIỆN THOẠI',
    title: 'Biến điện thoại thành tay lái.',
    description:
      'Dùng điện thoại để xoay lái, điều khiển ga, phanh và hộp số trên PC Windows qua Wi‑Fi nội bộ hoặc USB tethering.',
    primaryCta: 'Mở thư viện cẩm nang',
    secondaryCta: 'Xem bản tải Windows',
    marqueeItems: [
      'Xoay vô-lăng 90°–1080°',
      'Xbox XInput · ViGEmBus',
      'vJoy 4 trục · 70 nút',
      'H-Pattern 6 số + Lùi',
      'Chuyển Lái / Joystick / Nút',
      'Wi‑Fi & USB Tethering',
      'Nhận diện Game tự động',
      'Bảo vệ trung tính 150 ms'
    ],
    screens: [
      {
        id: 'wheel-at',
        label: 'Vô-lăng & AT',
        badge: 'Bước 01 · Cảm giác lái',
        caption: 'Vô-lăng cảm ứng xoay mượt, đồng bộ tuyến tính với bàn đạp Ga / Phanh tách biệt.',
        guideId: 'sync-1to1-steering',
        image: '/images/hero-controller.png',
        alt: 'Giao diện vô-lăng, nút Xbox và bàn đạp WheelReceiver trên điện thoại'
      },
      {
        id: 'xbox-joystick',
        label: 'Xbox Joystick',
        badge: 'Bước 02 · Linh hoạt XInput',
        caption: 'Chuyển tức thì giữa Vô-lăng, Cần gạt Joystick và Nút Trái/Phải chỉ bằng 1 chạm.',
        guideId: 'xbox-three-modes',
        image: '/images/controller-xbox-modes.png',
        alt: 'Chế độ Joystick và bộ chuyển 3 kiểu lái Xbox trên điện thoại'
      },
      {
        id: 'h-pattern',
        label: 'Hộp số chữ H',
        badge: 'Bước 03 · Xe tải & Sim',
        caption: 'Hộp số sàn H-pattern kèm công tắc Range/Splitter và trình sắp xếp nút tự do.',
        guideId: 'transmission-hud-layout',
        image: '/images/controller-h-pattern.png',
        alt: 'Hộp số sàn H-pattern và bảng điều khiển xe tải trên điện thoại'
      },
      {
        id: 'receiver-pc',
        label: 'Receiver PC',
        badge: 'Bước 04 · Nhận trên Windows',
        caption: 'Theo dõi từng trục lái, nút bấm và tự nhận diện game đang chạy ngay trên Windows.',
        guideId: 'driver-vigem-vjoy',
        image: '/images/receiver-pc.png',
        alt: 'Giao diện Windows WheelReceiver ở tab Cấu hình Game & Kiểm tra'
      }
    ]
  },
  iosSetup: {
    eyebrow: 'IPHONE & IPAD',
    heading: 'Không cần tải ứng dụng từ App Store.',
    subheading:
      'Dùng bộ điều khiển ngay trong Safari. Thêm biểu tượng vào Màn hình chính để mở lại dễ hơn.',
    steps: [
      {
        num: '01',
        title: 'Mở bằng Safari',
        body: 'Mở địa chỉ mà Receiver hiển thị trên PC.'
      },
      {
        num: '02',
        title: 'Chọn Chia sẻ',
        body: 'Chạm nút Chia sẻ hoặc mở menu trang rồi chọn Chia sẻ.'
      },
      {
        num: '03',
        title: 'Thêm vào Màn hình chính',
        body: 'Cuộn bảng chia sẻ hoặc chạm Xem thêm để tìm mục này.'
      },
      {
        num: '04',
        title: 'Chạm Thêm',
        body: 'Bật “Mở dưới dạng ứng dụng web” nếu có, rồi chạm Thêm.'
      }
    ]
  },
  storyActs: {
    eyebrow: 'CÂU CHUYỆN TRẢI NGHIỆM',
    heading: 'Điều khiển theo cách bạn quen.',
    subheading: 'Ba nhóm tính năng chính: kiểu lái, bố cục điều khiển và Receiver trên Windows.',
    chapters: [
      {
        id: 'act-steering',
        tag: 'CẢM GIÁC LÁI',
        title: 'Ba kiểu lái trên điện thoại',
        summary: 'Chọn vô-lăng cảm ứng, cần gạt joystick hoặc nút trái/phải khi dùng đầu ra Xbox.',
        highlights: ['Góc 90°–1080°', 'Joystick & Nút ◀ ▶', 'Ga & Phanh độc lập'],
        image: '/images/controller-xbox-modes.png',
        imageAlt: 'Màn hình chuyển 3 chế độ lái Xbox Joystick trên điện thoại',
        guideId: 'xbox-three-modes'
      },
      {
        id: 'act-cockpit',
        tag: 'HỘP SỐ & BỐ CỤC',
        title: 'Hộp số và bố cục tùy chỉnh',
        summary: 'Chọn số tự động, số sàn hoặc hộp số chữ H. Sắp xếp và lưu các nút ngay trên điện thoại.',
        highlights: ['AT / MT / H-Pattern', 'Tách bố cục Xbox & vJoy', 'Tìm kiếm danh sách nút'],
        image: '/images/controller-h-pattern.png',
        imageAlt: 'Màn hình hộp số H-pattern và nút buồng lái tùy biến',
        guideId: 'transmission-hud-layout'
      },
      {
        id: 'act-windows',
        tag: 'WINDOWS RECEIVER',
        title: 'Kiểm tra tín hiệu trên Windows',
        summary: 'Chọn đầu ra Xbox qua ViGEmBus hoặc vJoy, rồi kiểm tra trục lái, bàn đạp và nút trước khi vào game.',
        highlights: ['ViGEmBus & vJoy', 'Ghép đôi bằng PIN 6 số'],
        image: '/images/receiver-pc.png',
        imageAlt: 'Giao diện Windows WheelReceiver hiển thị profile và kiểm tra trục điều khiển',
        guideId: 'driver-vigem-vjoy'
      }
    ]
  },
  librarySection: {
    eyebrow: 'THƯ VIỆN CẨM NANG CHI TIẾT',
    heading: 'Mọi cài đặt, bố cục & mẹo từng game.',
    subheading:
      'Chọn từng chủ đề bên trái hoặc dùng Chatbot góc phải để hỏi nhanh theo đúng tên game bạn đang chơi. Lưu ý chỉnh cả cài đặt trong game lẫn trên Receiver tùy theo sở thích để đạt độ mượt cao nhất.'
  },
  connect: {
    eyebrow: 'QUY TRÌNH 3 BƯỚC',
    heading: 'Kết nối điện thoại với PC theo 3 bước.',
    subheading: 'Hoạt động hoàn toàn trên mạng nội bộ Wi‑Fi hoặc chia sẻ mạng USB tethering.',
    steps: [
      {
        num: '01',
        title: 'Mở Receiver trên Windows',
        body: 'Chạy ứng dụng WheelReceiver trên PC để kiểm tra sẵn driver ViGEmBus / vJoy và tạo phiên chờ ghép đôi.'
      },
      {
        num: '02',
        title: 'Kết nối Wi‑Fi LAN hoặc USB tethering',
        body: 'Mở địa chỉ hiển thị trên trình duyệt điện thoại và nhập mã PIN 6 chữ số dùng một lần để kết nối an toàn.'
      },
      {
        num: '03',
        title: 'Kiểm tra tín hiệu & vào game',
        body: 'Thử xoay lái, ga phanh ở màn hình kiểm tra, chọn đúng chế độ XInput hay vJoy cho game rồi nhấn Bắt đầu.'
      }
    ]
  },
  plansSection: {
    eyebrow: 'GÓI SỬ DỤNG',
    heading: 'Minh bạch ngay từ bản đầu tiên.',
    subheading: 'Các gói dành cho bộ nhận trên Windows hiện đang trong giai đoạn chuẩn bị mở bán.'
  },
  downloadSection: {
    eyebrow: 'TẢI XUỐNG WINDOWS',
    heading: 'Kiểm tra trạng thái và tải bộ cài Windows.',
    subheading: 'Chỉ mở liên kết tải trực tiếp khi tệp cài đặt và metadata được xác minh hợp lệ.'
  },
  faq: {
    heading: 'Hỏi đáp & Xử lý nhanh',
    quickItems: [
      {
        q: 'Cần cài đặt trên thiết bị nào?',
        a: 'Cài Receiver trên PC Windows. Trên iPhone hoặc iPad, mở địa chỉ mà Receiver hiển thị bằng Safari.'
      },
      {
        q: 'Điện thoại kết nối với PC như thế nào?',
        a: 'Dùng cùng mạng Wi‑Fi hoặc chia sẻ mạng qua USB (USB tethering). Ghép đôi bằng mã PIN hiển thị trên Receiver.'
      },
      {
        q: 'Có hồ sơ điều khiển nghĩa là game đã tương thích?',
        a: 'Hồ sơ điều khiển cung cấp cấu hình gợi ý. Hãy kiểm tra việc nhận trục và nút trong phần cài đặt của game.'
      },
      {
        q: 'Các gói sử dụng đã mở bán chưa?',
        a: 'Cả ba gói đang ở trạng thái “Sắp ra mắt”. Giá và điều kiện sử dụng sẽ được công bố khi mở bán.'
      }
    ],
    items: [
      {
        q: 'Làm sao để vô-lăng trên điện thoại xoay khớp 1:1 với vô-lăng trong game?',
        a: 'Trên Receiver/điện thoại giữ Deadzone vô-lăng = 0%, Độ nhạy = 1.0 và chọn Lock-to-Lock (ví dụ 900° cho ETS2 hoặc 360°–540° cho Forza). Trong phần Controls của game, đưa Steering Deadzone về 0 và Non-linearity về 0, đồng thời lưu ý setting cả trên game và trên Receiver tùy theo sở thích để mượt mà nhất.'
      },
      {
        q: 'Khi nào dùng ViGEmBus (XInput) và khi nào dùng vJoy?',
        a: 'Chọn XInput (ViGEmBus) cho các game chuộng tay cầm Xbox như Forza Horizon, Forza Motorsport, F1 hoặc khi muốn dùng chế độ Joystick / Nút ◀▶ trên điện thoại. Chọn vJoy (4 trục X/Y/Z/Rx, 70 nút) khi chơi ETS2, ATS, BeamNG, Assetto Corsa cần số chữ H hoặc nhiều nút buồng lái.'
      },
      {
        q: 'Tại sao mới cài vJoy vào game thấy Ga/Phanh bị giữ sẵn ở 50% hoặc không nhận?',
        a: 'Hãy mở tab "Driver & Hệ thống" trên WheelReceiver Desktop và bấm "Áp dụng cấu hình chuẩn" để đồng bộ vJoy Device 1 (4 trục X, Y, Z, Rx · 70 nút). Sau đó vào lại phần Controls của game để gán trục.'
      },
      {
        q: 'Chỉnh Bố cục HUD, thêm/xóa nút xong làm sao để lưu không bị mất?',
        a: 'Vào "Bố cục" trên thanh trên, thêm hoặc xóa nút qua "➕ Danh sách nút" hay nút ✕ đỏ trên góc nút đang chọn, rồi bấm nút "💾 Lưu & Xong" được ghim cố định ở góc phải trên cùng. Giao diện sẽ lưu cục bộ và tự đồng bộ lên PC (có thể bấm "📥 Tải PC" ở máy khác để lấy lại).'
      },
      {
        q: 'Bố cục nút giữa chế độ Xbox và vJoy có bị đè lên nhau không?',
        a: 'Không. Kể từ phiên bản mới, bố cục được tách lưu riêng theo từng game và đầu ra (:xinput tách riêng khỏi :vjoy), nên bạn có thể xếp nút ABXY cho Xbox mà không ảnh hưởng bộ nút xe tải ở chế độ vJoy.'
      },
      {
        q: 'Nên kết nối bằng Wi‑Fi hay cắm dây USB tethering?',
        a: 'Cả hai đều truyền nội bộ trực tiếp tới máy tính. Khi Wi‑Fi nhà đông thiết bị gây trễ hoặc chập chờn, bạn nên cắm cáp và bật USB tethering (Android) hoặc Personal Hotspot qua cáp (iPhone); Receiver sẽ ưu tiên hiển thị đường mạng USB lên đầu.'
      },
      {
        q: 'Vì sao đang lái bấm Alt-Tab hoặc chuyển app trên điện thoại thì xe tự dừng?',
        a: 'Đó là cơ chế bảo vệ an toàn (watchdog C# 150 ms và kiểm tra cửa sổ chính) nhằm tránh kẹt ga hoặc kẹt góc lái khi bạn rời game. Hãy bấm chuột lại vào cửa sổ game trên Windows rồi nhấn "Bắt đầu" trên điện thoại.'
      },
      {
        q: 'Có danh sách profile nghĩa là game nào cũng tương thích sẵn, và bao giờ các gói có giá?',
        a: 'Không: profile chỉ đặt sẵn bộ nút gợi ý cho từng thể loại game; khả năng nhận trục/nút thực tế phụ thuộc thiết lập Controls trong từng game. Cả ba gói Dùng thử / Tháng / Năm hiện đều ở trạng thái "Sắp ra mắt" và sẽ công bố giá trước khi mở bán.'
      }
    ]
  }
};
