import React, { useRef, useState } from 'react';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const trigger = useRef(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu();
      trigger.current?.focus();
    }
  }

  return (
    <header className="site-header" onKeyDown={onKeyDown}>
      <div className="container header-inner">
        <a className="brand" href="#main-content" aria-label="WheelReceiver — về đầu trang">
          <svg className="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            <circle cx="12" cy="12" r="9" stroke="currentColor" />
            <circle cx="12" cy="12" r="3" stroke="#00f59b" strokeWidth="2.5" />
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" />
            <path d="M12 3v3" stroke="#00f59b" strokeWidth="3" />
          </svg>
          <span className="brand-name">WHEEL<span className="accent-text">RECEIVER</span></span>
        </a>

        <button
          ref={trigger}
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'ĐÓNG' : 'MENU'} <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
        </button>

        <nav id="site-nav" className={`site-nav${menuOpen ? ' is-open' : ''}`} aria-label="Điều hướng chính">
          <a href="#setup" onClick={closeMenu}>CÁCH KẾT NỐI</a>
          <a href="#features" onClick={closeMenu}>TÍNH NĂNG</a>
          <a href="#game-guides" onClick={closeMenu}>TỐI ƯU GAME</a>
          <a href="#faq" onClick={closeMenu}>HỎI ĐÁP</a>
        </nav>

        <div className="header-actions">
          <span className="protocol-badge">V1 · 8-BYTE</span>
          <a
            href="https://github.com/luuhuy03052005-dotcom/WheelReceiver"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link-secondary"
            title="Xem mã nguồn trên GitHub"
          >
            GITHUB
          </a>
          <a href="#download" className="btn-header-cta">
            TẢI VỀ
          </a>
        </div>
      </div>
    </header>
  );
}
