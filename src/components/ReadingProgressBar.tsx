/**
 * شريط تقدم قراءة رفيع أعلى صفحات التفصيل — يتراوح مع التمرير،
 * خفيف بلا مكتبات: مستمع تمرير واحد مع rAF throttling.
 *
 * ملاحظة إصلاح: صفحة التفصيل حاوية تمريرها هي اللوحة المنبثقة نفسها
 * ([data-testid="detail-page"]) وليس نافذة المتصفح — لذلك يحدد المكوّن
 * حاويته بنفسه عبر closest، ويتابع تبديل الصفحات بـ MutationObserver.
 */

import React, { useEffect, useRef, useState } from 'react';

export const ReadingProgressBar: React.FC = () => {
  const [percent, setPercent] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let panel: HTMLElement | null = null;

    const measure = () => {
      const el = panel ?? (document.scrollingElement as HTMLElement | null);
      if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      const pct = max > 24 ? Math.min(100, Math.max(0, (el.scrollTop / max) * 100)) : 0;
      setPercent(pct);
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        measure();
      });
    };

    const attach = (el: HTMLElement) => {
      panel = el;
      el.addEventListener('scroll', onScroll, { passive: true });
      measure();
    };

    const detach = () => {
      if (panel) panel.removeEventListener('scroll', onScroll);
      panel = null;
    };

    // أول تركيب: لوحة التفصيل تكون مركّبة في نفس الالتزام (same commit).
    const existing = document.querySelector('[data-testid="detail-page"]');
    if (existing instanceof HTMLElement) attach(existing);

    // تبديل الصفحات: AnimatePresence mode="wait" يزيل القديمة قبل تركيب الجديدة.
    const observer = new MutationObserver(() => {
      const next = document.querySelector('[data-testid="detail-page"]');
      if (next instanceof HTMLElement && next !== panel) {
        detach();
        attach(next);
      } else if (!next && panel) {
        detach();
        measure();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', onScroll, { passive: true });
    measure();

    return () => {
      detach();
      observer.disconnect();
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
