import { useCallback, useEffect, useState } from 'react';
import type { ClosedTab, FavoriteTab, HistorySession } from '@/db';
import {
  clearFavoriteTabs,
  deleteAllHistorySessions,
  deleteHistorySession,
  getFavoriteTabs,
  getHistorySessions,
  MAX_HISTORY_SESSIONS,
  removeFavoriteTab,
  replaceAllFavorites,
  replaceAllHistory,
  toggleFavoriteTab,
  updateHistorySessionTabs,
} from '@/db';

export type DataSnapshot = {
  history: HistorySession[];
  favorites: FavoriteTab[];
};

interface UseSessionsDataReturn {
  historyList: HistorySession[];
  favoriteList: FavoriteTab[];

  // Data loading functions
  loadHistory: () => Promise<void>;
  loadFavorites: () => Promise<void>;
  reloadAll: () => Promise<void>;

  // Data mutation functions
  deleteSession: (sessionId: number | undefined) => Promise<void>;
  deleteTab: (sessionId: number | undefined, tabUrl: string) => Promise<void>;
  clearAllSessions: () => Promise<void>;
  /** 切换单个网址的收藏状态（历史页每一行） */
  toggleTabFavorite: (tab: ClosedTab) => Promise<void>;
  /** 取消收藏某条网址（收藏页每一行） */
  unfavorite: (url: string) => Promise<void>;
  /** 清空全部收藏 */
  clearAllFavorites: () => Promise<void>;

  /** 当前历史 + 收藏的快照（撤销用） */
  takeSnapshot: () => DataSnapshot;
  restoreSnapshot: (snapshot: DataSnapshot) => Promise<void>;
}

/**
 * 管理历史会话与网址收藏的加载和操作
 * 分离数据逻辑和UI逻辑
 */
export function useSessionsData(): UseSessionsDataReturn {
  const [historyList, setHistoryList] = useState<HistorySession[]>([]);
  const [favoriteList, setFavoriteList] = useState<FavoriteTab[]>([]);

  // 加载历史记录
  const loadHistory = useCallback(async () => {
    try {
      const list = await getHistorySessions(MAX_HISTORY_SESSIONS);
      setHistoryList(list);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, []);

  // 加载网址收藏
  const loadFavorites = useCallback(async () => {
    try {
      const list = await getFavoriteTabs();
      setFavoriteList(list);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  }, []);

  // 重新加载所有数据
  const reloadAll = useCallback(async () => {
    await Promise.all([loadHistory(), loadFavorites()]);
  }, [loadHistory, loadFavorites]);

  // 删除会话
  const deleteSession = useCallback(
    async (sessionId: number | undefined) => {
      if (!sessionId) return;
      try {
        await deleteHistorySession(sessionId);
        await reloadAll();
      } catch (error) {
        console.error('Failed to delete session:', error);
      }
    },
    [reloadAll],
  );

  // 删除标签页
  const deleteTab = useCallback(
    async (sessionId: number | undefined, tabUrl: string) => {
      if (!sessionId) return;

      let nextTabs: HistorySession['tabs'] | null = null;

      setHistoryList((current) => {
        const session = current.find((item) => item.id === sessionId);
        if (!session) return current;

        nextTabs = session.tabs.filter((tab) => tab.url !== tabUrl);
        if (!nextTabs.length) return current.filter((item) => item.id !== sessionId);

        return current.map((item) =>
          item.id === sessionId ? { ...item, tabs: nextTabs ?? item.tabs } : item,
        );
      });

      if (!nextTabs) return;
      const tabs: HistorySession['tabs'] = nextTabs;

      try {
        if (!tabs.length) {
          await deleteHistorySession(sessionId);
        } else {
          await updateHistorySessionTabs(sessionId, tabs);
        }
      } catch (error) {
        console.error('Failed to delete tab:', error);
        await reloadAll();
      }
    },
    [reloadAll],
  );

  // 清空所有会话
  const clearAllSessions = useCallback(async () => {
    try {
      await deleteAllHistorySessions();
      setHistoryList([]);
    } catch (error) {
      console.error('Failed to clear all sessions:', error);
    }
  }, []);

  // 切换单个网址的收藏
  const toggleTabFavorite = useCallback(
    async (tab: ClosedTab) => {
      try {
        const result = await toggleFavoriteTab(tab);
        if (result !== null) await loadFavorites();
      } catch (error) {
        console.error('Failed to toggle favorite tab:', error);
      }
    },
    [loadFavorites],
  );

  // 取消收藏
  const unfavorite = useCallback(
    async (url: string) => {
      try {
        await removeFavoriteTab(url);
        await loadFavorites();
      } catch (error) {
        console.error('Failed to remove favorite tab:', error);
      }
    },
    [loadFavorites],
  );

  // 清空收藏
  const clearAllFavorites = useCallback(async () => {
    try {
      await clearFavoriteTabs();
      setFavoriteList([]);
    } catch (error) {
      console.error('Failed to clear favorites:', error);
    }
  }, []);

  const takeSnapshot = useCallback(
    (): DataSnapshot => ({ history: [...historyList], favorites: [...favoriteList] }),
    [historyList, favoriteList],
  );

  const restoreSnapshot = useCallback(
    async (snapshot: DataSnapshot) => {
      await replaceAllHistory(snapshot.history);
      await replaceAllFavorites(snapshot.favorites);
      await reloadAll();
    },
    [reloadAll],
  );

  // 挂载时加载数据
  useEffect(() => {
    reloadAll();
  }, [reloadAll]);

  return {
    historyList,
    favoriteList,
    loadHistory,
    loadFavorites,
    reloadAll,
    deleteSession,
    deleteTab,
    clearAllSessions,
    toggleTabFavorite,
    unfavorite,
    clearAllFavorites,
    takeSnapshot,
    restoreSnapshot,
  };
}
