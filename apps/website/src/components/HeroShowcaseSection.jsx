import React, { useRef, useState } from 'react';
import { SITE_CONTENT } from '../data/content.js';

function imageMeta(screen) {
  const isReceiver = screen.id === 'receiver-pc';
  const width = isReceiver ? 960 : 1266;
  const height = isReceiver ? 600 : 585;
  const webp = screen.image.replace(/\.png$/i, '.webp');
  const webpSmall = screen.image.replace(/\.png$/i, '-720.webp');

  return { isReceiver, width, height, webp, webpSmall };
}

function ProductImage({ screen, active = false, decorative = false }) {
  const meta = imageMeta(screen);

  return (
    <picture>
      <source
        type="image/webp"
        srcSet={`${meta.webpSmall} 720w, ${meta.webp} ${meta.width}w`}
        sizes={active ? '(min-width: 1024px) 620px, 92vw' : '(min-width: 1024px) 360px, 72vw'}
      />
      <img
        data-testid={active ? 'hero-active-image' : undefined}
        src={screen.image}
        alt={decorative ? '' : screen.alt}
        width={meta.width}
        height={meta.height}
        loading={active ? 'eager' : 'lazy'}
        fetchPriority={active ? 'high' : 'auto'}
        decoding="async"
        className="block h-auto w-full"
      />
    </picture>
  );
}

function DeviceFrame({ screen, active = false, decorative = false, className = '' }) {
  const { isReceiver } = imageMeta(screen);

  if (isReceiver) {
    return (
      <div className={`desktop-frame ${className}`} aria-hidden={decorative || undefined}>
        <div className="desktop-frame-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <strong>WheelReceiver · Windows</strong>
        </div>
        <div className="desktop-frame-screen">
          <ProductImage screen={screen} active={active} decorative={decorative} />
        </div>
      </div>
    );
  }

  return (
    <div className={`phone-frame ${className}`} aria-hidden={decorative || undefined}>
      <span className="phone-frame-speaker" aria-hidden="true" />
      <div className="phone-frame-screen">
        <ProductImage screen={screen} active={active} decorative={decorative} />
      </div>
    </div>
  );
}

export default function HeroShowcaseSection() {
  const { hero } = SITE_CONTENT;
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const activeScreen = hero.screens[activeIndex] || hero.screens[0];
  const activeIsReceiver = activeScreen.id === 'receiver-pc';
  const companionScreen = activeIsReceiver
    ? hero.screens[0]
    : hero.screens.find(screen => screen.id === 'receiver-pc');

  function selectScreen(index, moveFocus = false) {
    setActiveIndex(index);
    if (moveFocus) tabRefs.current[index]?.focus();
  }

  function handleTabKeyDown(event, index) {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % hero.screens.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + hero.screens.length) % hero.screens.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = hero.screens.length - 1;
    else return;

    event.preventDefault();
    selectScreen(nextIndex, true);
  }

  return (
    <section id="tong-quan" className="hero-surface relative overflow-hidden bg-[#FAF9F6]">
      <div className="relative mx-auto max-w-[1200px] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="hero-copy flex flex-col gap-5 lg:col-span-5">
            <span className="glass-pill inline-flex w-fit items-center gap-2 rounded-full border border-[#00874E]/20 px-4 py-1.5 text-xs font-extrabold tracking-[0.12em] text-[#007A46] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#00B86B]" aria-hidden="true" />
              {hero.eyebrow}
            </span>

            <h1 className="max-w-[620px] text-[42px] font-extrabold leading-[1.03] tracking-[-0.045em] text-[#0E1015] sm:text-[54px] lg:text-[64px]">
              Biến điện thoại thành{' '}
              <span className="text-[#00874E]">tay lái.</span>
            </h1>

            <p className="max-w-[560px] text-base font-medium leading-relaxed text-slate-600 sm:text-lg">
              {hero.description}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="/cam-nang/"
                className="btn-mint inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-7 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
              >
                <span>{hero.primaryCta}</span>
              </a>
              <a
                href="#tai-xuong"
                className="glass-button inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#0E1015]/20 px-6 text-base font-bold text-[#0E1015] shadow-sm transition-colors duration-150 hover:border-[#00874E] hover:text-[#007A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M8 19v2m8-2v2M7 21h10" />
                </svg>
                <span>{hero.secondaryCta}</span>
              </a>
            </div>

            <a href="#ios-home-screen" className="ios-hero-callout" aria-label="Xem cách thêm WheelReceiver vào Màn hình chính trên iPhone và iPad">
              <span className="ios-hero-callout-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M10 5h4M11 18h2" /></svg>
              </span>
              <span>
                <strong>iPhone / iPad: không cần App Store</strong>
                <small>Mở bằng Safari · Có thể thêm vào Màn hình chính</small>
              </span>
            </a>
          </div>

          <div className="lg:col-span-7">
            <div
              id="hero-product-panel"
              role="tabpanel"
              aria-labelledby={`hero-tab-${activeScreen.id}`}
              className={`product-stage ${activeIsReceiver ? 'product-stage--receiver' : ''}`}
            >
              <div className="product-stage-grid" aria-hidden="true" />
              <DeviceFrame
                key={`active-${activeScreen.id}`}
                screen={activeScreen}
                active
                className="product-stage-primary"
              />
              {companionScreen && (
                <DeviceFrame
                  key={`companion-${companionScreen.id}`}
                  screen={companionScreen}
                  decorative
                  className="product-stage-companion"
                />
              )}
              <span className="product-stage-badge">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 8h4l2-2h4l2 2h4v10H4Z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                Ảnh chụp sản phẩm thật
              </span>
            </div>

            <div className="glass-panel mt-5 rounded-2xl border border-[#0E1015]/10 p-3 sm:p-4">
              <div
                role="tablist"
                aria-label="Chuyển màn hình sản phẩm"
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {hero.screens.map((screen, index) => {
                  const selected = index === activeIndex;
                  return (
                    <button
                      key={screen.id}
                      ref={node => { tabRefs.current[index] = node; }}
                      id={`hero-tab-${screen.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="hero-product-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => selectScreen(index)}
                      onKeyDown={event => handleTabKeyDown(event, index)}
                      className={`min-h-[44px] cursor-pointer rounded-xl px-3 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] sm:text-sm ${
                        selected
                          ? 'bg-[#0E1015] text-white shadow-sm'
                          : 'bg-[#FAF9F6] text-slate-600 hover:bg-[#ECFDF5] hover:text-[#007A46]'
                      }`}
                    >
                      {screen.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-col gap-3 border-t border-[#0E1015]/10 px-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#007A46]">
                    {activeScreen.badge}
                  </span>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600">
                    {activeScreen.caption}
                  </p>
                </div>
                <a
                  href={`/cam-nang/?chapter=${encodeURIComponent(activeScreen.guideId)}#thu-vien-cam-nang`}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-[#0E1015] transition-colors hover:bg-[#ECFDF5] hover:text-[#007A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
                >
                  <span>Xem hướng dẫn</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
