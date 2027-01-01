import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'framer-motion';
import {
  Archive,
  BookMarked,
  ChevronDown,
  Compass,
  Gift,
  GraduationCap,
  HeartHandshake,
  LayoutGrid,
  Moon,
  Pin,
  PinOff,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppTab } from '../types/wird';
import {
  SIDEBAR_CHAPTERS,
  allSidebarPages,
  formatHijriTodayAr,
  SIDEBAR_TAB_TARGETS,
  type SidebarChapterNode,
  type SidebarIconId,
  type SidebarPageNode,
  type SidebarTarget,
} from '../data/sidebarRegistry';
import {
  SIDEBAR_STATE_KEY,
  parseSidebarPersistedState,
  rankSidebarChapters,
  recordSidebarUsage,
  setPinnedPageOrder,
  toggleSidebarPin,
  type SidebarPersistedState,
} from '../utils/sidebarStateLogic';
import { resolveSeasonIdentity } from '../utils/seasonalIdentity';
import { pulseHaptic } from '../utils/haptics';

const CHAPTER_ICON_MAP: Record<
  SidebarIconId,
  React.FC<{ className?: string }>
> = {
  sparkles: Sparkles,
  book: BookMarked,
  'radio-waves': Radio,
  heart: HeartHandshake,
  graduation: GraduationCap,
  compass: Compass,
  archive: Archive,
  gift: Gift,
  moon: Moon,
};

interface SidebarShellProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onNavigate: (pageId: string) => void;
  onNavigateDetail: (detailId: string) => void;
  onNavigateDetailTarget?: (target: SidebarTarget) => void;
  activeTab: AppTab;
}

const VALID_PAGE_IDS = allSidebarPages().map((page) => page.id);

function loadPersistedSidebarState(): SidebarPersistedState {
  try {
    const raw = window.localStorage.getItem(SIDEBAR_STATE_KEY);
    return parseSidebarPersistedState(
      raw ? JSON.parse(raw) : null,
      VALID_PAGE_IDS
    );
  } catch {
    return { pinnedPageIds: [], usageCounts: {} };
  }
}

/** مفتاح حفظ الفصل المنفتح — السلم يتذكر أين كنت آخر مرة */
const EXPANDED_CHAPTER_KEY = 'wird_sidebar_expanded_chapter_v1';

/** يحول أي هدف سلم إلى تبويبه الأم — لفتح الفصل المناسب تلقائيًا */
function targetParentTab(target: SidebarTarget): AppTab | null {
  if ((SIDEBAR_TAB_TARGETS as readonly string[]).includes(target)) {
    return target as AppTab;
  }
  if (target.startsWith('today')) return 'today';
  if (target.startsWith('tools') || target.startsWith('record')) return 'record';
  if (target.startsWith('knowledge')) return 'knowledge';
  if (target.startsWith('library')) return 'library';
  if (target.startsWith('duas')) return 'duas';
  if (target.startsWith('ramadan')) return 'ramadan';
  return null;
}

function loadPersistedExpandedChapter(): string | null {
  try {
    const raw = window.localStorage.getItem(EXPANDED_CHAPTER_KEY);
    if (typeof raw === 'string' && raw.length > 0) return raw;
  } catch {
    // التخزين غير متاح — يُفتح الفصل الأول افتراضيًا
  }
  return null;
}

const NAVIGATION_CONTAINER_VARIANTS = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.035, delayChildren: 0.05 } },
};

const NAVIGATION_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

interface NavigationContentProps {
  activeTab: AppTab;
  state: SidebarPersistedState;
  rankedChapterIds: string[];
  expandedChapterId: string | null;
  onToggleChapter: (chapterId: string) => void;
  onNavigatePage: (page: SidebarPageNode) => void;
  onNavigateDetail: (detailId: string) => void;
  onNavigateDetailTarget?: (target: SidebarTarget) => void;
  onTogglePin: (pageId: string) => void;
  onReorderPins: (orderedIds: string[]) => void;
}

