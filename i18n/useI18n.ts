import { useCallback, useEffect, useState } from 'react';
import {
  detectLocale,
  DEFAULT_LOCALE,
  LOCALE_HTML_LANG,
  translate,
  type Locale,
  type MessageKey,
  type TranslateVars,
} from '@/i18n';
import { getSettings, updateSettings, watchSettings, type Settings } from '@/utils/settings';

export type UseI18nReturn = {
  locale: Locale;
  /** 手动切换语言并持久化 */
  setLocale: (locale: Locale) => Promise<void>;
  t: (key: MessageKey, vars?: TranslateVars) => string;
  ready: boolean;
};

/** 手选的语言优先，否则按浏览器语言 */
const resolveLocale = (settings: Settings): Locale => settings.locale ?? detectLocale();

/**
 * 界面文案与语言切换
 *
 * 语言存在 settings.locale 里，所以 popup 改了之后，已经打开的管理页
 * 会通过 watchSettings（WXT storage 的 watch）实时跟随。
 */
export function useI18n(): UseI18nReturn {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const sync = async () => {
      const settings = await getSettings();
      if (!active) return;
      setLocaleState(resolveLocale(settings));
      setReady(true);
    };
    void sync();

    const unwatch = watchSettings((settings) => {
      setLocaleState(resolveLocale(settings));
    });

    return () => {
      active = false;
      unwatch();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = LOCALE_HTML_LANG[locale];
  }, [locale]);

  const setLocale = useCallback(async (next: Locale) => {
    setLocaleState(next);
    await updateSettings({ locale: next });
  }, []);

  const t = useCallback(
    (key: MessageKey, vars?: TranslateVars) => translate(locale, key, vars),
    [locale],
  );

  return { locale, setLocale, t, ready };
}
