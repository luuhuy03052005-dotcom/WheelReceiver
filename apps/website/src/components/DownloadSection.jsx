import React, { useState } from 'react';
import { SITE_CONTENT } from '../data/content.js';
import { canDownload, formatBytes } from '../release.js';
import { useReveal } from '../utils/useReveal.js';

export default function DownloadSection({ releaseState }) {
  const { downloadSection } = SITE_CONTENT;
  const [downloadFeedback, setDownloadFeedback] = useState('');
  const reveal = useReveal(0);

  const { loading, error, data } = releaseState;
  const isDownloadable = !loading && !error && canDownload(data);
  const requirements = data?.requirements || {
    osLabel: 'Windows 10 / 11 (64-bit)',
    cpuLabel: 'x64',
    dependencies: [
      'ViGEmBus (giả lập tay cầm Xbox XInput)',
      'vJoy (tùy chọn cho chế độ vô-lăng 70 nút)'
    ]
  };

  function handleDownloadClick() {
    setDownloadFeedback(
      'Yêu cầu tải đã được gửi tới trình duyệt. Hãy kiểm tra thư mục Tải xuống trước khi chạy tệp trên máy tính Windows.'
    );
  }

  return (
    <section id="tai-xuong" className="download-surface mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24 border-b border-slate-900/10">
      <div {...reveal} className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-xl">
          <span className="text-xs font-extrabold tracking-[0.14em] text-[#007A46]">
            {downloadSection.eyebrow}
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0E1015]">
            {downloadSection.heading}
          </h2>
        </div>
        <p className="max-w-md text-base text-slate-600 font-medium">{downloadSection.subheading}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="glass-card lg:col-span-5 rounded-3xl border border-slate-900/10 p-7 flex flex-col gap-4">
          <h3 className="text-xl font-extrabold text-[#0E1015]">Yêu cầu máy tính Windows</h3>
          <dl className="space-y-3 text-base">
            <div>
              <dt className="text-sm font-semibold text-slate-500">Hệ điều hành &amp; CPU</dt>
              <dd className="font-bold text-[#0E1015]">
                {requirements.osLabel} · {requirements.cpuLabel}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-slate-500">Driver hỗ trợ trên Windows</dt>
              <dd className="mt-1.5 text-sm sm:text-base font-medium text-slate-700">
                <ul className="list-disc pl-5 space-y-1">
                  {requirements.dependencies.map(dep => (
                    <li key={dep}>{dep}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
          <p className="rounded-2xl bg-[#FAF9F6] p-3.5 text-sm font-medium text-slate-600 border border-slate-900/8">
            Lưu ý trên điện thoại: đây là bộ cài dành cho <strong className="text-[#0E1015]">PC Windows</strong>. Giao diện điều khiển mở thẳng trên trình duyệt điện thoại sau khi Receiver khởi chạy.
          </p>
        </div>

        <div className="release-card lg:col-span-7 rounded-3xl border border-slate-900/10 p-7 flex flex-col justify-between gap-5">
          {loading && (
            <p className="text-base font-medium text-slate-600" role="status">
              Đang kiểm tra trạng thái bản phát hành hiện tại…
            </p>
          )}

          {!loading && error && (
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center rounded-full border border-slate-900/15 bg-slate-100 px-3.5 py-1 text-xs font-extrabold text-[#0E1015]">
                Chưa lấy được thông tin phát hành
              </span>
              <h3 className="text-2xl font-extrabold text-[#0E1015]">Chưa thể bật liên kết tải trực tiếp</h3>
              <p className="text-base font-medium text-slate-600">
                {error} Website chỉ mở liên kết tải khi xác minh được dữ liệu phát hành hợp lệ từ máy chủ.
              </p>
            </div>
          )}

          {!loading && !error && !isDownloadable && (
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center rounded-full border border-slate-900/12 bg-slate-100 px-3.5 py-1 text-xs font-extrabold text-[#0E1015]">
                Chưa mở tải trực tiếp
              </span>
              <h3 className="text-2xl font-extrabold text-[#0E1015]">Bộ cài Windows đang chờ xác minh</h3>
              <p className="text-base font-medium text-slate-600">
                {data?.statusMessage ||
                  'Thông tin bộ cài chưa hoàn tất bước xác minh công khai. Liên kết tải trực tiếp sẽ được mở ngay sau khi kiểm tra đủ bộ cài thực tế và metadata.'}
              </p>
            </div>
          )}

          {isDownloadable && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#00874E]/30 px-3.5 py-1 text-xs font-extrabold text-[#007A46]">
                  {data.channel === 'beta' ? 'Bản thử nghiệm (Beta)' : 'Bản ổn định (Stable)'} · Đã xác minh · Được phép tải
                </span>
                <span className="text-sm font-mono font-bold text-slate-500">v{data.version}</span>
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-[#0E1015]">{data.asset.name}</h3>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  Dung lượng: {formatBytes(data.asset.sizeBytes)} · Ngày phát hành:{' '}
                  {new Date(data.publishedAt).toLocaleDateString('vi-VN')}
                </p>
                {data.asset.checksum && (
                  <p className="mt-1 text-xs font-mono text-slate-500 break-all">
                    {data.asset.checksumAlgorithm.toUpperCase()} đã kiểm tra: {data.asset.checksum} (không thay thế chữ ký số)
                  </p>
                )}
              </div>

              <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base font-medium text-slate-700">
                {data.notes.map(note => (
                  <li key={note}>{note}</li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={data.asset.url}
                  download={data.asset.name}
                  onClick={handleDownloadClick}
                  className="btn-mint inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
                >
                  Tải bộ cài Windows (.exe)
                </a>
                {data.releaseNotesUrl && (
                  <a
                    href={data.releaseNotesUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-slate-900/15 bg-[#FAF9F6] px-5 text-sm font-bold text-[#0E1015] hover:bg-[#ECFDF5] hover:text-[#007A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
                  >
                    Xem ghi chú phát hành
                  </a>
                )}
              </div>

              {downloadFeedback && (
                <p role="status" className="text-sm font-semibold text-[#007A46]">
                  {downloadFeedback}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
