import React, { useEffect, useMemo } from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { GUIDE_CATEGORIES, GUIDE_CHAPTERS } from '../data/guideLibrary.js';
import { useReveal } from '../utils/useReveal.js';

export default function GuideLibrarySection({
  activeCategory, onCategoryChange, activeChapterId, onChapterSelect, searchQuery, onSearchChange
}) {
  const { librarySection } = SITE_CONTENT;
  const headerReveal = useReveal(0);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GUIDE_CHAPTERS.filter(ch => {
      if (activeCategory !== 'all' && ch.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        ch.title,
        ch.summary,
        ...ch.specs.map(s => `${s.label} ${s.value}`),
        ...ch.steps,
        ...ch.tips
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategory, searchQuery]);

  const selectedChapter = useMemo(() => {
    return (
      filteredChapters.find(ch => ch.id === activeChapterId) ||
      filteredChapters[0] ||
      null
    );
  }, [filteredChapters, activeChapterId]);

  useEffect(() => {
    if (selectedChapter && selectedChapter.id !== activeChapterId) {
      onChapterSelect?.(selectedChapter.id);
    }
  }, [selectedChapter, activeChapterId, onChapterSelect]);

  return (
    <section
      id="thu-vien-cam-nang"
      className="guide-surface relative overflow-hidden border-t border-slate-900/10"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24">
        <div {...headerReveal} className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">
              {librarySection.eyebrow}
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0E1015]">
              {librarySection.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600 font-medium">{librarySection.subheading}</p>
          </div>

          <div className="w-full lg:w-[340px]">
            <label htmlFor="guide-search" className="sr-only">
              Tìm kiếm trong cẩm nang cài đặt
            </label>
            <input
              id="guide-search"
              type="search"
              value={searchQuery}
              onChange={e => onSearchChange(e.target.value)}
              placeholder="Tìm tên game, thông số (vd: ETS2, Forza, 900°, vJoy...)"
              className="glass-input min-h-[48px] w-full rounded-full border border-slate-900/15 px-5 text-base text-[#0E1015] placeholder:text-slate-500 focus:border-[#00874E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Filter Category Tabs (Strictly Mint + Obsidian) */}
        <div
          role="tablist"
          aria-label="Lọc chuyên mục cẩm nang"
          className="flex flex-wrap gap-2 pb-8 border-b border-slate-900/10"
        >
          {GUIDE_CATEGORIES.map(cat => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[40px] rounded-full px-4 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] ${
                  isSelected
                    ? 'bg-[#0E1015] text-white shadow-sm'
                    : 'border border-slate-900/10 bg-[#FAF9F6] text-slate-600 hover:bg-[#ECFDF5] hover:text-[#007A46]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Two-Column Clean Interactive Library */}
        {filteredChapters.length === 0 ? (
          <div className="glass-panel mt-8 rounded-3xl border border-slate-900/10 p-10 text-center">
            <p className="text-lg font-bold text-[#0E1015]">
              Không tìm thấy mục nào khớp với từ khóa “{searchQuery}”.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
              className="mt-4 btn-mint min-h-[44px] rounded-full px-6 text-sm font-bold"
            >
              Xem toàn bộ cẩm nang
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Compact Chapter Selector Cards */}
            <div className="guide-chapter-list lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {filteredChapters.map(ch => {
                const isSelected = selectedChapter?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChapterSelect?.(ch.id)}
                    className={`guide-chapter-card story-card text-left w-full rounded-2xl border p-4 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] ${
                      isSelected
                        ? 'guide-chapter-card--active border-[#00874E] shadow-md shadow-[#00874E]/10'
                        : 'border-slate-900/10 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide ${
                          isSelected
                            ? 'border-[#00874E]/30 bg-white text-[#007A46]'
                            : 'border-slate-900/10 bg-white text-slate-700'
                        }`}
                      >
                        {ch.badge}
                      </span>
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#007A46]' : 'text-slate-500'}`}>
                        {isSelected ? 'Đang xem' : 'Chọn'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0E1015] leading-snug">
                      {ch.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ch.specs.slice(0, 2).map(spec => (
                        <span
                          key={spec.label}
                          className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-900/8"
                        >
                          {spec.label}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Chapter Reader Panel */}
            {selectedChapter && (
              <article
                id={`guide-${selectedChapter.id}`}
                className="guide-reader lg:col-span-7 rounded-[28px] border border-slate-900/12 p-6 sm:p-8 scroll-mt-24"
              >
                <span className="inline-flex rounded-full border border-[#00874E]/30 bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold tracking-wider text-[#007A46]">
                  {selectedChapter.badge}
                </span>

                <h3 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E1015]">
                  {selectedChapter.title}
                </h3>
                <p className="mt-2 text-base text-slate-600 font-medium">
                  {selectedChapter.summary}
                </p>

                {/* Concise Key Parameters */}
                <div className="mt-6">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                    Thông số &amp; cấu hình chuẩn
                  </h4>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {selectedChapter.specs.map(spec => (
                      <div key={spec.label} className="glass-inset rounded-2xl border border-slate-900/8 px-4 py-3">
                        <dt className="text-xs font-semibold text-slate-500">{spec.label}</dt>
                        <dd className="mt-0.5 font-bold text-[#0E1015]">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Numbered Setup Steps */}
                <div className="mt-6">
                  <h4 className="text-sm font-extrabold text-[#0E1015] mb-3">
                    Hướng dẫn cài đặt chi tiết
                  </h4>
                  <ol className="space-y-3 text-base text-slate-700">
                    {selectedChapter.steps.map((step, idx) => (
                      <li key={step} className="glass-inset flex gap-3 items-start rounded-2xl p-3.5 border border-slate-900/8">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0E1015] font-mono text-xs font-bold text-[#00E58F]">
                          {idx + 1}
                        </span>
                        <span className="font-medium leading-snug">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Highlighted Pro Tips Card */}
                <div className="mt-6 rounded-2xl border border-[#00874E]/25 bg-[#ECFDF5] p-5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#007A46] mb-2">
                    Mẹo cài đặt &amp; lưu ý thực tế
                  </h4>
                  <ul className="space-y-2 text-sm sm:text-base font-medium text-[#0E1015] list-disc pl-5">
                    {selectedChapter.tips.map(tip => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
