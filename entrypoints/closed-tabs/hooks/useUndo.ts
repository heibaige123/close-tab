import { useCallback, useEffect, useRef, useState } from 'react';

type NoticeState = {
  message: string;
  /** 没有撤销动作时就是一条过期自动消失的提示 */
  run?: () => Promise<void>;
};

/**
 * 底部提示条：6 秒内可撤销，或者只是一句会被收起的告知。
 *
 * 倒计时可暂停：键盘用户把焦点移到「撤销」上时，提示条不该在他手上消失。
 */
export function useUndo(timeout = 6000) {
  const [pending, setPending] = useState<NoticeState | null>(null);
  const timer = useRef<number | undefined>(undefined);
  /** 到期时间戳，用于算暂停时的剩余时间 */
  const deadline = useRef<number>(0);
  const remaining = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  const schedule = useCallback((ms: number) => {
    remaining.current = ms;
    deadline.current = Date.now() + ms;
    timer.current = window.setTimeout(() => setPending(null), ms);
  }, []);

  const show = useCallback(
    (notice: NoticeState) => {
      clearTimer();
      setPending(notice);
      schedule(timeout);
    },
    [clearTimer, schedule, timeout],
  );

  const scheduleUndo = useCallback(
    (message: string, run: () => Promise<void>) => show({ message, run }),
    [show],
  );

  /** 只有一句话，没有可撤销的动作（写入失败这类） */
  const notify = useCallback((message: string) => show({ message }), [show]);

  /** 焦点进入提示条：停表，保留剩余时间 */
  const pause = useCallback(() => {
    if (timer.current === undefined) return;
    clearTimer();
    remaining.current = Math.max(1200, deadline.current - Date.now());
  }, [clearTimer]);

  /** 焦点离开提示条：接着把剩下的时间走完 */
  const resume = useCallback(() => {
    if (timer.current !== undefined || remaining.current <= 0) return;
    schedule(remaining.current);
  }, [schedule]);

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

  return { pending, scheduleUndo, notify, undo, dismiss, pause, resume };
}
