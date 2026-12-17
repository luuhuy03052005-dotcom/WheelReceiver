import React, { useEffect, useRef, useState } from 'react';
import { GAME_QUICK_PROMPTS, matchGuideQuery } from '../data/chatbotEngine.js';

const INITIAL_ASSISTANT_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  source: 'local',
  suggestedChapterId: 'game-ets2-ats',
  text:
    'Xin chào! Chọn nhanh một game hoặc nhập câu hỏi (VD: "Forza Horizon bị nặng lái", "ETS2 900 độ", "vJoy không nhận nút").\n\nLưu ý chung: luôn chỉnh song song thông số trên Game và trên WheelReceiver theo sở thích để đạt cảm giác lái mượt mà nhất.'
};

function renderFormattedText(rawText) {
  const lines = String(rawText || '').split('\n');
  return lines.map((line, lineIdx) => {
    const cleanLine = line
      .replace(/^#{1,4}\s+/, '')
      .replace(/^\s*\*\s+/, '• ');

    const segments = cleanLine.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
    return (
      <span key={lineIdx} className="block min-h-[0.65rem]">
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
            return (
              <strong key={segIdx} className="font-bold text-[#0E1015]">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
            return (
              <strong key={segIdx} className="font-semibold text-[#0E1015]">
                {seg.slice(1, -1)}
              </strong>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
      </span>
    );
  });
}

export default function GuideChatbot({ onJumpToChapter }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [selectedHint, setSelectedHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_ASSISTANT_MESSAGE]);

  const triggerBtnRef = useRef(null);
  const inputRef = useRef(null);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, open]);

  async function submitQuestion(text, gameHint = selectedHint) {
    const cleanText = String(text || '').trim();
    if (!cleanText || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleanText
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/guide-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          message: cleanText,
          gameHint
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          source: data.source === 'gemini' ? 'gemini' : 'local',
          suggestedChapterId: data.suggestedChapterId || '',
          text: data.answer || matchGuideQuery(cleanText, gameHint).answer
        }
      ]);
    } catch {
      const local = matchGuideQuery(cleanText, gameHint);
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          source: 'local',
          suggestedChapterId: local.suggestedChapterId,
          text: local.answer
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitQuestion(input, selectedHint);
  }

  function handleQuickChip(chip) {
    setSelectedHint(chip.id);
    submitQuestion(chip.prompt, chip.id);
  }

  function handleJump(chapterId) {
    if (!chapterId) return;
    onJumpToChapter?.(chapterId);
    const targetEl = document.getElementById('thu-vien-cam-nang');
    targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          id="game-guide-chatbot-panel"
          role="dialog"
          aria-label="Trợ lý tư vấn cài đặt theo từng Game"
          className="chat-panel-glass chat-drawer-anim w-[calc(100vw-2rem)] sm:w-[410px] max-h-[78vh] flex flex-col rounded-3xl border border-slate-900/15 shadow-[0_24px_64px_-16px_rgba(14,16,21,0.34)] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#0E1015] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#00874E] text-white font-extrabold text-sm">
                AI
              </span>
              <div>
                <h2 className="text-sm font-extrabold tracking-tight text-white">
                  Trợ lý Setup từng Game
                </h2>
                <p className="text-[11px] font-semibold text-[#00E58F]">
                  Gemini + Cẩm nang đã kiểm chứng
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerBtnRef.current?.focus();
              }}
              aria-label="Đóng trợ lý cài đặt"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sm font-bold text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E58F]"
            >
              ✕
            </button>
          </div>

          {/* Quick Game Chips */}
          <div className="border-b border-slate-900/10 bg-[#FAF9F6] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Chọn nhanh game hoặc cài đặt">
              {GAME_QUICK_PROMPTS.map(chip => {
                const active = selectedHint === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleQuickChip(chip)}
                    disabled={loading}
                    className={`shrink-0 min-h-[34px] rounded-full px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] ${
                      active
                        ? 'bg-[#0E1015] text-white'
                        : 'border border-slate-900/15 bg-white text-[#0E1015] hover:border-[#00874E] hover:text-[#007A46]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Messages */}
          <div
            role="log"
            aria-live="polite"
            className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-white/80"
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#0E1015] text-white rounded-br-sm font-medium'
                      : 'border border-slate-900/10 bg-[#FAF9F6] text-[#0E1015] rounded-bl-sm'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#007A46]">
                        {msg.source === 'gemini' ? 'Gemini AI' : 'Cẩm nang đã kiểm chứng'}
                      </span>
                    </div>
                  )}
                  <div className="space-y-0.5">{renderFormattedText(msg.text)}</div>
                  {msg.role === 'assistant' && msg.suggestedChapterId && (
                    <div className="mt-2.5 pt-2 border-t border-slate-900/10">
                      <button
                        type="button"
                        onClick={() => handleJump(msg.suggestedChapterId)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#007A46] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E] rounded"
                      >
                        <span>Xem chương Cẩm nang tương ứng</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm border border-slate-900/10 bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-bold text-slate-600">
                  Đang phân tích cấu hình Game &amp; Receiver...
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-slate-900/10 bg-[#FAF9F6] p-3 flex items-center gap-2"
          >
            <label htmlFor="guide-chat-input" className="sr-only">
              Hỏi cách cài đặt game hoặc Receiver
            </label>
            <input
              ref={inputRef}
              id="guide-chat-input"
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              maxLength={500}
              placeholder="Hỏi cài đặt (VD: Forza nặng lái, ETS2 900°)..."
              className="flex-1 min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm font-medium text-[#0E1015] placeholder:text-slate-500 focus:border-[#00874E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-mint min-h-[42px] rounded-xl px-4 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
            >
              Gửi
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Pill */}
      <button
        ref={triggerBtnRef}
        type="button"
        aria-expanded={open}
        aria-controls="game-guide-chatbot-panel"
        onClick={() => setOpen(prev => !prev)}
        className="btn-obsidian inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-white/15 px-5 text-sm font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00874E]"
      >
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#00E58F]" aria-hidden="true" />
        <span>{open ? 'Thu gọn Trợ lý' : 'Hỏi cài đặt Game'}</span>
      </button>
    </div>
  );
}
