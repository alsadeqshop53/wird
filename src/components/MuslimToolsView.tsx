import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  CalendarHeart,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  HandCoins,
  HeartPulse,
  Image as ImageIcon,
  LocateFixed,
  MapPin,
  MoonStar,
  Navigation,
  Shield,
  Sparkles,
} from 'lucide-react';
import type {
  CardsStudioState,
  FastingTrackerState,
  FridaySunnahKey,
  ManasikProgress,
  MuhasabahKey,
  MuslimToolsSectionKey,
  PrayerLocationConfig,
  QadaPrayersState,
  RepentanceState,
  SadaqahKey,
  SeasonalPlannerState,
  WasiyyahState,
  ZakatState,
} from '../types/wird';
import { PRAYER_CITY_PRESETS } from '../utils/companionToolsLogic';
import {
  CAIRO_DEFAULT_COORDS,
  calculateQiblaBearing,
  getArabicCardinalDirection,
  getHijriFastingContext,
  getUpcomingIslamicOccasions,
  type HijriCalendarCell,
} from '../utils/islamicToolsLogic';
import {
  calculateDistanceToKaabaKm,
  getHijriMonthCalendarByOffset,
  isAlignedWithQibla,
} from '../utils/toolsMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { CardsStudioView } from './CardsStudioView';
import { FastingAndQadaCard } from './FastingAndQadaCard';
import { FridayHubCard } from './FridayHubCard';
import { HeartPharmacyCard } from './HeartPharmacyCard';
import { HijriConverterCard } from './HijriConverterCard';
import { ManasikGuideCard } from './ManasikGuideCard';
import { PrivacyPinGate } from './PrivacyPinGate';
import { calculatePrayerTimesForLocation } from '../utils/cairoPrayerTimes';
import { RepentanceTrackerCard } from './RepentanceTrackerCard';
import { SacredTimesAndTravelCard } from './SacredTimesAndTravelCard';
import { SeasonalWorshipCard } from './SeasonalWorshipCard';
import { WasiyyahLedgerCard } from './WasiyyahLedgerCard';
import { ZakatSuiteCard } from './ZakatSuiteCard';

export interface MuslimToolsJumpRequest {
  section: MuslimToolsSectionKey;
  nonce: number;
}

interface MuslimToolsViewProps {
  todayCairo: string;
  fridaySunnahDone?: Partial<Record<FridaySunnahKey, boolean>>;
  onToggleFridaySunnah: (key: FridaySunnahKey) => void;
  onJumpToKahf: () => void;
  muhasabahDone?: Partial<Record<MuhasabahKey, boolean>>;
  muhasabahNote?: string | null;
  onToggleMuhasabah: (key: MuhasabahKey) => void;
  onUpdateMuhasabahNote: (note: string) => void;
  sadaqahDone?: Partial<Record<SadaqahKey, boolean>>;
  onToggleSadaqah: (key: SadaqahKey) => void;
  totalSadaqahDays: number;
  fastingTracker: FastingTrackerState;
  onUpdateFastingTracker: (next: FastingTrackerState) => void;
  qadaPrayers: QadaPrayersState;
  onUpdateQadaPrayers: (next: QadaPrayersState) => void;
  wasiyyah: WasiyyahState;
  onUpdateWasiyyah: (next: WasiyyahState) => void;
  seasonalPlanner: SeasonalPlannerState;
  onUpdateSeasonalPlanner: (next: SeasonalPlannerState) => void;
  manasik: ManasikProgress;
  onUpdateManasik: (next: ManasikProgress) => void;
  repentance: RepentanceState;
  onUpdateRepentance: (next: RepentanceState) => void;
  zakatState: ZakatState;
  onUpdateZakatState: (next: ZakatState) => void;
  cardsStudio: CardsStudioState;
  onUpdateCardsStudio: (next: CardsStudioState) => void;
  prayerLocation?: PrayerLocationConfig | null;
  prayerTimeOffsetMinutes?: number;
  salawatCount: number;
  onAddSalawat: (delta: number) => void;
  initialHeartStateId?: string | null;
  toolsJump?: MuslimToolsJumpRequest | null;
  onOpenKnowledgeGuide?: (guideId: string) => void;
  privacyPinHash?: string | null;
  isPrivacyUnlocked: boolean;
  onUnlockPrivacy: () => void;
  displayName?: string;
  hapticsEnabled?: boolean;
}

