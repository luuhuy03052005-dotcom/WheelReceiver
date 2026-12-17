import React from 'react';
import { canDownload, formatBytes } from '../release.js';

export default function Download({ release, releasesUrl }) {
  const available = canDownload(release);
  const beta = available && release.channel === 'beta';

  return (
    <section className="download-section-wrap" id="download" aria-labelledby="download-title">
      <div className="section container">
        <div className="section-header-block">
          <p className="section-eyebrow">TẢI WHEELRECEIVER</p>
          <h2 id="download-title" className="section-main-title">BẮT ĐẦU TRÊN MÁY TÍNH CỦA BẠN</h2>
          <p className="section-sub-desc">Phần mềm Receiver chính thức dành cho Windows 10 &amp; 11.</p>
        </div>

        <div className="download-panel">
          <div className="download-copy">
            <span className="card-sub-tag">BỘ CÀI PC WINDOWS</span>
            <h3 className="download-box-heading">WheelReceiver Desktop</h3>
            <p className={`release-badge${available ? ' verified' : ''}`}>
              {available ? (beta ? 'Bản thử nghiệm (Beta)' : 'Bản ổn định đã duyệt') : 'Bộ cài chưa được xác minh'}
            </p>

            {available ? (
              <>
                <p className="download-description">
                  {beta
                    ? 'Đây là bản thử nghiệm. Vui lòng đọc kỹ ghi chú phát hành trước khi cài.'
                    : 'Bản phát hành chính thức. Đọc yêu cầu hệ thống bên cạnh trước khi bắt đầu.'}
                </p>
                <dl className="release-metadata">
                  <div>
                    <dt>Phiên bản</dt>
                    <dd>{release.version}</dd>
                  </div>
                  <div>
                    <dt>Tên file</dt>
                    <dd className="mono-text">{release.asset.name}</dd>
                  </div>
                  <div>
                    <dt>Dung lượng</dt>
                    <dd>{formatBytes(release.asset.sizeBytes)}</dd>
                  </div>
                  <div>
                    <dt>Ngày phát hành</dt>
                    <dd>{release.publishedAt.slice(0, 10)}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="download-description">
                Chưa có link bộ cài trực tiếp đã xác minh. Bạn có thể xem danh sách GitHub Releases để tải bản mới nhất.
              </p>
            )}

            <div className="download-actions">
              {available ? (
                <>
                  <a className="button btn-download-primary" href={release.asset.url}>
                    {beta ? 'Tải bản thử nghiệm' : 'Tải cho Windows'} · {release.asset.arch} <span aria-hidden="true">↓</span>
                  </a>
                  <a className="text-link" href={release.releaseNotesUrl}>
                    Ghi chú phát hành <span aria-hidden="true">↗</span>
                  </a>
                  {release.asset.sha256 && (
                    <p className="checksum">
                      SHA-256: <code>{release.asset.sha256}</code>
                    </p>
                  )}
                </>
              ) : (
                <>
                  <a className="button btn-download-primary" href={releasesUrl}>
                    Xem GitHub Releases <span aria-hidden="true">↗</span>
                  </a>
                  <p className="download-note">Chọn đúng bản cài đặt Windows x64 và đọc ghi chú trước khi dùng.</p>
                </>
              )}
            </div>
          </div>

          <aside className="requirements" aria-labelledby="requirements-title">
            <span className="card-sub-tag">YÊU CẦU HỆ THỐNG</span>
            <h3 id="requirements-title" className="requirements-heading">Bạn cần chuẩn bị</h3>
            <ul className="req-list">
              <li>
                <span className="check-mark" aria-hidden="true">✓</span>
                <div>
                  <strong>PC Windows 10 / 11</strong>
                  <p>
                    {available
                      ? `${release.requirements.osLabel} · ${release.requirements.cpuLabel}`
                      : 'Hệ điều hành Windows 10 hoặc 11 (64-bit).'}
                  </p>
                </div>
              </li>
              <li>
                <span className="check-mark" aria-hidden="true">✓</span>
                <div>
                  <strong>Điện thoại &amp; Mạng nội bộ</strong>
                  <p>Mở Controller trên trình duyệt điện thoại và kết nối chung qua cáp USB hoặc Wi-Fi 5GHz.</p>
                </div>
              </li>
              <li>
                <span className="check-mark" aria-hidden="true">✓</span>
                <div>
                  <strong>Driver Gamepad ảo</strong>
                  <p>
                    {available
                      ? release.requirements.dependencies.join(', ') || 'XInput (Xbox 360) hoặc vJoy driver.'
                      : 'XInput tiêu chuẩn (có sẵn trên Windows) hoặc vJoy nếu muốn mở rộng 70 nút.'}
                  </p>
                </div>
              </li>
            </ul>
            <a className="text-link" href="#setup">
              Xem hướng dẫn kết nối chi tiết <span aria-hidden="true">→</span>
            </a>
          </aside>
        </div>
      </div>

      {/* Redesigned High-Performance Sim Racing Cockpit Launchpad Banner */}
      <div className="cockpit-cta-banner">
        <div className="container cockpit-banner-inner">
          <div className="cockpit-banner-copy">
            <div className="banner-telemetry-tags">
              <span className="banner-tag tag-mint">&lt; 2MS ZERO-LAG</span>
              <span className="banner-tag tag-cyan">8-BYTE RAW UDP</span>
              <span className="banner-tag tag-mint">100% LOCAL LAN</span>
              <span className="banner-tag tag-cyan">OPEN-SOURCE GPL</span>
            </div>
            <h2>BẮT ĐẦU CẦM LÁI THEO CÁCH CỦA BẠN</h2>
            <p>
              Tải WheelReceiver miễn phí cho PC Windows và biến chiếc điện thoại của bạn thành buồng lái mô phỏng chuyên nghiệp ngay hôm nay.
            </p>
          </div>
          <div className="cockpit-banner-buttons">
            <a className="btn-mint-solid" href="#download">
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn-svg" aria-hidden="true">
                <path d="M2 3.5A1.5 1.5 0 013.5 2h4A1.5 1.5 0 019 3.5v4A1.5 1.5 0 017.5 9h-4A1.5 1.5 0 012 7.5v-4zM11 3.5A1.5 1.5 0 0112.5 2h4A1.5 1.5 0 0118 3.5v4A1.5 1.5 0 0116.5 9h-4A1.5 1.5 0 0111 7.5v-4zM2 12.5A1.5 1.5 0 013.5 11h4A1.5 1.5 0 019 12.5v4A1.5 1.5 0 017.5 18h-4A1.5 1.5 0 012 16.5v-4zM11 12.5a1.5 1.5 0 011.5-1.5h4a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 01-1.5 1.5h-4a1.5 1.5 0 01-1.5-1.5v-4z" />
              </svg>
              <span>TẢI CHO WINDOWS (64-BIT)</span>
            </a>
            <a className="btn-cyan-outline" href="#setup">
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn-svg" aria-hidden="true">
                <path d="M7 2a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V4a2 2 0 00-2-2H7zm3 14a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
              <span>MỞ BÀN ĐIỀU KHIỂN WEB</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
