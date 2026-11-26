import { COLLECT_TABS_MESSAGE, type CollectTabsMessage } from '@/utils/messages';
import { collectOpenTabs } from '@/utils/tabCollection';

/**
 * 后台：只负责执行收纳（popup 关闭后仍需继续跑完，所以放在 background）
 */
export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if ((message as CollectTabsMessage | undefined)?.type !== COLLECT_TABS_MESSAGE) return;

    collectOpenTabs()
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error: unknown) => sendResponse({ ok: false, error: String(error) }));

    // 保持消息端口开启，等待异步结果
    return true;
  });
});
