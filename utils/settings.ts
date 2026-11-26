import { storage } from 'wxt/utils/storage';
import { isLocale, type Locale } from '@/i18n';

/**
 * 扩展设置
 *
 * 用 WXT 的 storage 包（`wxt/utils/storage`）声明两个 item：
 * - `sync:settings` 主存储，跨设备；
 * - `local:settings` 镜像，sync 不可用（企业策略、未登录）时仍能工作。
 *
 * 读取时 sync 优先、缺省回落 local；写入时两边都写。
 * item 带 version，以后加字段时用 migrations 迁移，不用在手写 normalize 里堆兼容分支。
 */

export type CollectScope = 'window' | 'all';

export type Settings = {
  /** 收纳时是否也处理固定（pinned）标签页 */
  collectPinnedTabs: boolean;
  /** 收纳范围：当前窗口 / 所有窗口 */
  collectScope: CollectScope;
  /** 收纳时是否把同样的 URL 从旧会话里删掉 */
  dedupeAcrossSessions: boolean;
  /** 保留的会话数上限 */
  keepSessions: number;
  /** 收纳后是否打开/激活管理页 */
  autoOpenHistory: boolean;
  /** 永不收纳的域名（含子域） */
  blockedDomains: string[];
  /** 超过 N 天没访问的标签页自动收纳；0 = 关闭 */
  autoCollectIdleDays: number;
  /** 用户手动选过的语言；未设置则按浏览器语言检测 */
  locale?: Locale;
};

export const KEEP_SESSIONS_RANGE = { min: 5, max: 500 } as const;
export const IDLE_DAYS_RANGE = { min: 0, max: 365 } as const;

export const DEFAULT_SETTINGS: Settings = {
  collectPinnedTabs: false,
  collectScope: 'window',
  dedupeAcrossSessions: false,
  keepSessions: 50,
  autoOpenHistory: true,
  blockedDomains: [],
  autoCollectIdleDays: 0,
};

/** 存储 item（带版本号，迁移入口预留在这里） */
const settingsSync = storage.defineItem<Partial<Settings>>('sync:settings', { version: 1 });
const settingsLocal = storage.defineItem<Partial<Settings>>('local:settings', { version: 1 });

const clamp = (value: number, min: number, max: number, fallback: number): number =>
  Number.isFinite(value) ? Math.min(Math.max(Math.round(value), min), max) : fallback;

/** 把存储里读到的任意值收敛成合法设置 */
function normalizeSettings(value: Partial<Settings> | undefined): Settings {
  const source = value ?? {};
  const keepSessions = clamp(
    Number(source.keepSessions),
    KEEP_SESSIONS_RANGE.min,
    KEEP_SESSIONS_RANGE.max,
    DEFAULT_SETTINGS.keepSessions,
  );
  const autoCollectIdleDays = clamp(
    Number(source.autoCollectIdleDays),
    IDLE_DAYS_RANGE.min,
    IDLE_DAYS_RANGE.max,
    DEFAULT_SETTINGS.autoCollectIdleDays,
  );

  return {
    collectPinnedTabs: source.collectPinnedTabs === true,
    collectScope: source.collectScope === 'all' ? 'all' : 'window',
    dedupeAcrossSessions: source.dedupeAcrossSessions === true,
    keepSessions,
    autoOpenHistory: source.autoOpenHistory !== false,
    blockedDomains: Array.isArray(source.blockedDomains)
      ? [...new Set(source.blockedDomains.filter((domain) => typeof domain === 'string'))]
      : [],
    autoCollectIdleDays,
    ...(isLocale(source.locale) ? { locale: source.locale } : {}),
  };
}

async function readStoredValue(): Promise<Partial<Settings> | undefined> {
  try {
    const synced = await settingsSync.getValue();
    if (synced) return synced;
  } catch {
    // sync 在部分策略/环境下不可用，继续读 local
  }
  try {
    return (await settingsLocal.getValue()) ?? undefined;
  } catch {
    return undefined;
  }
}

async function writeStoredValue(settings: Settings): Promise<void> {
  try {
    await settingsSync.setValue(settings);
  } catch {
    // 忽略：local 一定写
  }
  await settingsLocal.setValue(settings);
}

/**
 * 监听设置变化（两个存储区都听，同一份值只回调一次）。
 * @returns 取消监听
 */
export function watchSettings(callback: (settings: Settings) => void): () => void {
  let last: string | undefined;

  const emit = (next: Partial<Settings> | null) => {
    const settings = normalizeSettings(next ?? undefined);
    const signature = JSON.stringify(settings);
    if (signature === last) return;
    last = signature;
    callback(settings);
  };

  const unwatchSync = settingsSync.watch(emit);
  const unwatchLocal = settingsLocal.watch(emit);

  return () => {
    unwatchSync();
    unwatchLocal();
  };
}

/** 读取设置（缺失字段回落到默认值，越界值收敛到合法区间） */
export async function getSettings(): Promise<Settings> {
  return normalizeSettings(await readStoredValue());
}

/** 局部更新设置，返回合并后的完整设置 */
export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = normalizeSettings({ ...(await getSettings()), ...patch });
  await writeStoredValue(next);
  return next;
}

/** 覆盖写入（供导入/测试用） */
export async function saveSettings(settings: Settings): Promise<Settings> {
  const next = normalizeSettings(settings);
  await writeStoredValue(next);
  return next;
}
