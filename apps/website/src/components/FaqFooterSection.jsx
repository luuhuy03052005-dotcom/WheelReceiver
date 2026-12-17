import React from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { useReveal } from '../utils/useReveal.js';

export default function FaqFooterSection({ compact = false, isGuidePage = false }) {
  const { faq, brand } = SITE_CONTENT;
  const reveal = useReveal(0);
  const visibleItems = compact ? faq.quickItems : faq.items;

  return (
    <>
      <section id="faq" className="faq-surface mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24">
        <div {...reveal} className="reveal-block max-w-2xl mb-10">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">CÂU HỎI THƯỜNG GẶP</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0E1015]">
            {compact ? 'Những điều cần biết trước khi bắt đầu.' : faq.heading}
          </h2>
        </div>

        <div className="space-y-3 max-w-3xl">
          {visibleItems.map(item => (
            <details
              key={item.q}
              className="glass-card story-card group rounded-2xl border border-slate-900/10 px-6 py-4"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base sm:text-lg font-bold text-[#0E1015] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] rounded-lg">
                <span>{item.q}</span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#007A46] font-mono text-lg group-open:bg-[#0E1015] group-open:text-[#00E58F] group-open:rotate-45 transition-all duration-150" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="pt-2.5 pb-1 text-base font-medium text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>

        {compact && (
          <a
            href="/cam-nang/#faq"
            className="glass-button mt-6 inline-flex min-h-[46px] items-center justify-center rounded-xl border border-slate-900/15 px-5 text-sm font-bold text-[#0E1015] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
          >
            Xem toàn bộ hỏi đáp trong Cẩm nang
          </a>
        )}
      </section>

      <footer className="footer-surface bg-[#0E1015] text-white py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <strong className="text-xl font-extrabold tracking-tight text-white">{brand}</strong>
            <p className="text-sm text-slate-400">
              Ứng dụng biến điện thoại thành bộ điều khiển lái xe qua mạng nội bộ cho PC Windows.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm font-semibold text-slate-300">
            <a href={isGuidePage ? '/#tong-quan' : '#tong-quan'} className="min-h-[44px] inline-flex items-center hover:text-[#00E58F] transition-colors">
              Tổng quan
            </a>
            <a href="/cam-nang/" className="min-h-[44px] inline-flex items-center hover:text-[#00E58F] transition-colors">
              Cẩm nang cài đặt
            </a>
            <a href={isGuidePage ? '/#tai-xuong' : '#tai-xuong'} className="min-h-[44px] inline-flex items-center hover:text-[#00E58F] transition-colors">
              Tải Windows
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
