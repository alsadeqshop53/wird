/**
 * Pure formatting and URL-building helpers for WhatsApp & native app sharing
 * (uses native https://wa.me/?text=... links without window.open).
 */

export const CUSTOM_SHARE_URL_STORAGE_KEY = 'wird_custom_share_url_v1';

export function isTemporaryPreviewHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('ais-dev-') ||
    host.startsWith('ais-pre-') ||
    host.endsWith('.run.app')
  );
}

/**
 * Red-team finding S2 fix: share text carries user-typed strings into
 * WhatsApp links and the clipboard. Strip control characters and line-break
 * injection, remove bidi-override spoofing, and cap the length.
 */
export function sanitizeShareText(raw: string, maxLength = 200): string {
  return raw
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function normalizeShareUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

export function resolveEffectiveShareUrl(params: {
  customUrl?: string;
  envUrl?: string;
  windowOrigin?: string;
  windowPathname?: string;
}): string {
  const custom = normalizeShareUrl(params.customUrl ?? '');
  if (custom) return custom;

  const env = normalizeShareUrl(params.envUrl ?? '');
  if (env) return env;

  const origin = (params.windowOrigin ?? '').trim().replace(/\/+$/, '');
  if (!origin) return '';

  const pathname = (params.windowPathname ?? '/').trim();
  if (!pathname || pathname === '/' || pathname === '/index.html') {
    return origin;
  }

  const cleanedPath = pathname.replace(/\/index\.html$/i, '');
  return `${origin}${cleanedPath.startsWith('/') ? cleanedPath : `/${cleanedPath}`}`;
}

export function loadCustomShareUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(CUSTOM_SHARE_URL_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveCustomShareUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = normalizeShareUrl(url);
    if (!cleaned) {
      window.localStorage.removeItem(CUSTOM_SHARE_URL_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CUSTOM_SHARE_URL_STORAGE_KEY, cleaned);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function buildWhatsAppShareUrl(text: string): string {
  const cleaned = text.trim();
  return `https://wa.me/?text=${encodeURIComponent(cleaned)}`;
}

export function buildAppGiftShareMessage(params: {
  recipientName?: string;
  personalNote?: string;
  appUrl: string;
}): string {
  const recipient = sanitizeShareText(params.recipientName ?? '', 120);
  const note = sanitizeShareText(params.personalNote ?? '', 500);
  const url = params.appUrl.trim();

  const greeting = recipient
    ? `🌿 هدية طيبة لـ ${recipient} — تطبيق «وِرد»`
    : '🌿 هدية طيبة لك — تطبيق «وِرد»';

  const lines: string[] = [
    greeting,
    '',
    'أحببتُ أن أشاركك هذا التطبيق الهادئ للقرآن الكريم والأذكار اليومية والتحصين والدعاء؛ يعمل على الهاتف بخصوصية كاملة ودون إنترنت.',
  ];

  if (note) {
    lines.push('', `💌 ${note}`);
  }

  if (url) {
    lines.push('', `🔗 افتح التطبيق وثبّته على هاتفك من هنا:\n${url}`);
  }

  lines.push('', 'أسأل الله أن ينفع به ويكتب لنا ولكم الأجر والبركة 🤍');
  return lines.join('\n');
}

export function formatDailyCardForShare(params: {
  kind: 'ayah' | 'hadith' | 'dua' | 'name' | 'wisdom';
  badgeAr?: string;
  text: string;
  source: string;
  reflection: string;
}): string {
  const header = params.badgeAr
    ? `🌿 ${params.badgeAr}`
    : params.kind === 'ayah'
      ? '🌿 آية للتدبّر'
      : params.kind === 'hadith'
        ? '🌿 حديث للعمل'
        : params.kind === 'dua'
          ? '🌿 دعاء وذكر يومي'
          : params.kind === 'name'
            ? '🌿 من أسماء الله الحسنى'
            : '🌿 فائدة وإشراقة يومية';
  const quoted =
    params.kind === 'ayah' ? `﴿${params.text}﴾` : `«${params.text}»`;
  return `${header}\n\n${quoted}\n— ${params.source}\n\n💡 ${params.reflection}\n\nمن تطبيق «وِرد»`;
}

export function formatAyahForShare(params: {
  surahTitle: string;
  ayahNumber: number;
  verseText: string;
  tafsir?: string | null;
}): string {
  const parts = [
    `📖 ${params.surahTitle} — الآية (${params.ayahNumber})`,
    '',
    `﴿${params.verseText}﴾`,
  ];
  if (params.tafsir && params.tafsir.trim().length > 0) {
    parts.push('', `✨ التفسير الميسّر: ${params.tafsir.trim()}`);
  }
  parts.push('', 'من تطبيق «وِرد»');
  return parts.join('\n');
}

export function formatDuaOrDhikrForShare(params: {
  title?: string;
  text: string;
  sourceOrVirtue?: string;
}): string {
  const parts: string[] = [];
  if (params.title) {
    parts.push(`🤲 ${params.title}`, '');
  }
  parts.push(params.text.trim());
  if (params.sourceOrVirtue) {
    parts.push('', `— ${params.sourceOrVirtue.trim()}`);
  }
  parts.push('', 'من تطبيق «وِرد»');
  return parts.join('\n');
}

export function formatKnowledgeLessonForShare(params: {
  title: string;
  summary: string;
  evidence: string;
  evidenceSource: string;
  howToReply: string;
}): string {
  return [
    `📚 ${params.title}`,
    '',
    params.summary,
    '',
    `✨ الدليل: ${params.evidence} (${params.evidenceSource})`,
    '',
    `💬 كيف تردّ بحكمة: ${params.howToReply}`,
    '',
    'من «زاد العلم الشرعي» — وِرد',
  ].join('\n');
}

export function formatKnowledgeQaForShare(params: {
  question: string;
  shortAnswer: string;
  detailedAnswer: string;
  evidence: string;
}): string {
  return [
    `❓ س: ${params.question}`,
    '',
    `✅ ج: ${params.shortAnswer}`,
    '',
    params.detailedAnswer,
    '',
    `📖 الدليل: ${params.evidence}`,
    '',
    'من «زاد العلم الشرعي» — وِرد',
  ].join('\n');
}
