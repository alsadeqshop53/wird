import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export interface PWAInstallButtonProps {
  variant?: 'default' | 'compact' | 'icon';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'default',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios'>(
    isIOS ? 'ios' : 'android'
  );

  useEffect(() => {
    setActivePlatform(isIOS ? 'ios' : 'android');
  }, [isIOS]);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  // Auto-hide whenever already launched as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const renderButton = () => {
    if (variant === 'icon') {
      return (
        <button
          type="button"
          data-testid="mobile-pwa-install-btn"
          onClick={() => {
            void handleTrigger();
          }}
          aria-label="تثبيت وِرد على الهاتف"
          title="تثبيت على الهاتف"
          className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      );
    }

    if (variant === 'compact') {
      return (
        <button
          type="button"
          data-testid="desktop-pwa-install-btn"
          onClick={() => {
            void handleTrigger();
          }}
          aria-label="تثبيت وِرد على الهاتف أو الجهاز"
          title="تثبيت التطبيق على جهازك"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
        </button>
      );
    }

    return (
      <button
        type="button"
        data-testid="settings-pwa-install-btn"
        onClick={() => {
          void handleTrigger();
        }}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#14533D] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 dark:bg-[#D4AF37] dark:text-[#0A1412]"
      >
        {isInstallable ? (
          <Download className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Smartphone className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {isInstallable
            ? 'تثبيت التطبيق على هاتفك الآن'
            : 'تثبيت التطبيق على الهاتف'}
        </span>
      </button>
    );
  };

  return (
    <>
      {renderButton()}

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-2xl sm:p-6 dark:border-[#D4AF37]/25 dark:bg-[#111F1C]"
              onClick={(event) => event.stopPropagation()}
            >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src="./pwa-192x192.png"
                  alt="أيقونة تطبيق وِرد"
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded-2xl object-cover shadow-md ring-1 ring-[#D4AF37]/40"
                />
                <div>
                  <h3
                    id="pwa-install-guide-title"
                    className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]"
                  >
                    تثبيت «وِرد» على هاتفك
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                    يعمل بأيقونته المستقلة ودون إنترنت مع حفظ بياناتك محليًا
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق نافذة التثبيت"
                className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#5B6B65] transition-colors hover:bg-[#F2EEE7] dark:text-[#9EB0AA] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Platform Switcher */}
            <div
              role="tablist"
              aria-label="نوع الهاتف"
              className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#F6F2E9] p-1 dark:bg-[#0A1412]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activePlatform === 'android'}
                onClick={() => setActivePlatform('android')}
                className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                  activePlatform === 'android'
                    ? 'bg-[#14533D] text-white shadow-xs dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA] dark:hover:text-[#F3EFE6]'
                }`}
              >
                أندرويد (Chrome)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePlatform === 'ios'}
                onClick={() => setActivePlatform('ios')}
                className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                  activePlatform === 'ios'
                    ? 'bg-[#14533D] text-white shadow-xs dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA] dark:hover:text-[#F3EFE6]'
                }`}
              >
                آيفون (Safari)
              </button>
            </div>

            {activePlatform === 'android' ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#2C3C36] dark:text-[#D9E3DF]">
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ١
                  </span>
                  <span>
                    افتح رابط التطبيق المنشور في متصفح <strong>Google Chrome</strong> على هاتفك.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ٢
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    اضغط قائمة النقاط الثلاث
                    <MoreVertical
                      className="inline h-4 w-4 text-[#14533D] dark:text-[#E5C66F]"
                      aria-hidden="true"
                    />
                    أعلى المتصفح، ثم اختر <strong>«تثبيت التطبيق»</strong> أو <strong>«الإضافة إلى الشاشة الرئيسية»</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ٣
                  </span>
                  <span className="flex items-center gap-1.5">
                    اضغط <strong>«تثبيت»</strong> لتظهر أيقونة «وِرد» مباشرةً على شاشة هاتفك.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#2C3C36] dark:text-[#D9E3DF]">
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ١
                  </span>
                  <span>
                    افتح رابط التطبيق المنشور في متصفح <strong>Safari</strong> على الآيفون.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ٢
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    اضغط زر المشاركة
                    <Share
                      className="inline h-4 w-4 text-[#14533D] dark:text-[#E5C66F]"
                      aria-hidden="true"
                    />
                    أسفل الشاشة، ثم مرّر واختر
                    <PlusSquare
                      className="inline h-4 w-4 text-[#14533D] dark:text-[#E5C66F]"
                      aria-hidden="true"
                    />
                    <strong>«إضافة إلى الشاشة الرئيسية»</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl border border-[#ECE5D5] bg-[#FAF8F4] p-3 dark:border-white/8 dark:bg-[#0C1714]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                    ٣
                  </span>
                  <span>
                    اضغط <strong>«إضافة»</strong> ليعمل التطبيق بملء الشاشة مع أيقونته المخصصة.
                  </span>
                </li>
              </ol>
            )}

            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#14533D]/8 px-3.5 py-2.5 text-xs text-[#14533D] dark:bg-[#D4AF37]/10 dark:text-[#E5C66F]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                جميع أذكارك وختماتك ودفتر أدعيتك تُحفظ بأمان على هاتفك وتعمل بلا إنترنت.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-[#14533D] py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#D4AF37] dark:text-[#0A1412]"
            >
              فهمت، جزاك الله خيرًا
            </button>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
