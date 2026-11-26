import { addHistorySession, MAX_HISTORY_SESSIONS, type HistorySession } from '@/db';
import { getSettings } from './settings';
import type { CollectTabsResult } from './messages';

/** 已关闭标签页管理页地址 */
export function getClosedTabsUrl(): string {
  return browser.runtime.getURL('/closed-tabs.html');
}

const isManagementTab = (tab: Browser.tabs.Tab): boolean =>
  tab.url?.startsWith(getClosedTabsUrl()) ?? false;

/**
 * 收纳标签页：记录到历史 → 打开管理页 → 关闭它们
 *
 * 固定标签页默认保留（既不记录也不关闭），可在 popup 里开启「收纳固定页面」。
 */
export async function collectOpenTabs(): Promise<CollectTabsResult> {
  const [{ collectPinnedTabs }, tabs] = await Promise.all([getSettings(), browser.tabs.query({})]);

  const candidates = tabs.filter((tab) => !isManagementTab(tab));
  const targetTabs = collectPinnedTabs ? candidates : candidates.filter((tab) => !tab.pinned);
  const skippedPinned = candidates.length - targetTabs.length;

  const tabIds = targetTabs.map((tab) => tab.id).filter((id): id is number => id !== undefined);
  if (!tabIds.length) return { collected: 0, skippedPinned };

  const session: HistorySession = {
    tabs: targetTabs.map((tab) => ({
      url: tab.url ?? '',
      title: tab.title ?? tab.url ?? '(无标题)',
    })),
    closedAt: Date.now(),
  };

  await addHistorySession(session, MAX_HISTORY_SESSIONS);

  // 已经开着管理页就激活它，避免每次收纳都多开一个
  const existingManagementTab = tabs.find((tab) => isManagementTab(tab) && tab.id !== undefined);
  if (existingManagementTab?.id !== undefined) {
    await browser.tabs.update(existingManagementTab.id, { active: true });
  } else {
    // 先打开管理页，再关闭原标签，否则关闭全部 tab 时窗口会一起关闭
    await browser.tabs.create({ url: getClosedTabsUrl() });
  }
  await browser.tabs.remove(tabIds);

  return { collected: session.tabs.length, skippedPinned };
}
