import type { HistorySession } from '@/db';

export type DayGroup = {
  /** 排序键：当天 00:00 的时间戳 */
  key: number;
  sessions: HistorySession[];
};

const startOfDay = (timestamp: number): number => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/**
 * 按「自然日」把会话分组，组内保持传入顺序（通常是新→旧）
 */
export function groupSessionsByDay(sessions: HistorySession[]): DayGroup[] {
  const groups = new Map<number, HistorySession[]>();

  for (const session of sessions) {
    const key = startOfDay(session.closedAt);
    const existing = groups.get(key);
    if (existing) {
      existing.push(session);
    } else {
      groups.set(key, [session]);
    }
  }

  return [...groups.entries()]
    .toSorted((a, b) => b[0] - a[0])
    .map(([key, items]) => ({ key, sessions: items }));
}

/** 分组标题：今天 / 昨天 / 具体日期 */
export function describeDay(
  dayKey: number,
  t: (key: 'date.today' | 'date.yesterday') => string,
  locale: string,
  now = Date.now(),
): string {
  const today = startOfDay(now);
  if (dayKey === today) return t('date.today');
  if (dayKey === today - 24 * 60 * 60 * 1000) return t('date.yesterday');

  return new Date(dayKey).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
