import { memo } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { Icon } from './Icon';

type FavoriteButtonProps = {
  isFavorite: boolean;
  onToggle: () => void;
};

/**
 * 收藏按钮组件
 * 单独管理收藏按钮的样式和交互
 */
export const FavoriteButton = memo(function FavoriteButton({
  isFavorite,
  onToggle,
}: FavoriteButtonProps) {
  const { t } = useI18n();
  const buttonClass = isFavorite ? 'favorite-button-active' : 'favorite-button-inactive';
  const label = isFavorite ? t('favorite.remove') : t('favorite.add');

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFavorite}
      className={buttonClass}
      aria-label={label}
      title={label}
    >
      <Icon name="star" size={16} filled={isFavorite} />
    </button>
  );
});
