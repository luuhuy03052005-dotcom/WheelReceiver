import React from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { useReveal } from '../utils/useReveal.js';

function StoryBentoCard({ chapter, index }) {
  const featured = index === 0;
  const wide = index === 2;

  return (
    <article
      className={`glass-card story-card story-bento-card rounded-[30px] border border-slate-900/10 p-5 sm:p-7 ${
        featured
          ? 'story-bento-card--featured lg:col-span-7'
          : wide
            ? 'story-bento-card--wide lg:col-span-12'
            : 'lg:col-span-5'
      }`}
    >
      <div className="story-bento-layout flex h-full flex-col gap-5">
        <div className="story-bento-content flex flex-col gap-4">
          <span className="text-xs font-extrabold tracking-widest text-[#007A46]">
            {chapter.tag}
          </span>

          <h3 className={`${featured ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'} font-extrabold tracking-tight text-[#0E1015] leading-snug`}>
            {chapter.title}
          </h3>

          <p className="text-base text-slate-600 leading-relaxed font-medium">
            {chapter.summary}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {chapter.highlights.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-[#00874E]/20 bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#007A46]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="pt-1">
            <a
              href={`/cam-nang/?chapter=${encodeURIComponent(chapter.guideId)}#thu-vien-cam-nang`}
              className="inline-flex min-h-[44px] items-center gap-2 font-bold text-sm text-[#0E1015] hover:text-[#00874E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00874E] rounded"
            >
              <span>Đọc mẹo &amp; cài đặt chi tiết</span>
            </a>
          </div>
        </div>

        <div className="story-bento-media-wrap mt-auto">
          <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-[#0E1015] shadow-lg">
            <img
              src={chapter.image}
              alt={chapter.imageAlt}
              width={wide ? 960 : 1266}
              height={wide ? 600 : 585}
              loading="lazy"
              className="story-card-media block h-auto w-full"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function FeaturesSection() {
  const { storyActs } = SITE_CONTENT;
  const headingReveal = useReveal(0);

  return (
    <section id="diem-noi-bat" className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24">
      <div {...headingReveal} className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div className="max-w-xl">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">
            {storyActs.eyebrow}
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0E1015]">
            {storyActs.heading}
          </h2>
        </div>
        <p className="max-w-md text-base sm:text-lg text-slate-600 font-medium">
          {storyActs.subheading}
        </p>
      </div>

      <div className="story-bento-grid grid grid-cols-1 gap-6 lg:grid-cols-12">
        {storyActs.chapters.map((chapter, idx) => (
          <StoryBentoCard
            key={chapter.id}
            chapter={chapter}
            index={idx}
          />
        ))}
      </div>
    </section>
  );
}
