import { useCallback, useEffect, useState } from 'react';
import { LOCALE_LABELS, LOCALES } from '@/i18n';
import { useI18n } from '@/i18n/useI18n';
import { COLLECT_TABS_MESSAGE, type CollectTabsResponse } from '@/utils/messages';
import { DEFAULT_SETTINGS, getSettings, updateSettings, type Settings } from '@/utils/settings';
import { getClosedTabsUrl } from '@/utils/tabCollection';

/**
 * 扩展图标 popup：语言切换 + 收纳开关 + 一键收纳
 */
export default function App() {
  const { t, locale, setLocale, ready: localeReady } = useI18n();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const load = async () => {
      setSettings(await getSettings());
      setReady(true);
    };
    void load();
  }, []);

  useEffect(() => {
    document.title = t('app.name');
  }, [t]);

  const toggleCollectPinned = useCallback(async () => {
    const next = await updateSettings({ collectPinnedTabs: !settings.collectPinnedTabs });
    setSettings(next);
  }, [settings.collectPinnedTabs]);

  const handleCollect = useCallback(async () => {
    setBusy(true);
    setStatus('');
    try {
      const result = (await browser.runtime.sendMessage({
        type: COLLECT_TABS_MESSAGE,
      })) as CollectTabsResponse | undefined;

      if (!result?.ok) {
        setStatus(result?.error ?? t('popup.failed'));
        return;
      }
      if (result.collected === 0) {
        setStatus(
          result.skippedPinned > 0
            ? t('popup.nothingSkipped', { count: result.skippedPinned })
            : t('popup.nothing'),
        );
        return;
      }
      // 管理页已在后台打开，popup 随之关闭
      window.close();
    } catch {
      setStatus(t('popup.failed'));
    } finally {
      setBusy(false);
    }
  }, [t]);

  const openManagementPage = useCallback(() => {
    browser.tabs.create({ url: getClosedTabsUrl() }).then(() => window.close());
  }, []);

  const isReady = ready && localeReady;

  return (
    <div className="app-shell popup-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <div className="popup-body">
        <header className="popup-header">
          <h1 className="popup-title">{t('app.name')}</h1>
          <p className="popup-subtitle">{t('popup.subtitle')}</p>
        </header>

        <div className="popup-row">
          <div className="min-w-0">
            <p className="popup-row-label">{t('popup.pinnedLabel')}</p>
            <p className="popup-row-hint">
              {settings.collectPinnedTabs ? t('popup.pinnedHintOn') : t('popup.pinnedHintOff')}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.collectPinnedTabs}
            aria-label={t('popup.pinnedLabel')}
            className="popup-switch"
            data-on={settings.collectPinnedTabs}
            disabled={!isReady}
            onClick={toggleCollectPinned}
          >
            <span className="popup-switch-knob" />
          </button>
        </div>

        <div className="popup-locale">
          <span className="popup-locale-label" id="popup-locale-label">
            {t('popup.language')}
          </span>
          <div role="radiogroup" aria-labelledby="popup-locale-label" className="popup-segment">
            {LOCALES.map((code) => (
              <label key={code} className="popup-segment-option" data-active={locale === code}>
                <input
                  type="radio"
                  name="locale"
                  value={code}
                  checked={locale === code}
                  onChange={() => void setLocale(code)}
                />
                <span>{LOCALE_LABELS[code]}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn-primary popup-action"
          disabled={!isReady || busy}
          onClick={handleCollect}
        >
          {busy ? t('popup.collecting') : t('popup.collect')}
        </button>

        {/* 常驻一行：占位避免内容变化时 popup 窗口高度跳动 */}
        <output className={status ? 'popup-status' : 'popup-status popup-status-idle'}>
          {status || t('popup.idleHint')}
        </output>

        <button type="button" className="popup-link" onClick={openManagementPage}>
          {t('popup.openHistory')}
        </button>
      </div>
    </div>
  );
}
