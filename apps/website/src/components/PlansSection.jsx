import React from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { useReveal } from '../utils/useReveal.js';

export default function PlansSection({ plansData }) {
  const { plansSection } = SITE_CONTENT;
  const plans = plansData?.plans || [];
  const sharedNotice = plansData?.sharedNotice || 'Giá và điều kiện sử dụng sẽ được công bố chính thức khi mở bán.';
  const reveal = useReveal(0);

  return (
    <section id="cac-goi" className="plans-surface mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24 border-b border-slate-900/10">
      <div {...reveal} className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-xl">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">
            {plansSection.eyebrow}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0E1015]">
            {plansSection.heading}
          </h2>
        </div>
        <p className="max-w-md text-base text-slate-600 font-medium">{plansSection.subheading}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className="glass-card story-card rounded-3xl border border-slate-900/10 p-7 flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-2xl font-extrabold text-[#0E1015]">{plan.name}</h3>
                <span className="inline-flex items-center rounded-full border border-[#00874E]/25 bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#007A46]">
                  {plan.statusLabel || 'Sắp ra mắt'}
                </span>
              </div>
              <p className="text-base text-slate-600 font-medium">{plan.summary}</p>
            </div>

            <div className="border-t border-slate-900/8 pt-4 text-sm text-slate-600">
              Trạng thái công bố: <strong className="text-[#0E1015]">Sắp ra mắt</strong>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 text-sm sm:text-base font-medium text-slate-600">{sharedNotice}</p>
    </section>
  );
}
