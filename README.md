# Closed tabs

**English** | [简体中文](README.zh-CN.md)

A browser extension built with WXT + React + Dexie + Tailwind: save the tabs you have open into history, close them in one go, and restore any session whenever you need it. UI theme: Ghibli.

## Screenshots

<p align="left">
  <img src="docs/screenshots/en/popup.png" width="250" alt="Popup: pinned tabs toggle, language switch, collect button" />
  &nbsp;
  <img src="docs/screenshots/en/popup-pinned-on.png" width="250" alt="Collect pinned tabs turned on" />
</p>

History page:

![History page](docs/screenshots/en/closed-tabs.png)

Favorites page (star any single tab row to keep just that link):

![Favorites page](docs/screenshots/en/favorites.png)

Settings page (`chrome://extensions` → Details → Extension options, or the ⚙ entry in the sidebar):

![Settings page](docs/screenshots/en/options.png)

## Usage

**Popup** (click the toolbar icon):

- **Collect now** — save the open tabs into history, close them, then open the history page.
- **Collect pinned tabs** — off means pinned tabs are left alone (not recorded, not closed).
- **Language** — English or 中文, remembered across sessions.
- **Merge duplicates / Settings / History** — quick entries in the footer.

**Right-click** the page or the toolbar icon for `Collect this tab`, `Collect this window`, and `Merge duplicate tabs`. The toolbar icon then shows how many tabs were handled for about 30 seconds — context-menu actions never happen silently.

**History page**:

- Sessions are grouped by day, each card headed by its tab count and close time; every session can be restored, opened in a **new window**, or deleted (the delete icon appears on hover or keyboard focus).
- The page **follows the data live**: collecting from the popup updates an already-open history tab by itself.
- Once there are three or more items, a **filter bar** sticks to the top and matches titles, URLs, and domains. Filtering keeps whole sessions — `Restore all` always restores the full session. Day headers stick too, so you always know where you are.
- Every tab row has its own ★ — save just that link instead of the whole session.
- Deleting a session, a single tab, or unstarring a link shows an **Undo** toast for a few seconds; undo puts back only that one item.
- `Clear history` and `Clear favorites` take a second click to confirm, then show the same Undo toast.
- While loading you see skeleton cards, never a premature "no sessions yet"; if the read fails you get an error with a retry.

**Favorites page** (sidebar ★):

- One flat list of saved links; every row looks like a tab row on the History page (favicon, title, URL) and opens in a new tab.
- Saved links are independent from history: pruning or clearing sessions keeps them, and starring a link never removes it from the session.
- The trash icon on a row unsaves that link, and `Clear favorites` empties the list; both show the Undo toast.
- Unstarring a tab on the History page removes it here too.

## Settings

Stored in `browser.storage.sync` (with a `storage.local` mirror, so settings follow you across devices and still work when sync is unavailable).

| Setting                                  | Default     | Meaning                                                              |
| ---------------------------------------- | ----------- | -------------------------------------------------------------------- |
| Collect from                             | This window | Only the current window, or every window                             |
| Collect pinned tabs                      | off         | Whether pinned tabs are recorded and closed                          |
| Open history page after collecting       | on          | An already-open history tab is focused instead                       |
| Sessions to keep                         | 50          | Oldest sessions beyond this limit are pruned (5–500)                 |
| Remove repeated URLs from older sessions | off         | Off keeps every session intact; on moves a URL to the newest session |
| Never collect                            | empty       | Domains (and their subdomains) that are never recorded or closed     |
| Collect tabs idle for                    | 0 (off)     | Daily job that collects tabs not visited for N days                  |
| Language                                 | browser     | `zh-*` browsers start in Chinese, everything else in English         |

## Permissions

- `storage` — settings and the session database
- `tabs` — read, open, and close tabs
- `contextMenus` — the right-click actions
- `alarms` — the daily idle-tab job
- `favicon` — site icons in the history list (`_favicon`, Chromium only; the Firefox build does not request it and falls back to a plain dot)

## Privacy

Your tab history is stored on your device and never uploaded: no account, no analytics, no server.
Settings use the browser's own sync service so they follow you between devices.

