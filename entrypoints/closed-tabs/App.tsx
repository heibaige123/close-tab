import { useCallback, useEffect, useMemo, useState } from 'react';
import { SearchX, Star } from 'lucide-react';
import type { ClosedTab } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { useSessionsData, type UndoAction } from './hooks/useSessionsData';
import { useUndo } from './hooks/useUndo';
import { VIEW_MESSAGES, type ViewMode } from './constants';
import { ClearAllButton } from './components/ClearAllButton';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { FilterBar } from './components/FilterBar';
import { ClosedTabItem } from './components/ClosedTabItem';
import { LoadingState } from './components/LoadingState';
import { PageHeader } from './components/PageHeader';
import { SessionCard } from './components/SessionCard';
import { SidebarNav } from './components/SidebarNav';
import { Toast } from './components/Toast';
import { describeDay, groupByDay } from './utils/dayGroups';
import { THEME } from './themes';

/** 数据少于一屏时不显示筛选条，避免为了三个会话先给一个搜索框 */
const FILTER_MIN_ITEMS = 3;

const matches = (value: string, needle: string): boolean => value.toLowerCase().includes(needle);

/**
 * 主应用：历史按日期分组、撤销删除、逐条网址收藏、粘性筛选
 */
export default function App() {
  const { t, locale } = useI18n();
  const {
    historyList,
    favoriteList,
    status,
    retry,
    deleteSession,
    deleteTab,
    clearAllSessions,
    toggleTabFavorite,
    unfavorite,
    clearAllFavorites,
  } = useSessionsData();
  const { pending, scheduleUndo, notify, undo, dismiss, pause, resume } = useUndo();

  const [view, setView] = useState<ViewMode>('history');
  const [query, setQuery] = useState('');

  const messages = VIEW_MESSAGES[view];
  const isHistory = view === 'history';
  const totalCount = isHistory ? historyList.length : favoriteList.length;
  const needle = query.trim().toLowerCase();

  const visibleSessions = useMemo(() => {
    if (!needle) return historyList;
    // 会话级筛选：任何一行命中就留下整组，还原语义因此不受筛选影响
    return historyList.filter((session) =>
      session.tabs.some((tab) => matches(tab.title, needle) || matches(tab.url, needle)),
    );
  }, [historyList, needle]);

  const visibleFavorites = useMemo(() => {
    if (!needle) return favoriteList;
    return favoriteList.filter((item) => matches(item.title, needle) || matches(item.url, needle));
  }, [favoriteList, needle]);

  const visibleCount = isHistory ? visibleSessions.length : visibleFavorites.length;
  const sessionGroups = useMemo(
    () => groupByDay(visibleSessions, (session) => session.closedAt),
    [visibleSessions],
  );
  const favoriteKeys = useMemo(() => new Set(favoriteList.map((item) => item.key)), [favoriteList]);

  const hasItems = totalCount > 0;
  const filtered = needle.length > 0;
  const noMatches = hasItems && filtered && visibleCount === 0;
  const showFilter = status === 'ready' && totalCount >= FILTER_MIN_ITEMS;
  const countLabel = (count: number) =>
    count === 1 ? t(messages.badgeOne) : t(messages.badge, { count });
  const summaryLabel = t('filter.summary', {
    visible: visibleCount,
    total: totalCount,
    unit: t(messages.unit),
  });
  const documentTitle = hasItems ? `${t('app.name')} · ${countLabel(totalCount)}` : t('app.name');

  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  const handleChangeView = useCallback((nextView: ViewMode) => {
    setView(nextView);
    setQuery('');
  }, []);

  /** 变更 → 返回撤销函数 → 挂 6 秒提示；写库失败时改为一句告知 */
  const runAction = useCallback(
    async (message: string, action: () => Promise<UndoAction | null>) => {
      try {
        const undoAction = await action();
        if (undoAction) scheduleUndo(message, undoAction);
      } catch {
        notify(t('history.actionFailed'));
      }
    },
    [notify, scheduleUndo, t],
  );

  const handleDeleteSession = useCallback(
    (sessionId: number | undefined) => {
      void runAction(t('history.deletedSession'), () => deleteSession(sessionId));
    },
    [deleteSession, runAction, t],
  );

  const handleDeleteTab = useCallback(
    (sessionId: number | undefined, tabUrl: string) => {
      void runAction(t('history.deletedTab'), () => deleteTab(sessionId, tabUrl));
    },
    [deleteTab, runAction, t],
  );

  const handleClearAll = useCallback(() => {
    void runAction(t('history.clearedAll'), clearAllSessions);
  }, [clearAllSessions, runAction, t]);

  const handleClearFavorites = useCallback(() => {
    void runAction(t('favorites.cleared'), clearAllFavorites);
  }, [clearAllFavorites, runAction, t]);

  const handleUnfavorite = useCallback(
    (url: string) => {
      void runAction(t('favorites.removed'), () => unfavorite(url));
    },
    [runAction, t, unfavorite],
  );

  /** 收藏加星不打扰；取消收藏才给撤销（它和删除一样是「拿走」） */
  const handleToggleTabFavorite = useCallback(
    (tab: ClosedTab) => {
      void (async () => {
        try {
          const result = await toggleTabFavorite(tab);
          if (result && !result.starred) scheduleUndo(t('favorites.removed'), result.undo);
        } catch {
          notify(t('history.actionFailed'));
        }
      })();
    },
    [notify, scheduleUndo, t, toggleTabFavorite],
  );

  const renderEmpty = () => {
    if (noMatches) {
      return (
        <EmptyState
          icon={SearchX}
          title={t('filter.emptyTitle')}
          description={t('filter.emptyDescription', { query: query.trim() })}
          action={
            <button type="button" className="session-btn mt-3" onClick={() => setQuery('')}>
              {t('filter.clear')}
            </button>
          }
        />
      );
    }
    return (
      <EmptyState
        icon={isHistory ? undefined : Star}
        title={t(messages.emptyTitle)}
        description={t(messages.emptyDescription)}
      />
    );
  };

  return (
    <div className="app-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <SidebarNav view={view} onChange={handleChangeView} />
      <div className="app-content">
        <main className={showFilter ? 'main-wrap has-filter' : 'main-wrap'}>
          <PageHeader
            title={t(messages.title)}
            subtitle={t(messages.subtitle)}
            actions={
              hasItems ? (
                <div className="page-actions">
                  <span className="badge">{countLabel(totalCount)}</span>
                  <ClearAllButton
                    label={isHistory ? t('history.clearAll') : t('favorites.clearAll')}
                    confirmLabel={t('history.clearAllConfirm')}
                    cancelLabel={t('common.cancel')}
                    onConfirm={isHistory ? handleClearAll : handleClearFavorites}
                  />
                </div>
              ) : null
            }
          />

          {showFilter ? (
            <FilterBar
              value={query}
              onChange={setQuery}
              placeholder={t('filter.placeholder')}
              clearLabel={t('filter.clear')}
              summary={summaryLabel}
              active={filtered}
            />
          ) : null}

          {status === 'loading' ? (
            <LoadingState label={t('state.loading')} />
          ) : status === 'error' ? (
            <ErrorState
              title={t('state.errorTitle')}
              description={t('state.errorDescription')}
              actionLabel={t('state.retry')}
              onAction={retry}
            />
          ) : !hasItems || noMatches ? (
            renderEmpty()
          ) : isHistory ? (
            <div className="day-groups">
              {sessionGroups.map((group, index) => (
                <section
                  key={group.key}
                  className="day-group"
                  style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                >
                  <h2 className="day-divider">
                    <span>{describeDay(group.key, t, locale)}</span>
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
                        needle={needle}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="card-shell day-group">
              <ul className="space-y-1.5">
                {visibleFavorites.map((item) => (
                  <ClosedTabItem
                    key={item.key}
                    tab={{ url: item.url, title: item.title }}
                    onDelete={() => handleUnfavorite(item.url)}
                    removeLabel={t('favorite.remove')}
                  />
                ))}
              </ul>
            </div>
          )}

          <p className="theme-footer-tip">{t(THEME.footerTipKey)}</p>
        </main>
      </div>

      {pending ? (
        <Toast
          message={pending.message}
          actionLabel={pending.run ? t('history.undo') : undefined}
          dismissLabel={t('common.dismiss')}
          regionLabel={t('common.notifications')}
          onAction={pending.run ? () => void undo() : undefined}
          onDismiss={dismiss}
          onFocusEnter={pause}
          onFocusLeave={resume}
        />
      ) : null}
    </div>
  );
}
