import { useCallback, useEffect, useState } from 'react';
import { LOCALE_LABELS, LOCALES } from '@/i18n';
import { useI18n } from '@/i18n/useI18n';
import {
  COLLECT_TABS_MESSAGE,
  MERGE_DUPLICATES_MESSAGE,
  type CollectTabsResponse,
  type MergeDuplicatesResponse,
} from '@/utils/messages';
import { DEFAULT_SETTINGS, getSettings, updateSettings, type Settings } from '@/utils/settings';
import { getClosedTabsUrl } from '@/utils/tabCollection';
import { History, Inbox, Layers, Loader2, Settings as SettingsIcon } from 'lucide-react';

/**
 * 扩展图标 popup：语言切换 + 收纳开关 + 一键收纳 + 快捷入口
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
      const windowId = (await browser.windows.getCurrent()).id;
      const result = (await browser.runtime.sendMessage({
        type: COLLECT_TABS_MESSAGE,
        windowId,
      })) as CollectTabsResponse | undefined;

      if (!result?.ok) {
        setStatus(result?.error ?? t('popup.failed'));
        return;
      }
      if (result.collected === 0) {
        setStatus(
          result.skippedPinned || result.skippedBlocked
            ? t('popup.nothingSkipped', { details: skippedDetails(result, t) })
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

  const handleMergeDuplicates = useCallback(async () => {
    setStatus('');
    try {
      const windowId = (await browser.windows.getCurrent()).id;
      const result = (await browser.runtime.sendMessage({
        type: MERGE_DUPLICATES_MESSAGE,
        windowId,
      })) as MergeDuplicatesResponse | undefined;

      if (!result?.ok) {
        setStatus(result?.error ?? t('popup.failed'));
        return;
      }
      setStatus(
        result.closed > 0 ? t('popup.mergeResult', { count: result.closed }) : t('popup.mergeNone'),
      );
    } catch {
      setStatus(t('popup.failed'));
    }
  }, [t]);

  const openPage = useCallback((url?: string) => {
    if (url) {
      void (async () => {
        await browser.tabs.create({ url });
        window.close();
      })();
      return;
    }
    void browser.runtime.openOptionsPage();
    window.close();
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

        <div className="popup-card">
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

          <div className="popup-divider" aria-hidden="true" />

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
        </div>

        <button
          type="button"
          className="btn-primary popup-action"
          aria-busy={busy}
          disabled={!isReady || busy}
          onClick={handleCollect}
        >
          {busy ? (
            <>
              <Loader2 size={14} strokeWidth={1.8} className="icon-spin" aria-hidden="true" />
              {t('popup.collecting')}
            </>
          ) : (
            <>
              <Inbox size={15} strokeWidth={1.8} aria-hidden="true" />
              {t('popup.collect')}
            </>
          )}
        </button>

        {/* 常驻一行：占位避免内容变化时 popup 窗口高度跳动 */}
        <output className={status ? 'popup-status' : 'popup-status popup-status-idle'}>
          {status || t('popup.idleHint')}
        </output>

        <div className="popup-links">
          <button type="button" className="popup-link" onClick={handleMergeDuplicates}>
            <Layers size={13} strokeWidth={1.8} aria-hidden="true" />
            {t('popup.mergeDuplicates')}
          </button>
          <button type="button" className="popup-link" onClick={() => openPage()}>
            <SettingsIcon size={13} strokeWidth={1.8} aria-hidden="true" />
            {t('popup.settings')}
          </button>
          <button type="button" className="popup-link" onClick={() => openPage(getClosedTabsUrl())}>
            <History size={13} strokeWidth={1.8} aria-hidden="true" />
            {t('popup.openHistory')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 组装「跳过 N 个固定页 / N 个屏蔽页」的说明 */
function skippedDetails(
  result: { skippedPinned: number; skippedBlocked: number },
  t: (key: 'popup.skippedPinned' | 'popup.skippedBlocked', vars?: Record<string, number>) => string,
): string {
  const parts: string[] = [];
  if (result.skippedPinned) parts.push(t('popup.skippedPinned', { count: result.skippedPinned }));
  if (result.skippedBlocked)
    parts.push(t('popup.skippedBlocked', { count: result.skippedBlocked }));
  return parts.join(', ');
}
