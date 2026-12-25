import React from 'react';
import { formatArabicNumber } from '../utils/wirdLogic';

export interface SanctuaryHeroTab {
  id: string;
  label: string;
  shortLabel?: string;
  icon?: React.ReactNode;
  badgeText?: string;
  testId?: string;
}

export interface SanctuaryHeroRing {
  percentage: number;
  valueLabel: string;
  caption: string;
  subcaption?: string;
}

export interface SanctuaryHeroAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  testId?: string;
}

interface SectionSanctuaryHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  metaItems?: string[];
  ring?: SanctuaryHeroRing;
  primaryAction?: SanctuaryHeroAction;
  secondaryAction?: SanctuaryHeroAction;
  extraSlot?: React.ReactNode;
  tabs?: SanctuaryHeroTab[];
  activeTabId?: string;
  onSelectTab?: (id: string) => void;
  tabsAriaLabel?: string;
  tabGridClassName?: string;
  testId?: string;
}

/** Whisper-subtle architectural geometric filigree */
const SanctuaryFiligree: React.FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 220 220"
    fill="none"
    className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 text-[#14533D]/[0.04] sm:h-40 sm:w-40 dark:text-[#E5C66F]/[0.06]"
  >
    <g stroke="currentColor" strokeWidth="1.2">
      <rect x="44" y="44" width="132" height="132" rx="4" />
      <rect
        x="44"
        y="44"
        width="132"
        height="132"
        rx="4"
        transform="rotate(45 110 110)"
      />
      <circle cx="110" cy="110" r="52" strokeDasharray="3 4" />
    </g>
  </svg>
);

