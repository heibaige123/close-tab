import { useCallback, useEffect, useRef, useState } from 'react';

type NoticeState = {
  message: string;
  /** 没有撤销动作时就是一条过期自动消失的提示 */
  run?: () => Promise<void>;
};

/**
 * 底部提示条：6 秒内可撤销，或者只是一句会被收起的告知
 */
export function useUndo(timeout = 6000) {
  const [pending, setPending] = useState<NoticeState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const clearTimer = useCallback(() => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  const show = useCallback(
    (notice: NoticeState) => {
      clearTimer();
      setPending(notice);
      timer.current = window.setTimeout(() => setPending(null), timeout);
    },
    [clearTimer, timeout],
  );

  const scheduleUndo = useCallback(
    (message: string, run: () => Promise<void>) => show({ message, run }),
    [show],
  );

  /** 只有一句话，没有可撤销的动作（写入失败这类） */
  const notify = useCallback((message: string) => show({ message }), [show]);

  const undo = useCallback(async () => {
    if (!pending?.run) return;
    const { run } = pending;
    clearTimer();
    setPending(null);
    await run();
  }, [clearTimer, pending]);

  const dismiss = useCallback(() => {
    clearTimer();
    setPending(null);
  }, [clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  return { pending, scheduleUndo, notify, undo, dismiss };
}
