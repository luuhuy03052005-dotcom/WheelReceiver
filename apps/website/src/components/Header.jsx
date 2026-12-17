import React, { useEffect, useRef, useState } from 'react';

function getNavLinks(isGuidePage) {
  const homeAnchor = anchor => (isGuidePage ? `/${anchor}` : anchor);
  return [
    { href: homeAnchor('#tong-quan'), label: 'Tổng quan' },
    { href: homeAnchor('#diem-noi-bat'), label: 'Tính năng' },
    { href: '/cam-nang/', label: 'Cẩm nang' },
    { href: homeAnchor('#cach-ket-noi'), label: 'Kết nối' },
    { href: homeAnchor('#cac-goi'), label: 'Các gói' },
    { href: homeAnchor('#tai-xuong'), label: 'Tải xuống' },
    { href: '#faq', label: 'Hỏi đáp' }
  ];
}

export default function Header({ isGuidePage = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef(null);
  const firstMenuLinkRef = useRef(null);
  const navLinks = getNavLinks(isGuidePage);

  useEffect(() => {
    if (!menuOpen) return undefined;
    firstMenuLinkRef.current?.focus();

    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function handleNavClick() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-white/10 text-white backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg text-lg font-extrabold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00E58F]"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#00E58F]/30 bg-[#00B86B]/10 shadow-sm">
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5 stroke-[#00E58F] fill-none stroke-[2.3]"
              aria-hidden="true"
            >
              <circle cx="16" cy="16" r="13" />
              <circle cx="16" cy="16" r="4" />
              <path d="M3 14h9m8 0h9M16 20v9" />
            </svg>
          </span>
          <span>WheelReceiver</span>
        </a>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Điều hướng chính">
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              aria-current={isGuidePage && link.href === '/cam-nang/' ? 'page' : undefined}
              className="rounded py-2 text-sm font-semibold text-slate-300 transition-colors duration-150 hover:text-[#00E58F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00E58F]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="/cam-nang/"
            className="btn-mint hidden min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E58F] sm:inline-flex"
          >
            Mở cẩm nang
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            onClick={() => setMenuOpen(prev => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E58F] lg:hidden"
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav-drawer"
        aria-label="Menu di động"
        hidden={!menuOpen}
        className="mobile-nav-glass space-y-1 border-t border-white/10 px-4 py-4 shadow-xl lg:hidden"
      >
          {navLinks.map((link, idx) => (
          <a
            key={link.href}
            ref={idx === 0 ? firstMenuLinkRef : undefined}
            href={link.href}
            aria-current={isGuidePage && link.href === '/cam-nang/' ? 'page' : undefined}
            onClick={handleNavClick}
            className="flex min-h-[44px] items-center rounded-xl px-3.5 text-base font-semibold text-white hover:bg-white/[0.06] hover:text-[#00E58F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E58F]"
          >
            {link.label}
          </a>
        ))}
        <a
          href="/cam-nang/"
          onClick={handleNavClick}
          className="btn-mint mt-3 flex min-h-[46px] items-center justify-center rounded-full px-5 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E58F]"
        >
          Mở thư viện cẩm nang
        </a>
      </nav>
    </header>
  );
}