const TOOLS_SUBTABS: Array<{
  key: MuslimToolsSectionKey;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { key: 'heart_daily', label: 'القلب والمحاسبة', icon: HeartPulse },
  { key: 'friday_seasons', label: 'الجمعة والمواسم', icon: Sparkles },
  { key: 'manasik', label: 'العمرة والحج', icon: Compass },
  { key: 'repentance_privacy', label: 'التوبة والوصية', icon: Shield },
  { key: 'finance_qibla', label: 'القبلة والزكاة', icon: Calculator },
  { key: 'cards_studio', label: 'البطاقات', icon: ImageIcon },
];

const MUHASABAH_ITEMS: Array<{ key: MuhasabahKey; label: string }> = [
  { key: 'prayers_on_time', label: 'أدّيت الصلوات الخمس في أوقاتها بحضور قلب' },
  { key: 'tongue_gaze', label: 'حفظت لساني عن الغيبة واللغو وغضضت بصري' },
  { key: 'parents_kin', label: 'برّرت والديّ أو سألت عن أهلي وأرحامي' },
  { key: 'secret_deed', label: 'جعلت لي اليوم عملًا صالحًا خفيًا لا يعلمه إلا الله' },
  { key: 'repentance', label: 'جدّدت التوبة والاستغفار من أي تقصير أو ذنب' },
  { key: 'forgive_heart', label: 'أبيت بقلب سليم وعفوت عمّن أخطأ في حقي ابتغاء وجه الله' },
];

const SADAQAH_ITEMS: Array<{ key: SadaqahKey; label: string }> = [
  { key: 'money', label: 'صدقة مالية (ولو قليلة)' },
  { key: 'kind_word', label: 'كلمة طيبة أو ابتسامة صادقة' },
  { key: 'help_someone', label: 'قضاء حاجة إنسان أو تيسير أمره' },
  { key: 'feed_water', label: 'إطعام طعام أو سقيا ماء' },
  { key: 'dua_unseen', label: 'دعاء لمسلم بظهر الغيب' },
];

const ARABIC_WEEKDAY_HEADERS = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];

