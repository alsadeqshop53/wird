import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Gift, Globe, Heart, Link2, MessageCircle, RotateCcw, Share2, X } from 'lucide-react';
import {
  buildAppGiftShareMessage,
  buildWhatsAppShareUrl,
  isTemporaryPreviewHost,
  loadCustomShareUrl,
  resolveEffectiveShareUrl,
  saveCustomShareUrl,
} from '../utils/shareUtils';

export interface ShareAppButtonProps {
  variant?: 'default' | 'compact' | 'icon';
}

export const ShareAppButton: React.FC<ShareAppButtonProps> = ({
  variant = 'default',
}) => {
  const [open, setOpen] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [customUrl, setCustomUrl] = useState(() => loadCustomShareUrl());
  const [showCustomLinkEditor, setShowCustomLinkEditor] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharedFlash, setSharedFlash] = useState(false);

  const windowOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const windowPathname =
    typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname
      : '/';
  const isPreview =
    typeof window !== 'undefined' && window.location?.hostname
      ? isTemporaryPreviewHost(window.location.hostname)
      : false;
  const envPublicUrl =
    (import.meta.env?.VITE_PUBLIC_APP_URL as string | undefined) ?? '';

  const appUrl = useMemo(
    () =>
      resolveEffectiveShareUrl({
        customUrl,
        envUrl: envPublicUrl,
        windowOrigin,
        windowPathname,
      }),
    [customUrl, envPublicUrl, windowOrigin, windowPathname]
  );

  const shareMessage = useMemo(
    () =>
      buildAppGiftShareMessage({
        recipientName,
        personalNote,
        appUrl,
      }),
    [recipientName, personalNote, appUrl]
  );

  const whatsappHref = useMemo(
    () => buildWhatsAppShareUrl(shareMessage),
    [shareMessage]
  );

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(shareMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) {
      await handleCopy();
      return;
    }
    try {
      await navigator.share({
        title: 'تطبيق وِرد — الحفظ والتيسير',
        text: shareMessage,
        url: appUrl || undefined,
      });
      setSharedFlash(true);
      window.setTimeout(() => setSharedFlash(false), 1800);
    } catch {
      // User dismissed share sheet
    }
  };

  const renderTrigger = () => {
    if (variant === 'icon') {
      return (
        <button
          type="button"
          data-testid="mobile-share-app-btn"
          onClick={() => setOpen(true)}
          aria-label="إهداء ومشاركة تطبيق وِرد لمن تحب"
          title="إهداء التطبيق لمن تحب"
          className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#9A7418] transition hover:bg-[#D4AF37]/15 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
        >
          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      );
    }

    if (variant === 'compact') {
      return (
        <button
          type="button"
          data-testid="desktop-share-app-btn"
          onClick={() => setOpen(true)}
          aria-label="إهداء ومشاركة تطبيق وِرد لمن تحب"
          title="إهداء ومشاركة التطبيق"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#9A7418] transition hover:bg-[#D4AF37]/15 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
        >
          <Gift className="h-4 w-4" aria-hidden="true" />
        </button>
      );
    }

    return (
      <button
        type="button"
        data-testid="share-app-loved-one-btn"
        onClick={() => setOpen(true)}
        className="btn-secondary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-[#C9A033]/40 px-4 py-2 text-xs font-bold whitespace-nowrap text-[#14533D] dark:border-[#E5C66F]/30 dark:text-[#E9CE78]"
      >
        <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>أهدِ تطبيق «وِرد» لمن تحب</span>
      </button>
    );
  };

  return (
    <>
      {renderTrigger()}

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-app-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          >
            <div
              className="animate-panel-enter max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-2xl dark:border-[#D4AF37]/25 dark:bg-[#0D1C19]"
              onClick={(event) => event.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="./pwa-192x192.png"
                    alt="أيقونة تطبيق وِرد"
                    width={46}
                    height={46}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-[#D4AF37]/40"
                  />
                  <div>
                    <h3
                      id="share-app-dialog-title"
                      className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]"
                    >
                      أهدِ تطبيق «وِرد» لمن تحب
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                      الدالّ على الخير كفاعله — صدقة جارية بضغطة زر
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="إغلاق نافذة مشاركة التطبيق"
                  className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-[#F2EEE7] dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Optional Personalization */}
              <div className="mt-4 space-y-2.5">
                <div>
                  <label
                    htmlFor="share-recipient-input"
                    className="block text-xs font-semibold text-[#2E4039] dark:text-[#B4C5BF]"
                  >
                    اسم الشخص العزيز (اختياري)
                  </label>
                  <input
                    id="share-recipient-input"
                    data-testid="share-app-recipient-input"
                    type="text"
                    maxLength={40}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="مثال: أمي الغالية، أخي أحمد، صديقي..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F4] px-3 text-sm text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F3EFE6]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="share-note-input"
                    className="block text-xs font-semibold text-[#2E4039] dark:text-[#B4C5BF]"
                  >
                    دعاء أو كلمة دافئة من قلبك (اختياري)
                  </label>
                  <input
                    id="share-note-input"
                    type="text"
                    maxLength={120}
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="مثال: أحببتُ لك هذا الخير، لا تنسني من صالح دعائك"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F4] px-3 text-sm text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>

              {/* Smart Production URL Notice + Optional Custom Link Override */}
              <div className="mt-3 rounded-2xl border border-[#14533D]/20 bg-[#14533D]/[0.04] px-3 py-2.5 dark:border-[#D4AF37]/20 dark:bg-[#D4AF37]/[0.06]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
                    <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {customUrl
                        ? 'رابط المشاركة المخصّص مفعّل'
                        : isPreview
                          ? 'الرابط يتبدّل تلقائيًا فور النشر على Vercel أو Cloudflare أو GitHub'
                          : 'الرابط الدائم للتطبيق جاهز للمشاركة'}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-custom-share-url-btn"
                    onClick={() => setShowCustomLinkEditor((v) => !v)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-[#14533D] hover:bg-[#14533D]/10 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
                  >
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    <span>{showCustomLinkEditor ? 'إخفاء' : 'تخصيص الرابط'}</span>
                  </button>
                </div>

                {showCustomLinkEditor && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="url"
                      dir="ltr"
                      data-testid="custom-share-url-input"
                      value={customUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomUrl(val);
                        saveCustomShareUrl(val);
                      }}
                      placeholder="https://wird.vercel.app"
                      aria-label="رابط النشر المخصّص للتطبيق"
                      className="min-h-[36px] flex-1 rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-xs text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F3EFE6]"
                    />
                    {customUrl && (
                      <button
                        type="button"
                        data-testid="reset-custom-share-url-btn"
                        onClick={() => {
                          setCustomUrl('');
                          saveCustomShareUrl('');
                        }}
                        aria-label="استعادة الرابط التلقائي"
                        title="استعادة الرابط التلقائي"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#98ACA5]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Live Message Preview */}
              <div
                data-testid="share-app-message-preview"
                className="mt-3 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F4] p-3 text-xs leading-relaxed whitespace-pre-line text-[#2B3B35] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#B4C5BF]"
              >
                {shareMessage}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="share-app-whatsapp-link"
                  className="btn-whatsapp inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>إرسال عبر واتساب</span>
                </a>

                <button
                  type="button"
                  data-testid="share-app-copy-btn"
                  onClick={() => {
                    void handleCopy();
                  }}
                  className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-4 w-4 shrink-0 text-[#2E9E6B]"
                        aria-hidden="true"
                      />
                      <span>تم نسخ الرسالة والرابط ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>نسخ رسالة الإهداء</span>
                    </>
                  )}
                </button>
              </div>

              {supportsNativeShare && (
                <button
                  type="button"
                  onClick={() => {
                    void handleNativeShare();
                  }}
                  className="btn-primary mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {sharedFlash
                      ? 'تمت المشاركة بحمد الله ✓'
                      : 'مشاركة مباشرة عبر تطبيقات الهاتف'}
                  </span>
                </button>
              )}

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
                <Heart
                  className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <span>كل من يصله إهداؤك يستخدم التطبيق ببياناته الخاصة وبخصوصية كاملة</span>
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
