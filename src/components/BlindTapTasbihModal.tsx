import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { EyeOff, RotateCcw, Sparkles, X } from 'lucide-react';
import { formatArabicNumber } from '../utils/wirdLogic';

interface BlindTapTasbihModalProps {
  open: boolean;
  onClose: () => void;
  hapticsEnabled?: boolean;
}

const STEALTH_PRESETS = [
  { id: 'subhan', label: 'سبحان الله', target: 33 },
  { id: 'hamd', label: 'الحمد لله', target: 33 },
  { id: 'akbar', label: 'الله أكبر', target: 33 },
  { id: 'istighfar', label: 'أستغفر الله العظيم', target: 100 },
  { id: 'salawat', label: 'اللهم صلِّ على نبينا محمد', target: 100 },
  { id: 'hawqala', label: 'لا حول ولا قوة إلا بالله', target: 100 },
];

export const BlindTapTasbihModal: React.FC<BlindTapTasbihModalProps> = ({
  open,
  onClose,
  hapticsEnabled = true,
}) => {
  const [presetIdx, setPresetIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [dimmed, setDimmed] = useState(false);

  const preset = STEALTH_PRESETS[presetIdx] ?? STEALTH_PRESETS[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setCount((c) => c + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const handleTapAnywhere = () => {
    const next = count + 1;
    setCount(next);
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      if (next % preset.target === 0) {
        navigator.vibrate([35, 45, 55]);
      } else {
        navigator.vibrate(12);
      }
    }
  };

  const progress = Math.min(100, Math.round(((count % preset.target) / preset.target) * 100));
  const completedRounds = Math.floor(count / preset.target);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="المسبحة الصامتة بملء الشاشة — اللمس في أي مكان"
      data-testid="blind-tap-tasbih-modal"
      onClick={handleTapAnywhere}
      className="fixed inset-0 z-[125] flex select-none flex-col justify-between bg-[#030908] p-5 text-[#F3EFE6]"
    >
      {/* Top Bar (stops propagation so buttons don't accidentally increment) */}
      <div
        className="flex items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDimmed((d) => !d)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-[#C8D8D2] hover:bg-white/10"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dimmed ? 'إضاءة عادية' : 'تعتيم OLED ليلي'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCount(0)}
            aria-label="تصفير العدّاد"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#C8D8D2] hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          data-testid="close-blind-tap-tasbih-btn"
          onClick={onClose}
          aria-label="إغلاق المسبحة الصامتة"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#E5C66F] hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Center Tap-Anywhere Display */}
      <div
        className={`flex flex-1 flex-col items-center justify-center text-center transition-opacity duration-300 ${
          dimmed ? 'opacity-25' : 'opacity-100'
        }`}
      >
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C66F]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>المس أي مكان في الشاشة للتسبيح بدون النظر</span>
        </p>

        <p className="quran-text mt-4 max-w-md text-2xl font-bold text-[#F3EFE6] sm:text-3xl">
          {preset.label}
        </p>

        <div className="mt-7 flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-[#E5C66F]/40 bg-[#0A1815] shadow-[0_0_50px_rgba(212,175,55,0.12)]">
          <span
            data-testid="blind-tap-count"
            className="text-5xl font-extrabold text-[#F5DC8B] tabular-nums"
          >
            {formatArabicNumber(count)}
          </span>
          <span className="mt-1 text-xs text-[#9EB0AA] tabular-nums">
            الهدف {formatArabicNumber(preset.target)} · {formatArabicNumber(progress)}٪
          </span>
          {completedRounds > 0 && (
            <span className="mt-1 rounded-full bg-[#2E9E6B]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#6EE7B7]">
              أتممت {formatArabicNumber(completedRounds)} دورة ✓
            </span>
          )}
        </div>
      </div>

      {/* Bottom Preset Switcher */}
      <div
        className={`flex flex-wrap items-center justify-center gap-1.5 transition-opacity ${
          dimmed ? 'opacity-20' : 'opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {STEALTH_PRESETS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPresetIdx(idx);
              setCount(0);
            }}
            className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition ${
              idx === presetIdx
                ? 'bg-[#E5C66F] text-[#05100D]'
                : 'border border-white/15 bg-white/5 text-[#C8D8D2] hover:bg-white/10'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
};
