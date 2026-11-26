import { addHistorySession, type HistorySession } from '@/db';
import { dedupeTabsByNormalizedUrl, isBlockedUrl, normalizeUrl } from './url';
import { getSettings, type CollectScope, type Settings } from './settings';
import type { CollectTabsResult } from './messages';

/** 已关闭标签页管理页地址 */
export function getClosedTabsUrl(): string {
  return browser.runtime.getURL('/closed-tabs.html');
}

/** 标签页是否是我们自己的管理页 */
export const isManagementTab = (tab: Browser.tabs.Tab): boolean =>
  tab.url?.startsWith(getClosedTabsUrl()) ?? false;

export type CollectTabsOptions = {
  /** 覆盖设置里的收纳范围 */
  scope?: CollectScope;
  /** scope 为 window 时的目标窗口 */
  windowId?: number;
  /** 只收纳这些标签页（忽略 scope） */
  tabIds?: number[];
  /** 覆盖设置里的「收纳后打开管理页」 */
  openHistory?: boolean;
};

type Candidate = { tab: Browser.tabs.Tab; id: number };

/**
 * 按设置过滤掉不该收纳的标签页
 */
function filterCollectable(tabs: Browser.tabs.Tab[], settings: Settings) {
  const candidates: Candidate[] = [];
  let skippedPinned = 0;
  let skippedBlocked = 0;

  for (const tab of tabs) {
    if (tab.id === undefined || isManagementTab(tab)) continue;
    if (!settings.collectPinnedTabs && tab.pinned) {
      skippedPinned += 1;
      continue;
    }
    if (isBlockedUrl(tab.url, settings.blockedDomains)) {
      skippedBlocked += 1;
      continue;
    }
    candidates.push({ tab, id: tab.id });
  }

  return { candidates, skippedPinned, skippedBlocked };
}

/** 记录会话并按设置打开管理页，最后关闭这些标签页 */
async function sinkTabs(
  candidates: Candidate[],
  settings: Settings,
  openHistory: boolean,
): Promise<void> {
  if (!candidates.length) return;

  const session: HistorySession = {
    tabs: dedupeTabsByNormalizedUrl(
      candidates.map(({ tab }) => ({
        url: tab.url ?? '',
        title: tab.title ?? tab.url ?? '(untitled)',
      })),
    ),
    closedAt: Date.now(),
  };

  if (!session.tabs.length) return;

  await addHistorySession(session, {
    maxSessions: settings.keepSessions,
    dedupeAcrossSessions: settings.dedupeAcrossSessions,
  });

  if (openHistory) {
    await openOrFocusHistoryPage();
  }

  await browser.tabs.remove(candidates.map(({ id }) => id));
}

/** 打开管理页；已经开着就激活它，避免堆重复标签页 */
export async function openOrFocusHistoryPage(): Promise<void> {
  const tabs = await browser.tabs.query({});
  const existing = tabs.find((tab) => isManagementTab(tab) && tab.id !== undefined);
  if (existing?.id !== undefined) {
    await browser.tabs.update(existing.id, { active: true });
    return;
  }
  await browser.tabs.create({ url: getClosedTabsUrl() });
}

/**
 * 收纳标签页：记录到历史 → （按需）打开管理页 → 关闭它们
 *
 * 默认只收当前窗口，固定标签页保留；两者都能在设置里改。
 */
export async function collectTabs(options: CollectTabsOptions = {}): Promise<CollectTabsResult> {
  const settings = await getSettings();
  const scope = options.scope ?? settings.collectScope;

  const tabs = await queryTargetTabs({ ...options, scope });
  const { candidates, skippedPinned, skippedBlocked } = filterCollectable(tabs, settings);
  const openHistory = options.openHistory ?? settings.autoOpenHistory;

  await sinkTabs(candidates, settings, openHistory);

  return { collected: candidates.length, skippedPinned, skippedBlocked };
}

/** 按请求范围取出候选标签页（未过滤） */
async function queryTargetTabs(options: CollectTabsOptions): Promise<Browser.tabs.Tab[]> {
  if (options.tabIds?.length) {
    const wanted = new Set(options.tabIds);
    const tabs = await browser.tabs.query({});
    return tabs.filter((tab) => tab.id !== undefined && wanted.has(tab.id));
  }

  if (options.scope === 'all') return browser.tabs.query({});

  const windowId = options.windowId ?? (await browser.windows.getCurrent()).id;
  if (windowId !== undefined) return browser.tabs.query({ windowId });

  return browser.tabs.query({});
}

/**
 * 收纳「超过 N 天没访问」的标签页（定时任务用），不打开管理页
 */
export async function collectIdleTabs(days: number): Promise<CollectTabsResult> {
  const empty: CollectTabsResult = { collected: 0, skippedPinned: 0, skippedBlocked: 0 };
  if (days <= 0) return empty;

  const settings = await getSettings();
  const tabs = await browser.tabs.query({});
  const threshold = Date.now() - days * 24 * 60 * 60 * 1000;

  const idle = tabs.filter((tab) => {
    if (tab.active) return false;
    const lastAccessed = tab.lastAccessed;
    return typeof lastAccessed === 'number' && lastAccessed < threshold;
  });

  const { candidates, skippedPinned, skippedBlocked } = filterCollectable(idle, settings);
  if (!candidates.length) return empty;

  await sinkTabs(candidates, settings, false);

  return { collected: candidates.length, skippedPinned, skippedBlocked };
}

/**
 * 关闭重复的标签页：同一 URL 只保留一个（优先保留固定页和当前标签）
 */
export async function mergeDuplicateTabs(options: { windowId?: number } = {}): Promise<number> {
  const tabs = await browser.tabs.query(
    options.windowId === undefined ? {} : { windowId: options.windowId },
  );

  const keepers = new Map<string, Browser.tabs.Tab>();
  const duplicates: number[] = [];

  for (const tab of tabs) {
    if (tab.id === undefined || isManagementTab(tab) || !tab.url) continue;

    const key = normalizeUrl(tab.url);
    const keeper = keepers.get(key);

    if (!keeper) {
      keepers.set(key, tab);
      continue;
    }

    // 固定页和当前标签优先留下
    if (!keeper.pinned && (tab.pinned || tab.active)) {
      duplicates.push(keeper.id ?? 0);
      keepers.set(key, tab);
      continue;
    }

    duplicates.push(tab.id);
  }

  const ids = duplicates.filter((id) => id > 0);
  if (ids.length) await browser.tabs.remove(ids);

  return ids.length;
}
