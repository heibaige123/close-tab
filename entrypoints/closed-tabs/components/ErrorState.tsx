import { memo } from 'react';
import { TriangleAlert } from 'lucide-react';

type ErrorStateProps = {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
};

/** 读取失败：说清发生了什么、数据还在、下一步怎么恢复 */
export const ErrorState = memo(function ErrorState({
  title,
  description,
  actionLabel,
  onAction,
}: ErrorStateProps) {
  return (
    <section className="empty-shell empty-shell--error" role="alert">
      <span className="empty-icon empty-icon--error">
        <TriangleAlert size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="font-medium text-ink-muted text-sm">{title}</p>
      <p className="mt-1.5 text-ink-faint text-xs">{description}</p>
      <button type="button" className="session-btn mt-3" onClick={onAction}>
        {actionLabel}
      </button>
    </section>
  );
});
