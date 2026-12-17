import React from 'react';

export default function GuidePageHero() {
  return (
    <section className="guide-page-hero border-b border-slate-900/10">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-18">
        <div className="max-w-3xl">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">CẨM NANG WHEELRECEIVER</span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.04em] text-[#0E1015] sm:text-5xl">
            Chọn đúng chủ đề, làm theo từng bước.
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg">
            Tra cứu cách kết nối, cài driver và cấu hình điều khiển theo game.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#thu-vien-cam-nang" className="btn-mint inline-flex min-h-[48px] items-center justify-center rounded-xl px-6 text-base font-bold">
              Mở danh mục hướng dẫn
            </a>
            <a href="/" className="glass-button inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-900/15 px-6 text-base font-bold text-[#0E1015]">
              Về trang tổng quan
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
