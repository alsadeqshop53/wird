import React from 'react';
import { Download, RefreshCw, ShieldAlert } from 'lucide-react';
import { exportEmergencyBackupFromStorage } from '../services/wirdSyncService';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Wird boundary caught error:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main
        dir="rtl"
        lang="ar"
        className="flex min-h-screen items-center justify-center bg-[#0A1412] px-4 py-10 text-[#F3EFE6]"
      >
        <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/25 bg-[#111F1C] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#D4AF37]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-[#F3EFE6]">
            حدث عارض غير متوقع
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#9EB0AA]">
            لا تقلق — جميع أذكارك وسجلاتك وأدعيتك محفوظة بأمان على جهازك. يمكنك تحديث الصفحة أو تنزيل نسخة احتياطية فورية.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#0A1412]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>إعادة تحميل التطبيق</span>
            </button>

            <button
              type="button"
              onClick={() => exportEmergencyBackupFromStorage()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#0A1412] px-4 py-2.5 text-xs font-semibold text-[#F3EFE6]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>تنزيل نسخة احتياطية فورية (JSON)</span>
            </button>
          </div>
        </div>
      </main>
    );
  }
}
