import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { LOCALE_LABELS, LOCALES } from '@/i18n';
import { useI18n } from '@/i18n/useI18n';
import {
  DEFAULT_SETTINGS,
  getSettings,
  IDLE_DAYS_RANGE,
  KEEP_SESSIONS_RANGE,
  updateSettings,
  type CollectScope,
  type Settings,
} from '@/utils/settings';
import { parseDomainList } from '@/utils/url';

const REPO_URL = 'https://github.com/heibaige123/close-tab';

/** 设置页：收纳范围、屏蔽域名、自动化、语言、关于 */
export default function App() {
  const { t, locale, setLocale, ready: localeReady } = useI18n();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [blockedText, setBlockedText] = useState('');
  const [saved, setSaved] = useState(false);
  const [shortcut, setShortcut] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const stored = await getSettings();
      setSettings(stored);
      setBlockedText(stored.blockedDomains.join('\n'));
      setReady(true);
    };
    void load();
  }, []);

  useEffect(() => {
    const loadShortcut = async () => {
      const commands = await browser.commands.getAll();
      const match = commands.find((command) => command.name === 'collect-tabs');
      setShortcut(match?.shortcut || null);
    };
    void loadShortcut();
  }, []);

  useEffect(() => {
    document.title = `${t('options.title')} · ${t('app.name')}`;
  }, [t]);

  const flashSaved = useCallback(() => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }, []);

  const patch = useCallback(
    async (next: Partial<Settings>) => {
      setSettings(await updateSettings(next));
      flashSaved();
    },
    [flashSaved],
  );

  const saveBlockedDomains = useCallback(async () => {
    const domains = parseDomainList(blockedText);
    setBlockedText(domains.join('\n'));
    await patch({ blockedDomains: domains });
  }, [blockedText, patch]);

  const version = browser.runtime.getManifest().version;
  const isReady = ready && localeReady;

  return (
    <div className="app-shell options-shell">
      <div className="nuanyun-scene" aria-hidden="true" />
      <main className="options-main">
        <header className="options-header">
          <div>
            <h1 className="popup-title options-title">{t('options.title')}</h1>
            <p className="popup-subtitle">{t('options.subtitle')}</p>
          </div>
          <span className="options-saved" data-visible={saved}>
            {t('options.saved')}
          </span>
        </header>

        <section className="options-card">
          <h2 className="options-section">{t('options.sectionCollection')}</h2>

          <Row title={t('options.scope')}>
            <Segmented<CollectScope>
              label={t('options.scope')}
              value={settings.collectScope}
              disabled={!isReady}
              options={[
                { value: 'window', label: t('options.scopeWindow') },
                { value: 'all', label: t('options.scopeAll') },
              ]}
              onChange={(value) => void patch({ collectScope: value })}
            />
          </Row>

          <Row title={t('popup.pinnedLabel')} hint={t('popup.pinnedHintOff')}>
            <Switch
              label={t('popup.pinnedLabel')}
              checked={settings.collectPinnedTabs}
              disabled={!isReady}
              onChange={() => void patch({ collectPinnedTabs: !settings.collectPinnedTabs })}
            />
          </Row>

          <Row title={t('options.autoOpenHistory')} hint={t('options.autoOpenHistoryHint')}>
            <Switch
              label={t('options.autoOpenHistory')}
              checked={settings.autoOpenHistory}
              disabled={!isReady}
              onChange={() => void patch({ autoOpenHistory: !settings.autoOpenHistory })}
            />
          </Row>

          <Row title={t('options.keepSessions')} hint={t('options.keepSessionsHint')}>
            <input
              type="number"
              className="options-number"
              aria-label={t('options.keepSessions')}
              min={KEEP_SESSIONS_RANGE.min}
              max={KEEP_SESSIONS_RANGE.max}
              value={settings.keepSessions}
              disabled={!isReady}
              onChange={(event) => void patch({ keepSessions: Number(event.target.value) })}
            />
          </Row>

          <Row title={t('options.dedupe')} hint={t('options.dedupeHint')}>
            <Switch
              label={t('options.dedupe')}
              checked={settings.dedupeAcrossSessions}
              disabled={!isReady}
              onChange={() => void patch({ dedupeAcrossSessions: !settings.dedupeAcrossSessions })}
            />
          </Row>
        </section>

        <section className="options-card">
          <h2 className="options-section">{t('options.sectionBlocking')}</h2>
          <p className="options-hint">{t('options.blockedHint')}</p>
          <textarea
            className="options-textarea"
            aria-label={t('options.sectionBlocking')}
            placeholder={t('options.blockedPlaceholder')}
            rows={4}
            value={blockedText}
            spellCheck={false}
            onChange={(event) => setBlockedText(event.target.value)}
            onBlur={() => void saveBlockedDomains()}
          />
        </section>

        <section className="options-card">
          <h2 className="options-section">{t('options.sectionAutomation')}</h2>
          <Row title={t('options.idleDays')} hint={t('options.idleDaysHint')}>
            <div className="options-number-group">
              <input
                type="number"
                className="options-number"
                aria-label={t('options.idleDays')}
                min={IDLE_DAYS_RANGE.min}
                max={IDLE_DAYS_RANGE.max}
                value={settings.autoCollectIdleDays}
                disabled={!isReady}
                onChange={(event) =>
                  void patch({ autoCollectIdleDays: Number(event.target.value) })
                }
              />
              <span className="options-unit">{t('options.days')}</span>
            </div>
          </Row>
          <Row title={t('options.shortcut')}>
            <span className="options-value">{shortcut ?? t('options.shortcutNone')}</span>
          </Row>
        </section>

        <section className="options-card">
          <h2 className="options-section">{t('options.sectionLanguage')}</h2>
          <Row title={t('popup.language')}>
            <Segmented
              label={t('popup.language')}
              value={locale}
              options={LOCALES.map((code) => ({ value: code, label: LOCALE_LABELS[code] }))}
              onChange={(value) => void setLocale(value)}
            />
          </Row>
        </section>

        <section className="options-card">
          <h2 className="options-section">{t('options.sectionAbout')}</h2>
          <Row title={t('options.version', { version })}>
            <div className="options-links">
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                {t('options.sourceCode')}
              </a>
              <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
                {t('options.reportIssue')}
              </a>
            </div>
          </Row>
        </section>
      </main>
    </div>
  );
}

type RowProps = {
  title: string;
  hint?: string;
  children: ReactNode;
};

function Row({ title, hint, children }: RowProps) {
  return (
    <div className="options-row">
      <div className="min-w-0">
        <p className="options-label">{title}</p>
        {hint ? <p className="options-hint">{hint}</p> : null}
      </div>
      <div className="options-control">{children}</div>
    </div>
  );
}

type SwitchProps = {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
};

function Switch({ label, checked, disabled = false, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      className="opt-switch"
      data-on={checked}
      disabled={disabled}
      onClick={onChange}
    >
      <span className="opt-switch-knob" />
    </button>
  );
}

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  disabled?: boolean;
  onChange: (value: T) => void;
};

function Segmented<T extends string>({
  label,
  value,
  options,
  disabled = false,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="opt-segment">
      {options.map((option) => (
        <label
          key={option.value}
          className="opt-segment-option"
          data-active={value === option.value}
        >
          <input
            type="radio"
            name={`segment-${label}`}
            value={option.value}
            checked={value === option.value}
            disabled={disabled}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
