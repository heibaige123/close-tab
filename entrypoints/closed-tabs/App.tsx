import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, Star } from 'lucide-react';
import type { ClosedTab, FavoriteTab, HistorySession } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { getTabDomain } from '@/utils/url';
import { useSessionsData } from './hooks/useSessionsData';
import { useUndo } from './hooks/useUndo';
import { VIEW_MESSAGES, type ViewMode } from './constants';
import { EmptyState } from './components/EmptyState';
import { FavoriteTabList } from './components/FavoriteTabList';
import { PageHeader } from './components/PageHeader';
import { SessionCard } from './components/SessionCard';
import { SessionSearch } from './components/SessionSearch';
import { SidebarNav } from './components/SidebarNav';
import { Toast } from './components/Toast';
import { Button } from './components/Button';
import { describeDay, groupByDay } from './utils/dayGroups';
import { THEME } from './themes';

const MAX_DOMAIN_CHIPS = 8;

const matchesSession = (session: HistorySession, query: string): boolean => {
  if (!query) return true;
  return (
    (session.title ?? '').toLowerCase().includes(query) ||
    session.tabs.some(
      (tab) => tab.title.toLowerCase().includes(query) || tab.url.toLowerCase().includes(query),
    )
  );
};

const matchesFavorite = (item: FavoriteTab, query: string): boolean =>
  !query || item.title.toLowerCase().includes(query) || item.url.toLowerCase().includes(query);

const containsDomain = (urls: string[], domain: string): boolean =>
  urls.some((url) => getTabDomain(url) === domain);

/** 出现次数最多的前 N 个域名，用于筛选 chips */
const topDomains = (urls: string[]): string[] => {
  const counts = new Map<string, number>();
  for (const url of urls) {
    const domain = getTabDomain(url);
    if (!domain) continue;
    counts.set(domain, (counts.get(domain) ?? 0) + 1);
  }
  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, MAX_DOMAIN_CHIPS)
    .map(([domain]) => domain);
};

