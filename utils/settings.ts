import { isLocale, type Locale } from '@/i18n';

/**
 * 扩展设置
 * 存放在 browser.storage.local，popup 与 background 共用
 */

export type Settings = {
  /** 收纳时是否也处理固定（pinned）标签页 */
  collectPinnedTabs: boolean;
  /** 用户手动选过的语言；未设置则按浏览器语言检测 */
  locale?: Locale;
};

export const DEFAULT_SETTINGS: Settings = {
  collectPinnedTabs: false,
};

export const SETTINGS_STORAGE_KEY = 'settings';

/** 读取设置（缺失字段回落到默认值，非法语言值直接丢弃） */
export async function getSettings(): Promise<Settings> {
  const stored = await browser.storage.local.get(SETTINGS_STORAGE_KEY);
  const value = stored[SETTINGS_STORAGE_KEY] as Partial<Settings> | undefined;
  if (!value) return { ...DEFAULT_SETTINGS };

  const { locale, ...rest } = value;
  return {
    ...DEFAULT_SETTINGS,
    ...rest,
    ...(isLocale(locale) ? { locale } : {}),
  };
}

/** 局部更新设置，返回合并后的完整设置 */
export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await browser.storage.local.set({ [SETTINGS_STORAGE_KEY]: next });
  return next;
}
