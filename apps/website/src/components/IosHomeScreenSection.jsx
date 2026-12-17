import React from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { useReveal } from '../utils/useReveal.js';

function IosStepIcon({ index }) {
  if (index === 0) {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" /><path d="m20 12-3 7-7 3 3-7 7-3Z" /></svg>;
  }
  if (index === 1) {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 21V7m0 0-5 5m5-5 5 5" /><path d="M10 15H7v10h18V15h-3" /></svg>;
  }
  if (index === 2) {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="6" width="20" height="20" rx="4" /><path d="M16 11v10m-5-5h10" /></svg>;
  }
  return <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="4" width="18" height="24" rx="4" /><path d="m11 16 3 3 7-7" /></svg>;
}

export default function IosHomeScreenSection() {
  const { iosSetup } = SITE_CONTENT;
  const reveal = useReveal(0);

  return (
    <section id="ios-home-screen" className="ios-setup-surface border-y border-slate-900/10 py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div {...reveal} className="reveal-block max-w-2xl">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">{iosSetup.eyebrow}</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#0E1015] sm:text-4xl">
            {iosSetup.heading}
          </h2>
          <p className="mt-3 text-base font-medium leading-relaxed text-slate-600">{iosSetup.subheading}</p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {iosSetup.steps.map((step, index) => (
            <li key={step.num} className="glass-card ios-step-card rounded-2xl border border-slate-900/10 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="ios-step-icon">
                  <IosStepIcon index={index} />
                </span>
                <span className="font-mono text-xs font-extrabold text-[#007A46]">BƯỚC {index + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#0E1015]">{step.title}</h3>
              <p className="mt-1.5 text-base font-medium leading-relaxed text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
