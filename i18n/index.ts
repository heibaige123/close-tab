import { en, type MessageKey } from './messages/en';
import { zh } from './messages/zh';

export type { MessageKey };

export type Locale = 'en' | 'zh';

/** 支持的语言，顺序即 popup 里切换器的顺序 */
export const LOCALES: Locale[] = ['en', 'zh'];

export const DEFAULT_LOCALE: Locale = 'en';

/** 语言自称，不跟随界面语言翻译 */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
};

/** `<html lang>` 用 */
export const LOCALE_HTML_LANG: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-CN',
};

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, zh };

export type TranslateVars = Record<string, string | number>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as string[]).includes(value);
}

/** 没手动选过语言时按浏览器语言猜：zh-* → 中文，其余 → 英文 */
export function detectLocale(): Locale {
  const languages =
    typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  const first = languages[0]?.toLowerCase() ?? '';
  return first.startsWith('zh') ? 'zh' : DEFAULT_LOCALE;
}

/** 取文案，支持 {name} 形式的具名插值 */
export function translate(locale: Locale, key: MessageKey, vars?: TranslateVars): string {
  const template = MESSAGES[locale][key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
