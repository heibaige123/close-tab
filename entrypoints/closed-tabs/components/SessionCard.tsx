import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { favoriteKey, type ClosedTab, type HistorySession } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { groupTabsByDomain } from '@/utils/tabUtils';
import { formatTime } from '../utils/formatTime';
import { Button } from './Button';
import { ClosedTabItem } from './ClosedTabItem';

type SessionCardProps = {
  session: HistorySession;
  onDeleteSession: (sessionId: number | undefined) => void;
  onDeleteTab: (sessionId: number | undefined, tabUrl: string) => void;
  onToggleTabFavorite: (tab: ClosedTab) => void;
  onRenameSession: (sessionId: number | undefined, title: string) => void;
  /** 已收藏网址的归一化 key 集合 */
  favoriteKeys: Set<string>;
  showActions?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (sessionId: number | undefined) => void;
};

// 同一会话内可能出现重复 URL，因此 key 需要带上索引
/* oxlint-disable react/no-array-index-key */
/**
 * 单个会话卡片：还原、新窗口打开、删除、重命名、选择合并
 */
export const SessionCard = memo(function SessionCard({
  session,
  onDeleteSession,
  onDeleteTab,
  onToggleTabFavorite,
  onRenameSession,
  favoriteKeys,
  showActions = true,
  selectable = false,
  selected = false,
  onToggleSelect,
}: SessionCardProps) {
  const { t } = useI18n();
  const groupedTabs = groupTabsByDomain(session.tabs);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(session.title ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) inputRef.current?.select();
  }, [renaming]);

  const tabCount =
    session.tabs.length === 1
      ? t('session.tabCountOne')
      : t('session.tabCount', { count: session.tabs.length });

  const handleOpenAll = useCallback(() => {
    if (!session.tabs.length) return;
    session.tabs.forEach((tab) => {
      if (tab.url) browser.tabs.create({ url: tab.url });
    });
  }, [session.tabs]);

  const handleOpenInNewWindow = useCallback(() => {
    const urls = session.tabs.map((tab) => tab.url).filter(Boolean);
    if (!urls.length) return;
    browser.windows.create({ url: urls });
  }, [session.tabs]);

  const handleRemoveSession = useCallback(() => {
    onDeleteSession(session.id);
  }, [onDeleteSession, session.id]);

  const commitRename = useCallback(() => {
    setRenaming(false);
    onRenameSession(session.id, draft);
  }, [draft, onRenameSession, session.id]);

  return (
    <section className="card-shell" data-selected={selected}>
      <div className="session-head">
        {selectable ? (
          <input
            type="checkbox"
            className="session-check"
            checked={selected}
            aria-label={t('session.select')}
            onChange={() => onToggleSelect?.(session.id)}
          />
        ) : null}

        <div className="session-head-main">
          {renaming ? (
            <input
              ref={inputRef}
              className="session-rename-input"
              value={draft}
              placeholder={t('session.renamePlaceholder')}
              aria-label={t('session.renamePlaceholder')}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitRename}
              onKeyDown={(event) => {
                if (event.key === 'Enter') commitRename();
                if (event.key === 'Escape') {
                  setDraft(session.title ?? '');
                  setRenaming(false);
                }
              }}
            />
          ) : (
            <p className="session-name">{session.title || tabCount}</p>
          )}
          {session.title ? <span className="session-count">{tabCount}</span> : null}
        </div>

        <time className="session-time" dateTime={new Date(session.closedAt).toISOString()}>
          {formatTime(session.closedAt)}
        </time>

        <button
          type="button"
          className="session-icon-button"
          title={t('session.rename')}
          aria-label={t('session.rename')}
          onClick={() => setRenaming(true)}
        >
          <Pencil size={15} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>

      <div className="session-actions">
        <Button variant="primary" onClick={handleOpenAll}>
          <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
          {t('session.restoreAll')}
        </Button>
        <Button variant="ghost" onClick={handleOpenInNewWindow}>
          <ExternalLink size={14} strokeWidth={1.8} aria-hidden="true" />
          {t('session.restoreInNewWindow')}
        </Button>
        {showActions && (
          <Button variant="ghostDanger" className="session-delete" onClick={handleRemoveSession}>
            <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
            {t('session.deleteSession')}
          </Button>
        )}
      </div>

      <ul className="space-y-3">
        {groupedTabs.map((group) => (
          <li key={group.domain} className="group-shell">
            <div className="flex items-center gap-1.5 mb-1.5 text-ink-muted text-sm">
              <span className="font-semibold text-label text-ink break-all">{group.domain}</span>
              <span className="text-metric domain-count">{group.items.length}</span>
            </div>

            <ul className="space-y-1.5 pl-3.5 border-l border-line">
              {group.items.map((tab, index) => (
                <ClosedTabItem
                  key={`${tab.url}-${index}`}
                  tab={tab}
                  isFavorite={favoriteKeys.has(favoriteKey(tab.url))}
                  onToggleFavorite={() => onToggleTabFavorite(tab)}
                  onDelete={showActions ? () => onDeleteTab(session.id, tab.url) : undefined}
                />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
});
