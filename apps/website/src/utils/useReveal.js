import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight IntersectionObserver hook for smooth scroll-triggered reveals.
 * Starts visible on SSR/no-JS so pre-rendered HTML is always crisp and readable.
 */
export function useReveal(delayMs = 0) {
  const ref = useRef(null);
  const [state, setState] = useState('visible');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      setState('visible');
      return undefined;
    }

    setState('hidden');
    let timerId = null;
    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            timerId = setTimeout(() => setState('visible'), delayMs);
            io.disconnect();
          }
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => {
      if (timerId) clearTimeout(timerId);
      io.disconnect();
    };
  }, [delayMs]);

  return { ref, 'data-reveal': state };
}
