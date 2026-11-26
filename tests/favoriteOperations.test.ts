import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  addFavoriteTab,
  getFavoriteTab,
  getFavoriteTabs,
  favoriteKey,
  historyDb,
  removeFavoriteTab,
  restoreFavoriteTab,
  toggleFavoriteTab,
} from '@/db';

beforeEach(async () => {
  fakeBrowser.reset();
  await historyDb.favoriteTabs.clear();
});

describe('favorite tab operations', () => {
  it('收藏单个网址并记录标题', async () => {
    await addFavoriteTab({ url: 'https://a.com/post', title: 'A post' });
    const [saved] = await getFavoriteTabs();
    expect(saved).toMatchObject({ url: 'https://a.com/post', title: 'A post' });
    expect(saved.favoritedAt).toBeGreaterThan(0);
  });

  it('同一页面重复收藏只保留一条（忽略哈希与尾部斜杠）', async () => {
    await addFavoriteTab({ url: 'https://a.com/post', title: 'A' });
    await addFavoriteTab({ url: 'https://a.com/post/#comments', title: 'A2' });
    await addFavoriteTab({ url: 'https://a.com/post/', title: 'A3' });

    const saved = await getFavoriteTabs();
    expect(saved).toHaveLength(1);
    expect(saved[0].url).toBe('https://a.com/post');
  });

  it('切换收藏：再点一次取消', async () => {
    const tab = { url: 'https://b.com', title: 'B' };

    expect(await toggleFavoriteTab(tab)).toBe(true);
    expect(await historyDb.favoriteTabs.count()).toBe(1);

    expect(await toggleFavoriteTab(tab)).toBe(false);
    expect(await historyDb.favoriteTabs.count()).toBe(0);
  });

  it('取消收藏时按归一化 URL 匹配', async () => {
    await addFavoriteTab({ url: 'https://c.com/x', title: 'C' });
    expect(await toggleFavoriteTab({ url: 'https://c.com/x/#top', title: 'C' })).toBe(false);
    expect(await historyDb.favoriteTabs.count()).toBe(0);
  });

  it('收藏与历史会话互不影响：删掉历史仍保留收藏', async () => {
    await historyDb.sessions.add({
      closedAt: 1,
      tabs: [{ url: 'https://d.com', title: 'D' }],
    });
    await addFavoriteTab({ url: 'https://d.com', title: 'D' });

    await historyDb.sessions.clear();

    const saved = await getFavoriteTabs();
    expect(saved.map((item) => item.url)).toEqual(['https://d.com']);
  });

  it('空 URL 不会被收藏', async () => {
    expect(await addFavoriteTab({ url: '', title: 'x' })).toBe(false);
    expect(await historyDb.favoriteTabs.count()).toBe(0);
  });

  it('取消收藏后可按原记录写回，保留原收藏时间', async () => {
    await addFavoriteTab({ url: 'https://e.com/post', title: 'E' });
    const saved = await getFavoriteTab('https://e.com/post');
    if (!saved) throw new Error('收藏没有写进去');

    await removeFavoriteTab('https://e.com/post');
    expect(await historyDb.favoriteTabs.count()).toBe(0);

    await restoreFavoriteTab(saved);

    const restored = await getFavoriteTab('https://e.com/post');
    expect(restored?.favoritedAt).toBe(saved.favoritedAt);
  });

  it('收藏主键忽略哈希与尾部斜杠', () => {
    expect(favoriteKey('https://f.com/a/#x')).toBe(favoriteKey('https://f.com/a/'));
  });
});
