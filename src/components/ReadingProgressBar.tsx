/**
 * شريط تقدم قراءة رفيع أعلى صفحات التفصيل — يتراوح مع التمرير،
 * خفيف بلا مكتبات: مستمع تمرير واحد مع rAF throttling.
 */

import React, { useEffect, useRef, useState } from 'react';

export const ReadingProgressBar: React.FC = () => {
  const [percent, setPercent] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 24 ? Math.min(100, Math.max(0, (doc.scrollTop / max) * 100)) : 0;
        setPercent(pct);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="reading-progress-bar"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
    >
      <div
        className="h-full rounded-full bg-gradient-to-l from-[#124E39] via-[#2E9E6B] to-[#D4AF37] transition-[width] duration-150 ease-out dark:from-[#D4AF37] dark:via-[#E5C66F] dark:to-[#124E39]"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};
