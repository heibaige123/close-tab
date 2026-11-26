import { memo } from 'react';
import { X } from 'lucide-react';

type ToastProps = {
  message: string;
  /** 没有撤销动作时只显示一句话 */
  actionLabel?: string;
  dismissLabel: string;
  onAction?: () => void;
  onDismiss: () => void;
};

/** 右下角撤销条（也可作为一条普通告知） */
export const Toast = memo(function Toast({
  message,
  actionLabel,
  dismissLabel,
  onAction,
  onDismiss,
}: ToastProps) {
  return (
    <output className="toast">
      <span className="toast-message">{message}</span>
      {actionLabel && onAction ? (
        <button type="button" className="toast-action" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
      <button type="button" className="toast-close" aria-label={dismissLabel} onClick={onDismiss}>
        <X size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </output>
  );
});
