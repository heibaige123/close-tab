import type { MessageKey } from '@/i18n';

export type ViewMode = 'history' | 'favorites';

export const VIEW_ORDER: ViewMode[] = ['history', 'favorites'];

/** 侧栏图标用字母/符号，不参与翻译 */
export const VIEW_ICONS: Record<ViewMode, string> = {
  history: 'H',
  favorites: '★',
};

type ViewMessages = {
  label: MessageKey;
  title: MessageKey;
  subtitle: MessageKey;
  emptyTitle: MessageKey;
  emptyDescription: MessageKey;
};

/** 视图文案的 i18n key 映射 */
export const VIEW_MESSAGES: Record<ViewMode, ViewMessages> = {
  history: {
    label: 'view.history.label',
    title: 'view.history.title',
    subtitle: 'view.history.subtitle',
    emptyTitle: 'view.history.emptyTitle',
    emptyDescription: 'view.history.emptyDescription',
  },
  favorites: {
    label: 'view.favorites.label',
    title: 'view.favorites.title',
    subtitle: 'view.favorites.subtitle',
    emptyTitle: 'view.favorites.emptyTitle',
    emptyDescription: 'view.favorites.emptyDescription',
  },
};
