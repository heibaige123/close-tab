import { memo } from 'react';

type SessionSearchProps = {
  query: string;
  onQueryChange: (value: string) => void;
  domains: string[];
  activeDomain: string | null;
  onDomainChange: (domain: string | null) => void;
  labels: { placeholder: string; allSites: string; clear: string };
};

export const SessionSearch = memo(function SessionSearch({
  query,
  onQueryChange,
  domains,
  activeDomain,
  onDomainChange,
  labels,
}: SessionSearchProps) {
  return (
    <div className="session-search">
      <div className="search-field">
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          className="search-input"
        />
        {query ? (
          <button
            type="button"
            className="search-clear"
            aria-label={labels.clear}
            onClick={() => onQueryChange('')}
          >
            ×
          </button>
        ) : null}
      </div>

      {domains.length > 1 ? (
        <fieldset className="domain-chips">
          <legend className="sr-only">{labels.allSites}</legend>
          <button
            type="button"
            className="chip"
            data-active={activeDomain === null}
            onClick={() => onDomainChange(null)}
          >
            {labels.allSites}
          </button>
          {domains.map((domain) => (
            <button
              key={domain}
              type="button"
              className="chip"
              data-active={activeDomain === domain}
              onClick={() => onDomainChange(activeDomain === domain ? null : domain)}
            >
              {domain}
            </button>
          ))}
        </fieldset>
      ) : null}
    </div>
  );
});
