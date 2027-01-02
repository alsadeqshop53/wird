/**
 * مساعدات مفكرة الدعاء الخالية من البيانات — تُستورد من App مباشرة
 * حتى لا يجَر استيراد duaMasterLogic بياناتها الكاملة عند الإقلاع (جناح 15 أداء).
 */
import type { DuaJournalEntry } from '../types/wird';

export function toggleJournalPersistToday(
  entry: DuaJournalEntry,
  todayCairo: string
): DuaJournalEntry {
  const existing = entry.persistedDates ?? [];
  const hasToday = existing.includes(todayCairo);
  const nextDates = hasToday
    ? existing.filter((d) => d !== todayCairo)
    : [...existing, todayCairo].sort();
  return {
    ...entry,
    persistedDates: nextDates,
  };
}

