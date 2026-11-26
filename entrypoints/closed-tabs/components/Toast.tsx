import { memo } from 'react';
import { X } from 'lucide-react';

type ToastProps = {
  message: string;
  actionLabel: string;
  dismissLabel: string;
  onAction: () => void;
  onDismiss: () => void;
};

/** 右下角撤销条 */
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
      <button type="button" className="toast-action" onClick={onAction}>
        {actionLabel}
      </button>
      <button type="button" className="toast-close" aria-label={dismissLabel} onClick={onDismiss}>
        <X size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </output>
  );
});
