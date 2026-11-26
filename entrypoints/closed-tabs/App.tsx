import { useCallback, useEffect, useState } from 'react';
import { useSessionsData } from './hooks/useSessionsData';
import { VIEW_MESSAGES, type ViewMode } from './constants';
import { EmptyState } from './components/EmptyState';
import { PageHeader } from './components/PageHeader';
import { SessionCard } from './components/SessionCard';
import { SidebarNav } from './components/SidebarNav';
import { Button } from './components/Button';
import { useI18n } from '@/i18n/useI18n';
import { THEME } from './themes';

/**
 * 主应用组件
 * 管理页面布局和视图切换
 */
export default function App() {
  const [view, setView] = useState<ViewMode>('history');
  const { t } = useI18n();
  const { historyList, favoriteList, deleteSession, deleteTab, clearAllSessions, toggleFavorite } =
    useSessionsData();

  const messages = VIEW_MESSAGES[view];

  // 根据当前视图选择数据
  const visibleSessions = view === 'history' ? historyList : favoriteList;
  const sessionCount = visibleSessions.length;
  const hasSessions = sessionCount > 0;
  const subtitle = hasSessions ? t(messages.subtitle) : t(messages.emptyDescription);
  const footerTip = t(THEME.footerTipKey);

  useEffect(() => {
    document.title = t('app.name');
  }, [t]);

  // 处理视图变更
  const handleChangeView = useCallback((nextView: ViewMode) => {
    setView(nextView);
  }, []);

  return (
    <div className="app-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <SidebarNav view={view} count={sessionCount} onChange={handleChangeView} />
      <div className="app-content">
        <main className="main-wrap">
          <PageHeader
            title={t(messages.title)}
            subtitle={subtitle}
            actions={
              hasSessions && view === 'history' ? (
                <div className="flex items-center gap-2">
                  <span className="badge">
                    {sessionCount === 1
                      ? t('history.badgeOne')
                      : t('history.badge', { count: sessionCount })}
                  </span>
                  <Button variant="danger" onClick={clearAllSessions}>
                    {t('history.clearAll')}
                  </Button>
                </div>
              ) : null
            }
          />
          {hasSessions ? (
            <div className="space-y-4 session-list">
              {visibleSessions.map((session) => (
                <SessionCard
                  key={session.id ?? session.closedAt}
                  session={session}
                  onDeleteSession={deleteSession}
                  onDeleteTab={deleteTab}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={view === 'favorites'}
                  showActions={view === 'history'}
                />
              ))}
            </div>
          ) : (
            <EmptyState title={t(messages.emptyTitle)} description={t(messages.emptyDescription)} />
          )}
          <p className="theme-footer-tip">{footerTip}</p>
        </main>
      </div>
    </div>
  );
}
