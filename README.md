# Closed tabs

**English** | [简体中文](README.zh-CN.md)

A browser extension built with WXT + React + Dexie + Tailwind: save the tabs you have open into history, close them in one go, and restore any session whenever you need it. UI theme: Ghibli.

## Screenshots

Extension popup:

<p align="left">
  <img src="docs/screenshots/en/popup.png" width="260" alt="Popup: collect pinned tabs toggle, language switch, collect button" />
  &nbsp;
  <img src="docs/screenshots/en/popup-pinned-on.png" width="260" alt="Collect pinned tabs turned on" />
</p>

History page:

![History page](docs/screenshots/en/closed-tabs.png)

## Usage

Click the toolbar icon to open the popup:

- **Collect now**: write the open tabs into history, close them, and open the history page.
- **Collect pinned tabs** (off by default): while off, pinned tabs are left alone — neither recorded nor closed. Turn it on and they are collected like everything else.
- **Language**: English or 中文, remembered across sessions.

On the history page you can restore a whole session, delete one session, remove a single tab, or star a session to keep it in Favorites.

Settings live in `browser.storage.local` under the `settings` key (`utils/settings.ts`). The collection logic lives in `utils/tabCollection.ts` and runs in the background, so closing the popup never interrupts it.

## Internationalization

UI strings ship in English and Simplified Chinese.

- On first run the language follows the browser: `zh-*` starts in Chinese, everything else in English.
- Once you pick a language in the popup it is stored in `settings.locale` and wins from then on — even if the browser language changes.
- The history page listens to `storage.onChanged`, so switching the language in the popup updates an open history page immediately.
- Manifest strings (name, description, toolbar tooltip) use `public/_locales/{en,zh_CN}/messages.json` with `default_locale: en`, so the browser localizes them on its own.

Text lives in `i18n/messages/en.ts` (the source of truth for keys and types) and `i18n/messages/zh.ts`; `i18n/index.ts` handles lookup and `{name}` interpolation, `i18n/useI18n.ts` is the React hook. To add a language: create `i18n/messages/<code>.ts`, register it in `MESSAGES`, `LOCALES`, `LOCALE_LABELS` and `LOCALE_HTML_LANG`, and add `public/_locales/<code>/messages.json` if you want the manifest localized too.

## Development

Requires Node `^20.19.0 || >=22.12.0` and pnpm 12 (`packageManager` pins 12.21.0).

```bash
pnpm install
pnpm dev            # Chrome dev mode
pnpm dev:firefox    # Firefox dev mode
pnpm build          # production build
pnpm compile        # TypeScript type check
```

## Code style

Linting with [oxlint](https://oxc.rs/docs/guide/usage/linter/), formatting with [oxfmt](https://oxc.rs/docs/guide/usage/formatter/):

```bash
pnpm lint           # check
pnpm lint:fix       # auto-fix
pnpm format         # format
pnpm format:check   # verify (CI)
pnpm check          # lint + format:check + compile
```

- Rules: `.oxlintrc.json` (correctness=error, suspicious/perf=warn; typescript/react/react-hooks/import/jsx-a11y/promise/unicorn enabled).
- Formatting: `.oxfmtrc.json` (printWidth 100, single quotes, trailing commas `all`, LF).
- Install the `oxc.oxc-vscode` VS Code extension for format-on-save (already configured in `.vscode/`).

Screenshots live in `docs/screenshots/{en,zh}/`.

## License

[MIT](LICENSE) © heibaige123
