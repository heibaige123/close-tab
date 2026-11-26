import { useCallback, useEffect, useMemo, useState } from 'react';
import type { HistorySession } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { getTabDomain } from '@/utils/url';
import { useSessionsData } from './hooks/useSessionsData';
import { useUndo } from './hooks/useUndo';
import { VIEW_MESSAGES, type ViewMode } from './constants';
import { EmptyState } from './components/EmptyState';
import { PageHeader } from './components/PageHeader';
import { SessionCard } from './components/SessionCard';
import { SessionSearch } from './components/SessionSearch';
import { SidebarNav } from './components/SidebarNav';
import { Toast } from './components/Toast';
import { Button } from './components/Button';
import { Icon } from './components/Icon';
import { describeDay, groupSessionsByDay } from './utils/dayGroups';
import { THEME } from './themes';

const MAX_DOMAIN_CHIPS = 8;

const matchesQuery = (session: HistorySession, query: string): boolean => {
  if (!query) return true;
  return (
    (session.title ?? '').toLowerCase().includes(query) ||
    session.tabs.some(
      (tab) => tab.title.toLowerCase().includes(query) || tab.url.toLowerCase().includes(query),
    )
  );
};

const containsDomain = (session: HistorySession, domain: string): boolean =>
  session.tabs.some((tab) => getTabDomain(tab.url) === domain);

/** 出现次数最多的前 N 个域名，用于筛选 chips */
const topDomains = (sessions: HistorySession[]): string[] => {
  const counts = new Map<string, number>();
  for (const session of sessions) {
    for (const tab of session.tabs) {
      const domain = getTabDomain(tab.url);
      if (!domain) continue;
      counts.set(domain, (counts.get(domain) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, MAX_DOMAIN_CHIPS)
    .map(([domain]) => domain);
};

/**
 * 主应用：搜索、按日期分组、多选合并、撤销删除
 */
export default function App() {
  const { t, locale } = useI18n();
  const {
    historyList,
    favoriteList,
    deleteSession,
    deleteTab,
    clearAllSessions,
    toggleFavorite,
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
  const sourceList = view === 'history' ? historyList : favoriteList;

  useEffect(() => {
    document.title = t('app.name');
  }, [t]);

  const searchedSessions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sourceList.filter((session) => matchesQuery(session, needle));
  }, [sourceList, query]);

  const domains = useMemo(() => topDomains(searchedSessions), [searchedSessions]);

  const visibleSessions = useMemo(() => {
    if (!domainFilter) return searchedSessions;
    return searchedSessions.filter((session) => containsDomain(session, domainFilter));
  }, [searchedSessions, domainFilter]);

  const groups = useMemo(() => groupSessionsByDay(visibleSessions), [visibleSessions]);
  const hasSessions = sourceList.length > 0;
  const hasVisible = visibleSessions.length > 0;
  const subtitle = hasSessions ? t(messages.subtitle) : t(messages.emptyDescription);

  const selectedCount = selectedIds.length;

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

  const handleMergeSelected = useCallback(async () => {
    if (selectedCount < 2) return;
    const snapshot = takeSnapshot();
    const table = view === 'history' ? 'history' : 'favorites';
    const mergedId = await mergeSelected(table, selectedIds);
    if (mergedId === undefined) return;

    setSelectMode(false);
    setSelectedIds([]);
    scheduleUndo(t('history.merged', { count: selectedCount }), () => restoreSnapshot(snapshot));
  }, [
    mergeSelected,
    restoreSnapshot,
    scheduleUndo,
    selectedCount,
    selectedIds,
    takeSnapshot,
    t,
    view,
  ]);

  const toggleSelectMode = useCallback(() => {
    setSelectMode((current) => !current);
    setSelectedIds([]);
  }, []);

  return (
    <div className="app-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <SidebarNav view={view} count={sourceList.length} onChange={handleChangeView} />
      <div className="app-content">
        <main className="main-wrap">
          <PageHeader
            title={t(messages.title)}
            subtitle={subtitle}
            actions={
              hasSessions ? (
                <div className="flex items-center gap-2">
                  <span className="badge">
                    {sourceList.length === 1
                      ? t('history.badgeOne')
                      : t('history.badge', { count: sourceList.length })}
                  </span>
                  <Button variant="secondary" onClick={toggleSelectMode}>
                    {selectMode ? t('history.cancel') : t('history.select')}
                  </Button>
                  {view === 'history' ? (
                    <Button variant="danger" onClick={handleClearAll}>
                      {t('history.clearAll')}
                    </Button>
                  ) : null}
                </div>
              ) : null
            }
          />

          {hasSessions ? (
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

              {selectMode && selectedCount >= 2 ? (
                <div className="merge-bar">
                  <span className="merge-count">
                    {t('history.badge', { count: selectedCount })}
                  </span>
                  <Button variant="primary" onClick={handleMergeSelected}>
                    <Icon name="layers" size={14} />
                    {t('history.mergeSelected', { count: selectedCount })}
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {hasVisible ? (
            <div className="day-groups">
              {groups.map((group, index) => (
                <section
                  key={group.key}
                  className="day-group"
                  style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                >
                  <h2 className="day-divider">
                    <span>{describeDay(group.key, t, locale)}</span>
                    <span className="day-count">
                      {group.sessions.length === 1
                        ? t('history.badgeOne')
                        : t('history.badge', { count: group.sessions.length })}
                    </span>
                  </h2>
                  <div className="space-y-4">
                    {group.sessions.map((session) => (
                      <SessionCard
                        key={session.id ?? session.closedAt}
                        session={session}
                        onDeleteSession={handleDeleteSession}
                        onDeleteTab={handleDeleteTab}
                        onToggleFavorite={toggleFavorite}
                        onRenameSession={renameSession}
                        isFavorite={view === 'favorites'}
                        showActions={view === 'history'}
                        selectable={selectMode}
                        selected={session.id !== undefined && selectedIds.includes(session.id)}
                        onToggleSelect={handleToggleSelect}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : hasSessions ? (
            <EmptyState
              icon="search"
              title={t('history.noResults')}
              description={t('history.noResultsHint')}
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('');
                    setDomainFilter(null);
                  }}
                >
                  {t('history.clearFilters')}
                </Button>
              }
            />
          ) : (
            <EmptyState title={t(messages.emptyTitle)} description={t(messages.emptyDescription)} />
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
