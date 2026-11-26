import { useCallback, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { ClosedTab, FavoriteTab, HistorySession } from '@/db';
import {
  clearFavoriteTabs,
  deleteAllHistorySessions,
  deleteHistorySession,
  getAllHistorySessions,
  getFavoriteTab,
  getFavoriteTabs,
  getHistorySession,
  getHistorySessions,
  MAX_HISTORY_SESSIONS,
  removeFavoriteTab,
  restoreFavoriteTab,
  restoreFavoriteTabs,
  restoreHistorySession,
  restoreHistorySessions,
  toggleFavoriteTab,
  updateHistorySessionTabs,
} from '@/db';

/** 排序：撤销一个删除动作 */
export type UndoAction = () => Promise<void>;

export type DataStatus = 'loading' | 'ready' | 'error';

/** 读取结果用联合类型承载：错误也走数据通道，避免整页被 render 期异常打掉 */
type Snapshot =
  | { ok: true; history: HistorySession[]; favorites: FavoriteTab[] }
  | { ok: false; error: unknown };

const EMPTY_HISTORY: HistorySession[] = [];
const EMPTY_FAVORITES: FavoriteTab[] = [];

interface UseSessionsDataReturn {
  historyList: HistorySession[];
  favoriteList: FavoriteTab[];
  /** 数据状态：读取中 / 就绪 / 读取失败 */
  status: DataStatus;
  /** 重新订阅数据（错误态的重试） */
  retry: () => void;

  /** 以下几个变更都返回撤销函数；没做成事时返回 null（调用方不弹提示） */
  deleteSession: (sessionId: number | undefined) => Promise<UndoAction | null>;
  deleteTab: (sessionId: number | undefined, tabUrl: string) => Promise<UndoAction | null>;
  clearAllSessions: () => Promise<UndoAction | null>;
  toggleTabFavorite: (
    tab: ClosedTab,
  ) => Promise<{ starred: boolean; undo: () => Promise<void> } | null>;
  unfavorite: (url: string) => Promise<UndoAction | null>;
  clearAllFavorites: () => Promise<UndoAction | null>;
}

/**
 * 管理历史会话与网址收藏的加载和操作
 *
 * 数据用 Dexie `liveQuery` 订阅：本页、弹窗、后台服务进程任何一处写库，
 * 已经打开的管理页都会自己刷新，不需要手点、也不需要重新挂载。
 *
 * 每个破坏性变更都返回一个「逆向操作」，撤销时只补回被动的那一条，
 * 不整表覆盖——避免吞掉快照之后新收进来的会话。
 */
export function useSessionsData(): UseSessionsDataReturn {
  const [retryToken, setRetryToken] = useState(0);

  /**
   * 订阅两张表：本页、弹窗、后台任何一处用 Dexie 写库都会推一次新值。
   * 读取失败也在 querier 内部收敛成 `{ ok: false }`，所以三态不需要 ErrorBoundary。
   */
  const snapshot = useLiveQuery<Snapshot>(async () => {
    try {
      const [history, favorites] = await Promise.all([
        getHistorySessions(MAX_HISTORY_SESSIONS),
        getFavoriteTabs(),
      ]);
      return { ok: true as const, history, favorites };
    } catch (error) {
      console.error('Failed to read saved tabs:', error);
      return { ok: false as const, error };
    }
  }, [retryToken]);

  const historyList = snapshot?.ok ? snapshot.history : EMPTY_HISTORY;
  const favoriteList = snapshot?.ok ? snapshot.favorites : EMPTY_FAVORITES;
  const status: DataStatus = snapshot === undefined ? 'loading' : snapshot.ok ? 'ready' : 'error';

  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  /** 删除整组会话；撤销时把这一条原样写回（保留 id 与关闭时间） */
  const deleteSession = useCallback(async (sessionId: number | undefined) => {
    if (!sessionId) return null;

    const session = await getHistorySession(sessionId);
    if (!session) return null;

    try {
      await deleteHistorySession(sessionId);
    } catch (error) {
      console.error('Failed to delete session:', error);
      throw error;
    }

    return () => restoreHistorySession(session);
  }, []);

  /** 删除会话里的单个标签页；撤销时按原位置插回 */
  const deleteTab = useCallback(async (sessionId: number | undefined, tabUrl: string) => {
    if (!sessionId) return null;

    const session = await getHistorySession(sessionId);
    if (!session) return null;

    const index = session.tabs.findIndex((tab) => tab.url === tabUrl);
    if (index < 0) return null;

    const remaining = session.tabs.filter((_, position) => position !== index);

    try {
      if (remaining.length) {
        await updateHistorySessionTabs(sessionId, remaining);
      } else {
        await deleteHistorySession(sessionId);
      }
    } catch (error) {
      console.error('Failed to delete tab:', error);
      throw error;
    }

    return async () => {
      const removedTab = session.tabs[index];
      const current = await getHistorySession(sessionId);
      if (!current) {
        // 整个会话在这期间被删掉了，把会话原样补回来
        await restoreHistorySession(session);
        return;
      }
      const tabs = [...current.tabs];
      tabs.splice(Math.min(index, tabs.length), 0, removedTab);
      await updateHistorySessionTabs(sessionId, tabs);
    };
  }, []);

  /** 清空历史；撤销时只补回被清掉的那批，不动期间新收的会话 */
  const clearAllSessions = useCallback(async () => {
    const all = await getAllHistorySessions();
    if (!all.length) return null;

    try {
      await deleteAllHistorySessions();
    } catch (error) {
      console.error('Failed to clear all sessions:', error);
      throw error;
    }

    return () => restoreHistorySessions(all);
  }, []);

  /**
   * 切换单个网址的收藏（历史页每一行）。
   * 返回切换后的状态与一个逆向操作，调用方据此决定要不要给撤销。
   */
  const toggleTabFavorite = useCallback(async (tab: ClosedTab) => {
    const before = await getFavoriteTab(tab.url);

    let starred: boolean;
    try {
      const next = await toggleFavoriteTab(tab);
      if (next === null) throw new Error('favorite toggle returned null');
      starred = next;
    } catch (error) {
      console.error('Failed to toggle favorite tab:', error);
      throw error;
    }

    const undo = async () => {
      if (before) await restoreFavoriteTab(before);
      else await removeFavoriteTab(tab.url);
    };

    return { starred, undo };
  }, []);

  /** 取消收藏；撤销时把这条收藏原样写回（保留原收藏时间） */
  const unfavorite = useCallback(async (url: string) => {
    const favorite = await getFavoriteTab(url);
    if (!favorite) return null;

    try {
      await removeFavoriteTab(url);
    } catch (error) {
      console.error('Failed to remove favorite tab:', error);
      throw error;
    }

    return () => restoreFavoriteTab(favorite);
  }, []);

  /** 清空收藏；撤销时只补回被清掉的那批 */
  const clearAllFavorites = useCallback(async () => {
    const all = await getFavoriteTabs();
    if (!all.length) return null;

    try {
      await clearFavoriteTabs();
    } catch (error) {
      console.error('Failed to clear favorites:', error);
      throw error;
    }

    return () => restoreFavoriteTabs(all);
  }, []);

  return {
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
  };
}