/** شريط المثبّتات — ترتيب بالسحب والإفلات، خفيف بلا مكتبات ثقيلة */
const PinnedStrip: React.FC<{
  pinnedPages: SidebarPageNode[];
  activeTab: AppTab;
  onNavigatePage: (page: SidebarPageNode) => void;
  onTogglePin: (pageId: string) => void;
  onReorderPins: (orderedIds: string[]) => void;
}> = ({ pinnedPages, activeTab, onNavigatePage, onTogglePin, onReorderPins }) => {
  const [order, setOrder] = useState<SidebarPageNode[]>(pinnedPages);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const chipRefs = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => setOrder(pinnedPages), [pinnedPages]);

  if (pinnedPages.length === 0) return null;

  const beginDrag = (pageId: string, event: React.PointerEvent) => {
    event.preventDefault();
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    setDraggingId(pageId);
  };

  const handleDragMove = (event: React.PointerEvent) => {
    if (!draggingId) return;
    const overEl = document.elementFromPoint(event.clientX, event.clientY);
    if (!overEl) return;
    const chipEl = overEl.closest('[data-pin-chip-id]');
    const overId = chipEl?.getAttribute('data-pin-chip-id');
    if (!overId || overId === draggingId) return;
    setOrder((prev) => {
      const from = prev.findIndex((p) => p.id === draggingId);
      const to = prev.findIndex((p) => p.id === overId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
  };

  const endDrag = () => {
    if (!draggingId) return;
    setDraggingId(null);
    onReorderPins(order.map((p) => p.id));
  };

  return (
    <motion.div
      variants={NAVIGATION_ITEM_VARIANTS}
      className="mx-3 mb-2 rounded-2xl border border-[#C9A033]/25 bg-[#D4AF37]/[0.07] p-2.5 dark:border-[#D4AF37]/25 dark:bg-[#D4AF37]/[0.08]"
      data-testid="sidebar-pinned-strip"
    >
      <p className="mb-1.5 flex items-center gap-1.5 px-1 text-[10px] font-bold text-[#9A7418] dark:text-[#E5C66F]">
        <Pin className="h-3 w-3" aria-hidden="true" />
        المثبّتة عندك — اسحب لترتيبها
      </p>
      <div className="flex flex-wrap gap-1.5">
        {order.map((page) => {
          const pageActive =
            (SIDEBAR_TAB_TARGETS as readonly string[]).includes(page.target) &&
            page.target === activeTab;
          return (
            <div
              key={page.id}
              ref={(el) => {
                if (el) chipRefs.current.set(page.id, el);
                else chipRefs.current.delete(page.id);
              }}
              data-pin-chip-id={page.id}
              onPointerDown={(e) => beginDrag(page.id, e)}
              onPointerMove={handleDragMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-semibold select-none ${
                draggingId === page.id
                  ? 'border-[#C9A033] bg-[#D4AF37]/20 shadow-md'
                  : 'border-[#C9A033]/30 bg-white/70 dark:bg-[#15241F]/70'
              } ${pageActive ? 'text-[#124E39] dark:text-[#E9CE78]' : 'text-[#586A63] dark:text-[#98ACA5]'}`}
              style={{ touchAction: 'none' }}
            >
              <button
                type="button"
                onClick={() => onNavigatePage(page)}
                aria-label={`انتقل إلى ${page.titleAr}`}
                className="max-w-[140px] truncate"
              >
                {page.titleAr}
              </button>
              <button
                type="button"
                onClick={() => onTogglePin(page.id)}
                aria-label={`إلغاء تثبيت ${page.titleAr}`}
                className="text-[#9A7418]/70 transition hover:text-[#9A7418] dark:text-[#E5C66F]/70 dark:hover:text-[#E5C66F]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

const SidebarNavigationContent: React.FC<NavigationContentProps> = ({
  activeTab,
  state,
  rankedChapterIds,
  expandedChapterId,
  onToggleChapter,
  onNavigatePage,
  onNavigateDetail,
  onNavigateDetailTarget,
  onTogglePin,
  onReorderPins,
}) => {
  const season = useMemo(() => resolveSeasonIdentity(), []);
  const hijriDate = useMemo(() => formatHijriTodayAr(), []);

  const chaptersById = useMemo(() => {
    const map = new Map<string, SidebarChapterNode>();
    for (const chapter of SIDEBAR_CHAPTERS) map.set(chapter.id, chapter);
    return map;
  }, []);

  const pinnedPages = useMemo(() => {
    const all = allSidebarPages();
    return state.pinnedPageIds
      .map((id) => all.find((p) => p.id === id))
      .filter((p): p is SidebarPageNode => Boolean(p));
  }, [state.pinnedPageIds]);

  return (
    <motion.nav
      variants={NAVIGATION_CONTAINER_VARIANTS}
      initial="hidden"
      animate="visible"
      aria-label="القائمة الجانبية الشاملة لوِرد"
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* Hero: التزام اليوم — الموسم الحي والتاريخ الهجري */}
      <motion.div
        variants={NAVIGATION_ITEM_VARIANTS}
        className="mx-3 mb-2 mt-1 overflow-hidden rounded-2xl border border-[#14533D]/20 bg-gradient-to-l from-[#14533D]/10 via-[#D4AF37]/10 to-transparent p-3 dark:border-[#D4AF37]/25 dark:from-[#D4AF37]/12 dark:via-[#14533D]/20"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
            style={{ backgroundColor: season.accentHex }}
            data-testid="sidebar-season-chip"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {season.labelAr}
          </span>
          {hijriDate && (
            <span className="text-[10px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              {hijriDate}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[13px] font-bold text-[#15241F] dark:text-[#F4EFE4]">
          التزام اليوم
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
          {season.hintAr}
        </p>
      </motion.div>

      {/* شريط المثبّتات بالسحب والإفلات */}
      {pinnedPages.length > 0 && (
        <PinnedStrip
          pinnedPages={pinnedPages}
          activeTab={activeTab}
          onNavigatePage={onNavigatePage}
          onTogglePin={onTogglePin}
          onReorderPins={onReorderPins}
        />
      )}

      {/* السلّم: الفصل ← المنسدل ← كل صنف صفحة مستقلة */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {rankedChapterIds.map((chapterId) => {
          const chapter = chaptersById.get(chapterId);
          if (!chapter) return null;
          const Icon = CHAPTER_ICON_MAP[chapter.icon];
          const expanded = expandedChapterId === chapter.id;
          const chapterActive = chapter.pages.some((page) => {
            const parentTab = targetParentTab(page.target);
            return parentTab === activeTab;
          });
          return (
            <motion.div
              key={chapter.id}
              variants={NAVIGATION_ITEM_VARIANTS}
              className="mb-1"
            >
              <button
                type="button"
                data-testid={`sidebar-chapter-${chapter.id}`}
                aria-expanded={expanded}
                onClick={() => onToggleChapter(chapter.id)}
                className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-right transition ${
                  chapterActive
                    ? 'bg-[#124E39]/10 text-[#124E39] dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                    : 'text-[#15241F] hover:bg-black/[0.045] dark:text-[#F4EFE4] dark:hover:bg-white/[0.06]'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    chapterActive
                      ? 'bg-[#124E39]/15 text-[#124E39] dark:bg-[#E5C66F]/15 dark:text-[#E9CE78]'
                      : 'bg-[#124E39]/8 text-[#124E39]/85 dark:bg-[#E5C66F]/10 dark:text-[#E5C66F]/85'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold">
                    {chapter.titleAr}
                  </span>
                  <span className="block truncate text-[10.5px] text-[#586A63] dark:text-[#98ACA5]">
                    {chapter.subtitleAr}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-[#586A63] transition-transform duration-300 dark:text-[#98ACA5] ${
                    expanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <ul className="mb-1.5 mr-3 space-y-1 border-r border-[#E6DEC8] pr-2 dark:border-white/10">
                      {(chapter.pages as SidebarPageNode[]).map((page) => {
                        const pinned =
                          state.pinnedPageIds.includes(page.id) ?? false;
                        const pageActive =
                          targetParentTab(page.target) === activeTab &&
                          (SIDEBAR_TAB_TARGETS as readonly string[]).includes(
                            page.target
                          );
                        return (
                          <li key={page.id}>
                            <div
                              data-testid={`sidebar-page-${page.id}`}
                              className={`flex items-start gap-1.5 rounded-lg px-2 py-1.5 transition ${
                                pageActive
                                  ? 'bg-[#124E39]/8 dark:bg-[#E5C66F]/10'
                                  : 'hover:bg-black/[0.035] dark:hover:bg-white/[0.05]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => onNavigatePage(page)}
                                className="min-w-0 flex-1 text-right"
                                aria-label={`انتقل إلى ${page.titleAr}`}
                              >
                                <span className="flex items-center gap-1.5">
                                  <span className="truncate text-[12px] font-semibold text-[#15241F] dark:text-[#F4EFE4]">
                                    {page.titleAr}
                                  </span>
                                  {page.badgeAr && (
                                    <span className="shrink-0 rounded-full bg-[#9A7418]/12 px-1.5 py-0.5 text-[9px] font-bold text-[#9A7418] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                                      {page.badgeAr}
                                    </span>
                                  )}
                                </span>
                                <span className="mt-0.5 block text-[10px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                                  {page.subtitleAr}
                                </span>
                              </button>
                              <button
                                type="button"
                                data-testid={`sidebar-pin-${page.id}`}
                                onClick={() => onTogglePin(page.id)}
                                aria-label={
                                  pinned
                                    ? `إلغاء تثبيت ${page.titleAr}`
                                    : `تثبيت ${page.titleAr} في مقدمة القائمة`
                                }
                                className={`relative mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition after:absolute after:-inset-1 after:content-[''] ${
                                  pinned
                                    ? 'text-[#9A7418] dark:text-[#E9CE78]'
                                    : 'text-[#586A63]/50 hover:text-[#9A7418] dark:text-[#98ACA5]/50 dark:hover:text-[#E9CE78]'
                                }`}
                              >
                                {pinned ? (
                                  <Pin className="h-3 w-3" />
                                ) : (
                                  <PinOff className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            {page.details.length > 0 && (
                              <ul className="mr-1.5 mt-1.5 space-y-0.5 border-r border-[#E6DEC8]/70 pr-1.5 dark:border-white/10">
                                {page.details.map((detail) => (
                                  <li key={detail.id}>
                                    <button
                                      type="button"
                                      data-testid={`sidebar-detail-${detail.id}`}
                                      onClick={() => {
                                        if (detail.target && onNavigateDetailTarget) {
                                          onNavigateDetailTarget(detail.target);
                                        } else {
                                          onNavigateDetail(detail.id);
                                        }
                                      }}
                                      aria-label={`فتح صفحة ${detail.titleAr}`}
                                      className="flex w-full items-start gap-1.5 rounded-md px-1.5 py-1 text-right transition hover:bg-[#124E39]/8 dark:hover:bg-[#E5C66F]/10"
                                    >
                                      <span
                                        aria-hidden="true"
                                        className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#124E39]/40 dark:bg-[#E5C66F]/40"
                                      />
                                      <span className="min-w-0 text-[11.5px] leading-relaxed text-[#586A63]/85 dark:text-[#98ACA5]/80">
                                        <span className="font-semibold text-[#124E39]/90 dark:text-[#E9CE78]/90">
                                          {detail.titleAr}
                                        </span>
                                        <span> — {detail.subtitleAr}</span>
                                      </span>
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="border-t border-[#E6DEC8]/70 px-3 py-2.5 dark:border-white/10">
        <p className="text-center text-[11px] leading-relaxed text-[#586A63]/80 dark:text-[#98ACA5]/75">
          كل شيء يعمل بلا إنترنت • بياناتك على هاتفك فقط
        </p>
      </div>
    </motion.nav>
  );
};

export const SidebarShell: React.FC<SidebarShellProps> = ({
  open,
  onOpen,
  onClose,
  onNavigate,
  onNavigateDetail,
  onNavigateDetailTarget,
  activeTab,
}) => {
  const [state, setState] = useState<SidebarPersistedState>(
    loadPersistedSidebarState
  );
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(
    () => {
      const saved = loadPersistedExpandedChapter();
      if (saved && SIDEBAR_CHAPTERS.some((c) => c.id === saved)) return saved;
      return SIDEBAR_CHAPTERS[0]?.id ?? null;
    }
  );
  const reducedMotion = useReducedMotion();
  const dragControls = useDragControls();

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SIDEBAR_STATE_KEY,
        JSON.stringify(state)
      );
    } catch {
      // التخزين غير متاح — القائمة تعمل دون حفظ التفضيلات
    }
  }, [state]);

  // السلّم يفتح تلقائيًا على الفصل الذي فيه موضعك الحالي (٦أ)
  useEffect(() => {
    const match = SIDEBAR_CHAPTERS.find((chapter) =>
      chapter.pages.some((page) => targetParentTab(page.target) === activeTab)
    );
    if (match && match.id !== expandedChapterId) {
      setExpandedChapterId(match.id);
      try {
        window.localStorage.setItem(EXPANDED_CHAPTER_KEY, match.id);
      } catch {
        // تجاهل آمن
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleToggleChapter = useCallback((chapterId: string) => {
    pulseHaptic(true);
    setExpandedChapterId((prev) => {
      // أكورديون: فتح فصل يطوي غيره — إلا إغلاق الفصل المفتوح بالضغط عليه
      const next = prev === chapterId ? null : chapterId;
      if (next) {
        try {
          window.localStorage.setItem(EXPANDED_CHAPTER_KEY, next);
        } catch {
          // تجاهل آمن
        }
      }
      return next;
    });
  }, []);

  const handleReorderPins = useCallback((orderedIds: string[]) => {
    setState((prev) => setPinnedPageOrder(prev, orderedIds, VALID_PAGE_IDS));
  }, []);

  // Escape يغلق القائمة المفتوحة
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // قفل تمرير الخلفية أثناء فتح القائمة
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // فتح بالسحب من حافة الشاشة اليمنى (بداية RTL)
  useEffect(() => {
    if (open) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      tracking = touch.clientX >= window.innerWidth - 32;
      startX = touch.clientX;
      startY = touch.clientY;
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const touch = event.changedTouches[0];
      const dx = startX - touch.clientX;
      const dy = Math.abs(touch.clientY - startY);
      if (dx > 44 && dy < 64) onOpen();
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [open, onOpen]);

  const rankedChapterIds = useMemo(
    () =>
      rankSidebarChapters(
        state,
        SIDEBAR_CHAPTERS.map((chapter) => ({
          chapterId: chapter.id,
          pageIds: chapter.pages.map((page) => page.id),
        }))
      ),
    [state]
  );

  const handleNavigatePage = useCallback(
    (page: SidebarPageNode) => {
      pulseHaptic(true);
      setState((prev) => recordSidebarUsage(prev, page.id, VALID_PAGE_IDS));
      onNavigate(page.id);
      onClose();
    },
    [onNavigate, onClose]
  );

  const handleNavigateDetail = useCallback(
    (detailId: string) => {
      onNavigateDetail(detailId);
      onClose();
    },
    [onNavigateDetail, onClose]
  );

  const handleNavigateDetailTarget = useCallback(
    (target: SidebarTarget) => {
      onNavigateDetailTarget?.(target);
      onClose();
    },
    [onNavigateDetailTarget, onClose]
  );

  const handleTogglePin = useCallback((pageId: string) => {
    pulseHaptic(true, 12);
    setState((prev) => toggleSidebarPin(prev, pageId, VALID_PAGE_IDS));
  }, []);

  // زنبرك خفيف سريع — الإغلاق بلمحة لا بثقل
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 480, damping: 42 };

  return (
    <>
      {/* القائمة الدائمة على الشاشات الكبيرة — يمين الشاشة (بداية RTL) */}
      <aside
        data-testid="sidebar-rail"
        className="sanctuary-bg hidden lg:flex lg:fixed lg:inset-y-0 lg:right-0 lg:z-[45] lg:w-[304px] lg:flex-col lg:border-l lg:border-[#E6DEC8]/90 lg:shadow-2xl dark:lg:border-[#E2C675]/15"
      >
        <div className="flex items-center gap-2.5 px-4 pb-2 pt-4">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#124E39]/12 text-[#124E39] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
            <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-[#124E39] dark:text-[#E9CE78]">
              فصول وِرد
            </p>
            <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
              كل شيء في مكانه الهادئ
            </p>
          </div>
        </div>
        <SidebarNavigationContent
          activeTab={activeTab}
          state={state}
          rankedChapterIds={rankedChapterIds}
          expandedChapterId={expandedChapterId}
          onToggleChapter={handleToggleChapter}
          onNavigatePage={handleNavigatePage}
          onNavigateDetail={handleNavigateDetail}
          onNavigateDetailTarget={handleNavigateDetailTarget}
          onTogglePin={handleTogglePin}
          onReorderPins={handleReorderPins}
        />
      </aside>

      {/* الزر العائم — الموبايل فقط */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="sidebar-fab"
            type="button"
            data-testid="sidebar-fab"
            onClick={onOpen}
            aria-label="فتح القائمة الجانبية الشاملة"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={spring}
            whileTap={{ scale: 0.9 }}
            className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-4 z-[44] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#124E39] text-white shadow-2xl lg:hidden dark:bg-[#D4AF37] dark:text-[#15241F]"
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#124E39]/40 dark:bg-[#D4AF37]/40"
              animate={reducedMotion ? undefined : { scale: [1, 1.55], opacity: [0.45, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
            />
            <LayoutGrid className="relative h-6 w-6" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* الدرج المنسدل — الموبايل والتابلت */}
      <AnimatePresence>
        {open && (
          <>
            {/* خلفية صلبة بلا ضبابية: الضبابية تُعاد تركيبها كل إطار أثناء السحب
                وكانت السبب الأول لثقل السحب على الهاتف */}
            <motion.div
              key="sidebar-backdrop"
              data-testid="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onClose}
              aria-hidden="true"
              className="fixed inset-0 z-[54] bg-black/55 lg:hidden"
            />
            <motion.aside
              key="sidebar-drawer"
              data-testid="sidebar-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={spring}
              drag={reducedMotion ? false : 'x'}
              dragListener={false}
              dragControls={dragControls}
              dragDirectionLock
              dragMomentum={false}
              dragConstraints={{ left: 0, right: 380 }}
              dragElastic={{ left: 0, right: 0.06 }}
              onDragEnd={(_event, info) => {
                // إغلاق بمسافة قصيرة أو بسرعة يد واضحة — إحساس فوري لا متثاقل
                if (info.offset.x > 72 || info.velocity.x > 480) onClose();
              }}
              style={{ willChange: 'transform' }}
              role="dialog"
              aria-modal="true"
              aria-label="القائمة الجانبية الشاملة لوِرد"
              className="sanctuary-bg fixed inset-y-0 right-0 z-[55] flex w-[86vw] max-w-[380px] flex-col border-l border-[#E6DEC8]/90 shadow-2xl lg:hidden dark:border-[#E2C675]/15"
            >
              {/* مقبض السحب — من هنا يسحب الدرج بإحساس خفيف بلا تنافس مع تمرير القائمة */}
              <div
                data-testid="sidebar-drag-handle"
                aria-hidden="true"
                onPointerDown={(event) => {
                  if (!reducedMotion) dragControls.start(event);
                }}
                className="flex shrink-0 items-center justify-center pt-2.5"
                style={{ touchAction: 'none' }}
              >
                <span className="h-1.5 w-14 rounded-full bg-[#124E39]/20 dark:bg-[#E5C66F]/25" />
              </div>

              <div className="flex items-center justify-between px-4 pb-1 pt-2">
                <div>
                  <p className="text-[15px] font-bold text-[#124E39] dark:text-[#E9CE78]">
                    فصول وِرد
                  </p>
                  <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                    كل شيء في مكانه الهادئ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق القائمة الجانبية"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] transition hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <SidebarNavigationContent
                activeTab={activeTab}
                state={state}
                rankedChapterIds={rankedChapterIds}
                expandedChapterId={expandedChapterId}
                onToggleChapter={handleToggleChapter}
                onNavigatePage={handleNavigatePage}
                onNavigateDetail={handleNavigateDetail}
                onNavigateDetailTarget={handleNavigateDetailTarget}
                onTogglePin={handleTogglePin}
                onReorderPins={handleReorderPins}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
