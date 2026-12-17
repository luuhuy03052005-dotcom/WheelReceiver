import React from 'react';

export default function Features() {
  const featureList = [
    {
      title: 'VÔ LĂNG 360° – 1080°',
      desc: 'Tùy chỉnh góc quay lock-to-lock tự do theo từng dòng xe. Lò xo ảo Auto-Center 400ms và nút Cân tâm 1-chạm đưa góc về thẳng 0° tức thì.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" strokeWidth="2.5" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
        </svg>
      )
    },
    {
      title: 'CẦN SỐ SÀN H-PATTERN 6 CẤP',
      desc: 'Cần số sàn 6 cấp kèm số lùi R. Hỗ trợ phím gạt tầng RANGE (1-6 ↔ 7-12) và SPLITTER (L ↔ H) chuyên biệt cho xe tải Euro Truck Simulator 2.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinecap="square">
          <path d="M5 4v16M12 4v16M19 4v16M5 12h14" />
          <circle cx="5" cy="4" r="1.5" fill="#00c8ff" />
          <circle cx="12" cy="4" r="1.5" fill="#00c8ff" />
          <circle cx="19" cy="4" r="1.5" fill="#00c8ff" />
        </svg>
      )
    },
    {
      title: '3 BÀN ĐẠP ANALOG ĐỘC LẬP',
      desc: 'Côn, Phanh và Ga cảm ứng đo hành trình lực đạp từ 0% đến 100%, vạch chia trực quan cho kỹ thuật đề-pa dốc và vù ga về số mượt mà.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square">
          <rect x="3" y="4" width="4" height="16" />
          <rect x="10" y="7" width="4" height="13" />
          <rect x="17" y="2" width="4" height="18" />
        </svg>
      )
    },
    {
      title: 'ĐẦU RA KÉP XINPUT & VJOY',
      desc: 'Cắm là chạy: Tự động nhận diện như tay cầm Xbox 360 cho Forza và F1, hoặc mở khóa tới 70 nút & trục phụ qua driver vJoy cho game mô phỏng.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinecap="square">
          <rect x="2" y="6" width="20" height="12" rx="1" />
          <path d="M6 12h4M8 10v4M15 11h.01M17 13h.01" />
        </svg>
      )
    },
    {
      title: 'BỘ CHỈNH BỐ CỤC TỰ DO',
      desc: 'Trình biên tập giao diện kéo thả trực tiếp trên màn hình: Tự do phóng to thu nhỏ, thay đổi độ mờ và di chuyển vị trí phím bấm theo kích cỡ bàn tay.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square">
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
          <path d="M10 7h4M7 10v4M17 10v4M10 17h4" strokeDasharray="2 2" />
        </svg>
      )
    },
    {
      title: 'WATCHDOG AN TOÀN 150MS',
      desc: 'Cơ chế giám sát độc lập hai đầu (Node.js & C# Bridge): Tự động ngắt ga và đưa trục lái về Neutral trong 150ms nếu mất kết nối, chống kẹt ga văng xe.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinecap="square">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      )
    }
  ];

  return (
    <section className="section features-section" id="features" aria-labelledby="features-title">
      <div className="container">
        <div className="section-header-block">
          <p className="section-eyebrow">TÍNH NĂNG</p>
          <h2 id="features-title" className="section-main-title">MỌI THỨ CHO BUỒNG LÁI MÔ PHỎNG</h2>
          <p className="section-sub-desc">Đầy đủ tính năng chuyên nghiệp, sẵn sàng trong phiên bản mã nguồn mở miễn phí.</p>
        </div>

        {/* 3x2 Grid of Technical Cards */}
        <div className="features-technical-grid">
          {featureList.map((f) => (
            <article className="tech-feature-card" key={f.title}>
              <div className="tech-card-icon-wrap">
                {f.icon}
              </div>
              <h3 className="tech-card-title">{f.title}</h3>
              <p className="tech-card-desc">{f.desc}</p>
            </article>
          ))}
        </div>

        {/* Bespoke Safety Architecture Card (Redesigned with Sim Racing Realities) */}
        <div className="safety-architecture-card">
          <div className="safety-card-grid">
            {/* Left Column: Real-Time Architecture & Invariant Specifications */}
            <div className="arch-col-left">
              <span className="safety-eyebrow">KIẾN TRÚC THỜI GIAN THỰC</span>
              <h3 className="safety-heading">GÓI TIN NHỊ PHÂN 8-BYTE. AN TOÀN TUYỆT ĐỐI.</h3>
              <p className="safety-desc">
                WheelReceiver không đóng gói JSON cồng kềnh và không định tuyến qua cloud. Mỗi khung điều khiển
                chỉ vỏn vẹn 8 byte nhị phân Little-Endian (Protocol v1 <code>0x11</code>), cập nhật trực tiếp theo nguyên lý
                latest-state-wins, triệt tiêu độ trễ ảo.
              </p>
              <div className="invariant-badges-wrap">
                <div className="invariant-badge">
                  <span className="invariant-code">BR-SAFE-01</span>
                  <span>150ms tự động hồi Neutral khi gián đoạn sóng</span>
                </div>
                <div className="invariant-badge">
                  <span className="invariant-code">BR-SAFE-03</span>
                  <span>Watchdog độc lập hai lớp: Node runtime + C# Bridge</span>
                </div>
                <div className="invariant-badge">
                  <span className="invariant-code">BR-CON-01</span>
                  <span>Chỉ chấp nhận duy nhất 1 phiên điều khiển hoạt động</span>
                </div>
                <div className="invariant-badge">
                  <span className="invariant-code">BR-SEC-01</span>
                  <span>Ghép đôi bắt buộc bằng mã PIN 6 số, chống xâm nhập</span>
                </div>
              </div>
            </div>

            {/* Right Column: Sim Racing Guarantees */}
            <div className="arch-col-right">
              <span className="safety-eyebrow">CAM KẾT KỸ THUẬT SIM-RACING</span>
              <h3 className="safety-heading">MÔ PHỎNG VẬT LÝ TRUNG THỰC</h3>
              <ul className="safety-commitments-list">
                <li>
                  <svg viewBox="0 0 16 16" fill="currentColor" className="safety-check-icon" aria-hidden="true">
                    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                  </svg>
                  <div>
                    <strong>100% Cục bộ trong mạng LAN &amp; USB Tethering</strong>
                    <p>Không gửi dữ liệu ra ngoài Internet, không phụ thuộc máy chủ trung gian.</p>
                  </div>
                </li>
                <li>
                  <svg viewBox="0 0 16 16" fill="currentColor" className="safety-check-icon" aria-hidden="true">
                    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                  </svg>
                  <div>
                    <strong>Định dạng số nguyên 16-bit chuẩn xác</strong>
                    <p>Trục lái kẹp chặt dải [-32768, 32767], bàn đạp [0, 255] không bao giờ nhảy giá trị ảo.</p>
                  </div>
                </li>
                <li>
                  <svg viewBox="0 0 16 16" fill="currentColor" className="safety-check-icon" aria-hidden="true">
                    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                  </svg>
                  <div>
                    <strong>Hỗ trợ trọn vẹn H-Pattern &amp; Côn tay</strong>
                    <p>Chuyển số chân thực, tự động nhả côn và số khi chuyển về chế độ AT (BR-MODE-03).</p>
                  </div>
                </li>
                <li>
                  <svg viewBox="0 0 16 16" fill="currentColor" className="safety-check-icon" aria-hidden="true">
                    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                  </svg>
                  <div>
                    <strong>Mã nguồn mở minh bạch 100%</strong>
                    <p>Không quảng cáo, không mã độc, không thu phí bất kỳ tính năng cốt lõi nào.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
