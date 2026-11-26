import { memo } from 'react';

type ToastProps = {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
};

/** 右下角撤销条 */
export const Toast = memo(function Toast({
  message,
  actionLabel,
  onAction,
  onDismiss,
}: ToastProps) {
  return (
    <output className="toast">
      <span className="toast-message">{message}</span>
      <button type="button" className="toast-action" onClick={onAction}>
        {actionLabel}
      </button>
      <button type="button" className="toast-close" aria-label="Close" onClick={onDismiss}>
        ×
      </button>
    </output>
  );
});
