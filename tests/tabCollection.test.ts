// 测试里顺序写入，保持时间顺序确定
/* oxlint-disable no-await-in-loop */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { getHistorySessions, historyDb } from '@/db';
import { DEFAULT_SETTINGS, saveSettings } from '@/utils/settings';
import { collectIdleTabs, collectTabs, mergeDuplicateTabs } from '@/utils/tabCollection';

type TabInit = {
  url: string;
  pinned?: boolean;
  active?: boolean;
  lastAccessed?: number;
};

const makeTab = (id: number, { url, pinned = false, active = false, lastAccessed }: TabInit) =>
  ({
    id,
    url,
    title: `tab ${id}`,
    pinned,
    active,
    ...(lastAccessed === undefined ? {} : { lastAccessed }),
  }) as Browser.tabs.Tab;

// WXT 注入的 browser 类型是回调式重载 + 只读，直接 spyOn 会推到返回 void 的重载上
type LooseApi = Record<string, (...args: never[]) => unknown>;

const stub = (target: object, method: string) =>
  vi.spyOn(target as LooseApi, method) as unknown as {
    mockResolvedValue: (value: unknown) => unknown;
  };

const stubBrowser = (tabs: Browser.tabs.Tab[]) => {
  const query = stub(browser.tabs, 'query');
  const remove = stub(browser.tabs, 'remove');
  const create = stub(browser.tabs, 'create');
  const update = stub(browser.tabs, 'update');

  query.mockResolvedValue(tabs);
  remove.mockResolvedValue(undefined);
  create.mockResolvedValue({ id: 99, url: 'chrome-extension://test/closed-tabs.html' });
  update.mockResolvedValue({});

  stub(browser.windows, 'getCurrent').mockResolvedValue({ id: 7 });

  return { query, remove, create, update };
};

beforeEach(async () => {
  fakeBrowser.reset();
  vi.restoreAllMocks();
  await historyDb.sessions.clear();
  await historyDb.favoriteTabs.clear();
  await saveSettings(DEFAULT_SETTINGS);
});

describe('collectTabs', () => {
  it('默认只收当前窗口的非固定标签页，并打开管理页', async () => {
    const { query, remove, create } = stubBrowser([
      makeTab(1, { url: 'https://a.com' }),
      makeTab(2, { url: 'https://b.com' }),
      makeTab(3, { url: 'https://c.com', pinned: true }),
    ]);

    const result = await collectTabs();

    expect(result).toEqual({ collected: 2, skippedPinned: 1, skippedBlocked: 0 });
    expect(query).toHaveBeenCalledWith({ windowId: 7 });
    expect(remove).toHaveBeenCalledWith([1, 2]);
    expect(create).toHaveBeenCalledTimes(1);

    const [session] = await getHistorySessions();
    expect(session.tabs.map((tab) => tab.url)).toEqual(['https://a.com', 'https://b.com']);
  });

  it('开启后固定标签页也会被收纳', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, collectPinnedTabs: true });
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://a.com' }),
      makeTab(2, { url: 'https://b.com', pinned: true }),
    ]);

    const result = await collectTabs();

    expect(result).toEqual({ collected: 2, skippedPinned: 0, skippedBlocked: 0 });
    expect(remove).toHaveBeenCalledWith([1, 2]);
  });

  it('跳过屏蔽域名', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, blockedDomains: ['bank.com'] });
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://bank.com/login' }),
      makeTab(2, { url: 'https://safe.bank.com/x' }),
      makeTab(3, { url: 'https://a.com' }),
    ]);

    const result = await collectTabs();

    expect(result).toEqual({ collected: 1, skippedPinned: 0, skippedBlocked: 2 });
    expect(remove).toHaveBeenCalledWith([3]);
  });

  it('scope=all 时不按窗口过滤', async () => {
    const { query } = stubBrowser([makeTab(1, { url: 'https://a.com' })]);
    await collectTabs({ scope: 'all' });
    expect(query).toHaveBeenCalledWith({});
  });

  it('autoOpenHistory=false 时不打开管理页', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, autoOpenHistory: false });
    const { create, update } = stubBrowser([makeTab(1, { url: 'https://a.com' })]);

    await collectTabs();

    expect(create).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it('只收指定标签页时不打开管理页', async () => {
    const { remove, create } = stubBrowser([
      makeTab(1, { url: 'https://a.com' }),
      makeTab(2, { url: 'https://b.com' }),
    ]);

    const result = await collectTabs({ tabIds: [2], openHistory: false });

    expect(result.collected).toBe(1);
    expect(remove).toHaveBeenCalledWith([2]);
    expect(create).not.toHaveBeenCalled();
  });

  it('没有可收的标签页时不写历史、不关窗口', async () => {
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://a.com', pinned: true }),
      makeTab(2, { url: 'https://b.com', pinned: true }),
    ]);

    const result = await collectTabs();

    expect(result).toEqual({ collected: 0, skippedPinned: 2, skippedBlocked: 0 });
    expect(remove).not.toHaveBeenCalled();
    expect(await getHistorySessions()).toHaveLength(0);
  });

  it('按 keepSessions 裁剪旧会话', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, keepSessions: 5 });
    stubBrowser([makeTab(1, { url: 'https://a.com' })]);

    for (let i = 0; i < 6; i += 1) {
      await collectTabs({ openHistory: false });
    }

    expect(await historyDb.sessions.count()).toBe(5);
  });
});

describe('collectIdleTabs', () => {
  it('只收超过阈值的非活跃标签页', async () => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://old.com', lastAccessed: now - 10 * day }),
      makeTab(2, { url: 'https://fresh.com', lastAccessed: now - 1 * day }),
      makeTab(3, { url: 'https://active.com', active: true, lastAccessed: now - 10 * day }),
    ]);

    const result = await collectIdleTabs(7);

    expect(result.collected).toBe(1);
    expect(remove).toHaveBeenCalledWith([1]);
  });

  it('天数为 0 时不做任何事', async () => {
    const { query } = stubBrowser([makeTab(1, { url: 'https://old.com' })]);
    const result = await collectIdleTabs(0);
    expect(result.collected).toBe(0);
    expect(query).not.toHaveBeenCalled();
  });
});

describe('mergeDuplicateTabs', () => {
  it('同一 URL 只留一个，优先保留当前标签页', async () => {
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://a.com/' }),
      makeTab(2, { url: 'https://a.com', active: true }),
      makeTab(3, { url: 'https://b.com' }),
    ]);

    const closed = await mergeDuplicateTabs();

    expect(closed).toBe(1);
    expect(remove).toHaveBeenCalledWith([1]);
  });

  it('没有重复时不做任何操作', async () => {
    const { remove } = stubBrowser([
      makeTab(1, { url: 'https://a.com' }),
      makeTab(2, { url: 'https://b.com' }),
    ]);

    expect(await mergeDuplicateTabs()).toBe(0);
    expect(remove).not.toHaveBeenCalled();
  });
});
