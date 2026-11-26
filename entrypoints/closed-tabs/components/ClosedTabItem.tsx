import { memo } from 'react';
import { Star, Trash2 } from 'lucide-react';
import type { ClosedTab } from '@/db';
import { useI18n } from '@/i18n/useI18n';
import { TabFavicon } from './TabFavicon';

type ClosedTabItemProps = {
  tab: ClosedTab;
  /** 该网址是否已收藏 */
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onDelete?: () => void;
  /** 删除按钮的文案（默认「删除」；收藏页传「取消收藏」） */
  removeLabel?: string;
  /** 筛选生效时：这一行没命中，视觉上退到背景里 */
  dimmed?: boolean;
};

export const ClosedTabItem = memo(function ClosedTabItem({
  tab,
  isFavorite = false,
  onToggleFavorite,
  onDelete,
  removeLabel,
  dimmed = false,
}: ClosedTabItemProps) {
  const { t } = useI18n();
  const favoriteLabel = isFavorite ? t('favorite.remove') : t('favorite.add');
  const deleteLabel = removeLabel ?? t('tab.remove');

  return (
    <li className="min-w-0">
      <div className={`tab-row group${dimmed ? ' tab-row--dim' : ''}`}>
        <a
          href={tab.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-baseline gap-0 min-w-0 text-left"
          title={tab.url}
        >
          <TabFavicon url={tab.url} />
          {tab.title && (
            <span className="flex items-center min-w-0 max-w-1/2">
              <span className="tab-title" title={tab.title}>
                {tab.title}
              </span>
              <span className="px-2 font-extrabold text-ink-faint/50" aria-hidden="true">
                |
              </span>
            </span>
          )}
          <span
            className={`tab-url text-url ${tab.title ? 'flex-1 basis-1/2 max-w-1/2' : 'basis-full'}`}
            title={tab.url}
          >
            {tab.url}
          </span>
        </a>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={onToggleFavorite}
            className={`tab-star ${isFavorite ? 'tab-star-active' : ''}`}
            aria-pressed={isFavorite}
            aria-label={favoriteLabel}
            title={favoriteLabel}
          >
            <Star
              size={14}
              strokeWidth={1.8}
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="tab-delete"
            aria-label={deleteLabel}
            title={deleteLabel}
          >
            <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
});
