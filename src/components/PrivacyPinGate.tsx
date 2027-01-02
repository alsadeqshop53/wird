import React, { useState } from 'react';
import { Lock, ShieldCheck, Unlock } from 'lucide-react';
import { verifyPrivacyPin } from '../utils/companionToolsLogic';

interface PrivacyPinGateProps {
  /** Stored hashed PIN from settings. When null/empty, children render directly. */
  pinHash?: string | null;
  /** Session unlock status owned by App.tsx. */
  isUnlocked: boolean;
  /** Callback when PIN matches so all protected sections unlock for this session. */
  onUnlock: () => void;
  /** Friendly Arabic title of the protected personal area. */
  sectionTitle: string;
  /** Optional subtitle explaining why this area is private. */
  description?: string;
  children: React.ReactNode;
}

export const PrivacyPinGate: React.FC<PrivacyPinGateProps> = ({
  pinHash,
  isUnlocked,
  onUnlock,
  sectionTitle,
  description = 'هذا القسم محمي برمزك السري الشخصي لحفظ خصوصيتك على الجهاز.',
  children,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // If no PIN is configured or already unlocked for this session, show content directly.
  if (!pinHash || isUnlocked) {
    return <>{children}</>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned.length < 4) {
      setErrorMsg('أدخل الرمز السري المكوّن من ٤ إلى ٦ أرقام.');
      return;
    }
    if (verifyPrivacyPin(cleaned, pinHash)) {
      setErrorMsg(null);
      setPinInput('');
      onUnlock();
    } else {
      setErrorMsg('الرمز السري غير صحيح، حاول مرة أخرى.');
      setPinInput('');
    }
  };

  return (
    <section
      data-testid="privacy-pin-gate"
      aria-label={`قفل الخصوصية — ${sectionTitle}`}
      className="sanctuary-card mx-auto max-w-md rounded-3xl p-6 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
        <Lock className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
        {sectionTitle} محمي بالرمز السري
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
        {description}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <label htmlFor="privacy-pin-unlock-input" className="sr-only">
          أدخل الرمز السري لفتح {sectionTitle}
        </label>
        <input
          id="privacy-pin-unlock-input"
          data-testid="privacy-pin-unlock-input"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          autoComplete="off"
          value={pinInput}
          onChange={(e) => {
            setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="••••"
          className="min-h-[48px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-4 text-center text-lg font-bold tracking-[0.35em] text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
        />

        {errorMsg && (
          <p
            role="alert"
            className="text-xs font-semibold text-red-600 dark:text-red-400"
          >
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          data-testid="privacy-pin-unlock-btn"
          className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold"
        >
          <Unlock className="h-4 w-4" aria-hidden="true" />
          <span>فتح القسم</span>
        </button>
      </form>

      <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
        <span>يُفتح لبقية الجلسة الحالية، ويمكنك قفله يدويًا من الإعدّادات</span>
      </p>
    </section>
  );
};