/**
 * 主应用：搜索、按日期分组、多选合并、撤销删除、逐条网址收藏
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
    renameSession,
    mergeSelected,
    takeSnapshot,
    restoreSnapshot,
  } = useSessionsData();
  const { pending, scheduleUndo, undo, dismiss } = useUndo();

  const [view, setView] = useState<ViewMode>('history');
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const messages = VIEW_MESSAGES[view];
  const isHistory = view === 'history';
  const activeCount = isHistory ? historyList.length : favoriteList.length;

  useEffect(() => {
    document.title = t('app.name');
  }, [t]);

  const needle = query.trim().toLowerCase();

  const visibleSessions = useMemo(() => {
    const matched = historyList.filter((session) => matchesSession(session, needle));
    return domainFilter
      ? matched.filter((session) =>
          containsDomain(
            session.tabs.map((tab) => tab.url),
            domainFilter,
          ),
        )
      : matched;
  }, [domainFilter, historyList, needle]);

  const visibleFavorites = useMemo(() => {
    const matched = favoriteList.filter((item) => matchesFavorite(item, needle));
    return domainFilter
      ? matched.filter((item) => getTabDomain(item.url) === domainFilter)
      : matched;
  }, [domainFilter, favoriteList, needle]);

  const domains = useMemo(
    () =>
      topDomains(
        isHistory
          ? visibleSessions.flatMap((session) => session.tabs.map((tab) => tab.url))
          : visibleFavorites.map((item) => item.url),
      ),
    [isHistory, visibleFavorites, visibleSessions],
  );

  const sessionGroups = useMemo(
    () => groupByDay(visibleSessions, (session) => session.closedAt),
    [visibleSessions],
  );
  const favoriteGroups = useMemo(
    () => groupByDay(visibleFavorites, (item) => item.favoritedAt),
    [visibleFavorites],
  );

  const favoriteKeys = useMemo(() => new Set(favoriteList.map((item) => item.key)), [favoriteList]);

  const hasItems = activeCount > 0;
  const hasVisible = isHistory ? visibleSessions.length > 0 : visibleFavorites.length > 0;
  const subtitle = hasItems ? t(messages.subtitle) : t(messages.emptyDescription);
  const countLabel = (count: number) =>
    count === 1 ? t(messages.badgeOne) : t(messages.badge, { count });

  const selectedCount = selectedIds.length;

  const clearFilters = useCallback(() => {
    setQuery('');
    setDomainFilter(null);
  }, []);

  const handleChangeView = useCallback((nextView: ViewMode) => {
    setView(nextView);
    setSelectMode(false);
    setSelectedIds([]);
    setDomainFilter(null);
    setQuery('');
  }, []);

  const handleToggleSelect = useCallback((sessionId: number | undefined) => {
    if (sessionId === undefined) return;
    setSelectedIds((current) =>
      current.includes(sessionId)
        ? current.filter((id) => id !== sessionId)
        : [...current, sessionId],
    );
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

  const handleToggleTabFavorite = useCallback(
    (tab: ClosedTab) => {
      void toggleTabFavorite(tab);
    },
    [toggleTabFavorite],
  );

  const handleMergeSelected = useCallback(async () => {
    if (selectedCount < 2) return;
    const snapshot = takeSnapshot();
    const mergedId = await mergeSelected(selectedIds);
    if (mergedId === undefined) return;

    setSelectMode(false);
    setSelectedIds([]);
    scheduleUndo(t('history.merged', { count: selectedCount }), () => restoreSnapshot(snapshot));
  }, [mergeSelected, restoreSnapshot, scheduleUndo, selectedCount, selectedIds, takeSnapshot, t]);

  const toggleSelectMode = useCallback(() => {
    setSelectMode((current) => !current);
    setSelectedIds([]);
  }, []);

  return (
    <div className="app-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <SidebarNav view={view} count={activeCount} onChange={handleChangeView} />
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
                    <>
                      <Button variant="secondary" onClick={toggleSelectMode}>
                        {selectMode ? t('history.cancel') : t('history.select')}
                      </Button>
                      <Button variant="danger" onClick={handleClearAll}>
                        {t('history.clearAll')}
                      </Button>
                    </>
                  ) : null}
                </div>
              ) : null
            }
          />

          {hasItems ? (
            <div className="history-toolbar">
              <SessionSearch
                query={query}
                onQueryChange={setQuery}
                domains={domains}
                activeDomain={domainFilter}
                onDomainChange={setDomainFilter}
                labels={{
                  placeholder: t('history.searchPlaceholder'),
                  allSites: t('history.searchAllSites'),
                  clear: t('history.cancel'),
                }}
              />

              {isHistory && selectMode && selectedCount >= 2 ? (
                <div className="merge-bar">
                  <span className="merge-count">
                    {t('history.badge', { count: selectedCount })}
                  </span>
                  <Button variant="primary" onClick={handleMergeSelected}>
                    <Layers size={14} strokeWidth={1.8} aria-hidden="true" />
                    {t('history.mergeSelected', { count: selectedCount })}
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {hasVisible ? (
            <div className="day-groups">
              {isHistory
                ? sessionGroups.map((group, index) => (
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
                            onRenameSession={renameSession}
                            favoriteKeys={favoriteKeys}
                            selectable={selectMode}
                            selected={session.id !== undefined && selectedIds.includes(session.id)}
                            onToggleSelect={handleToggleSelect}
                          />
                        ))}
                      </div>
                    </section>
                  ))
                : favoriteGroups.map((group, index) => (
                    <section
                      key={group.key}
                      className="day-group"
                      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                    >
                      <h2 className="day-divider">
                        <span>{describeDay(group.key, t, locale)}</span>
                        <span className="day-count">{countLabel(group.items.length)}</span>
                      </h2>
                      <div className="card-shell">
                        <FavoriteTabList
                          items={group.items}
                          onRemove={(url) => void unfavorite(url)}
                        />
                      </div>
                    </section>
                  ))}
            </div>
          ) : hasItems ? (
            <EmptyState
              icon={isHistory ? undefined : Star}
              title={t('history.noResults')}
              description={t('history.noResultsHint')}
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  {t('history.clearFilters')}
                </Button>
              }
            />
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
