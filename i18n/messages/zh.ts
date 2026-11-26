import type { MessageKey } from './en';

/**
 * 中文文案（键必须与英文一一对应）
 */
export const zh: Record<MessageKey, string> = {
  'app.name': '已关闭的标签页',
  'app.description': '把打开的标签页记进历史后关闭，随时还原。',

  'popup.subtitle': '把打开的标签页记进历史，再一次性关掉。',
  'popup.pinnedLabel': '收纳固定页面',
  'popup.pinnedHintOn': '固定页也会被记录并关闭。',
  'popup.pinnedHintOff': '固定页保持不动，其余照常收纳。',
  'popup.collect': '立即收纳',
  'popup.collecting': '收纳中…',
  'popup.idleHint': '收纳后会打开管理页，可随时还原。',
  'popup.openHistory': '查看已关闭的标签页 →',
  'popup.nothing': '没有可收纳的页面。',
  'popup.nothingSkipped': '没有可收纳的页面（跳过 {count} 个固定页）。',
  'popup.failed': '收纳失败，请重试。',
  'popup.language': '语言',

  'nav.label': '主导航',
  'view.history.label': '历史',
  'view.history.title': '已关闭的标签页',
  'view.history.subtitle': '按会话分组，支持全部还原与逐条管理。',
  'view.history.emptyTitle': '暂无记录',
  'view.history.emptyDescription': '点击扩展图标后，当前标签页会出现在这里。',
  'view.favorites.label': '收藏',
  'view.favorites.title': '收藏的历史',
  'view.favorites.subtitle': '只保留你标星的会话，随时可取消收藏。',
  'view.favorites.emptyTitle': '暂无记录',
  'view.favorites.emptyDescription': '去历史页点星星收藏你想保留的会话。',

  'history.badge': '共 {count} 组',
  'history.badgeOne': '共 1 组',
  'history.clearAll': '清空全部记录',
  'session.restoreAll': '全部还原',
  'session.deleteSession': '一键删除',
  'session.tabCount': '共 {count} 个标签页',
  'session.tabCountOne': '共 1 个标签页',
  'tab.remove': '删除',
  'favorite.add': '收藏',
  'favorite.remove': '取消收藏',

  'theme.footerTip': '在树下等一等，风会来的——',
};
