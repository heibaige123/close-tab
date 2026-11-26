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
  await historyDb.sessions.delete(sessionId);
}

/**
 * 删除所有历史会话（收藏的网址独立存在，不受影响）
 */
export async function deleteAllHistorySessions(): Promise<void> {
  await historyDb.sessions.clear();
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

  await historyDb.sessions.update(sessionId, { tabs });
}

/**
 * 读取单个会话
 * @param sessionId 会话ID
 */
export async function getHistorySession(sessionId: number): Promise<HistorySession | undefined> {
  return historyDb.sessions.get(sessionId);
}

/**
 * 读取全部会话（撤销「清空历史」时用来抓取完整现场，不受列表上限影响）
 */
export async function getAllHistorySessions(): Promise<HistorySession[]> {
  return historyDb.sessions.toArray();
}

/**
 * 把一条会话写回历史表（逆转「删除会话」）
 *
 * 用 put 而不是整表覆盖：只会补回这一条，不会动别的新会话。
 */
export async function restoreHistorySession(session: HistorySession): Promise<void> {
  await historyDb.sessions.put(session);
}

/**
 * 把一批会话写回历史表（逆转「清空历史」）
 */
export async function restoreHistorySessions(sessions: HistorySession[]): Promise<void> {
  if (!sessions.length) return;
  await historyDb.sessions.bulkPut(sessions);
}
