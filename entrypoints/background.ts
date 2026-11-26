import { pruneHistorySessions } from '@/db';
import {
  COLLECT_TABS_MESSAGE,
  MERGE_DUPLICATES_MESSAGE,
  type CollectTabsMessage,
  type ExtensionMessage,
  type MergeDuplicatesMessage,
} from '@/utils/messages';
import { getSettings, SETTINGS_STORAGE_KEY } from '@/utils/settings';
import { collectIdleTabs, collectTabs, mergeDuplicateTabs } from '@/utils/tabCollection';

const IDLE_ALARM = 'collect-idle-tabs';

const MENU = {
  thisTab: 'collect-this-tab',
  window: 'collect-window',
  duplicates: 'merge-duplicates',
} as const;

/** 右键菜单：页面 / 工具栏图标两个上下文都挂一份 */
async function setupContextMenus(): Promise<void> {
  await browser.contextMenus.removeAll();

  for (const contexts of [['page'], ['action']] as const) {
    browser.contextMenus.create({
      id: `${MENU.thisTab}:${contexts[0]}`,
      title: browser.i18n.getMessage('menuCollectTab'),
      contexts: [...contexts],
    });
    browser.contextMenus.create({
      id: `${MENU.window}:${contexts[0]}`,
      title: browser.i18n.getMessage('menuCollectWindow'),
      contexts: [...contexts],
    });
    browser.contextMenus.create({
      id: `${MENU.duplicates}:${contexts[0]}`,
      title: browser.i18n.getMessage('menuMergeDuplicates'),
      contexts: [...contexts],
    });
  }
}

/** 按设置安排/取消「闲置标签页自动收纳」定时任务 */
async function syncIdleAlarm(): Promise<void> {
  const { autoCollectIdleDays } = await getSettings();
  const existing = await browser.alarms.get(IDLE_ALARM);

  if (autoCollectIdleDays <= 0) {
    if (existing) await browser.alarms.clear(IDLE_ALARM);
    return;
  }

  if (!existing) {
    browser.alarms.create(IDLE_ALARM, { delayInMinutes: 60, periodInMinutes: 24 * 60 });
  }
}

export default defineBackground(() => {
  // ── 消息：popup / 管理页触发收纳、合并重复 ──
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const payload = message as ExtensionMessage | undefined;

    if (payload?.type === COLLECT_TABS_MESSAGE) {
      const request = payload as CollectTabsMessage;
      collectTabs({
        scope: request.scope,
        windowId: request.windowId ?? sender.tab?.windowId,
        tabIds: request.tabIds,
        openHistory: request.openHistory,
      })
        .then((result) => sendResponse({ ok: true, ...result }))
        .catch((error: unknown) => sendResponse({ ok: false, error: String(error) }));
      return true;
    }

    if (payload?.type === MERGE_DUPLICATES_MESSAGE) {
      const request = payload as MergeDuplicatesMessage;
      mergeDuplicateTabs({ windowId: request.windowId ?? sender.tab?.windowId })
        .then((closed) => sendResponse({ ok: true, closed }))
        .catch((error: unknown) => sendResponse({ ok: false, error: String(error) }));
      return true;
    }

    return;
  });

  // ── 快捷键：一键收纳 ──
  browser.commands.onCommand.addListener((command) => {
    if (command !== 'collect-tabs') return;
    void collectTabs({});
  });

  // ── 右键菜单 ──
  browser.runtime.onInstalled.addListener(() => {
    void setupContextMenus();
  });

  browser.contextMenus.onClicked.addListener((info, tab) => {
    const id = String(info.menuItemId);

    if (id.startsWith(MENU.thisTab)) {
      if (tab?.id === undefined) return;
      void collectTabs({ tabIds: [tab.id], openHistory: false });
      return;
    }

    if (id.startsWith(MENU.window)) {
      void collectTabs({ scope: 'window', windowId: tab?.windowId, openHistory: false });
      return;
    }

    if (id.startsWith(MENU.duplicates)) {
      void mergeDuplicateTabs({ windowId: tab?.windowId });
    }
  });

  // ── 闲置标签页自动收纳 ──
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name !== IDLE_ALARM) return;
    void (async () => {
      const { autoCollectIdleDays } = await getSettings();
      if (autoCollectIdleDays <= 0) return;
      await collectIdleTabs(autoCollectIdleDays);
    })();
  });

  // ── 设置变化：同步定时任务、按需裁剪历史 ──
  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' && areaName !== 'sync') return;
    if (!(SETTINGS_STORAGE_KEY in changes)) return;

    void (async () => {
      const { keepSessions } = await getSettings();
      await pruneHistorySessions(keepSessions);
      await syncIdleAlarm();
    })();
  });

  browser.runtime.onInstalled.addListener(() => {
    void syncIdleAlarm();
  });

  browser.runtime.onStartup.addListener(() => {
    void setupContextMenus();
    void syncIdleAlarm();
  });
});
