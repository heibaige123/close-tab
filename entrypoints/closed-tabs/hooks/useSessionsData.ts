import { useCallback, useEffect, useState } from 'react';
import type { HistorySession } from '@/db';
import {
  deleteAllHistorySessions,
  deleteHistorySession,
  getFavoriteSessions,
  getHistorySessions,
  MAX_HISTORY_SESSIONS,
  mergeSessions,
  replaceAllSessions,
  toggleHistorySessionFavorite,
  updateHistorySessionTabs,
  updateSessionTitle,
} from '@/db';

export type SessionsSnapshot = {
  history: HistorySession[];
  favorites: HistorySession[];
};

interface UseSessionsDataReturn {
  historyList: HistorySession[];
  favoriteList: HistorySession[];

  // Data loading functions
  loadHistory: () => Promise<void>;
  loadFavorites: () => Promise<void>;
  reloadAll: () => Promise<void>;

  // Data mutation functions
  deleteSession: (sessionId: number | undefined) => Promise<void>;
  deleteTab: (sessionId: number | undefined, tabUrl: string) => Promise<void>;
  clearAllSessions: () => Promise<void>;
  toggleFavorite: (sessionId: number | undefined) => Promise<void>;
  renameSession: (sessionId: number | undefined, title: string) => Promise<void>;
  mergeSelected: (table: 'history' | 'favorites', ids: number[]) => Promise<number | undefined>;

  /** 当前两张表的快照（撤销用） */
  takeSnapshot: () => SessionsSnapshot;
  restoreSnapshot: (snapshot: SessionsSnapshot) => Promise<void>;
}

/**
 * 管理会话数据的加载和操作
 * 分离数据逻辑和UI逻辑
 */
export function useSessionsData(): UseSessionsDataReturn {
  const [historyList, setHistoryList] = useState<HistorySession[]>([]);
  const [favoriteList, setFavoriteList] = useState<HistorySession[]>([]);

  // 加载历史记录
  const loadHistory = useCallback(async () => {
    try {
      const list = await getHistorySessions(MAX_HISTORY_SESSIONS);
      setHistoryList(list);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, []);

  // 加载收藏记录
  const loadFavorites = useCallback(async () => {
    try {
      const list = await getFavoriteSessions();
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
      let shouldDeleteSession = false;

      // 同时更新两个列表
      setHistoryList((current) => {
        const session = current.find((item) => item.id === sessionId);
        if (!session) return current;

        nextTabs = session.tabs.filter((tab) => tab.url !== tabUrl);
        if (!nextTabs.length) {
          shouldDeleteSession = true;
          return current.filter((item) => item.id !== sessionId);
        }

        return current.map((item) =>
          item.id === sessionId ? { ...item, tabs: nextTabs ?? item.tabs } : item,
        );
      });

      setFavoriteList((current) => {
        const session = current.find((item) => item.id === sessionId);
        if (!session) return current;

        nextTabs = session.tabs.filter((tab) => tab.url !== tabUrl);
        if (!nextTabs.length) {
          shouldDeleteSession = true;
          return current.filter((item) => item.id !== sessionId);
        }

        return current.map((item) =>
          item.id === sessionId ? { ...item, tabs: nextTabs ?? item.tabs } : item,
        );
      });

      if (!nextTabs) return;

      try {
        if (shouldDeleteSession) {
          await deleteHistorySession(sessionId);
        } else {
          await updateHistorySessionTabs(sessionId, nextTabs);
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
      setFavoriteList([]);
    } catch (error) {
      console.error('Failed to clear all sessions:', error);
    }
  }, []);

  // 切换收藏状态
  const toggleFavorite = useCallback(
    async (sessionId: number | undefined) => {
      if (!sessionId) return;

      try {
        const result = await toggleHistorySessionFavorite(sessionId);
        if (result !== null) {
          await reloadAll();
        }
      } catch (error) {
        console.error('Failed to toggle favorite:', error);
      }
    },
    [reloadAll],
  );

  // 重命名会话
  const renameSession = useCallback(
    async (sessionId: number | undefined, title: string) => {
      if (!sessionId) return;
      try {
        await updateSessionTitle(sessionId, title);
        await reloadAll();
      } catch (error) {
        console.error('Failed to rename session:', error);
      }
    },
    [reloadAll],
  );

  // 合并选中的会话
  const mergeSelected = useCallback(
    async (table: 'history' | 'favorites', ids: number[]) => {
      if (ids.length < 2) return undefined;
      try {
        const merged = await mergeSessions(table, ids);
        if (merged) await reloadAll();
        return merged?.id;
      } catch (error) {
        console.error('Failed to merge sessions:', error);
        return undefined;
      }
    },
    [reloadAll],
  );

  const takeSnapshot = useCallback(
    (): SessionsSnapshot => ({ history: [...historyList], favorites: [...favoriteList] }),
    [historyList, favoriteList],
  );

  const restoreSnapshot = useCallback(
    async (snapshot: SessionsSnapshot) => {
      await replaceAllSessions(snapshot.history, snapshot.favorites);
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
    toggleFavorite,
    renameSession,
    mergeSelected,
    takeSnapshot,
    restoreSnapshot,
  };
}
