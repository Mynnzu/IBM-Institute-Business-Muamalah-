import { useEffect, useState } from 'react';
import { computeScrollDepth } from '../lib/filters';
import { useRouter } from '../lib/router';

export function ScrollProgressBar() {
  const { pathname, search } = useRouter();
  const [progress, setProgress] = useState(0);
  const [hasScrollableDepth, setHasScrollableDepth] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateDepth = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const scrollY = window.scrollY || docEl.scrollTop || 0;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = window.innerHeight || docEl.clientHeight;
      setHasScrollableDepth(scrollHeight - clientHeight > 80);
      setProgress(computeScrollDepth(scrollY, scrollHeight, clientHeight));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateDepth);
    };

    // Immediate calculation and observer for dynamic accordion/filter height shifts
    updateDepth();
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [pathname, search]);

  if (!hasScrollableDepth) return null;

  const percent = Math.round(progress * 100);

  return (
    <div
      role="progressbar"
      aria-label="Page reading scroll depth"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="no-print-progress fixed top-0 left-0 right-0 z-40 h-[3px] pointer-events-none bg-[#242F41]/10"
    >
      <div
        className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#725916] via-[#8A6D1D] to-[#B08D2C] transition-transform duration-75 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
