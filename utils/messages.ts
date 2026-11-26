import type { CollectScope } from './settings';

/**
 * popup / 管理页 ⇄ background 的消息协议
 */

export const COLLECT_TABS_MESSAGE = 'collect-tabs' as const;
export const MERGE_DUPLICATES_MESSAGE = 'merge-duplicates' as const;

export type CollectTabsResult = {
  /** 已收纳（记录并关闭）的标签页数量 */
  collected: number;
  /** 因为是固定页而被跳过的数量 */
  skippedPinned: number;
  /** 因为命中屏蔽域名而被跳过的数量 */
  skippedBlocked: number;
};

export type CollectTabsMessage = {
  type: typeof COLLECT_TABS_MESSAGE;
  /** 覆盖设置里的收纳范围 */
  scope?: CollectScope;
  /** scope 为 window 时的目标窗口 */
  windowId?: number;
  /** 只收纳这些标签页 */
  tabIds?: number[];
  /** 覆盖设置里的「收纳后打开管理页」 */
  openHistory?: boolean;
};

export type MergeDuplicatesMessage = {
  type: typeof MERGE_DUPLICATES_MESSAGE;
  /** 只处理这个窗口；缺省则由 background 取发送方或当前窗口 */
  windowId?: number;
};

export type ExtensionMessage = CollectTabsMessage | MergeDuplicatesMessage;

export type CollectTabsResponse = ({ ok: true } & CollectTabsResult) | { ok: false; error: string };

export type MergeDuplicatesResponse = { ok: true; closed: number } | { ok: false; error: string };
