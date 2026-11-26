import { History, Star, type LucideIcon } from 'lucide-react';
import type { MessageKey } from '@/i18n';

export type ViewMode = 'history' | 'favorites';

export const VIEW_ORDER: ViewMode[] = ['history', 'favorites'];

/** 侧栏图标（lucide） */
export const VIEW_ICONS: Record<ViewMode, LucideIcon> = {
  history: History,
  favorites: Star,
};

type ViewMessages = {
  label: MessageKey;
  title: MessageKey;
  subtitle: MessageKey;
  emptyTitle: MessageKey;
  emptyDescription: MessageKey;
  badge: MessageKey;
  badgeOne: MessageKey;
};

/** 视图文案的 i18n key 映射 */
export const VIEW_MESSAGES: Record<ViewMode, ViewMessages> = {
  history: {
    label: 'view.history.label',
    title: 'view.history.title',
    subtitle: 'view.history.subtitle',
    emptyTitle: 'view.history.emptyTitle',
    emptyDescription: 'view.history.emptyDescription',
    badge: 'history.badge',
    badgeOne: 'history.badgeOne',
  },
  favorites: {
    label: 'view.favorites.label',
    title: 'view.favorites.title',
    subtitle: 'view.favorites.subtitle',
    emptyTitle: 'view.favorites.emptyTitle',
    emptyDescription: 'view.favorites.emptyDescription',
    badge: 'favorites.badge',
    badgeOne: 'favorites.badgeOne',
  },
};
