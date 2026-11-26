import { dedupeTabsByNormalizedUrl } from '@/utils/url';
import { historyDb, type HistorySession, MAX_HISTORY_SESSIONS } from './database';
import { removeDuplicateUrlsFromHistory } from './deduplication';

export type AddHistorySessionOptions = {
  /** 保留的最大会话数 */
  maxSessions?: number;
  /** 是否把同样的 URL 从更早的会话里移除 */
  dedupeAcrossSessions?: boolean;
};

/**
 * 添加历史会话
 * @param session 要添加的会话
 * @param options 保留上限、是否跨会话去重
 */
export async function addHistorySession(
  session: HistorySession,
  options: AddHistorySessionOptions = {},
): Promise<void> {
  const { maxSessions = MAX_HISTORY_SESSIONS, dedupeAcrossSessions = false } = options;

  const dedupedTabs = dedupeTabsByNormalizedUrl(session.tabs);
  if (!dedupedTabs.length) return;

  if (dedupeAcrossSessions) {
    await removeDuplicateUrlsFromHistory(dedupedTabs.map((tab) => tab.url));
  }

  await historyDb.sessions.add({ ...session, tabs: dedupedTabs });
  await pruneHistorySessions(maxSessions);
}

/**
 * 清理超出上限的旧历史会话
 * @param maxSessions 保留的最大会话数
 */
export async function pruneHistorySessions(maxSessions: number): Promise<void> {
  if (maxSessions <= 0) return;

  const extra = await historyDb.sessions
    .orderBy('closedAt')
    .reverse()
    .offset(maxSessions)
    .toArray();

  if (!extra.length) return;

  const extraIds = extra.map((record) => record.id).filter((id): id is number => id !== undefined);
  if (extraIds.length) await historyDb.sessions.bulkDelete(extraIds);
}

/**
 * 获取历史会话列表
 * @param limit 限制数量
 * @returns 历史会话数组
 */
export async function getHistorySessions(limit = MAX_HISTORY_SESSIONS): Promise<HistorySession[]> {
  if (limit <= 0) return [];
  return historyDb.sessions.orderBy('closedAt').reverse().limit(limit).toArray();
}

/**
 * 删除指定的历史会话
 * @param sessionId 会话ID
 */
export async function deleteHistorySession(sessionId: number): Promise<void> {
  const inHistory = await historyDb.sessions.get(sessionId);
  if (inHistory) {
    await historyDb.sessions.delete(sessionId);
    return;
  }

  const inFavorite = await historyDb.favorites.get(sessionId);
  if (inFavorite) {
    await historyDb.favorites.delete(sessionId);
  }
}

/**
 * 删除所有历史会话和收藏
 */
export async function deleteAllHistorySessions(): Promise<void> {
  await historyDb.sessions.clear();
  await historyDb.favorites.clear();
}

/**
 * 更新会话的标签页
 * @param sessionId 会话ID
 * @param tabs 新的标签页列表
 */
export async function updateHistorySessionTabs(
  sessionId: number,
  tabs: HistorySession['tabs'],
): Promise<void> {
  if (!tabs.length) {
    await deleteHistorySession(sessionId);
    return;
  }

  const inHistory = await historyDb.sessions.get(sessionId);
  if (inHistory) {
    await historyDb.sessions.update(sessionId, { tabs });
    return;
  }

  const inFavorite = await historyDb.favorites.get(sessionId);
  if (inFavorite) {
    await historyDb.favorites.update(sessionId, { tabs });
  }
}

/**
 * 设置会话备注名（传空字符串则清除）
 * @param sessionId 会话ID
 * @param title 备注名
 */
export async function updateSessionTitle(sessionId: number, title: string): Promise<void> {
  const trimmed = title.trim();
  const patch = { title: trimmed || undefined };

  const inHistory = await historyDb.sessions.get(sessionId);
  if (inHistory) {
    await historyDb.sessions.update(sessionId, patch);
    return;
  }

  const inFavorite = await historyDb.favorites.get(sessionId);
  if (inFavorite) {
    await historyDb.favorites.update(sessionId, patch);
  }
}

/**
 * 合并多个会话：标签页取并集（按 URL 去重），时间取最新
 * @returns 合并后的新会话
 */
export async function mergeSessions(
  table: 'history' | 'favorites',
  ids: number[],
): Promise<HistorySession | undefined> {
  if (ids.length < 2) return undefined;

  const target = table === 'history' ? historyDb.sessions : historyDb.favorites;
  const sessions = (await target.bulkGet(ids)).filter(
    (session): session is HistorySession => session !== undefined,
  );
  if (sessions.length < 2) return undefined;

  const title = sessions.find((session) => session.title)?.title;
  const merged: HistorySession = {
    tabs: dedupeTabsByNormalizedUrl(sessions.flatMap((session) => session.tabs)),
    closedAt: Math.max(...sessions.map((session) => session.closedAt)),
    ...(title ? { title } : {}),
  };

  let newId: number | undefined;
  await target.db.transaction('rw', target, async () => {
    await target.bulkDelete(sessions.map((session) => session.id).filter((id) => id !== undefined));
    newId = await target.add(merged);
  });

  return newId === undefined ? undefined : { ...merged, id: newId };
}

/**
 * 用给定快照整体覆盖两张表（撤销「删除/清空/合并」时用）
 */
export async function replaceAllSessions(
  history: HistorySession[],
  favorites: HistorySession[],
): Promise<void> {
  await historyDb.transaction('rw', historyDb.sessions, historyDb.favorites, async () => {
    await historyDb.sessions.clear();
    await historyDb.favorites.clear();
    if (history.length) await historyDb.sessions.bulkPut(history);
    if (favorites.length) await historyDb.favorites.bulkPut(favorites);
  });
}
