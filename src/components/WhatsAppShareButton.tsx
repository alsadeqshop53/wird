import React from 'react';
import { buildWhatsAppShareUrl } from '../utils/shareUtils';

interface WhatsAppShareButtonProps {
  text: string;
  label?: string;
  ariaLabel?: string;
  variant?: 'button' | 'compact' | 'icon';
  testId?: string;
  className?: string;
}

/** Crisp inline WhatsApp glyph matching Lucide stroke/optical weight. */
export const WhatsAppIcon: React.FC<{ className?: string }> = ({
  className = 'h-4 w-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  text,
  label = 'مشاركة واتساب',
  ariaLabel,
  variant = 'button',
  testId,
  className = '',
}) => {
  const href = buildWhatsAppShareUrl(text);

  if (variant === 'icon') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={testId}
        aria-label={ariaLabel ?? label}
        onClick={(e) => e.stopPropagation()}
        className={`btn-whatsapp inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${className}`}
      >
        <WhatsAppIcon className="h-4 w-4" />
      </a>
    );
  }

  if (variant === 'compact') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={testId}
        aria-label={ariaLabel ?? label}
        onClick={(e) => e.stopPropagation()}
        className={`btn-whatsapp inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${className}`}
      >
        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testId}
      aria-label={ariaLabel ?? label}
      onClick={(e) => e.stopPropagation()}
      className={`btn-whatsapp inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap ${className}`}
    >
      <WhatsAppIcon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
};
