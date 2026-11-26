import { useCallback, useEffect, useRef, useState } from 'react';

export type UndoState = {
  message: string;
  run: () => Promise<void>;
};

/**
 * 撤销提示：安排一条 6 秒内可撤销的操作
 */
export function useUndo(timeout = 6000) {
  const [pending, setPending] = useState<UndoState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const clearTimer = useCallback(() => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  const scheduleUndo = useCallback(
    (message: string, run: () => Promise<void>) => {
      clearTimer();
      setPending({ message, run });
      timer.current = window.setTimeout(() => setPending(null), timeout);
    },
    [clearTimer, timeout],
  );

  const undo = useCallback(async () => {
    if (!pending) return;
    clearTimer();
    setPending(null);
    await pending.run();
  }, [clearTimer, pending]);

  const dismiss = useCallback(() => {
    clearTimer();
    setPending(null);
  }, [clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  return { pending, scheduleUndo, undo, dismiss };
}
