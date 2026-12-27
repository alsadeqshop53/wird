import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, HandHeart, Share2 } from 'lucide-react';
import {
  DUA_CATEGORY_LABELS,
  RAMADAN_DUAS,
  type DuaCategory,
  type DocumentedDua,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanDuasViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

type DuaFilter = 'all' | DuaCategory;

const FILTERS: { id: DuaFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'day', label: DUA_CATEGORY_LABELS.day },
  { id: 'night', label: DUA_CATEGORY_LABELS.night },
  { id: 'qadr', label: DUA_CATEGORY_LABELS.qadr },
  { id: 'salawat', label: DUA_CATEGORY_LABELS.salawat },
];

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ننتقل إلى الاحتياط أدناه
  }
  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function canUseWebShare(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare !== 'undefined'
  );
}

async function shareTextSafely(text: string, title: string): Promise<boolean> {
  if (!canUseWebShare()) return false;
  try {
    const shareData: ShareData = { title, text };
    if (navigator.canShare?.(shareData)) {
      await navigator.share(shareData);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export const RamadanDuasView: React.FC<RamadanDuasViewProps> = ({
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<DuaFilter>('all');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const visibleDuas = useMemo(
    () => (filter === 'all' ? RAMADAN_DUAS : RAMADAN_DUAS.filter((d) => d.category === filter)),
    [filter]
  );

  const handleCopy = async (dua: DocumentedDua) => {
    const payload = `${dua.text}\n(${dua.source}) — من قسم رمضان في تطبيق وِرد`;
    const ok = await copyTextSafely(payload);
    setToast(ok ? 'تم نسخ النص مع مصدره بحمد الله' : 'تعذّر النسخ في هذا المتصفح');
  };

  const handleShare = async (dua: DocumentedDua) => {
    const payload = `${dua.text}\n(${dua.source})`;
    const shared = await shareTextSafely(payload, dua.title);
    if (!shared) {
      const ok = await copyTextSafely(payload);
      setToast(ok ? 'المشاركة غير متاحة — تم نسخ النص بدلًا منها' : 'تعذّرت المشاركة والنسخ');
    }
  };

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-duas-view">
      {/* رأس الصفحة الداخلية */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="ramadan-back-to-portal"
          onClick={() => onNavigatePage('portal')}
          aria-label="العودة إلى بوابة رمضان"
          className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>عودة إلى بوابة رمضان</span>
        </button>
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
          {RAMADAN_DUAS.length} نصًّا موثقًا
        </span>
      </div>

      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-duas-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-duas-intro"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <HandHeart className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 id="ramadan-duas-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
              أدعية ومستحبات رمضان — موثقة
            </h1>
            <p className="text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              لا نصّ هنا إلا له مصدرٌ معروض بجانبه؛ وما ليس حديثًا (كصيغة النية) عُبِّر عنه بصراحة.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`ramadan-duas-filter-${item.id}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition-colors ${
                filter === item.id
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </motion.section>

      {/* بطاقات النصوص */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {visibleDuas.map((dua, index) => (
          <motion.article
            key={dua.id}
            {...fade}
            transition={{ duration: 0.24, ease: 'easeOut', delay: reducedMotion ? 0 : Math.min(0.15, index * 0.02) }}
            aria-label={dua.title}
            className="sanctuary-card flex flex-col gap-2 rounded-2xl p-4 sm:rounded-3xl"
            data-testid={`ramadan-dua-${dua.id}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">{dua.title}</h2>
              <span className="shrink-0 rounded-full bg-[#14533D]/8 px-2.5 py-1 text-[9px] font-bold text-[#14533D] dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]">
                {DUA_CATEGORY_LABELS[dua.category]}
              </span>
            </div>
            <p className="font-quran text-base leading-[2.1] text-[#14533D] dark:text-[#E9CE78]">{dua.text}</p>
            {dua.note && (
              <p className="text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">{dua.note}</p>
            )}
            <p className="mt-auto inline-flex items-center gap-1 text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>{dua.source}</span>
            </p>
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                data-testid={`ramadan-dua-copy-${dua.id}`}
                onClick={() => void handleCopy(dua)}
                className="btn-secondary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                aria-label={`نسخ ${dua.title}`}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخ</span>
              </button>
              <button
                type="button"
                data-testid={`ramadan-dua-share-${dua.id}`}
                onClick={() => void handleShare(dua)}
                className="btn-secondary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                aria-label={`مشاركة ${dua.title}`}
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مشاركة نصية</span>
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {toast && (
        <p
          role="status"
          data-testid="ramadan-duas-toast"
          className="rounded-xl bg-[#2E9E6B]/12 px-3.5 py-2.5 text-center text-xs font-bold text-[#14533D] dark:bg-[#4AD295]/12 dark:text-[#4AD295]"
        >
          {toast}
        </p>
      )}

      <p className="px-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
        المشاركة نصية فقط دون صور، والمصدر يُنسخ مع النص كي لا يُقطَع الثوب عن ثوبه.
      </p>
    </div>
  );
};

export default RamadanDuasView;
