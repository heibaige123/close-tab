// 测试里顺序写入，保持时间顺序确定
/* oxlint-disable no-await-in-loop */
import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  addFavoriteTab,
  addHistorySession,
  deleteAllHistorySessions,
  getHistorySessions,
  historyDb,
  mergeSessions,
  pruneHistorySessions,
  replaceAllHistory,
  updateSessionTitle,
  type HistorySession,
} from '@/db';

const session = (closedAt: number, urls: string[], title?: string): HistorySession => ({
  closedAt,
  tabs: urls.map((url) => ({ url, title: url })),
  ...(title ? { title } : {}),
});

beforeEach(async () => {
  fakeBrowser.reset();
  await historyDb.sessions.clear();
  await historyDb.favoriteTabs.clear();
});

describe('addHistorySession', () => {
  it('同一会话内按 URL 去重', async () => {
    await addHistorySession(session(1, ['https://a.com', 'https://a.com/#x', 'https://b.com']));
    const [stored] = await getHistorySessions();
    expect(stored.tabs.map((tab) => tab.url)).toEqual(['https://a.com', 'https://b.com']);
  });

  it('默认为不跨会话去重：旧会话保留同一 URL', async () => {
    await addHistorySession(session(1, ['https://a.com']));
    await addHistorySession(session(2, ['https://a.com']));
    const sessions = await getHistorySessions();
    expect(sessions).toHaveLength(2);
    expect(sessions.every((item) => item.tabs.length === 1)).toBe(true);
  });

  it('开启跨会话去重后，旧会话里的同一 URL 被移除', async () => {
    await addHistorySession(session(1, ['https://a.com', 'https://b.com']));
    await addHistorySession(session(2, ['https://a.com']), { dedupeAcrossSessions: true });
    const sessions = await getHistorySessions();
    const older = sessions.find((item) => item.closedAt === 1);
    expect(older?.tabs.map((tab) => tab.url)).toEqual(['https://b.com']);
  });

  it('超过 maxSessions 时删除最旧的会话', async () => {
    for (let i = 1; i <= 4; i += 1) {
      await addHistorySession(session(i, [`https://site-${i}.com`]), { maxSessions: 3 });
    }
    const sessions = await getHistorySessions(10);
    expect(sessions.map((item) => item.closedAt)).toEqual([4, 3, 2]);
  });
});

describe('pruneHistorySessions', () => {
  it('保留最新的 N 个会话', async () => {
    for (let i = 1; i <= 5; i += 1) {
      await addHistorySession(session(i, [`https://site-${i}.com`]), { maxSessions: 10 });
    }
    await pruneHistorySessions(2);
    const sessions = await getHistorySessions(10);
    expect(sessions.map((item) => item.closedAt)).toEqual([5, 4]);
  });
});

describe('mergeSessions', () => {
  it('标签页取并集、时间取最新、原会话被删除', async () => {
    const first = await historyDb.sessions.add(session(10, ['https://a.com'], 'older'));
    const second = await historyDb.sessions.add(session(20, ['https://b.com', 'https://a.com']));

    const merged = await mergeSessions([first, second]);

    expect(merged?.tabs.map((tab) => tab.url)).toEqual(['https://a.com', 'https://b.com']);
    expect(merged?.closedAt).toBe(20);
    expect(merged?.title).toBe('older');

    const sessions = await historyDb.sessions.toArray();
    expect(sessions).toHaveLength(1);
    expect(sessions[0].id).toBe(merged?.id);
  });

  it('少于两个会话时不合并', async () => {
    const only = await historyDb.sessions.add(session(1, ['https://a.com']));
    expect(await mergeSessions([only])).toBeUndefined();
  });
});

describe('replaceAllHistory', () => {
  it('整体覆盖历史表并保留 id', async () => {
    const history = [session(1, ['https://a.com']), session(2, ['https://b.com'])];

    await replaceAllHistory(history);

    expect((await historyDb.sessions.toArray()).map((item) => item.closedAt)).toEqual([1, 2]);
  });
});

describe('deleteAllHistorySessions', () => {
  it('清空历史时保留网址收藏', async () => {
    await addHistorySession(session(1, ['https://a.com']));
    await addFavoriteTab({ url: 'https://a.com', title: 'a' });

    await deleteAllHistorySessions();

    expect(await historyDb.sessions.count()).toBe(0);
    expect(await historyDb.favoriteTabs.count()).toBe(1);
  });
});

describe('updateSessionTitle', () => {
  it('写入与清除备注名', async () => {
    const id = await historyDb.sessions.add(session(1, ['https://a.com']));

    await updateSessionTitle(id, '  Reading list  ');
    expect((await historyDb.sessions.get(id))?.title).toBe('Reading list');

    await updateSessionTitle(id, '');
    expect((await historyDb.sessions.get(id))?.title).toBeUndefined();
  });
});
