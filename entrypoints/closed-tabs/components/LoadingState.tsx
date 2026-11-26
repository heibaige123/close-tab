import { memo } from 'react';

/** 读取中的骨架：保持页面结构，不喊「空」 */
export const LoadingState = memo(function LoadingState({ label }: { label: string }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-live="polite" aria-label={label}>
      {[0, 1].map((index) => (
        <section key={index} className="card-shell skeleton-card" aria-hidden="true">
          <div className="skeleton-bar skeleton-bar--head" />
          <div className="skeleton-bar skeleton-bar--row" />
          <div className="skeleton-bar skeleton-bar--row" />
          <div className="skeleton-bar skeleton-bar--row skeleton-bar--short" />
        </section>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
});