export const MuslimToolsView: React.FC<MuslimToolsViewProps> = ({
  todayCairo,
  fridaySunnahDone = {},
  onToggleFridaySunnah,
  onJumpToKahf,
  muhasabahDone = {},
  muhasabahNote = null,
  onToggleMuhasabah,
  onUpdateMuhasabahNote,
  sadaqahDone = {},
  onToggleSadaqah,
  totalSadaqahDays,
  fastingTracker,
  onUpdateFastingTracker,
  qadaPrayers,
  onUpdateQadaPrayers,
  wasiyyah,
  onUpdateWasiyyah,
  seasonalPlanner,
  onUpdateSeasonalPlanner,
  manasik,
  onUpdateManasik,
  repentance,
  onUpdateRepentance,
  zakatState,
  onUpdateZakatState,
  cardsStudio,
  onUpdateCardsStudio,
  prayerLocation,
  prayerTimeOffsetMinutes = 0,
  salawatCount,
  onAddSalawat,
  initialHeartStateId,
  toolsJump,
  onOpenKnowledgeGuide,
  privacyPinHash,
  isPrivacyUnlocked,
  onUnlockPrivacy,
  displayName = '',
  hapticsEnabled = true,
}) => {
  const [activeSection, setActiveSection] =
    useState<MuslimToolsSectionKey>('heart_daily');

  // Qibla state — synced to prayerLocation if set, else Cairo
  const [coords, setCoords] = useState<{
    id: string;
    lat: number;
    lng: number;
    label: string;
  }>(() =>
    prayerLocation
      ? {
          id: prayerLocation.id,
          lat: prayerLocation.lat,
          lng: prayerLocation.lng,
          label: prayerLocation.nameAr,
        }
      : {
          id: 'cairo',
          ...CAIRO_DEFAULT_COORDS,
          label: 'القاهرة، مصر (الافتراضي)',
        }
  );
  const [locating, setLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);

  const localPrayerSchedule = useMemo(
    () =>
      calculatePrayerTimesForLocation(
        prayerLocation ?? undefined,
        new Date(),
        prayerTimeOffsetMinutes
      ),
    [prayerLocation, prayerTimeOffsetMinutes]
  );
  const [showCalibrationTip, setShowCalibrationTip] = useState(false);
  const prevAlignedRef = useRef(false);

  // Hijri Calendar month offset & selected day
  const [hijriMonthOffset, setHijriMonthOffset] = useState(0);
  const [selectedHijriDay, setSelectedHijriDay] =
    useState<HijriCalendarCell | null>(null);

  // Muhasabah local note draft
  const [noteDraft, setNoteDraft] = useState(muhasabahNote ?? '');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  useEffect(() => {
    setNoteDraft(muhasabahNote ?? '');
  }, [muhasabahNote]);

  useEffect(() => {
    if (toolsJump && toolsJump.nonce > 0) {
      setActiveSection(toolsJump.section);
    }
  }, [toolsJump]);

  useEffect(() => {
    if (initialHeartStateId) {
      setActiveSection('heart_daily');
    }
  }, [initialHeartStateId]);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );
  const qiblaDirectionAr = useMemo(
    () => getArabicCardinalDirection(qiblaBearing),
    [qiblaBearing]
  );
  const distanceToKaabaKm = useMemo(
    () => calculateDistanceToKaabaKm(coords.lat, coords.lng),
    [coords.lat, coords.lng]
  );
  const alignedNow = useMemo(
    () => isAlignedWithQibla(qiblaBearing, compassHeading, 5),
    [qiblaBearing, compassHeading]
  );

  // Gentle haptic confirmation when entering Qibla alignment
  useEffect(() => {
    if (alignedNow && !prevAlignedRef.current && hapticsEnabled) {
      try {
        navigator.vibrate?.(35);
      } catch {
        // Ignore unsupported vibration
      }
    }
    prevAlignedRef.current = alignedNow;
  }, [alignedNow, hapticsEnabled]);

  const fastingInfo = useMemo(() => getHijriFastingContext(), []);
  const hijriCalendar = useMemo(
    () => getHijriMonthCalendarByOffset(hijriMonthOffset),
    [hijriMonthOffset]
  );
  const upcomingOccasions = useMemo(() => getUpcomingIslamicOccasions(), []);

  // Reset selected day when changing Hijri month
  useEffect(() => {
    const todayCell = hijriCalendar.days.find((d) => d.isToday) ?? null;
    setSelectedHijriDay(todayCell);
  }, [hijriCalendar]);

  // Live device compass listener when enabled on phones
  useEffect(() => {
    if (!compassActive || typeof window === 'undefined') return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (
        event as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        setCompassHeading(webkitHeading);
      } else if (
        typeof event.alpha === 'number' &&
        Number.isFinite(event.alpha)
      ) {
        setCompassHeading((360 - event.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassActive]);

  const handleSelectCityPreset = (cityId: string) => {
    const preset = PRAYER_CITY_PRESETS.find((c) => c.id === cityId);
    if (!preset) return;
    setCoords({
      id: preset.id,
      lat: preset.lat,
      lng: preset.lng,
      label: preset.nameAr,
    });
    setGeoMessage(`تم ضبط القبلة والمسافة حسب مدينة ${preset.nameAr} (دون إنترنت).`);
  };

  const handleDetectLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage(
        'متصفحك لا يدعم تحديد الموقع الجغرافي؛ يمكنك اختيار مدينتك من القائمة.'
      );
      return;
    }
    setLocating(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          id: 'custom-gps',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `موقعك الحالي (${pos.coords.latitude.toFixed(2)}°، ${pos.coords.longitude.toFixed(2)}°)`,
        });
        setLocating(false);
        setGeoMessage('تم تحديث اتجاه القبلة والمسافة بدقة وفق موقعك الحالي.');
      },
      () => {
        setLocating(false);
        setGeoMessage(
          'تعذّر الوصول للموقع الآن؛ يمكنك اختيار مدينتك من القائمة دون إنترنت.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleToggleCompass = async () => {
    if (compassActive) {
      setCompassActive(false);
      setCompassHeading(null);
      return;
    }
    const devOrient = window.DeviceOrientationEvent as unknown as
      | { requestPermission?: () => Promise<'granted' | 'denied'> }
      | undefined;
    if (devOrient && typeof devOrient.requestPermission === 'function') {
      try {
        const perm = await devOrient.requestPermission();
        if (perm !== 'granted') {
          setGeoMessage(
            'يرجى السماح بمستشعر الاتجاه في الهاتف لتفعيل البوصلة الحية.'
          );
          return;
        }
      } catch {
        setGeoMessage('تعذّر تفعيل مستشعر البوصلة على هذا الجهاز.');
        return;
      }
    }
    setCompassActive(true);
  };

  const needleRotation =
    compassHeading !== null
      ? (qiblaBearing - compassHeading + 360) % 360
      : qiblaBearing;

  const muhasabahDoneCount = MUHASABAH_ITEMS.filter((item) =>
    Boolean(muhasabahDone[item.key])
  ).length;
  const sadaqahDoneCount = SADAQAH_ITEMS.filter((item) =>
    Boolean(sadaqahDone[item.key])
  ).length;

  const firstDayOffset = hijriCalendar.days[0]?.weekdayIndex ?? 0;

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* 6-Tab Organized Navigator: Single-row swipe bar on mobile, 6-col grid on desktop */}
      <nav
        aria-label="أقسام زاد المسلم والأدوات"
        className="segmented-track flex gap-1 overflow-x-auto sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-6"
      >
        {TOOLS_SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              data-testid={`tools-subtab-${tab.key}`}
              aria-pressed={isActive}
              onClick={() => setActiveSection(tab.key)}
              className={`segmented-tab !min-h-[38px] shrink-0 !px-2.5 text-[11px] font-bold whitespace-nowrap sm:text-xs ${
                isActive ? 'segmented-tab-active' : ''
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* SECTION 1: Heart Pharmacy + Night Muhasabah & Sadaqah */}
      {activeSection === 'heart_daily' && (
        <div className="animate-panel-enter space-y-4">
          <HeartPharmacyCard initialStateId={initialHeartStateId} />

          <PrivacyPinGate
            pinHash={privacyPinHash}
            isUnlocked={isPrivacyUnlocked}
            onUnlock={onUnlockPrivacy}
            sectionTitle="محاسبة النفس الليلية والصدقة"
          >
            <section
              aria-labelledby="muhasabah-heading"
              data-testid="muhasabah-sadaqah-card"
              className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
                    <MoonStar className="h-5 w-5" aria-hidden="true" />
                    <h2
                      id="muhasabah-heading"
                      className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
                    >
                      محاسبة النفس الليلية والصدقة اليومية
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    «حاسبوا أنفسكم قبل أن تُحاسبوا» — مراجعة هادئة لقلبك وعملك
                    للآخرة قبل النوم
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                  {formatArabicNumber(muhasabahDoneCount)} / ٦
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MUHASABAH_ITEMS.map((item) => {
                  const done = Boolean(muhasabahDone[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={`muhasabah-toggle-${item.key}`}
                      aria-pressed={done}
                      onClick={() => onToggleMuhasabah(item.key)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-right text-xs font-semibold transition-colors ${
                        done
                          ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {done && (
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Optional Private Reflection Note */}
              <div className="mt-4">
                <label
                  htmlFor="muhasabah-note-input"
                  className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                >
                  خاطرة خاصة أو نية إصلاح لغدٍ (محفوظة بتاريخ اليوم)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="muhasabah-note-input"
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="ما الذي أحمَد الله عليه اليوم؟ وما الذي سأحسّنه غدًا؟"
                    className="min-h-[44px] flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMuhasabahNote(noteDraft);
                      setNoteSavedFlash(true);
                      window.setTimeout(() => setNoteSavedFlash(false), 1500);
                    }}
                    className="btn-primary min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-bold"
                  >
                    {noteSavedFlash ? 'حُفظت ✓' : 'حفظ'}
                  </button>
                </div>
              </div>

              {/* Daily Sadaqah Tracker */}
              <div className="mt-5 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
                    <HandCoins className="h-4 w-4" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                      متابع الصدقة اليومية
                    </h3>
                  </div>
                  <span className="text-xs text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                    اليوم {formatArabicNumber(sadaqahDoneCount)} / ٥ · أيام
                    الصدقة:{' '}
                    <strong className="text-[#14533D] dark:text-[#E9CE78]">
                      {formatArabicNumber(totalSadaqahDays)}
                    </strong>
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {SADAQAH_ITEMS.map((item) => {
                    const done = Boolean(sadaqahDone[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        data-testid={`sadaqah-toggle-${item.key}`}
                        aria-pressed={done}
                        onClick={() => onToggleSadaqah(item.key)}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-right text-xs font-semibold transition-colors ${
                          done
                            ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#14533D] dark:text-[#E9CE78]'
                            : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {done && (
                          <Check
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </PrivacyPinGate>
        </div>
      )}

      {/* SECTION 2: Friday Hub + Seasonal Planner + Interactive Hijri Calendar */}
      {activeSection === 'friday_seasons' && (
        <div className="animate-panel-enter space-y-6">
          <FridayHubCard
            fridaySunnahDone={fridaySunnahDone}
            onToggleFridaySunnah={onToggleFridaySunnah}
            onJumpToKahf={onJumpToKahf}
            prayerLocation={prayerLocation}
            prayerTimeOffsetMinutes={prayerTimeOffsetMinutes}
            salawatCount={salawatCount}
            onAddSalawat={onAddSalawat}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-6">
              <SeasonalWorshipCard
                planner={seasonalPlanner}
                onUpdatePlanner={onUpdateSeasonalPlanner}
              />

              {/* Voluntary Fasting Hijri Context */}
              <section
                aria-labelledby="fasting-context-heading"
                className="sanctuary-card rounded-3xl p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
                    <CalendarHeart className="h-5 w-5" aria-hidden="true" />
                    <h2
                      id="fasting-context-heading"
                      className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
                    >
                      تذكير الصيام التطوعي اليوم
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                    {formatArabicNumber(fastingInfo.hijriDay)}{' '}
                    {fastingInfo.hijriMonthName}
                  </span>
                </div>

                <div className="mt-3 rounded-2xl border border-[#D4AF37]/25 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80">
                  <p className="text-sm font-semibold leading-relaxed text-[#16221E] dark:text-[#E9CE78]">
                    {fastingInfo.recommendationAr}
                  </p>
                  {!fastingInfo.isWhiteDay && (
                    <p className="mt-1.5 text-xs text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                      متبقي على الأيام البيض القادمة (١٣ – ١٥ هـ):{' '}
                      <strong>
                        {formatArabicNumber(fastingInfo.daysUntilWhiteDays)}
                      </strong>{' '}
                      أيام تقريبًا
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* Interactive Hijri Month Calendar with Month Navigation + Day Inspector */}
            <div className="lg:col-span-6">
              <section
                aria-labelledby="hijri-calendar-heading"
                data-testid="hijri-calendar-card"
                className="sanctuary-card rounded-3xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
                    <CalendarDays className="h-5 w-5" aria-hidden="true" />
                    <h2
                      id="hijri-calendar-heading"
                      className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
                    >
                      التقويم الهجري والمناسبات الشرعية
                    </h2>
                  </div>

                  {/* Month Navigation */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="hijri-prev-month"
                      aria-label="الشهر الهجري السابق"
                      disabled={hijriMonthOffset <= -12}
                      onClick={() => setHijriMonthOffset((m) => Math.max(-12, m - 1))}
                      className="btn-secondary flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid="hijri-current-month"
                      onClick={() => setHijriMonthOffset(0)}
                      className="min-h-[32px] rounded-lg border border-[#D4AF37]/35 bg-[#FAF8F5] px-2.5 text-xs font-bold text-[#14533D] tabular-nums dark:bg-[#0A1412] dark:text-[#E9CE78]"
                    >
                      {hijriCalendar.hijriMonthNameAr}{' '}
                      {formatArabicNumber(hijriCalendar.hijriYear)} هـ
                    </button>
                    <button
                      type="button"
                      data-testid="hijri-next-month"
                      aria-label="الشهر الهجري القادم"
                      disabled={hijriMonthOffset >= 12}
                      onClick={() => setHijriMonthOffset((m) => Math.min(12, m + 1))}
                      className="btn-secondary flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-[#5B6B65] dark:text-[#98ACA5]">
                    {ARABIC_WEEKDAY_HEADERS.map((wd) => (
                      <span key={wd} className="py-1">
                        {wd}
                      </span>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1.5">
                    {Array.from({ length: firstDayOffset }).map((_, i) => (
                      <div key={`empty-${i}`} aria-hidden="true" />
                    ))}
                    {hijriCalendar.days.map((cell) => {
                      const isSelected =
                        selectedHijriDay?.hijriDay === cell.hijriDay;
                      let cellStyle =
                        'border-[#E5DEC9]/70 bg-[#FAF8F5] text-[#16221E] dark:border-white/5 dark:bg-[#0A1412] dark:text-[#DCE4E0]';
                      if (cell.isToday) {
                        cellStyle =
                          'border-[#14533D] bg-[#14533D] text-white font-bold dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]';
                      } else if (cell.isWhiteDay) {
                        cellStyle =
                          'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#14533D] font-bold dark:text-[#E9CE78]';
                      } else if (cell.isFriday) {
                        cellStyle =
                          'border-[#2E9E6B]/35 bg-[#2E9E6B]/10 text-[#14533D] dark:text-[#4AD295]';
                      }

                      return (
                        <button
                          key={cell.hijriDay}
                          type="button"
                          onClick={() => setSelectedHijriDay(cell)}
                          title={`${cell.hijriDay} ${hijriCalendar.hijriMonthNameAr} (${cell.gregorianLabel})`}
                          className={`flex min-h-[42px] flex-col items-center justify-center rounded-xl border text-xs tabular-nums transition-transform active:scale-95 ${cellStyle} ${
                            isSelected
                              ? 'ring-2 ring-[#14533D] dark:ring-[#E9CE78]'
                              : ''
                          }`}
                        >
                          <span>{formatArabicNumber(cell.hijriDay)}</span>
                          {cell.isMondayOrThursday && !cell.isToday && (
                            <span
                              className="mt-0.5 text-[9px] opacity-75"
                              aria-label="صيام إثنين أو خميس"
                            >
                              صوم
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Clickable Selected Hijri Day Details */}
                  {selectedHijriDay && (
                    <div
                      data-testid="hijri-selected-day-detail"
                      className="mt-3 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] px-3.5 py-2.5 text-xs dark:bg-[#0A1412]/80"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                          {formatArabicNumber(selectedHijriDay.hijriDay)}{' '}
                          {hijriCalendar.hijriMonthNameAr}{' '}
                          {formatArabicNumber(hijriCalendar.hijriYear)} هـ
                        </span>
                        <span className="text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                          يوافق: {selectedHijriDay.gregorianLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#5B6B65] dark:text-[#B4C5BF]">
                        {selectedHijriDay.isWhiteDay
                          ? 'من الأيام البيض المباركة (١٣–١٥ هـ) — يُسن صيامها.'
                          : selectedHijriDay.isFriday
                            ? 'يوم الجمعة المبارك — سورة الكهف والإكثار من الصلاة على النبي ﷺ وساعة الاستجابة.'
                            : selectedHijriDay.isMondayOrThursday
                              ? 'يوم إثنين أو خميس — تُعرض فيه الأعمال ويُسن صيامه.'
                              : 'يوم مبارك — اجعل فيه نصيبًا من الذكر والقرآن والصدقة.'}
                      </p>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
                    <span>الذهبي: الأيام البيض (١٣–١٥)</span>
                    <span>·</span>
                    <span>الأخضر: يوم الجمعة</span>
                    <span>·</span>
                    <span>صوم: الإثنين والخميس</span>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
                  <h3 className="text-xs font-bold text-[#5B6B65] dark:text-[#98ACA5]">
                    أقرب المواسم والمناسبات الشرعية القادمة
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {upcomingOccasions.slice(0, 5).map((occ) => (
                      <div
                        key={occ.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1412]/70"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                            {occ.nameAr}{' '}
                            <span className="font-normal text-[#5B6B65] dark:text-[#98ACA5]">
                              ({occ.hijriLabel})
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                            {occ.virtueAr}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                          {occ.isToday
                            ? 'اليوم'
                            : `بعد ${formatArabicNumber(occ.daysRemaining)} ي`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              <HijriConverterCard todayCairo={todayCairo} />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: Interactive Umrah & Hajj Guide */}
      {activeSection === 'manasik' && (
        <div className="animate-panel-enter">
          <ManasikGuideCard
            manasik={manasik}
            onUpdateManasik={onUpdateManasik}
          />
        </div>
      )}

      {/* SECTION 4: Repentance Tracker & Wasiyyah Ledger (Private) */}
      {activeSection === 'repentance_privacy' && (
        <div className="animate-panel-enter space-y-6">
          <RepentanceTrackerCard
            todayCairo={todayCairo}
            repentance={repentance}
            onUpdateRepentance={onUpdateRepentance}
            privacyPinHash={privacyPinHash}
            isPrivacyUnlocked={isPrivacyUnlocked}
            onUnlockPrivacy={onUnlockPrivacy}
          />

          <WasiyyahLedgerCard
            wasiyyah={wasiyyah}
            onUpdateWasiyyah={onUpdateWasiyyah}
            privacyPinHash={privacyPinHash}
            isPrivacyUnlocked={isPrivacyUnlocked}
            onUnlockPrivacy={onUnlockPrivacy}
          />
        </div>
      )}

      {/* SECTION 5: Qibla Compass (Offline City Picker + Kaaba Distance) + Zakat Suite + Fasting & Qada */}
      {activeSection === 'finance_qibla' && (
        <div className="animate-panel-enter grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-6">
            {/* Upgraded Qibla Compass Card */}
            <section
              aria-labelledby="qibla-heading"
              data-testid="qibla-compass-card"
              className="sanctuary-card rounded-3xl p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                    <h2
                      id="qibla-heading"
                      className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
                    >
                      اتجاه القبلة الشريفة
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    {coords.label}
                  </p>
                </div>
                <div className="text-left">
                  <p
                    data-testid="qibla-bearing-value"
                    className="text-2xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
                  >
                    {formatArabicNumber(Math.round(qiblaBearing))}°
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    {qiblaDirectionAr}
                  </p>
                </div>
              </div>

              {/* Offline City Selector */}
              <div className="mt-3.5">
                <label
                  htmlFor="qibla-city-select"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اختر مدينتك مباشرة (يعمل دون إنترنت)</span>
                </label>
                <select
                  id="qibla-city-select"
                  data-testid="qibla-city-select"
                  value={coords.id}
                  onChange={(e) => handleSelectCityPreset(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                >
                  {coords.id === 'custom-gps' && (
                    <option value="custom-gps">{coords.label}</option>
                  )}
                  {PRAYER_CITY_PRESETS.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="my-5 flex flex-col items-center">
                <div
                  className={`relative flex h-48 w-48 items-center justify-center rounded-full border-2 bg-[#FAF8F5] transition-all dark:bg-[#0A1412] ${
                    alignedNow
                      ? 'border-[#2E9E6B] ring-4 ring-[#2E9E6B]/25'
                      : 'border-[#D4AF37]/35'
                  }`}
                >
                  <span className="absolute top-2 text-xs font-bold text-[#14533D] dark:text-[#D4AF37]">
                    ش
                  </span>
                  <span className="absolute bottom-2 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                    ج
                  </span>
                  <span className="absolute right-3 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                    شرق
                  </span>
                  <span className="absolute left-3 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                    غرب
                  </span>

                  <div
                    className="flex h-32 w-32 items-center justify-center transition-transform duration-300"
                    style={{ transform: `rotate(${needleRotation}deg)` }}
                    aria-hidden="true"
                  >
                    <div className="flex flex-col items-center">
                      <div className="h-3.5 w-3.5 rounded-xs border border-[#D4AF37] bg-[#16221E] shadow-xs" />
                      <div className="h-12 w-1 rounded-full bg-gradient-to-b from-[#D4AF37] to-[#14533D]" />
                      <div className="h-3 w-3 rounded-full bg-[#D4AF37]" />
                      <div className="h-10 w-0.5 rounded-full bg-[#5B6B65]/40" />
                    </div>
                  </div>
                </div>

                {alignedNow && (
                  <p className="mt-2.5 text-xs font-bold text-[#2E9E6B]">
                    أنت الآن على اتجاه القبلة تمامًا ✓
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                  <span>
                    الزاوية من الشمال:{' '}
                    <strong className="text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                      {formatArabicNumber(qiblaBearing)}° ({qiblaDirectionAr})
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    المسافة إلى الكعبة:{' '}
                    <strong
                      data-testid="qibla-kaaba-distance"
                      className="text-[#14533D] tabular-nums dark:text-[#E9CE78]"
                    >
                      {formatArabicNumber(distanceToKaabaKm)} كم
                    </strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={locating}
                  onClick={handleDetectLocation}
                  className="btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold disabled:opacity-60"
                >
                  <LocateFixed className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {locating ? 'جاري التحديد...' : 'تحديد موقعي الحالي (GPS)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleToggleCompass();
                  }}
                  className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {compassActive ? 'إيقاف البوصلة الحية' : 'تفعيل بوصلة الهاتف'}
                  </span>
                </button>
              </div>

              {geoMessage && (
                <p
                  role="status"
                  className="mt-3 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#B4C5BF]"
                >
                  {geoMessage}
                </p>
              )}

              {/* Collapsible Calibration & Sun-Check Guide */}
              <div className="mt-3 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
                <button
                  type="button"
                  aria-expanded={showCalibrationTip}
                  onClick={() => setShowCalibrationTip((p) => !p)}
                  className="flex min-h-[34px] w-full items-center justify-between text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                >
                  <span>نصائح معايرة البوصلة بدقة (حركة 8 والتحقق بالشمس)</span>
                  {showCalibrationTip ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showCalibrationTip && (
                  <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#B4C5BF]">
                    <li>
                      • أمسك الهاتف أفقيًا بشكل مستوٍ وأبعده عن المغناطيس أو
                      الحافظات المعدنية.
                    </li>
                    <li>
                      • لمعايرة المستشعر: حرّك الهاتف في الهواء على شكل رقم (8)
                      ثلاث مرات بهدوء.
                    </li>
                    <li>
                      • للتحقق السريع: الشروق دائمًا جهة الشرق والغروب جهة الغرب؛
                      ومن مصر تكون القبلة نحو الجنوب الشرقي (~١٣٦°).
                    </li>
                  </ul>
                )}
              </div>
            </section>

            {/* Fasting & Qada Prayers Tracker */}
            <FastingAndQadaCard
              todayCairo={todayCairo}
              fastingTracker={fastingTracker}
              onUpdateFastingTracker={onUpdateFastingTracker}
              qadaPrayers={qadaPrayers}
              onUpdateQadaPrayers={onUpdateQadaPrayers}
            />
          </div>

          <div className="space-y-6 lg:col-span-6">
            {/* Offline Sacred Night Thirds, Duha, Forbidden Times & Travel Companion */}
            <SacredTimesAndTravelCard prayerSchedule={localPrayerSchedule} />

            {/* Upgraded 3-Tab Sharia Zakat Suite */}
            <ZakatSuiteCard
              todayCairo={todayCairo}
              zakatState={zakatState}
              onUpdateZakatState={onUpdateZakatState}
              onOpenKnowledgeGuide={onOpenKnowledgeGuide}
            />
          </div>
        </div>
      )}

      {/* SECTION 6: Islamic Cards Studio & Designer */}
      {activeSection === 'cards_studio' && (
        <div className="animate-panel-enter">
          <CardsStudioView
            cardsStudio={cardsStudio}
            onUpdateCardsStudio={onUpdateCardsStudio}
            displayName={displayName}
          />
        </div>
      )}
    </div>
  );
};
