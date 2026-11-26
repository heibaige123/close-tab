/**
 * English messages (source of truth for message keys)
 */
export const en = {
  'app.name': 'Closed tabs',
  'app.description': 'Save open tabs to history, then close them. Restore any time.',

  'popup.subtitle': 'Save open tabs to history, then close them.',
  'popup.pinnedLabel': 'Collect pinned tabs',
  'popup.pinnedHintOn': 'Pinned tabs are closed too.',
  'popup.pinnedHintOff': 'Pinned tabs stay open.',
  'popup.collect': 'Collect now',
  'popup.collecting': 'Collecting…',
  'popup.idleHint': 'Opens the history page afterwards — nothing is lost.',
  'popup.openHistory': 'Open closed tabs →',
  'popup.nothing': 'Nothing to collect.',
  'popup.nothingSkipped': 'Nothing to collect ({count} pinned tabs skipped).',
  'popup.failed': 'Collection failed. Please try again.',
  'popup.language': 'Language',

  'nav.label': 'Main navigation',
  'view.history.label': 'History',
  'view.history.title': 'Closed tabs',
  'view.history.subtitle': 'Grouped by session; restore everything or prune one by one.',
  'view.history.emptyTitle': 'No sessions yet',
  'view.history.emptyDescription': 'Click the extension icon and the current tabs show up here.',
  'view.favorites.label': 'Favorites',
  'view.favorites.title': 'Saved sessions',
  'view.favorites.subtitle': 'Only the sessions you starred. Unstar any time.',
  'view.favorites.emptyTitle': 'No sessions yet',
  'view.favorites.emptyDescription': 'Star a session on the History page to keep it here.',

  'history.badge': '{count} sessions',
  'history.badgeOne': '1 session',
  'history.clearAll': 'Clear all',
  'session.restoreAll': 'Restore all',
  'session.deleteSession': 'Delete session',
  'session.tabCount': '{count} tabs',
  'session.tabCountOne': '1 tab',
  'tab.remove': 'Remove',
  'favorite.add': 'Add to favorites',
  'favorite.remove': 'Remove from favorites',

  'theme.footerTip': 'Wait under the tree — the wind will come.',
} as const;

export type MessageKey = keyof typeof en;
