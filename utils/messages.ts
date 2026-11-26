/**
 * popup ⇄ background 的消息协议
 */

export const COLLECT_TABS_MESSAGE = 'collect-tabs' as const;

export type CollectTabsMessage = {
  type: typeof COLLECT_TABS_MESSAGE;
};

export type CollectTabsResult = {
  /** 已收纳（记录并关闭）的标签页数量 */
  collected: number;
  /** 因为是固定页而被跳过的数量 */
  skippedPinned: number;
};

export type CollectTabsResponse = ({ ok: true } & CollectTabsResult) | { ok: false; error: string };