export const SectionSanctuaryHero: React.FC<SectionSanctuaryHeroProps> = ({
  eyebrow,
  title,
  subtitle,
  metaItems,
  ring,
  primaryAction,
  secondaryAction,
  extraSlot,
  tabs,
  activeTabId,
  onSelectTab,
  tabsAriaLabel,
  tabGridClassName,
  testId,
}) => {
  const safePct = ring
    ? Math.max(0, Math.min(100, Math.round(ring.percentage)))
    : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safePct / 100) * circumference;

  const hasBothActions = Boolean(primaryAction && secondaryAction);

  return (
    <section
      data-testid={testId}
      className="sanctuary-hero rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      <SanctuaryFiligree />

      <div className="relative z-10 space-y-2.5 sm:space-y-3">
        {/* Row 1: Editorial Title + Compact Unboxed Ring Side-by-Side (Zero Dead Space) */}
        <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-[11px] font-bold tracking-wide text-[#9A7418] dark:text-[#E5C66F]">
              {eyebrow}
            </p>

            <h1 className="heading-balance font-quran text-xl leading-snug font-bold text-[#122620] sm:text-2xl lg:text-[1.85rem] dark:text-[#FAF6EC]">
              {title}
            </h1>

            <p className="line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#4E615A] sm:line-clamp-none sm:text-[13px] dark:text-[#B3C4BD]">
              {subtitle}
            </p>

            {metaItems && metaItems.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[11px] font-semibold text-[#5C6E67] dark:text-[#98ACA5]">
                {metaItems.map((item, idx) => (
                  <React.Fragment key={`${item}-${idx}`}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                    )}
                    <span className="tabular-nums">{item}</span>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>

          {/* Right/Left Compact Integrated Ring + Desktop Actions */}
          <div className="flex shrink-0 items-center gap-3">
            {ring && (
              <div
                aria-label={`${ring.caption}: ${ring.valueLabel || `${safePct}%`}`}
                className="flex flex-col items-center text-center sm:flex-row sm:gap-2.5 sm:text-right"
              >
                <div className="relative h-[54px] w-[54px] shrink-0 sm:h-[64px] sm:w-[64px]">
                  <svg
                    viewBox="0 0 84 84"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6.5"
                      className="text-[#E6DEC8] dark:text-white/10"
                    />
                    <circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="text-[#14533D] transition-[stroke-dashoffset] duration-500 dark:text-[#E5C66F]"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs font-extrabold text-[#124E39] tabular-nums sm:text-sm dark:text-[#F4DC90]">
                      {ring.valueLabel || `${formatArabicNumber(safePct)}٪`}
                    </span>
                  </div>
                </div>
                <div className="hidden min-w-0 sm:block">
                  <p className="text-xs font-bold whitespace-nowrap text-[#15241F] dark:text-[#F4EFE4]">
                    {ring.caption}
                  </p>
                  {ring.subcaption && (
                    <p className="mt-0.5 text-[11px] font-medium whitespace-nowrap text-[#586A63] dark:text-[#98ACA5]">
                      {ring.subcaption}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Desktop Inline Actions */}
            {(primaryAction || secondaryAction) && (
              <div className="hidden items-center gap-2 lg:flex">
                {primaryAction && (
                  <button
                    type="button"
                    data-testid={`${primaryAction.testId ?? 'hero-primary'}-desktop`}
                    onClick={primaryAction.onClick}
                    className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                  >
                    {primaryAction.icon}
                    <span>{primaryAction.label}</span>
                  </button>
                )}
                {secondaryAction && (
                  <button
                    type="button"
                    data-testid={`${secondaryAction.testId ?? 'hero-secondary'}-desktop`}
                    onClick={secondaryAction.onClick}
                    className="btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap"
                  >
                    {secondaryAction.icon}
                    <span>{secondaryAction.label}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Balanced Full-Width Action Bar (Zero Lopsided Floating Buttons) */}
        {(primaryAction || secondaryAction) && (
          <div
            className={`grid gap-2 lg:hidden ${
              hasBothActions ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {primaryAction && (
              <button
                type="button"
                data-testid={primaryAction.testId}
                onClick={primaryAction.onClick}
                className="btn-primary inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap"
              >
                {primaryAction.icon}
                <span className="truncate">{primaryAction.label}</span>
              </button>
            )}
            {secondaryAction && (
              <button
                type="button"
                data-testid={secondaryAction.testId}
                onClick={secondaryAction.onClick}
                className="btn-secondary inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap"
              >
                {secondaryAction.icon}
                <span className="truncate">{secondaryAction.label}</span>
              </button>
            )}
          </div>
        )}

        {/* Optional integrated compact control slot */}
        {extraSlot && <div>{extraSlot}</div>}

        {/* Optional integrated studio segmented navigation bar */}
        {tabs && tabs.length > 0 && onSelectTab && (
          <div
            role="tablist"
            aria-label={tabsAriaLabel || title}
            className={
              tabs.length > 6
                ? `segmented-track flex gap-1 overflow-x-auto sm:grid sm:overflow-visible ${
                    tabGridClassName || 'sm:grid-cols-5'
                  }`
                : `segmented-track grid gap-1 ${
                    tabGridClassName || 'grid-cols-2 sm:grid-cols-4'
                  }`
            }
          >
            {tabs.map((tab) => {
              const active = activeTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-testid={tab.testId}
                  aria-selected={active}
                  onClick={() => onSelectTab(tab.id)}
                  className={`segmented-tab !min-h-[36px] !px-2.5 !py-1.5 text-[11px] font-bold sm:!min-h-[40px] sm:text-xs ${
                    tabs.length > 6 ? 'shrink-0 whitespace-nowrap sm:shrink' : ''
                  } ${active ? 'segmented-tab-active' : ''}`}
                >
                  {tab.icon}
                  <span className="truncate">
                    {tab.shortLabel ? (
                      <>
                        <span className="sm:hidden">{tab.shortLabel}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                      </>
                    ) : (
                      tab.label
                    )}
                  </span>
                  {tab.badgeText && (
                    <span
                      className={`text-[10px] font-bold tabular-nums ${
                        active
                          ? 'opacity-90'
                          : 'text-[#8B6A19] dark:text-[#E5C66F]'
                      }`}
                    >
                      · {tab.badgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