The extension makes **no network requests at all**. The UI typeface is a 68 KB subset of Noto Sans SC
bundled inside the package (SIL OFL 1.1), so text renders identically offline. Full details,
including the data-deletion story and why each permission exists:
**[privacy policy](https://heibaige123.github.io/close-tab/privacy.html)**
(source: [`docs/privacy.md`](docs/privacy.md)).

## Internationalization

UI strings ship in English and Simplified Chinese.

- On first run the language follows the browser: `zh-*` starts in Chinese, everything else in English.
- Picking a language in the popup or settings page stores it in `settings.locale` and wins from then on.
- The history page listens to `storage.onChanged`, so switching the language updates an open page immediately.
- Manifest strings (name, description, toolbar tooltip, menus) use `public/_locales/{en,zh_CN}/messages.json` with `default_locale: en`.

Text lives in `i18n/messages/en.ts` (the source of truth for keys and types) and `i18n/messages/zh.ts`; `i18n/index.ts` handles lookup and `{name}` interpolation, `i18n/useI18n.ts` is the React hook. To add a language: create `i18n/messages/<code>.ts`, register it in `MESSAGES`, `LOCALES`, `LOCALE_LABELS` and `LOCALE_HTML_LANG`, and add `public/_locales/<code>/messages.json` for the manifest strings.

## Development

Requires Node `^20.19.0 || >=22.12.0` and pnpm 12 (`packageManager` pins 12.21.0).

```bash
pnpm install
pnpm dev            # Chrome dev mode
pnpm dev:firefox    # Firefox dev mode
pnpm build          # production build
pnpm compile        # TypeScript type check
pnpm test           # Vitest unit tests
```

Layout: `entrypoints/{background,popup,closed-tabs,options}`, shared code in `utils/` (settings, tab collection, URL helpers) and `db/` (Dexie), UI text in `i18n/`.

### Fonts

The interface typeface is a self-hosted 68 KB subset of Noto Sans SC (`entrypoints/closed-tabs/themes/nuanyun/fonts/noto-sans-sc-subset.woff2`, variable weight 100–900, SIL OFL 1.1). It contains every character used in `i18n/messages/*.ts` and nothing else — missing glyphs fall back to the system CJK sans, which shares the same skeleton.

After changing UI copy, regenerate it (needs Python with `fonttools` + `brotli`):

```bash
pnpm fonts:subset
```

## Code style

Linting with [oxlint](https://oxc.rs/docs/guide/usage/linter/), formatting with [oxfmt](https://oxc.rs/docs/guide/usage/formatter/):

```bash
pnpm lint           # check
pnpm lint:fix       # auto-fix
pnpm format         # format
pnpm format:check   # verify
pnpm check          # lint + format:check + compile
```

- Rules: `.oxlintrc.json` (correctness=error, suspicious/perf=warn; typescript/react/react-hooks/import/jsx-a11y/promise/unicorn enabled).
- Formatting: `.oxfmtrc.json` (printWidth 100, single quotes, trailing commas `all`, LF).
- Install the `oxc.oxc-vscode` VS Code extension for format-on-save (already configured in `.vscode/`).

## Git hooks

[simple-git-hooks](https://github.com/toplenboren/simple-git-hooks) installs the hooks on `pnpm install`; run `pnpm exec simple-git-hooks` to reinstall them by hand.

| Hook         | Runs          | What it enforces                                                    |
| ------------ | ------------- | ------------------------------------------------------------------- |
| `pre-commit` | `lint-staged` | `oxlint --fix` + `oxfmt` on staged files, then re-stages the result |
| `commit-msg` | `commitlint`  | Conventional Commit headers (see below)                             |
| `pre-push`   | `pnpm test`   | Unit tests must be green before anything leaves the repo            |

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) — `type(scope): subject`, with types limited to `feat`, `fix`, `refactor`, `perf`, `style`, `test`, `docs`, `build`, `ci`, `chore`, `revert`. Rules live in `commitlint.config.js`; the subject may be English or Chinese and up to 90 characters.

```bash
git commit -m "feat(favorites): 支持只收藏单个网址"
git commit -m "fix(db): keep saved links when history is cleared"
```

Set `SKIP_SIMPLE_GIT_HOOKS=1` to bypass the hooks for one command.

## CI

`.github/workflows/ci.yml` runs `pnpm check`, `pnpm test`, `pnpm build` and `pnpm zip` on every push and pull request, and uploads the packaged extension as an artifact.

Screenshots live in `docs/screenshots/{en,zh}/`. They are generated, not hand-taken: `pnpm build && pnpm shots` launches a throwaway Chromium profile, loads the built extension, seeds fixed demo data and captures 1280×800 pages plus 640×576 popups. Demo data lives in the script, so no personal browsing data is involved.

## License

[MIT](LICENSE) © heibaige123
