import React, { useState } from 'react';

export default function GameGuides({ guides }) {
  const [activeTab, setActiveTab] = useState(guides[0]?.id || 'forza');
  const activeGame = guides.find(g => g.id === activeTab) || guides[0];

  return (
    <section className="section game-guides-section" id="game-guides" aria-labelledby="game-guides-title">
      <div className="container">
        <div className="section-header-block">
          <p className="section-eyebrow">TỐI ƯU GAME</p>
          <h2 id="game-guides-title" className="section-main-title">SETTING MƯỢT MÀ &amp; CHÂN THỰC NHẤT</h2>
          <p className="section-sub-desc">
            Sự kết hợp chuẩn xác giữa thiết lập phần mềm và menu game để triệt tiêu độ trễ ảo.
          </p>
        </div>

        {/* Sharp Game Selector Tabs */}
        <div className="game-tabs-nav" role="tablist" aria-label="Danh sách tựa game hỗ trợ">
          {guides.map(game => (
            <button
              key={game.id}
              role="tab"
              aria-selected={activeTab === game.id}
              className={`game-tab-btn ${activeTab === game.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(game.id)}
            >
              <span className="tab-game-name">{game.name}</span>
              <span className="tab-game-badge">{game.badge}</span>
            </button>
          ))}
        </div>

        {/* Active Game Configuration Card */}
        {activeGame && (
          <div className="game-guide-card">
            <div className="game-card-header">
              <div>
                <span className="game-genre-tag">{activeGame.badge}</span>
                <h3 className="game-card-title">{activeGame.name}</h3>
              </div>
              <div className="game-meta-tags">
                <span className="meta-tag">
                  <strong>BACKEND:</strong> {activeGame.backend}
                </span>
                <span className="meta-tag">
                  <strong>CHẾ ĐỘ:</strong> {activeGame.mode}
                </span>
                <span className="meta-tag meta-tag-accent">
                  <strong>GÓC LÁI ẢO:</strong> {activeGame.steerRange}
                </span>
              </div>
            </div>

            <div className="game-settings-grid">
              {/* Column 1: Software Settings */}
              <div className="settings-col">
                <div className="settings-col-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square" className="settings-header-icon" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
                  </svg>
                  <h4>1. THIẾT LẬP TRÊN WHEELRECEIVER</h4>
                </div>
                <ul className="settings-list">
                  <li>
                    <span className="setting-label">Tần số gửi gói (Tick Rate)</span>
                    <span className="setting-value">{activeGame.appSettings.tickRate}</span>
                  </li>
                  <li>
                    <span className="setting-label">Lọc khử rung (Smoothing Filter)</span>
                    <span className="setting-value">{activeGame.appSettings.smoothing}</span>
                  </li>
                  <li>
                    <span className="setting-label">Vùng chết lái (Steering Deadzone)</span>
                    <span className="setting-value">{activeGame.appSettings.deadzone}</span>
                  </li>
                </ul>
                <div className="settings-note-box">
                  <span className="note-kicker">KHUYẾN NGHỊ:</span>
                  <p>{activeGame.appSettings.recommendation}</p>
                </div>
              </div>

              {/* Column 2: In-Game Settings */}
              <div className="settings-col">
                <div className="settings-col-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="2" strokeLinecap="square" className="settings-header-icon" aria-hidden="true">
                    <rect x="2" y="6" width="20" height="12" rx="1" />
                    <path d="M6 12h4M8 10v4M15 11h.01M17 13h.01" />
                  </svg>
                  <h4>2. THIẾT LẬP BÊN TRONG GAME</h4>
                </div>
                <ul className="settings-list">
                  {activeGame.gameSettings.map((item, idx) => (
                    <li key={idx}>
                      <span className="setting-label">{item.label}</span>
                      <span className="setting-value setting-value-highlight">{item.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pro Tip Box */}
            <div className="game-pro-tip">
              <div className="tip-badge">LƯU Ý ĐỂ ĐẠT ĐỘ MƯỢT TỐI ĐA</div>
              <p className="tip-content">{activeGame.proTip}</p>
            </div>
          </div>
        )}

        {/* USB vs Wi-Fi Recommendation Banner */}
        <div className="smoothness-banner">
          <div className="banner-icon-col">
            <svg viewBox="0 0 24 24" fill="none" stroke="#00f59b" strokeWidth="2" strokeLinecap="square" className="banner-lightning-svg" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div className="banner-body">
            <h4>Bí quyết kết nối mượt nhất: Sử dụng cáp USB Tethering</h4>
            <p>
              Cắm dây sạc điện thoại vào máy tính và bật tính năng <strong>Chia sẻ kết nối qua USB (USB Tethering)</strong> trong phần Cài đặt điện thoại.
              Độ trễ sẽ giảm xuống <strong>dưới 2ms</strong>, tín hiệu truyền liên tục và không bao giờ bị gián đoạn do nhiễu sóng Wi-Fi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
