import { pruneHistorySessions } from '@/db';
import {
  COLLECT_TABS_MESSAGE,
  MERGE_DUPLICATES_MESSAGE,
  type CollectTabsMessage,
  type ExtensionMessage,
  type MergeDuplicatesMessage,
} from '@/utils/messages';
import { getSettings, watchSettings } from '@/utils/settings';
import { collectIdleTabs, collectTabs, mergeDuplicateTabs } from '@/utils/tabCollection';

const IDLE_ALARM = 'collect-idle-tabs';
const CLEAR_BADGE_ALARM = 'clear-collect-badge';

/** 徽标反馈保留时长（分钟）：alarm 是 SW 里唯一可靠的定时手段 */
const BADGE_LIFETIME_MINUTES = 0.5;

const MENU = {
  thisTab: 'collect-this-tab',
  window: 'collect-window',
  duplicates: 'merge-duplicates',
} as const;

/**
 * 工具栏图标上的即时反馈。
 *
 * 右键收纳不打开管理页，如果不给任何信号，用户无法判断到底收没收到。
 * 徽标写数量，再用一次性 alarm 在 30 秒后擦掉——service worker 随时会被
 * 回收，`setTimeout` 不可靠，`alarms` 才是 MV3 里的定时手段。
 */
async function showCollectedBadge(count: number): Promise<void> {
  const action = getActionApi();
  if (!action) return;

  try {
    await action.setBadgeText({ text: String(count) });
    await action.setBadgeBackgroundColor({ color: count > 0 ? '#4a7a5c' : '#7c6f61' });
    await browser.alarms.create(CLEAR_BADGE_ALARM, {
      delayInMinutes: BADGE_LIFETIME_MINUTES,
    });
  } catch (error) {
    console.error('[close-tab] failed to show badge feedback', error);
  }
}

/** Chrome MV3 是 browser.action，Firefox MV2 构建里是 browser.browserAction */
function getActionApi() {
  return browser.action ?? browser.browserAction;
}

/** 右键菜单：页面 / 工具栏图标两个上下文都挂一份 */
async function setupContextMenus(): Promise<void> {
  await browser.contextMenus.removeAll();

  const items: Array<{ id: string; title: string; contexts: ['page' | 'action'] }> = [];

  for (const context of ['page', 'action'] as const) {
    items.push(
      {
        id: `${MENU.thisTab}:${context}`,
        title: browser.i18n.getMessage('menuCollectTab'),
        contexts: [context],
      },
      {
        id: `${MENU.window}:${context}`,
        title: browser.i18n.getMessage('menuCollectWindow'),
        contexts: [context],
      },
      {
        id: `${MENU.duplicates}:${context}`,
        title: browser.i18n.getMessage('menuMergeDuplicates'),
        contexts: [context],
      },
    );
  }

  const results = await Promise.allSettled(
    items.map(async (item) => {
      await browser.contextMenus.create(item);
    }),
  );
  const failures = results.filter((result) => result.status === 'rejected');
  if (failures.length) {
    console.error('[close-tab] failed to create context menus', failures);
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
      void (async () => {
        try {
          const result = await collectTabs({
            scope: request.scope,
            windowId: request.windowId ?? sender.tab?.windowId,
            tabIds: request.tabIds,
            openHistory: request.openHistory,
          });
          sendResponse({ ok: true, ...result });
        } catch (error) {
          sendResponse({ ok: false, error: String(error) });
        }
      })();
      return true;
    }

    if (payload?.type === MERGE_DUPLICATES_MESSAGE) {
      const request = payload as MergeDuplicatesMessage;
      void (async () => {
        try {
          const closed = await mergeDuplicateTabs({
            windowId: request.windowId ?? sender.tab?.windowId,
          });
          sendResponse({ ok: true, closed });
        } catch (error) {
          sendResponse({ ok: false, error: String(error) });
        }
      })();
      return true;
    }

    return;
  });

  // ── 右键菜单 ──
  browser.runtime.onInstalled.addListener(() => {
    void setupContextMenus();
  });

  browser.contextMenus.onClicked.addListener((info, tab) => {
    const id = String(info.menuItemId);

    void (async () => {
      try {
        if (id.startsWith(MENU.thisTab)) {
          if (tab?.id === undefined) return;
          const result = await collectTabs({ tabIds: [tab.id], openHistory: false });
          await showCollectedBadge(result.collected);
          return;
        }

        if (id.startsWith(MENU.window)) {
          const result = await collectTabs({
            scope: 'window',
            windowId: tab?.windowId,
            openHistory: false,
          });
          await showCollectedBadge(result.collected);
          return;
        }

        if (id.startsWith(MENU.duplicates)) {
          const closed = await mergeDuplicateTabs({ windowId: tab?.windowId });
          await showCollectedBadge(closed);
        }
      } catch (error) {
        console.error('[close-tab] context menu action failed', error);
      }
    })();
  });

  // ── 闲置标签页自动收纳 ──
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === CLEAR_BADGE_ALARM) {
      const action = getActionApi();
      void action?.setBadgeText({ text: '' }).catch(() => undefined);
      return;
    }

    if (alarm.name !== IDLE_ALARM) return;
    void (async () => {
      const { autoCollectIdleDays } = await getSettings();
      if (autoCollectIdleDays <= 0) return;
      await collectIdleTabs(autoCollectIdleDays);
    })();
  });

  // ── 设置变化：同步定时任务、按需裁剪历史 ──
  watchSettings(({ keepSessions }) => {
    void (async () => {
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
