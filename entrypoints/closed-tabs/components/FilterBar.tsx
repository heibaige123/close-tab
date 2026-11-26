import { memo } from 'react';
import { Search, X } from 'lucide-react';

type FilterBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearLabel: string;
  /** 例如「12 of 30 sessions」 */
  summary: string;
  /** 没有筛选时只显示搜索框 */
  active: boolean;
};

/** 粘在顶部的筛选条：只过滤显示，不改数据 */
export const FilterBar = memo(function FilterBar({
  value,
  onChange,
  placeholder,
  clearLabel,
  summary,
  active,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      <Search size={14} strokeWidth={1.8} className="filter-icon" aria-hidden="true" />
      <input
        type="search"
        className="filter-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        spellCheck={false}
      />
      {active ? (
        <>
          <span className="filter-summary">{summary}</span>
          <button
            type="button"
            className="filter-clear"
            onClick={() => onChange('')}
            aria-label={clearLabel}
            title={clearLabel}
          >
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </>
      ) : null}
    </div>
  );
});
