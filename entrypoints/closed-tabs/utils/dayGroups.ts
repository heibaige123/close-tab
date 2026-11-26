export type DayBucket<T> = {
  /** 排序键：当天 00:00 的时间戳 */
  key: number;
  items: T[];
};

const startOfDay = (timestamp: number): number => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/**
 * 按「自然日」分组，组内保持传入顺序（通常是新→旧）
 */
export function groupByDay<T>(items: T[], getTime: (item: T) => number): DayBucket<T>[] {
  const groups = new Map<number, T[]>();

  for (const item of items) {
    const key = startOfDay(getTime(item));
    const existing = groups.get(key);
    if (existing) {
      existing.push(item);
    } else {
      groups.set(key, [item]);
    }
  }

  return [...groups.entries()]
    .toSorted((a, b) => b[0] - a[0])
    .map(([key, groupItems]) => ({ key, items: groupItems }));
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
