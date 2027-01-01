import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Landmark,
  MoonStar,
  TentTree,
} from 'lucide-react';
import {
  countItikafDone,
  formatArabicNumber,
  ITIKAF_BLOCKS,
  ITIKAF_CHECKLIST,
  ITIKAF_HADITH,
  ITIKAF_INTRO,
  parseItikafState,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  writeRamadanJson,
  type ItikafState,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanItikafViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

export const RamadanItikafView: React.FC<RamadanItikafViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<ItikafState>(() =>
    parseItikafState(readRamadanJson(RAMADAN_LS_KEYS.itikaf))
  );

  useEffect(() => {
    setState(parseItikafState(readRamadanJson(RAMADAN_LS_KEYS.itikaf)));
  }, [todayKey]);

  const toggleItem = (itemId: string) => {
    setState((prev) => {
      const next: ItikafState = { ...prev, [itemId]: !prev[itemId] };
      writeRamadanJson(RAMADAN_LS_KEYS.itikaf, next);
      return next;
    });
  };

  const doneCount = countItikafDone(state);
  const readinessPercent =
    ITIKAF_CHECKLIST.length > 0
      ? Math.round((doneCount / ITIKAF_CHECKLIST.length) * 100)
      : 0;

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-itikaf-view">
      {/* رأس الصفحة الداخلية */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="ramadan-itikaf-back"
          onClick={() => onNavigatePage('portal')}
          aria-label="العودة إلى بوابة رمضان"
          className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>عودة إلى بوابة رمضان</span>
        </button>
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* المقدمة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-itikaf-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-itikaf-intro"
      >
        <div className="flex items-start gap-2.5">
          <span className="icon-tile shrink-0">
            <TentTree className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 id="ramadan-itikaf-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
              الاعتكاف — العشر الأواخر
            </h1>
            <p className="mt-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              {ITIKAF_INTRO}
            </p>
          </div>
        </div>
      </motion.section>

      {/* الأصل المتفق عليه */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-label="الأصل المتفق عليه في الاعتكاف"
        className="sanctuary-card flex flex-col gap-2 rounded-2xl border border-[#D4AF37]/40 p-4 sm:rounded-3xl"
        data-testid="ramadan-itikaf-hadith"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <MoonStar className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-bold tracking-wide text-[#B0891B] dark:text-[#E9CE78]">
            الأصل الذي بُنيت عليه سنّة العشر
          </p>
        </div>
        <p className="font-quran text-[15px] leading-[2.1] text-[#16221E] dark:text-[#F3EFE6]">
          «{ITIKAF_HADITH.text}»
        </p>
        <p className="text-[10px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
          {ITIKAF_HADITH.source}
        </p>
      </motion.section>

      {/* قائمة الجاهزية — تُحفظ محليًا */}
      <motion.section
        {...fade}
        transition={{ duration: 0.23, ease: 'easeOut' }}
        aria-labelledby="ramadan-itikaf-checklist-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-itikaf-checklist"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ramadan-itikaf-checklist-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            قائمة جاهزيتك للاعتكاف
          </h2>
          <span
            data-testid="ramadan-itikaf-progress"
            className="rounded-full bg-[#14533D]/8 px-2.5 py-1 text-[10px] font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]"
          >
            {formatArabicNumber(doneCount)} من {formatArabicNumber(ITIKAF_CHECKLIST.length)} — {toArabicDigits(readinessPercent)}٪
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {ITIKAF_CHECKLIST.map((item) => {
            const checked = state[item.id] === true;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-testid={`ramadan-itikaf-item-${item.id}`}
                  aria-pressed={checked}
                  onClick={() => toggleItem(item.id)}
                  className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-2xl border p-3 text-right transition-colors ${
                    checked
                      ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/8 dark:border-[#4AD295]/30 dark:bg-[#4AD295]/8'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/80'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2E9E6B] dark:text-[#4AD295]" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#B0B8B4] dark:text-[#4A5C56]" aria-hidden="true" />
                  )}
                  <span
                    className={`text-xs leading-relaxed ${
                      checked
                        ? 'font-semibold text-[#14533D] dark:text-[#4AD295]'
                        : 'text-[#16221E] dark:text-[#DCE4E0]'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">
          قائمة هادئة تُحفظ على جهازك وحده — لا حساب ولا مشاركة.
        </p>
      </motion.section>

      {/* المباحث العلمية */}
      {ITIKAF_BLOCKS.map((block) => (
        <motion.section
          key={block.id}
          {...fade}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          aria-label={block.title}
          className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
          data-testid={`ramadan-itikaf-block-${block.id}`}
        >
          <div className="flex items-center gap-2.5">
            <span className="icon-tile shrink-0">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">{block.title}</h2>
          </div>
          <p className="mt-2 text-xs leading-[2] text-[#3D4F48] dark:text-[#C9D4CF]">{block.body}</p>
          {block.source && (
            <p className="mt-1.5 text-[10px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
              {block.source}
            </p>
          )}
        </motion.section>
      ))}
    </div>
  );
};

export default RamadanItikafView;
