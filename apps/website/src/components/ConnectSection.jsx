import React from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { useReveal } from '../utils/useReveal.js';

function StepIcon({ step }) {
  if (step === '01') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="7" y="8" width="34" height="25" rx="3" />
        <path d="M17 40h14M24 33v7" />
        <circle cx="24" cy="20.5" r="5.5" />
        <path d="M18.5 20.5h11M24 26v-5.5" />
      </svg>
    );
  }

  if (step === '02') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="14" y="6" width="20" height="36" rx="4" />
        <path d="M21 37h6M18 18c3.4-3.2 8.6-3.2 12 0M21 22c1.7-1.6 4.3-1.6 6 0" />
        <circle cx="24" cy="26" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="22" cy="22" r="14" />
      <circle cx="22" cy="22" r="4" />
      <path d="M8 20h10m8 0h10M22 26v10" />
      <circle cx="36" cy="35" r="8" fill="#ECFDF5" />
      <path d="m32.5 35 2.3 2.3 4.7-5" />
    </svg>
  );
}

function FlowDivider() {
  return (
    <div className="hidden items-center justify-center text-[#00874E] md:flex" aria-hidden="true">
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m11 6 10 10-10 10" />
      </svg>
    </div>
  );
}

export default function ConnectSection() {
  const { connect } = SITE_CONTENT;
  const headerReveal = useReveal(0);

  return (
    <section id="cach-ket-noi" className="connect-surface relative overflow-hidden border-y border-[#0E1015]/10 py-16 text-[#0E1015] sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div {...headerReveal} className="reveal-block mx-auto mb-10 max-w-3xl text-center">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">
            {connect.eyebrow}
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.025em] text-[#0E1015] sm:text-4xl">
            Kết nối trong 3 bước
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base font-medium text-slate-600 sm:text-lg">
            {connect.subheading}
          </p>
        </div>

        <ol className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-3">
          {connect.steps.map((step, index) => (
            <React.Fragment key={step.num}>
              <li className="glass-card connect-card story-card relative flex min-h-[220px] flex-col items-center rounded-[24px] border border-[#0E1015]/10 p-6 text-center">
                <span className="absolute left-4 top-4 inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#00B86B] px-2 font-mono text-xs font-extrabold text-[#0E1015]">
                  {index + 1}
                </span>
                <span className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#00874E]">
                  <span className="sr-only">Bước {index + 1}</span>
                  <span className="[&>svg]:h-12 [&>svg]:w-12 [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.8] [&>svg]:stroke-linecap-round [&>svg]:stroke-linejoin-round">
                    <StepIcon step={step.num} />
                  </span>
                </span>
                <h3 className="text-lg font-extrabold text-[#0E1015] sm:text-xl">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{step.body}</p>
              </li>
              {index < connect.steps.length - 1 && <FlowDivider />}
            </React.Fragment>
          ))}
        </ol>
      </div>
    </section>
  );
}
