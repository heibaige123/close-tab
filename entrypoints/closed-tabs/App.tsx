import { useCallback, useEffect, useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import type { ClosedTab } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { useSessionsData } from './hooks/useSessionsData';
import { useUndo } from './hooks/useUndo';
import { VIEW_MESSAGES, type ViewMode } from './constants';
import { EmptyState } from './components/EmptyState';
import { ClosedTabItem } from './components/ClosedTabItem';
import { PageHeader } from './components/PageHeader';
import { SessionCard } from './components/SessionCard';
import { SidebarNav } from './components/SidebarNav';
import { Toast } from './components/Toast';
import { describeDay, groupByDay } from './utils/dayGroups';
import { THEME } from './themes';

/**
 * 主应用：历史按日期分组、撤销删除、逐条网址收藏
 */
export default function App() {
  const { t, locale } = useI18n();
  const {
    historyList,
    favoriteList,
    deleteSession,
    deleteTab,
    clearAllSessions,
    toggleTabFavorite,
    unfavorite,
    clearAllFavorites,
    takeSnapshot,
    restoreSnapshot,
  } = useSessionsData();
  const { pending, scheduleUndo, undo, dismiss } = useUndo();

  const [view, setView] = useState<ViewMode>('history');

  const messages = VIEW_MESSAGES[view];
  const isHistory = view === 'history';
  const activeCount = isHistory ? historyList.length : favoriteList.length;

  useEffect(() => {
    document.title = t('app.name');
  }, [t]);

  const sessionGroups = useMemo(
    () => groupByDay(historyList, (session) => session.closedAt),
    [historyList],
  );

  const favoriteKeys = useMemo(() => new Set(favoriteList.map((item) => item.key)), [favoriteList]);

  const hasItems = activeCount > 0;
  const subtitle = hasItems ? t(messages.subtitle) : t(messages.emptyDescription);
  const countLabel = (count: number) =>
    count === 1 ? t(messages.badgeOne) : t(messages.badge, { count });

  const handleChangeView = useCallback((nextView: ViewMode) => {
    setView(nextView);
  }, []);

  const runWithUndo = useCallback(
    async (message: string, action: () => Promise<void>) => {
      const snapshot = takeSnapshot();
      await action();
      scheduleUndo(message, () => restoreSnapshot(snapshot));
    },
    [takeSnapshot, restoreSnapshot, scheduleUndo],
  );

  const handleDeleteSession = useCallback(
    (sessionId: number | undefined) => {
      void runWithUndo(t('history.deletedSession'), () => deleteSession(sessionId));
    },
    [deleteSession, runWithUndo, t],
  );

  const handleDeleteTab = useCallback(
    (sessionId: number | undefined, tabUrl: string) => {
      void runWithUndo(t('history.deletedTab'), () => deleteTab(sessionId, tabUrl));
    },
    [deleteTab, runWithUndo, t],
  );

  const handleClearAll = useCallback(() => {
    void runWithUndo(t('history.clearedAll'), clearAllSessions);
  }, [clearAllSessions, runWithUndo, t]);

  const handleClearFavorites = useCallback(() => {
    void runWithUndo(t('favorites.cleared'), clearAllFavorites);
  }, [clearAllFavorites, runWithUndo, t]);

  const handleUnfavorite = useCallback(
    (url: string) => {
      void runWithUndo(t('favorites.removed'), () => unfavorite(url));
    },
    [runWithUndo, t, unfavorite],
  );

  const handleToggleTabFavorite = useCallback(
    (tab: ClosedTab) => {
      void toggleTabFavorite(tab);
    },
    [toggleTabFavorite],
  );

  return (
    <div className="app-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <SidebarNav view={view} onChange={handleChangeView} />
      <div className="app-content">
        <main className="main-wrap">
          <PageHeader
            title={t(messages.title)}
            subtitle={subtitle}
            actions={
              hasItems ? (
                <div className="flex items-center gap-2">
                  <span className="badge">{countLabel(activeCount)}</span>
                  {isHistory ? (
                    <button type="button" className="btn-danger" onClick={handleClearAll}>
                      {t('history.clearAll')}
                    </button>
                  ) : (
                    <button type="button" className="btn-danger" onClick={handleClearFavorites}>
                      {t('favorites.clearAll')}
                    </button>
                  )}
                </div>
              ) : null
            }
          />

          {hasItems ? (
            isHistory ? (
              <div className="day-groups">
                {sessionGroups.map((group, index) => (
                  <section
                    key={group.key}
                    className="day-group"
                    style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                  >
                    <h2 className="day-divider">
                      <span>{describeDay(group.key, t, locale)}</span>
                      <span className="day-count">{countLabel(group.items.length)}</span>
                    </h2>
                    <div className="space-y-4">
                      {group.items.map((session) => (
                        <SessionCard
                          key={session.id ?? session.closedAt}
                          session={session}
                          onDeleteSession={handleDeleteSession}
                          onDeleteTab={handleDeleteTab}
                          onToggleTabFavorite={handleToggleTabFavorite}
                          favoriteKeys={favoriteKeys}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="card-shell day-group">
                <ul className="space-y-1.5">
                  {favoriteList.map((item) => (
                    <ClosedTabItem
                      key={item.key}
                      tab={{ url: item.url, title: item.title }}
                      onDelete={() => handleUnfavorite(item.url)}
                      removeLabel={t('favorite.remove')}
                    />
                  ))}
                </ul>
              </div>
            )
          ) : (
            <EmptyState
              icon={isHistory ? undefined : Star}
              title={t(messages.emptyTitle)}
              description={t(messages.emptyDescription)}
            />
          )}

          <p className="theme-footer-tip">{t(THEME.footerTipKey)}</p>
        </main>
      </div>

      {pending ? (
        <Toast
          message={pending.message}
          actionLabel={t('history.undo')}
          dismissLabel={t('common.dismiss')}
          onAction={() => void undo()}
          onDismiss={dismiss}
        />
      ) : null}
    </div>
  );
}
