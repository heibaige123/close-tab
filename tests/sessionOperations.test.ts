// 测试里顺序写入，保持时间顺序确定
/* oxlint-disable no-await-in-loop */
import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  addFavoriteTab,
  addHistorySession,
  deleteAllHistorySessions,
  deleteHistorySession,
  getAllHistorySessions,
  getHistorySession,
  getHistorySessions,
  historyDb,
  pruneHistorySessions,
  restoreHistorySession,
  restoreHistorySessions,
  type HistorySession,
} from '@/db';

const session = (closedAt: number, urls: string[]): HistorySession => ({
  closedAt,
  tabs: urls.map((url) => ({ url, title: url })),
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

describe('撤销删除会话', () => {
  it('删除后写回这一条，保留原 id 与关闭时间', async () => {
    await addHistorySession(session(1, ['https://a.com']));
    const [saved] = await getHistorySessions(10);

    await deleteHistorySession(saved.id as number);
    expect(await historyDb.sessions.count()).toBe(0);

    await restoreHistorySession(saved);

    const [restored] = await getHistorySessions(10);
    expect(restored.id).toBe(saved.id);
    expect(restored.closedAt).toBe(1);
  });

  it('撤销不会吞掉快照之后新收的会话（回归：不再整表覆盖）', async () => {
    await addHistorySession(session(1, ['https://older.com']));
    const [target] = await getHistorySessions(10);
    await deleteHistorySession(target.id as number);

    // 删除之后用户又收了一份新会话
    await addHistorySession(session(2, ['https://newer.com']));
    await restoreHistorySession(target);

    const sessions = await getHistorySessions(10);
    expect(sessions.map((item) => item.closedAt)).toEqual([2, 1]);
  });
});

describe('撤销清空历史', () => {
  it('只补回被清掉的那批，期间新收的会话保留', async () => {
    await addHistorySession(session(1, ['https://a.com']));
    await addHistorySession(session(2, ['https://b.com']));

    const cleared = await getAllHistorySessions();
    await deleteAllHistorySessions();
    await addHistorySession(session(3, ['https://c.com']));

    await restoreHistorySessions(cleared);

    const sessions = await getHistorySessions(10);
    expect(sessions.map((item) => item.closedAt)).toEqual([3, 2, 1]);
  });

  it('读单个会话能拿到完整标签列表', async () => {
    await addHistorySession(session(1, ['https://a.com', 'https://b.com']));
    const [saved] = await getHistorySessions(10);

    const fetched = await getHistorySession(saved.id as number);

    expect(fetched?.tabs.map((tab) => tab.url)).toEqual(['https://a.com', 'https://b.com']);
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
