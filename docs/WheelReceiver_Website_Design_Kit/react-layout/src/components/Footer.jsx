import React from 'react';

export default function Footer({ links }) {
  return (
    <footer className="site-footer" id="footer" aria-labelledby="footer-brand-title">
      <div className="container footer-main-grid">
        {/* Column 1: Brand & Community */}
        <div className="footer-brand-column">
          <a className="brand" href="#main-content" id="footer-brand-title">
            <svg className="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
              <circle cx="12" cy="12" r="9" stroke="currentColor" />
              <circle cx="12" cy="12" r="3" stroke="#00f59b" strokeWidth="2.5" />
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" />
              <path d="M12 3v3" stroke="#00f59b" strokeWidth="3" />
            </svg>
            <span className="brand-name">WHEEL<span className="accent-text">RECEIVER</span></span>
          </a>
          <p className="footer-brand-desc">
            Biến điện thoại thành vô lăng, bàn đạp và cần số cho PC Windows qua mạng nội bộ. Mã nguồn mở 100%.
          </p>
          <a
            className="footer-chamfer-btn"
            href={links.source}
            target="_blank"
            rel="noopener noreferrer"
            title="Xem mã nguồn WheelReceiver trên GitHub"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="footer-btn-icon" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>GITHUB</span>
          </a>
        </div>

        {/* Column 2: Sản phẩm */}
        <div className="footer-links-column">
          <h4 className="footer-col-title">SẢN PHẨM</h4>
          <ul className="footer-nav-list">
            <li><a href="#setup">Cách kết nối</a></li>
            <li><a href="#features">Tính năng</a></li>
            <li><a href="#game-guides">Tối ưu game</a></li>
            <li><a href="#download">Tải về PC</a></li>
          </ul>
        </div>

        {/* Column 3: Hỗ trợ */}
        <div className="footer-links-column">
          <h4 className="footer-col-title">HỖ TRỢ</h4>
          <ul className="footer-nav-list">
            <li><a href="#faq">Hỏi đáp</a></li>
            <li><a href="#setup">Hướng dẫn USB Tethering</a></li>
            <li><a href={`${links.source}/blob/main/docs/PROTOCOL.md`} target="_blank" rel="noopener noreferrer">Giao thức Protocol v1 ↗</a></li>
            <li><a href={links.issues} target="_blank" rel="noopener noreferrer">Báo lỗi &amp; Góp ý ↗</a></li>
          </ul>
        </div>

        {/* Column 4: Kỹ thuật / Tài khoản */}
        <div className="footer-links-column">
          <h4 className="footer-col-title">KỸ THUẬT</h4>
          <ul className="footer-nav-list">
            <li><a href={links.source} target="_blank" rel="noopener noreferrer">Mã nguồn GitHub ↗</a></li>
            <li><a href={links.releases} target="_blank" rel="noopener noreferrer">Bản phát hành Releases ↗</a></li>
            <li><a href="https://sourceforge.net/projects/vjoystick/" target="_blank" rel="noopener noreferrer">Driver ảo vJoy ↗</a></li>
            <li><a href={`${links.source}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">Giấy phép mã nguồn MIT ↗</a></li>
          </ul>
        </div>

        {/* Column 5: Ngôn ngữ */}
        <div className="footer-links-column footer-lang-column">
          <h4 className="footer-col-title">NGÔN NGỮ</h4>
          <ul className="footer-nav-list">
            <li><strong className="lang-active">Tiếng Việt</strong></li>
            <li><span className="lang-muted">English</span></li>
            <li><span className="lang-muted">Português (Brasil)</span></li>
            <li><span className="lang-muted">Bahasa Indonesia</span></li>
            <li><span className="lang-muted">Español</span></li>
            <li><span className="lang-muted">日本語</span></li>
          </ul>
        </div>
      </div>

      {/* Sub-footer bottom bar */}
      <div className="footer-bottom-bar">
        <div className="container bottom-bar-inner">
          <span className="footer-copy-text">© 2026 WHEELRECEIVER PROJECT</span>
          <p className="footer-disclaimer-text">
            WheelReceiver là phần mềm độc lập mã nguồn mở, không liên kết với Microsoft, Forza, Assetto Corsa hay BeamNG. Các tựa game là nhãn hiệu của chủ sở hữu tương ứng.
          </p>
        </div>
      </div>
    </footer>
  );
}
