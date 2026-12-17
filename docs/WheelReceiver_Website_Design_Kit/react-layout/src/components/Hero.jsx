import React, { useState } from 'react';

export default function Hero({ product }) {
  const [connectionMode, setConnectionMode] = useState('usb'); // 'usb' | 'wifi'
  const [steerAngle, setSteerAngle] = useState(0);
  const [gear, setGear] = useState('N');
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(0);
  const [clutch, setClutch] = useState(0);
  const [speed, setSpeed] = useState(142);
  const [rpmPercent, setRpmPercent] = useState(45);
  const [packetPulse, setPacketPulse] = useState(false);

  function triggerPulse() {
    setPacketPulse(true);
    setTimeout(() => setPacketPulse(false), 300);
  }

  function resetNeutral() {
    setSteerAngle(0);
    setGear('N');
    setThrottle(0);
    setBrake(0);
    setClutch(0);
    setRpmPercent(20);
    setSpeed(120);
    triggerPulse();
  }

  function simulateSteer(deg) {
    setSteerAngle(deg);
    triggerPulse();
  }

  function simulatePedal(type) {
    triggerPulse();
    if (type === 'throttle') {
      setThrottle(100);
      setBrake(0);
      setRpmPercent(92);
      setSpeed(s => Math.min(265, s + 48));
      setTimeout(() => {
        setThrottle(0);
        setRpmPercent(45);
        setSpeed(142);
        triggerPulse();
      }, 900);
    } else if (type === 'brake') {
      setBrake(100);
      setThrottle(0);
      setRpmPercent(25);
      setSpeed(s => Math.max(45, s - 60));
      setTimeout(() => {
        setBrake(0);
        setRpmPercent(45);
        setSpeed(142);
        triggerPulse();
      }, 900);
    } else if (type === 'clutch') {
      setClutch(100);
      setTimeout(() => {
        setClutch(0);
        triggerPulse();
      }, 700);
    }
  }

  function simulateGear(g) {
    setGear(g);
    triggerPulse();
    if (g === '1') {
      setSpeed(65);
      setRpmPercent(60);
    } else if (g === '2') {
      setSpeed(115);
      setRpmPercent(65);
    } else if (g === 'R') {
      setSpeed(28);
      setRpmPercent(40);
    }
  }

  const latency = connectionMode === 'usb' ? '< 1.2 ms' : '< 3.6 ms';
  const cableLabel = connectionMode === 'usb' ? '⚡ CÁP USB TETHERING' : '📶 WI-FI 5GHZ NỘI BỘ';

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container hero-grid">
        {/* Left Column: Value Proposition & CTAs */}
        <div className="hero-content">
          <div className="hero-tag-badge">
            <span className="tag-dot" aria-hidden="true" />
            <span>Sim Racing · iOS, Android &amp; Windows</span>
          </div>

          <h1 id="hero-title" className="hero-heading">
            BIẾN ĐIỆN THOẠI<br />
            THÀNH VÔ LĂNG &amp;<br />
            <span className="accent-mint">BUỒNG LÁI MÔ PHỎNG</span>
          </h1>

          <p className="hero-desc">
            Lái xe bằng màn hình cảm ứng: Vô lăng xoay 360°–1080°, Cần số sàn H 6 cấp và 3 bàn đạp Côn / Phanh / Ga analog.
            Ghép nối với PC Windows qua cáp USB hoặc Wi-Fi độ trễ dưới 2ms. Hoàn toàn miễn phí.
          </p>

          <div className="hero-cta-group">
            <a className="btn-primary-mint" href="#download">
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn-icon" aria-hidden="true">
                <path d="M2 3.5A1.5 1.5 0 013.5 2h4A1.5 1.5 0 019 3.5v4A1.5 1.5 0 017.5 9h-4A1.5 1.5 0 012 7.5v-4zM11 3.5A1.5 1.5 0 0112.5 2h4A1.5 1.5 0 0118 3.5v4A1.5 1.5 0 0116.5 9h-4A1.5 1.5 0 0111 7.5v-4zM2 12.5A1.5 1.5 0 013.5 11h4A1.5 1.5 0 019 12.5v4A1.5 1.5 0 017.5 18h-4A1.5 1.5 0 012 16.5v-4zM11 12.5a1.5 1.5 0 011.5-1.5h4a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 01-1.5 1.5h-4a1.5 1.5 0 01-1.5-1.5v-4z" />
              </svg>
              <span>TẢI CHO WINDOWS</span>
            </a>
            <a className="btn-secondary-dark" href="#setup">
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn-icon" aria-hidden="true">
                <path d="M7 2a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V4a2 2 0 00-2-2H7zm3 14a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
              <span>MỞ CONTROLLER TRÊN WEB</span>
            </a>
          </div>

          <div className="hero-trust-row">
            <span className="trust-item">
              <svg viewBox="0 0 16 16" fill="currentColor" className="check-icon" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" /></svg>
              Không cần mua vô lăng đắt tiền
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 16 16" fill="currentColor" className="check-icon" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" /></svg>
              Không quảng cáo
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 16 16" fill="currentColor" className="check-icon" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" /></svg>
              Mã nguồn mở 100%
            </span>
          </div>

          <div className="hero-community-link">
            <a
              href="https://github.com/luuhuy03052005-dotcom/WheelReceiver"
              target="_blank"
              rel="noopener noreferrer"
              className="github-pill-link"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="gh-icon" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>Khám phá mã nguồn &amp; đóng góp trên GitHub</span>
              <span className="arrow-right" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        {/* Right Column: Sim Racing Battle Station Simulation Model (PC Monitor + Phone in Hands) */}
        <div className="hero-simulator-wrap">
          <div className="battle-station-rig">
            {/* Rig Header */}
            <div className="rig-top-bar">
              <div className="terminal-dots">
                <span className="dot dot-red" />
                <span className="dot dot-yellow" />
                <span className="dot dot-green" />
              </div>
              <span className="rig-title">BATTLESTATION RIG // SIMULATION MODEL</span>

              {/* Mode Toggle */}
              <div className="rig-mode-switch">
                <button
                  type="button"
                  className={`rig-mode-btn ${connectionMode === 'usb' ? 'is-active-usb' : ''}`}
                  onClick={() => { setConnectionMode('usb'); triggerPulse(); }}
                >
                  ⚡ USB TETHERING
                </button>
                <button
                  type="button"
                  className={`rig-mode-btn ${connectionMode === 'wifi' ? 'is-active-wifi' : ''}`}
                  onClick={() => { setConnectionMode('wifi'); triggerPulse(); }}
                >
                  📶 WI-FI 5GHZ
                </button>
              </div>
            </div>

            {/* The Virtual Racing Desk & Monitor Stage */}
            <div className="rig-stage-viewport">
              {/* PC Curved Gaming Monitor Screen */}
              <div className="rig-monitor-frame">
                <div className="monitor-ambient-glow" aria-hidden="true" />
                <div className="monitor-curved-bezel">
                  <div className="monitor-display-content">
                    {/* In-Game Circuit View Backdrop */}
                    <div className="ingame-track-scene">
                      <div className="track-sky" />
                      <div className="track-road" />
                      <div className="track-kerb-left" />
                      <div className="track-kerb-right" />

                      {/* In-Cockpit Steering Wheel (Rotates with Phone!) */}
                      <div className="cockpit-dash-overlay">
                        <img
                          src="./wheel.png"
                          alt="Vô lăng buồng lái trên màn hình PC"
                          className="ingame-cockpit-wheel"
                          style={{ transform: `rotate(${steerAngle}deg)` }}
                          width="160"
                          height="160"
                        />
                      </div>
                    </div>

                    {/* In-Game Racing Telemetry HUD Overlay */}
                    <div className="ingame-hud-top">
                      <div className="hud-badge-game">CIRCUIT DE LA SARTHE · ASSETTO CORSA</div>
                      <div className="hud-latency-pill">{cableLabel} · {latency}</div>
                    </div>

                    {/* Digital Racing Gauge Cluster */}
                    <div className="ingame-cluster-overlay">
                      <div className="cluster-stat">
                        <span className="stat-label">TỐC ĐỘ</span>
                        <span className="stat-val stat-speed">{speed} <small>KM/H</small></span>
                      </div>
                      <div className="cluster-gear-box">
                        <span className="gear-digit">{gear}</span>
                        <span className="gear-sub">GEAR</span>
                      </div>
                      <div className="cluster-rpm-col">
                        <div className="rpm-bar-wrap">
                          <div className="rpm-bar-fill" style={{ width: `${rpmPercent}%` }} />
                        </div>
                        <div className="rpm-label-row">
                          <span>0</span>
                          <span>RPM x1000</span>
                          <span className="rpm-redline">8500</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="monitor-stand" aria-hidden="true" />
              </div>

              {/* Glowing Real-time Transmission Cable */}
              <div className="rig-transmission-bridge">
                <div className="bridge-wire-line">
                  <div className={`wire-pulse-particle ${packetPulse ? 'pulse-active' : ''}`} aria-hidden="true" />
                </div>
                <div className="bridge-info-tag">
                  <span>DỮ LIỆU NHỊ PHÂN 8-BYTE ĐỒNG BỘ THỜI GIAN THỰC</span>
                </div>
              </div>

              {/* Smartphone Held in Driver's Hands in Foreground */}
              <div className="rig-phone-controller-frame">
                <div className="phone-chassis">
                  <div className="phone-screen-display">
                    {/* Phone Status Top */}
                    <div className="phone-ui-header">
                      <span className="phone-app-name">WHEELRECEIVER CONTROLLER</span>
                      <span className="phone-pin-badge">PIN: 839201 · 100HZ</span>
                    </div>

                    {/* Phone Touch Controls: Wheel, Shifter, Pedals */}
                    <div className="phone-ui-body">
                      {/* Interactive Steering Wheel on Phone */}
                      <div className="phone-wheel-section">
                        <img
                          src="./wheel.png"
                          alt="Vô lăng ảo trên điện thoại"
                          className="phone-touch-wheel"
                          style={{ transform: `rotate(${steerAngle}deg)` }}
                          width="96"
                          height="96"
                        />
                        <div className="phone-angle-badge">
                          {steerAngle >= 0 ? `+${steerAngle.toFixed(1)}°` : `${steerAngle.toFixed(1)}°`}
                        </div>
                      </div>

                      {/* H-Pattern Shifter on Phone */}
                      <div className="phone-shifter-section">
                        <span className="shifter-title">CẦN SỐ H</span>
                        <div className="shifter-h-grid">
                          <span className={`shifter-slot ${gear === '1' ? 'is-active' : ''}`}>1</span>
                          <span className={`shifter-slot ${gear === '2' ? 'is-active' : ''}`}>2</span>
                          <span className={`shifter-slot ${gear === 'R' ? 'is-active' : ''}`}>R</span>
                          <span className={`shifter-slot ${gear === 'N' ? 'is-active' : ''}`}>N</span>
                        </div>
                      </div>

                      {/* 3 Analog Pedals on Phone */}
                      <div className="phone-pedals-section">
                        <div className="phone-pedal-bar">
                          <span className="p-name">CÔN</span>
                          <div className="p-track">
                            <div className="p-fill fill-clutch" style={{ height: `${clutch}%` }} />
                          </div>
                          <span className="p-pct">{clutch}%</span>
                        </div>
                        <div className="phone-pedal-bar">
                          <span className="p-name">PHANH</span>
                          <div className="p-track">
                            <div className="p-fill fill-brake" style={{ height: `${brake}%` }} />
                          </div>
                          <span className="p-pct">{brake}%</span>
                        </div>
                        <div className="phone-pedal-bar">
                          <span className="p-name">GA</span>
                          <div className="p-track">
                            <div className="p-fill fill-throttle" style={{ height: `${throttle}%` }} />
                          </div>
                          <span className="p-pct">{throttle}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tactile Controls Action Bar */}
            <div className="rig-controls-bench">
              <div className="bench-keycaps-row">
                <button
                  type="button"
                  className={`keycap-btn ${steerAngle === -90 ? 'is-active' : ''}`}
                  onClick={() => simulateSteer(-90)}
                  title="Xoay vô lăng trái 90 độ"
                >
                  ◄ 90° TRÁI
                </button>
                <button
                  type="button"
                  className={`keycap-btn keycap-center ${steerAngle === 0 ? 'is-active' : ''}`}
                  onClick={resetNeutral}
                  title="Cân tâm vô lăng 0 độ"
                >
                  ⦿ 0° CÂN TÂM
                </button>
                <button
                  type="button"
                  className={`keycap-btn ${steerAngle === 90 ? 'is-active' : ''}`}
                  onClick={() => simulateSteer(90)}
                  title="Xoay vô lăng phải 90 độ"
                >
                  90° PHẢI ►
                </button>
                <button
                  type="button"
                  className={`keycap-btn ${throttle > 0 ? 'is-active-throttle' : ''}`}
                  onClick={() => simulatePedal('throttle')}
                >
                  ĐẠP GA
                </button>
                <button
                  type="button"
                  className={`keycap-btn ${brake > 0 ? 'is-active-brake' : ''}`}
                  onClick={() => simulatePedal('brake')}
                >
                  ĐẠP PHANH
                </button>
                <button
                  type="button"
                  className={`keycap-btn ${clutch > 0 ? 'is-active-clutch' : ''}`}
                  onClick={() => simulatePedal('clutch')}
                >
                  ĐẠP CÔN
                </button>
                <button
                  type="button"
                  className={`keycap-btn keycap-gear ${gear === '1' ? 'is-active' : ''}`}
                  onClick={() => simulateGear('1')}
                >
                  SỐ 1
                </button>
                <button
                  type="button"
                  className={`keycap-btn keycap-gear ${gear === '2' ? 'is-active' : ''}`}
                  onClick={() => simulateGear('2')}
                >
                  SỐ 2
                </button>
                <button
                  type="button"
                  className={`keycap-btn keycap-gear ${gear === 'R' ? 'is-active' : ''}`}
                  onClick={() => simulateGear('R')}
                >
                  SỐ R
                </button>
              </div>

              <p className="rig-hint-text">
                Thử xoay vô lăng hoặc đạp ga trên điện thoại để quan sát xe trong game trên màn hình PC phản hồi đồng bộ tức thì.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Stats Spec Strip */}
      <div className="hero-spec-strip">
        <div className="container spec-strip-grid">
          <div className="spec-strip-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" className="strip-icon" aria-hidden="true">
              <rect x="5" y="2" width="14" height="20" rx="2" />
              <line x1="12" y1="18" x2="12" y2="18.01" />
            </svg>
            <div className="strip-text">
              <strong>MOBILE CONTROLLER</strong>
              <span>Cảm ứng xoay atan2, lò xo 400ms</span>
            </div>
          </div>

          <div className="spec-strip-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" className="strip-icon" aria-hidden="true">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <div className="strip-text">
              <strong>WINDOWS 10 / 11</strong>
              <span>Chuẩn XInput &amp; vJoy 16-bit</span>
            </div>
          </div>

          <div className="spec-strip-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" className="strip-icon" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <div className="strip-text">
              <strong>ĐỘ TRỄ DƯỚI 2MS</strong>
              <span>Cáp USB Tethering hoặc Wi-Fi 5GHz</span>
            </div>
          </div>

          <div className="spec-strip-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" className="strip-icon" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div className="strip-text">
              <strong>WATCHDOG 150MS</strong>
              <span>Tự hồi Neutral an toàn, chống kẹt ga</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
