import { memo, type ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

export const EmptyState = memo(function EmptyState({
  title,
  description,
  icon: EmptyIcon = Inbox,
  action,
}: EmptyStateProps) {
  return (
    <section className="empty-shell">
      <span className="empty-icon">
        <EmptyIcon size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="font-medium text-ink-muted text-sm">{title}</p>
      <p className="mt-1.5 text-ink-faint text-xs">{description}</p>
      {action ? <div className="empty-action">{action}</div> : null}
    </section>
  );
});
