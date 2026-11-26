import { memo, useCallback } from 'react';
import { ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import { favoriteKey, type ClosedTab, type HistorySession } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { groupTabsByDomain } from '@/utils/tabUtils';
import { formatTime } from '../utils/formatTime';
import { ClosedTabItem } from './ClosedTabItem';

type SessionCardProps = {
  session: HistorySession;
  onDeleteSession: (sessionId: number | undefined) => void;
  onDeleteTab: (sessionId: number | undefined, tabUrl: string) => void;
  onToggleTabFavorite: (tab: ClosedTab) => void;
  /** 已收藏网址的归一化 key 集合 */
  favoriteKeys: Set<string>;
  showActions?: boolean;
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
  favoriteKeys,
  showActions = true,
}: SessionCardProps) {
  const { t } = useI18n();
  const groupedTabs = groupTabsByDomain(session.tabs);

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

  return (
    <section className="card-shell">
      <div className="session-head">
        <div className="session-head-main">
          <p className="session-name">{tabCount}</p>
        </div>

        <time className="session-time" dateTime={new Date(session.closedAt).toISOString()}>
          {formatTime(session.closedAt)}
        </time>
      </div>

      <div className="session-actions">
        <button type="button" className="session-btn session-btn-accent" onClick={handleOpenAll}>
          <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
          {t('session.restoreAll')}
        </button>
        <button type="button" className="session-btn" onClick={handleOpenInNewWindow}>
          <ExternalLink size={14} strokeWidth={1.8} aria-hidden="true" />
          {t('session.restoreInNewWindow')}
        </button>
        {showActions && (
          <button
            type="button"
            className="session-btn session-btn-danger session-delete"
            onClick={handleRemoveSession}
          >
            <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
            {t('session.deleteSession')}
          </button>
        )}
      </div>

      <ul className="space-y-3">
        {groupedTabs.map((group) => (
          <li key={group.domain} className="group-shell">
            <div className="flex items-center gap-1.5 mb-1.5 text-ink-muted text-sm">
              <span className="font-semibold text-label text-ink break-all">{group.domain}</span>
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
