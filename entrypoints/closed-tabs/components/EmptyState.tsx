import { memo, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: IconName;
  action?: ReactNode;
}

export const EmptyState = memo(function EmptyState({
  title,
  description,
  icon = 'inbox',
  action,
}: EmptyStateProps) {
  return (
    <section className="empty-shell">
      <span className="empty-icon">
        <Icon name={icon} size={22} />
      </span>
      <p className="font-medium text-ink-muted text-sm">{title}</p>
      <p className="mt-1.5 text-ink-faint text-xs">{description}</p>
      {action ? <div className="empty-action">{action}</div> : null}
    </section>
  );
});
