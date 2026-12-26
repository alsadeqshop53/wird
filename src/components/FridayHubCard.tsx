import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  Heart,
  Share2,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { renderIslamicCardToPng } from '../data/cardsStudioData';
import type { FridaySunnahKey, PrayerLocationConfig } from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { calculatePrayerTimesForLocation } from '../utils/cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from '../utils/companionToolsLogic';
import {
  calculateFridayDuaHourWindow,
  SALAWAT_FORMULAS,
} from '../utils/superCompanionLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface FridayHubCardProps {
  fridaySunnahDone?: Partial<Record<FridaySunnahKey, boolean>>;
  onToggleFridaySunnah: (key: FridaySunnahKey) => void;
  onJumpToKahf: () => void;
  prayerLocation?: PrayerLocationConfig | null;
  prayerTimeOffsetMinutes?: number;
  salawatCount: number;
  onAddSalawat: (delta: number) => void;
}

const FRIDAY_EIGHT_SUNNAHS: Array<{
  key: FridaySunnahKey;
  label: string;
  hint: string;
}> = [
  {
    key: 'ghusl',
    label: 'غُسل الجمعة والنظافة',
    hint: 'سنة مؤكدة لمن أتى الجمعة',
  },
  {
    key: 'perfume_siwak',
    label: 'التطيب والسواك',
    hint: 'تطيب واستك وتعظّم شعيرة يوم الجمعة',
  },
  {
    key: 'best_clothes',
    label: 'لبس أحسن الثياب النظيفة',
    hint: 'تعظيماً ليوم عيد المسلمين الأسبوعي',
  },
  {
    key: 'kahf',
    label: 'قراءة سورة الكهف كاملة',
    hint: 'أضاء له من النور ما بين الجمعتين',
  },
  {
    key: 'salawat',
    label: 'الإكثار من الصلاة والسلام على النبي ﷺ',
    hint: 'صلاتكم معروضة عليّ يوم الجمعة وليلتها',
  },
  {
    key: 'early_mosque',
    label: 'التبكير إلى المسجد',
    hint: 'من اغتسل وبكّر وابتكر فله بكل خطوة أجر عظيم',
  },
  {
    key: 'walk_listen',
    label: 'المشي بسكينة والإنصات للخطبة',
    hint: 'إذا قلت لصاحبك أنصت والإمام يخطب فقد لغوت',
  },
  {
    key: 'dua_hour',
    label: 'تحرّي ساعة الاستجابة قبل المغرب',
    hint: 'لا يوافقها عبد مسلم يسأل الله شيئاً إلا أعطاه إياه',
  },
];

const FRIDAY_DUA_HOUR_SUPPLICATIONS = [
  {
    id: 'fri-dua-1',
    title: 'جامع خيري الدنيا والآخرة',
    text: 'اللَّهُمَّ آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ، وَأَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي.',
  },
  {
    id: 'fri-dua-2',
    title: 'دعاء الهداية والرزق والعافية',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى، اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ.',
  },
  {
    id: 'fri-dua-3',
    title: 'دعاء تفريج الهمّ وثبات القلب',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ.',
  },
  {
    id: 'fri-dua-4',
    title: 'دعاء للوالدين والأهل والمغفرة',
    text: 'رَبِّ ارْحَمْ وَالِدَيَّ كَمَا رَبَّيَانِي صَغِيرًا، اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِأَهْلِي وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ، وَارْزُقْنَا حُسْنَ الْخَاتِمَةِ.',
  },
];

