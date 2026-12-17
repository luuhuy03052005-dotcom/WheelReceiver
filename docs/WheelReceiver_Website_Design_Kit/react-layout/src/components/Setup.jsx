import React from 'react';

export default function Setup() {
  return (
    <section className="section setup-section" id="setup" aria-labelledby="setup-title">
      <div className="container">
        <div className="section-header-block">
          <p className="section-eyebrow">CÁCH KẾT NỐI</p>
          <h2 id="setup-title" className="section-main-title">HAI CÁCH KẾT NỐI VỚI MÁY TÍNH</h2>
          <p className="section-sub-desc">Chọn cách phù hợp với phụ kiện và thiết bị bạn đang có.</p>
        </div>

        <div className="two-ways-grid">
          {/* Card 1: USB Tethering (Recommended) */}
          <div className="way-card way-card-recommended">
            <div className="way-header">
              <div className="way-icon-box icon-box-usb">
                <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square" className="way-icon" aria-hidden="true">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <div className="way-title-meta">
                <div className="way-badge-row">
                  <span className="recommended-tag">KHUYÊN DÙNG · ZERO-LAG</span>
                </div>
                <h3>CẮM CÁP USB TETHERING</h3>
                <p>Nối điện thoại vào máy tính bằng cáp sạc USB. Không lo gián đoạn mạng, độ trễ dưới 2ms.</p>
              </div>
            </div>

            {/* Schematic Wiring Diagram */}
            <div className="schematic-diagram" aria-hidden="true">
              <div className="schematic-node">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="node-icon">
                  <rect x="5" y="2" width="14" height="20" rx="1" />
                  <line x1="12" y1="18" x2="12" y2="18.01" />
                </svg>
                <span>ĐIỆN THOẠI</span>
              </div>
              <div className="schematic-wire wire-cable">
                <span className="wire-line wire-mint-solid" />
                <span className="wire-plug wire-plug-mint">⚡ CÁP USB</span>
                <span className="wire-line wire-mint-solid" />
              </div>
              <div className="schematic-node">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="node-icon">
                  <rect x="2" y="3" width="20" height="14" rx="1" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span>PC WINDOWS</span>
              </div>
            </div>

            {/* Step List */}
            <ol className="way-steps-list">
              <li className="way-step-item">
                <span className="step-num-box step-mint">1</span>
                <div className="step-content">
                  <strong>Cài đặt phần mềm</strong>
                  <span>Khởi chạy WheelReceiver trên PC Windows và mở Controller trên điện thoại.</span>
                </div>
              </li>
              <li className="way-step-item">
                <span className="step-num-box step-mint">2</span>
                <div className="step-content">
                  <strong>Bật USB Tethering</strong>
                  <span>Cắm dây sạc USB vào PC, vào Cài đặt điện thoại bật "Chia sẻ kết nối qua USB".</span>
                </div>
              </li>
              <li className="way-step-item">
                <span className="step-num-box step-mint">3</span>
                <div className="step-content">
                  <strong>Vào trận cầm lái</strong>
                  <span>Nhập mã PIN 6 số trên PC. Mở Forza, ETS2 hoặc BeamNG và cảm nhận góc cua tức thì.</span>
                </div>
              </li>
            </ol>

            <div className="way-footer-tag">
              <span className="meta-dot dot-mint" />
              <span>Độ trễ &lt; 2ms · Tần số 100Hz/120Hz · Vừa chơi vừa sạc pin liên tục</span>
            </div>
          </div>

          {/* Card 2: Local Wi-Fi */}
          <div className="way-card way-card-wifi">
            <div className="way-header">
              <div className="way-icon-box icon-box-wifi">
                <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinecap="square" className="way-icon" aria-hidden="true">
                  <path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01" />
                </svg>
              </div>
              <div className="way-title-meta">
                <div className="way-badge-row">
                  <span className="convenient-tag">KHÔNG DÂY TIỆN LỢI</span>
                </div>
                <h3>KẾT NỐI QUA WI-FI NỘI BỘ</h3>
                <p>Bẻ lái tự do không vướng dây cáp, tận dụng mạng Wi-Fi 5GHz nội bộ tại nhà bạn.</p>
              </div>
            </div>

            {/* Schematic Wiring Diagram */}
            <div className="schematic-diagram" aria-hidden="true">
              <div className="schematic-node">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="node-icon">
                  <rect x="5" y="2" width="14" height="20" rx="1" />
                  <line x1="12" y1="18" x2="12" y2="18.01" />
                </svg>
                <span>ĐIỆN THOẠI</span>
              </div>
              <div className="schematic-wire wire-wireless">
                <span className="wire-line wire-cyan-dashed" />
                <span className="wire-plug wire-plug-cyan">📶 WI-FI 5GHZ</span>
                <span className="wire-line wire-cyan-dashed" />
              </div>
              <div className="schematic-node">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="node-icon">
                  <rect x="2" y="3" width="20" height="14" rx="1" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span>PC WINDOWS</span>
              </div>
            </div>

            {/* Step List */}
            <ol className="way-steps-list">
              <li className="way-step-item">
                <span className="step-num-box step-cyan">1</span>
                <div className="step-content">
                  <strong>Chung mạng Wi-Fi</strong>
                  <span>Kết nối điện thoại và máy tính vào cùng 1 điểm phát Wi-Fi (khuyên dùng băng tần 5GHz).</span>
                </div>
              </li>
              <li className="way-step-item">
                <span className="step-num-box step-cyan">2</span>
                <div className="step-content">
                  <strong>Mở Receiver trên PC</strong>
                  <span>Ứng dụng tự động dò IP nội bộ, tạo mã QR và mã PIN 6 số xác thực an toàn.</span>
                </div>
              </li>
              <li className="way-step-item">
                <span className="step-num-box step-cyan">3</span>
                <div className="step-content">
                  <strong>Quét QR &amp; Cầm lái</strong>
                  <span>Quét mã trên màn hình bằng điện thoại, nhập PIN xác nhận và bắt đầu trải nghiệm.</span>
                </div>
              </li>
            </ol>

            <div className="way-footer-tag">
              <span className="meta-dot dot-cyan" />
              <span>Tiện lợi tối đa · Không dây vướng víu · Phù hợp đua xe đường phố &amp; tải nặng ETS2</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
