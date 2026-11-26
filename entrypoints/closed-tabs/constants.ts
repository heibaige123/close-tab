import type { MessageKey } from '@/i18n';
import type { IconName } from './components/Icon';

export type ViewMode = 'history' | 'favorites';

export const VIEW_ORDER: ViewMode[] = ['history', 'favorites'];

/** 侧栏图标（矢量，不用字体符号） */
export const VIEW_ICONS: Record<ViewMode, IconName> = {
  history: 'history',
  favorites: 'star',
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
