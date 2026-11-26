/**
 * 历史记录数据库导出
 * 提供统一的API接口
 */

// 导出所有功能
export {
  historyDb,
  MAX_HISTORY_SESSIONS,
  type ClosedTab,
  type FavoriteTab,
  type HistorySession,
} from './database';
export { removeDuplicateUrlsFromHistory } from './deduplication';
export {
  addHistorySession,
  getHistorySessions,
  getHistorySession,
  getAllHistorySessions,
  deleteHistorySession,
  deleteAllHistorySessions,
  updateHistorySessionTabs,
  pruneHistorySessions,
  restoreHistorySession,
  restoreHistorySessions,
  type AddHistorySessionOptions,
} from './sessionOperations';
export {
  addFavoriteTab,
  clearFavoriteTabs,
  favoriteKey,
  getFavoriteTabs,
  getFavoriteTab,
  removeFavoriteTab,
  restoreFavoriteTab,
  restoreFavoriteTabs,
  toggleFavoriteTab,
} from './favoriteOperations';
