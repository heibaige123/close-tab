import { memo } from 'react';
import { Star } from 'lucide-react';
import type { FavoriteTab } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { formatTime } from '../utils/formatTime';
import { TabFavicon } from './TabFavicon';

type FavoriteTabListProps = {
  items: FavoriteTab[];
  onRemove: (url: string) => void;
};

/**
 * 收藏列表：逐条网址，点星标取消收藏
 */
export const FavoriteTabList = memo(function FavoriteTabList({
  items,
  onRemove,
}: FavoriteTabListProps) {
  const { t } = useI18n();
  const unfavoriteLabel = t('favorite.remove');

  return (
    <ul className="favorite-list">
      {items.map((item) => (
        <li key={item.key} className="min-w-0">
          <div className="tab-row group">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center gap-2 min-w-0 text-left"
              title={item.url}
            >
              <TabFavicon url={item.url} />
              <span className="tab-title flex-1" title={item.title || item.url}>
                {item.title || item.url}
              </span>
              <time className="favorite-time" dateTime={new Date(item.favoritedAt).toISOString()}>
                {formatTime(item.favoritedAt)}
              </time>
            </a>
            <button
              type="button"
              onClick={() => onRemove(item.url)}
              className="tab-star tab-star-active"
              aria-label={unfavoriteLabel}
              title={unfavoriteLabel}
            >
              <Star size={14} strokeWidth={1.8} fill="currentColor" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
});