export const FridayHubCard: React.FC<FridayHubCardProps> = ({
  fridaySunnahDone = {},
  onToggleFridaySunnah,
  onJumpToKahf,
  prayerLocation,
  prayerTimeOffsetMinutes = 0,
  salawatCount,
  onAddSalawat,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [formulaIdx, setFormulaIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearInterval(id);
      stopArabicSpeech();
    };
  }, []);

  const location = prayerLocation ?? DEFAULT_PRAYER_LOCATION;
  const duaHourStatus = useMemo(() => {
    const schedule = calculatePrayerTimesForLocation(
      location,
      now,
      prayerTimeOffsetMinutes
    );
    return calculateFridayDuaHourWindow(schedule, location.timeZone, now);
  }, [now, location, prayerTimeOffsetMinutes]);

  const doneCount = FRIDAY_EIGHT_SUNNAHS.filter((item) =>
    Boolean(fridaySunnahDone[item.key])
  ).length;
  const pct = Math.round((doneCount / FRIDAY_EIGHT_SUNNAHS.length) * 100);

  const activeFormula =
    SALAWAT_FORMULAS[formulaIdx % SALAWAT_FORMULAS.length] ??
    SALAWAT_FORMULAS[0];
  const salawatGoal = salawatCount >= 100 ? 300 : 100;
  const salawatPct = Math.min(
    100,
    Math.round((salawatCount / salawatGoal) * 100)
  );

  const handleToggleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const started = speakArabicText(text, {
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
    if (!started) {
      setSpeakingId(null);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleShare = (title: string, text: string) => {
    const payload = `${title}\n\n${text}\n\n— تطبيق وِرد (ركن يوم الجمعة)`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      void navigator.share({ title, text: payload }).catch(() => {});
    } else {
      void handleCopy(title, payload);
    }
  };

  const handleDownloadDuaPng = (dua: {
    id: string;
    title: string;
    text: string;
  }) => {
    const ok = renderIslamicCardToPng({
      kicker: 'ساعة الاستجابة — يوم الجمعة المبارك',
      text: dua.text,
      source: dua.title,
      reflection: 'اللهم صلّ وسلّم وبارك على نبينا محمد ﷺ',
      themeId: 'emerald_royal',
      aspect: 'square',
      fontScale: 'sm',
      fileName: `friday-dua-${dua.id}.png`,
    });
    if (ok) {
      setDownloadedId(dua.id);
      window.setTimeout(() => setDownloadedId(null), 1800);
    }
  };

  return (
    <section
      aria-labelledby="friday-hub-heading"
      data-testid="friday-hub-card"
      className="sanctuary-card rounded-3xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <h2
              id="friday-hub-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              ركن يوم الجمعة المبارك
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            خير يوم طلعت عليه الشمس — سورة الكهف، الصلاة على النبي ﷺ، سنن الجمعة
            الثمان، وساعة الإجابة قبل المغرب.
          </p>
        </div>

        <button
          type="button"
          data-testid="friday-hub-kahf-btn"
          onClick={onJumpToKahf}
          className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold whitespace-nowrap"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>اقرأ سورة الكهف</span>
        </button>
      </div>

      {/* Live Maghrib Du'a Hour Countdown Banner */}
      <div
        data-testid="friday-dua-hour-banner"
        className={`mt-4 rounded-2xl border p-4 ${
          duaHourStatus.isActiveNow
            ? 'border-[#D4AF37] bg-[#D4AF37]/15 dark:bg-[#D4AF37]/12'
            : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>ساعة الاستجابة ({location.nameAr})</span>
          </div>
          <span className="text-xs font-semibold text-[#586A63] tabular-nums dark:text-[#9EB0AA]">
            {duaHourStatus.windowStartAr} ← المغرب {duaHourStatus.maghribTimeAr}
          </span>
        </div>
        <p className="mt-2 text-sm font-bold leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
          {duaHourStatus.statusLabelAr}
        </p>
      </div>

      {/* Enhanced Friday Salawat Strip with Formula Switcher, +100 & Goal Bar */}
      <div className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>الصلاة على النبي ﷺ اليوم</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SALAWAT_FORMULAS.map((formula, idx) => (
              <button
                key={formula.id}
                type="button"
                data-testid={`friday-salawat-formula-${idx}`}
                onClick={() => setFormulaIdx(idx)}
                className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                  idx === formulaIdx
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5]'
                }`}
              >
                {formula.label}
              </button>
            ))}
            <button
              type="button"
              aria-label="الاستماع لصيغة الصلاة على النبي"
              onClick={() =>
                handleToggleSpeak(`salawat-${activeFormula.id}`, activeFormula.text)
              }
              className={`inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border transition-colors ${
                speakingId === `salawat-${activeFormula.id}`
                  ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#14533D] dark:text-[#E9CE78]'
                  : 'border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5]'
              }`}
            >
              {speakingId === `salawat-${activeFormula.id}` ? (
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <p className="font-quran mt-2.5 text-base leading-[1.9] text-[#15241F] dark:text-[#F4EFE4]">
          {activeFormula.text}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#D4AF37]/25 bg-white/80 px-3.5 py-1.5 text-center dark:bg-[#0F1F1C]">
              <p className="text-[10px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                حصيلتك اليوم
              </p>
              <span
                data-testid="friday-salawat-count"
                className="text-lg font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(salawatCount)}
              </span>
            </div>
            <div className="text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              <p className="font-semibold text-[#15241F] dark:text-[#F4EFE4]">
                هدف اليوم: {formatArabicNumber(salawatGoal)} صلاة
              </p>
              <p className="text-[11px]">
                الإنجاز: {formatArabicNumber(salawatPct)}٪
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="friday-salawat-plus1"
              onClick={() => onAddSalawat(1)}
              className="btn-primary min-h-[42px] min-w-[46px] rounded-xl px-3 text-xs font-bold tabular-nums"
            >
              +١
            </button>
            <button
              type="button"
              data-testid="friday-salawat-plus10"
              onClick={() => onAddSalawat(10)}
              className="btn-secondary min-h-[42px] min-w-[50px] rounded-xl px-3 text-xs font-bold tabular-nums"
            >
              +١٠
            </button>
            <button
              type="button"
              data-testid="friday-salawat-plus100"
              onClick={() => onAddSalawat(100)}
              className="btn-secondary min-h-[42px] min-w-[56px] rounded-xl border-[#D4AF37]/40 px-3 text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              +١٠٠
            </button>
          </div>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
          <div
            className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-300"
            style={{ width: `${salawatPct}%` }}
          />
        </div>
      </div>

      {/* 8 Friday Sunnahs Checklist */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs">
          <h3 className="font-bold text-[#15241F] dark:text-[#F4EFE4]">
            قائمة سنن يوم الجمعة الثمان
          </h3>
          <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
            {formatArabicNumber(doneCount)} /{' '}
            {formatArabicNumber(FRIDAY_EIGHT_SUNNAHS.length)} (
            {formatArabicNumber(pct)}٪)
          </span>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
          <div
            className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {FRIDAY_EIGHT_SUNNAHS.map((item) => {
            const done = Boolean(fridaySunnahDone[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`friday-sunnah-${item.key}`}
                aria-pressed={done}
                onClick={() => onToggleFridaySunnah(item.key)}
                className={`flex min-h-[54px] items-start justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 text-right transition-colors ${
                  done
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-snug">{item.label}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {item.hint}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    done
                      ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                      : 'border-[#C8BFA8] dark:border-white/20'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Curated Du'a Hour Supplications with Audio + PNG Export */}
      <div className="mt-6 border-t border-[#E5DEC9]/70 pt-5 dark:border-white/10">
        <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
          جوامع الدعاء لساعة الاستجابة قبل المغرب
        </h3>
        <div className="mt-3 space-y-2.5">
          {FRIDAY_DUA_HOUR_SUPPLICATIONS.map((dua) => {
            const isSpeaking = speakingId === dua.id;
            return (
              <article
                key={dua.id}
                className="rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {dua.title}
                  </h4>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-testid={`friday-dua-audio-${dua.id}`}
                      aria-label={
                        isSpeaking
                          ? `إيقاف قراءة ${dua.title}`
                          : `الاستماع إلى ${dua.title}`
                      }
                      onClick={() => handleToggleSpeak(dua.id, dua.text)}
                      className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl transition-colors ${
                        isSpeaking
                          ? 'bg-[#D4AF37]/20 text-[#14533D] dark:text-[#E9CE78]'
                          : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid={`friday-dua-png-${dua.id}`}
                      aria-label={`حفظ بطاقة صورة لـ ${dua.title}`}
                      onClick={() => handleDownloadDuaPng(dua)}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                    >
                      {downloadedId === dua.id ? (
                        <Check
                          className="h-4 w-4 text-[#2E9E6B]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Download className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`نسخ ${dua.title}`}
                      onClick={() => void handleCopy(dua.id, dua.text)}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                    >
                      {copiedId === dua.id ? (
                        <Check
                          className="h-4 w-4 text-[#2E9E6B]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`مشاركة ${dua.title}`}
                      onClick={() => handleShare(dua.title, dua.text)}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="font-quran mt-2 text-lg leading-[1.95] text-[#15241F] dark:text-[#F4EFE4]">
                  {dua.text}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
