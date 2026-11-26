import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings,
  updateSettings,
  watchSettings,
} from '@/utils/settings';

beforeEach(async () => {
  fakeBrowser.reset();
  await fakeBrowser.storage.sync.clear();
  await fakeBrowser.storage.local.clear();
});

describe('getSettings', () => {
  it('没有任何存储时返回默认值', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('读取时把越界值收敛到合法区间', async () => {
    await fakeBrowser.storage.local.set({ settings: { keepSessions: 9_999 } });
    expect((await getSettings()).keepSessions).toBe(500);

    await fakeBrowser.storage.local.set({ settings: { keepSessions: 2 } });
    expect((await getSettings()).keepSessions).toBe(5);

    await fakeBrowser.storage.local.set({ settings: { keepSessions: 12.6 } });
    expect((await getSettings()).keepSessions).toBe(13);
  });

  it('非法值回落到默认值，未知字段被丢弃', async () => {
    await fakeBrowser.storage.local.set({
      settings: { collectScope: 'bogus', autoOpenHistory: 'yes', nobodyExpectedThis: 1 },
    });

    const settings = await getSettings();
    expect(settings.collectScope).toBe('window');
    expect(settings.autoOpenHistory).toBe(true);
    expect(settings).not.toHaveProperty('nobodyExpectedThis');
  });

  it('屏蔽域名去重后只留字符串', async () => {
    await fakeBrowser.storage.local.set({
      settings: { blockedDomains: ['bank.example.com', 'bank.example.com', 42, null] },
    });

    expect((await getSettings()).blockedDomains).toEqual(['bank.example.com']);
  });

  it('sync 有值时优先于 local 镜像', async () => {
    await fakeBrowser.storage.sync.set({ settings: { keepSessions: 20 } });
    await fakeBrowser.storage.local.set({ settings: { keepSessions: 80 } });

    expect((await getSettings()).keepSessions).toBe(20);
  });

  it('sync 不可用时回落到 local 镜像', async () => {
    await fakeBrowser.storage.local.set({ settings: { keepSessions: 33 } });

    const get = fakeBrowser.storage.sync.get;
    fakeBrowser.storage.sync.get = async () => {
      throw new Error('sync unavailable');
    };
    try {
      expect((await getSettings()).keepSessions).toBe(33);
    } finally {
      fakeBrowser.storage.sync.get = get;
    }
  });
});

describe('写入设置', () => {
  it('updateSettings 会合并、收敛并同时写 sync 与 local', async () => {
    const next = await updateSettings({ keepSessions: 7, locale: 'zh' });

    expect(next.keepSessions).toBe(7);
    expect(next.locale).toBe('zh');

    const synced = await fakeBrowser.storage.sync.get('settings');
    const local = await fakeBrowser.storage.local.get('settings');
    expect(synced.settings).toMatchObject({ keepSessions: 7, locale: 'zh' });
    expect(local.settings).toMatchObject({ keepSessions: 7, locale: 'zh' });
  });

  it('saveSettings 覆盖整份设置', async () => {
    await updateSettings({ locale: 'zh' });
    const saved = await saveSettings({ ...DEFAULT_SETTINGS, keepSessions: 120 });

    expect(saved.keepSessions).toBe(120);
    expect(saved.locale).toBeUndefined();
  });
});

describe('watchSettings', () => {
  it('一次写入只回调一次（sync + local 两个区去重）', async () => {
    const seen: number[] = [];
    const unwatch = watchSettings((settings) => seen.push(settings.keepSessions));

    await updateSettings({ keepSessions: 42 });
    unwatch();

    expect(seen).toEqual([42]);
  });

  it('取消监听后不再回调', async () => {
    const seen: string[] = [];
    const unwatch = watchSettings((settings) => seen.push(settings.collectScope));
    unwatch();

    await updateSettings({ collectScope: 'all' });

    expect(seen).toEqual([]);
  });
});
