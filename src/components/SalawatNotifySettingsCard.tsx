/**
 * بطاقة إعدادات «رسائل الصلاة على النبي ﷺ» — مكتفية بذاتها داخل صفحة
 * السجل والإعدادات: تشغيل/تكرار/إذن/اختبار، وحالة الالتزام بعد الإغلاق
 * بأمانة كاملة حسب دعم المتصفح.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { BellRing, SendHorizonal, ShieldCheck } from 'lucide-react';
import {
  armClosedStateSalawat,
  loadSalawatNotifyPrefs,
  saveSalawatNotifyPrefs,
  sendSalawatNow,
  supportsClosedStateTriggers,
  supportsPeriodicSync,
  type SalawatNotifyPerDay,
} from '../utils/salawatNotifier';
import {
  getBrowserNotificationPermission,
  requestLocalNotificationPermission,
} from '../services/pushService';

const PER_DAY_OPTIONS: Array<{ value: SalawatNotifyPerDay; labelAr: string }> = [
  { value: 2, labelAr: '٢ مرات' },
  { value: 4, labelAr: '٤ مرات' },
  { value: 6, labelAr: '٦ مرات' },
  { value: 12, labelAr: '١٢ مرة' },
];

export const SalawatNotifySettingsCard: React.FC = () => {
  const [prefs, setPrefs] = useState(() => loadSalawatNotifyPrefs());
  const [permission, setPermission] = useState<'default' | 'granted' | 'denied' | 'unsupported'>(
    () => {
      const p = getBrowserNotificationPermission();
      return p === 'unsupported' ? 'unsupported' : p;
    }
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [closedStateNote, setClosedStateNote] = useState<string | null>(null);

  const refreshClosedState = useCallback(async () => {
    if (!prefs.enabled) {
      setClosedStateNote(null);
      return;
    }
    const note = await armClosedStateSalawat();
    setClosedStateNote(note);
  }, [prefs.enabled]);

  useEffect(() => {
    void refreshClosedState();
  }, [refreshClosedState]);

  const updatePrefs = (next: typeof prefs) => {
    setPrefs(next);
    saveSalawatNotifyPrefs(next);
    // نبّه App لتشغيل/إيقاف حلقة الجدولة فورًا
    try {
      window.dispatchEvent(new CustomEvent('wird_salawat_prefs_changed'));
    } catch {
      // تجاهل آمن
    }
  };

  const handleRequestPermission = async () => {
    setBusy(true);
    const result = await requestLocalNotificationPermission();
    setBusy(false);
    const p = getBrowserNotificationPermission();
    setPermission(p === 'unsupported' ? 'unsupported' : p);
    setStatusMessage(result.message);
  };

  const handleTest = async () => {
    setBusy(true);
    const ok = await sendSalawatNow();
    setBusy(false);
    setStatusMessage(
      ok
        ? 'وصلت الرسالة إلى شاشتك — هكذا تصلك على مدار اليوم.'
        : 'امنح إذن الإشعارات أولًا ثم أعد المحاولة.'
    );
  };

  const closedSupport = supportsClosedStateTriggers() || supportsPeriodicSync();

  return (
    <section
      data-testid="salawat-notify-settings"
      className="sanctuary-card rounded-3xl p-5 sm:p-6"
      aria-label="رسائل الصلاة على النبي"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#124E39] dark:text-[#E9CE78]">
            <BellRing className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            رسائل الصلاة على النبي ﷺ
          </h3>
          <p className="mt-1 text-[12px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            رسالة طيبة على شاشتك في أوقات موزعة تشجعك على الصلاة على النبي ﷺ —
            وتبقى تعمل بعد إغلاق البرنامج بقدر ما يسمح متصفحك.
          </p>
        </div>

        <button
          type="button"
          data-testid="salawat-notify-toggle"
          role="switch"
          aria-checked={prefs.enabled}
          onClick={() => updatePrefs({ ...prefs, enabled: !prefs.enabled })}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
            prefs.enabled
              ? 'bg-[#124E39] dark:bg-[#D4AF37]'
              : 'bg-[#C8C0B0] dark:bg-[#2A3B36]'
          }`}
          aria-label={prefs.enabled ? 'إيقاف رسائل الصلاة على النبي' : 'تفعيل رسائل الصلاة على النبي'}
        >
          <span
            className={`inline-block h-5 w-5 translate-x-[22px] rounded-full bg-white shadow transition-transform ${
              prefs.enabled ? '' : '-translate-x-[22px] translate-x-[3px]'
            }`}
          />
        </button>
      </div>

      {prefs.enabled && (
        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold text-[#586A63] dark:text-[#98ACA5]">
              كم مرة في اليوم؟
            </p>
            <div className="segmented-track inline-grid grid-cols-4 gap-1">
              {PER_DAY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  data-testid={`salawat-notify-perday-${option.value}`}
                  onClick={() => updatePrefs({ ...prefs, perDay: option.value })}
                  className={`segmented-tab !min-h-[36px] !px-2 text-[11px] font-bold ${
                    prefs.perDay === option.value ? 'segmented-tab-active' : ''
                  }`}
                >
                  {option.labelAr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {permission !== 'granted' && (
              <button
                type="button"
                data-testid="salawat-notify-permission-btn"
                onClick={handleRequestPermission}
                disabled={busy || permission === 'unsupported'}
                className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>امنح إذن الإشعارات</span>
              </button>
            )}
            <button
              type="button"
              data-testid="salawat-notify-test-btn"
              onClick={handleTest}
              disabled={busy}
              className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-50"
            >
              <SendHorizonal className="h-4 w-4" aria-hidden="true" />
              <span>رسالة تجريبية الآن</span>
            </button>
          </div>

          <p
            data-testid="salawat-notify-closed-state"
            className="flex items-start gap-1.5 rounded-xl bg-[#124E39]/6 px-3 py-2.5 text-[11px] leading-relaxed text-[#14533D] dark:bg-[#E5C66F]/8 dark:text-[#E9CE78]"
          >
            <span aria-hidden="true">🌙</span>
            <span>
              {closedStateNote ??
                (closedSupport
                  ? 'نجهّز الالتزام بعد الإغلاق حسب دعم متصفحك…'
                  : 'الإشعارات تعمل أثناء فتح التطبيق؛ الاستمرار بعد الإغلاق الكلي يعتمد على دعم متصفحك (تثبيت التطبيق كـ PWA يرفع الالتزام).')}
            </span>
          </p>
        </div>
      )}

      {statusMessage && (
        <p
          role="status"
          data-testid="salawat-notify-status"
          className="mt-3 text-[11.5px] font-semibold text-[#14533D] dark:text-[#E9CE78]"
        >
          {statusMessage}
        </p>
      )}
    </section>
  );
};
