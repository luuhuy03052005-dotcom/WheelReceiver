import React from 'react';

export default function FAQ({ items }) {
  return (
    <section className="section faq-section" id="faq" aria-labelledby="faq-title">
      <div className="container faq-layout-grid">
        <div className="faq-left-col">
          <p className="section-eyebrow">HỎI ĐÁP</p>
          <h2 id="faq-title" className="section-main-title">CÂU HỎI THƯỜNG GẶP</h2>
          <p className="faq-sub-desc">Những thắc mắc phổ biến nhất về độ trễ, driver và cấu hình game.</p>
          <a
            href="https://github.com/luuhuy03052005-dotcom/WheelReceiver/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="faq-all-link"
          >
            Hỏi đáp &amp; Báo lỗi trên GitHub <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="faq-right-col">
          <div className="faq-accordion-list">
            {items.map((item, index) => (
              <details className="faq-tech-item" key={item.question} open={index === 0}>
                <summary className="faq-tech-summary">
                  <span className="faq-q-text">{item.question}</span>
                  <span className="faq-icon-toggle" aria-hidden="true" />
                </summary>
                <div className="faq-tech-answer">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
