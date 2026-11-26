import { memo, useRef, type FocusEvent } from 'react';
import { X } from 'lucide-react';

type ToastProps = {
  message: string;
  /** 没有撤销动作时只显示一句话 */
  actionLabel?: string;
  dismissLabel: string;
  /** 提示区域的可见/可听名称（屏幕阅读器用来定位） */
  regionLabel: string;
  onAction?: () => void;
  onDismiss: () => void;
  /** 焦点进出提示区：倒计时暂停 / 继续 */
  onFocusEnter: () => void;
  onFocusLeave: () => void;
};

/**
 * 右下角撤销条（也可作为一条普通告知）。
 *
 * 外层是带名字的 `section`（landmark），里面是隐式 role=status 的 `<output>`：
 * 内容变化会被播报，用户也能主动导航到这个区域。
 * 暂停倒计时的监听挂在真正可聚焦的按钮上——焦点在提示条里时，
 * 「撤销」不该在键盘用户手上消失。
 */
export const Toast = memo(function Toast({
  message,
  actionLabel,
  dismissLabel,
  regionLabel,
  onAction,
  onDismiss,
  onFocusEnter,
  onFocusLeave,
}: ToastProps) {
  const regionRef = useRef<HTMLElement>(null);

  /** 只在焦点真正离开整个提示区时才继续倒计时 */
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget as Node | null;
    if (!regionRef.current?.contains(next)) onFocusLeave();
  };

  return (
    <section className="toast-region" aria-label={regionLabel} ref={regionRef}>
      <output className="toast">
        <span className="toast-message">{message}</span>
        {actionLabel && onAction ? (
          <button
            type="button"
            className="toast-action"
            onClick={onAction}
            onFocus={onFocusEnter}
            onBlur={handleBlur}
          >
            {actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          className="toast-close"
          aria-label={dismissLabel}
          onClick={onDismiss}
          onFocus={onFocusEnter}
          onBlur={handleBlur}
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </output>
    </section>
  );
});
