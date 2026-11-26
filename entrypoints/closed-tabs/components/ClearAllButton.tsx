import { memo, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

type ClearAllButtonProps = {
  /** 平时的按钮文案：清空历史 / 清空收藏 */
  label: string;
  /** 第一次点击后的确认文案：清空全部会话？ */
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
};

/**
 * 危险操作的两次点击：第一次变成「确认」，第二次才真的执行。
 * 5 秒无操作或点取消就回到原样——不用弹窗，也不打断。
 */
export const ClearAllButton = memo(function ClearAllButton({
  label,
  confirmLabel,
  cancelLabel,
  onConfirm,
}: ClearAllButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 5000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  if (!armed) {
    return (
      <button type="button" className="btn-quiet-danger" onClick={() => setArmed(true)}>
        <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
        {label}
      </button>
    );
  }

  return (
    <span className="confirm-row">
      <button
        type="button"
        className="btn-danger"
        onClick={() => {
          setArmed(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="btn-cancel" onClick={() => setArmed(false)}>
        {cancelLabel}
      </button>
    </span>
  );
});
