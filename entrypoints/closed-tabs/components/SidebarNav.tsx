import { useI18n } from '@/i18n/useI18n';
import { VIEW_ICONS, VIEW_MESSAGES, VIEW_ORDER, type ViewMode } from '../constants';
import { Icon } from './Icon';

interface SidebarNavProps {
  view: ViewMode;
  count: number;
  onChange: (view: ViewMode) => void;
}

export function SidebarNav({ view, count, onChange }: SidebarNavProps) {
  const { t } = useI18n();

  return (
    <aside className="sidebar-shell">
      <nav className="flex flex-col items-stretch gap-2 h-full" aria-label={t('nav.label')}>
        {VIEW_ORDER.map((key) => {
          const isActive = view === key;
          const activeStyles =
            key === 'favorites' ? 'nav-item-favorites-active' : 'nav-item-history-active';
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`nav-item ${isActive ? activeStyles : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="nav-item-icon">
                <Icon name={VIEW_ICONS[key]} size={18} filled={isActive} />
              </span>
              <span className="mt-1 text-label">{t(VIEW_MESSAGES[key].label)}</span>
            </button>
          );
        })}
        <div className="counter-card">
          <span className="text-label">{t(VIEW_MESSAGES[view].label)}</span>
          <div className="mt-1 font-semibold text-metric text-ink text-base">{count}</div>
        </div>
        <button
          type="button"
          className="nav-item nav-item-settings"
          onClick={() => void browser.runtime.openOptionsPage()}
        >
          <span className="nav-item-icon">
            <Icon name="gear" size={18} />
          </span>
          <span className="mt-1 text-label">{t('nav.settings')}</span>
        </button>
      </nav>
    </aside>
  );
}
