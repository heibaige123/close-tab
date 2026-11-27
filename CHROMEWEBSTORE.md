# Chrome Web Store Listing — Closed tabs

> Last Updated: 2026-11-26

This file is the single source of truth for the store submission: copy each field into the
Developer Dashboard. Sections marked `[REQUIRED]` must be filled in before submitting.

## Store Listing

**Extension Name** [REQUIRED]

Closed tabs

<!-- 必须与 manifest 的 extName 完全一致（public/_locales/en/messages.json → "Closed tabs"）。 -->

**Short Description** [REQUIRED]

Save the tabs you have open into history, close them in one go, and restore any session later.

<!-- 88 字符（上限 132）。与 manifest 的 extDescription 略有差异是允许的，但不要自相矛盾。 -->

**Detailed Description** [REQUIRED]

Close a whole window of tabs without losing anything, then bring them back whenever you need them.

Collecting is one click: everything you have open is saved as a session and closed. Your tabs are grouped by the day you closed them, so "the article I had open on Tuesday" is a scroll, not a guess. Restore a whole session, open it in a new window, or keep just one link.

Filter by title, URL or site when the list gets long. Delete a session, a single link, or clear everything — each of those shows an Undo for a few seconds, and undoing puts back only the thing you removed.

Right-click any page to collect just that tab or the whole window. You can also merge duplicate tabs in one go, and optionally have tabs you have not visited for a while collected automatically.

Your settings sync across your devices. Your tab history stays on the device it was created on.

Everything is local: no account, no sign-in, no server. Nothing you browse is ever sent anywhere.

Available in English and Simplified Chinese; the interface follows your browser language on first run and can be switched at any time.

Found a bug or want a feature? Open an issue at https://github.com/heibaige123/close-tab/issues.

<!-- 禁止写实现细节（API、库、框架、架构）。不要写成"基于 service worker""使用 Dexie"这类。 -->

**Category** [REQUIRED]

Productivity

**Single Purpose** [REQUIRED]

Saves the currently open tabs into a local history and closes them, so they can be restored later.

**Primary Language** [REQUIRED]

English

## Graphics & Assets

| Asset                          | Dimensions          | Status          | Filename                              |
| ------------------------------ | ------------------- | --------------- | ------------------------------------- |
| Store Icon [REQUIRED]          | 128×128 PNG         | ✅ Ready        | `public/icon/128.png`                 |
| Screenshot 1 [REQUIRED]        | 1280×800 or 640×400 | 🟡 Needs update | `docs/screenshots/en/closed-tabs.png` |
| Screenshot 2 [RECOMMENDED]     | 1280×800 or 640×400 | 🟡 Needs update | `docs/screenshots/en/favorites.png`   |
| Screenshot 3 [RECOMMENDED]     | 1280×800 or 640×400 | 🟡 Needs update | `docs/screenshots/en/options.jpg`     |
| Screenshot 4                   | 1280×800 or 640×400 | ⬜ Not created  | —                                     |
| Screenshot 5                   | 1280×800 or 640×400 | ⬜ Not created  | —                                     |
| Small Promo Tile [RECOMMENDED] | 440×280             | ⬜ Not created  | —                                     |
| Marquee Promo Tile             | 1400×560            | ⬜ Not created  | —                                     |

<!-- Status: ⬜ Not created | 🟡 Needs update | ✅ Ready -->

### Screenshot Notes

- **Screenshot 1** — History page with two sessions, the filter bar visible, and one starred link.
  Must show real session content, not an empty state.
- **Screenshot 2** — Favorites page: the flat list of saved links.
- **Screenshot 3** — Settings page: collection scope, blocked domains, idle-collect field.
- **Popup screenshot** — currently stored as `docs/screenshots/en/popup.png` at 250px wide for the
  README; it needs a 1280×800 or 640×400 canvas before it can be submitted.
- All three existing captures predate the sticky filter bar, the icon-only session delete and the
  quieter "Clear history". **Refresh them from the current build before submitting** — outdated
  screenshots are a documented rejection reason.

## Permissions Justification

<!-- 每一项都要能对上真实代码。Dashboard 逐项填写，不能写"needed for the extension to work"。 -->

| Permission     | Type        | Justification                                                                                                                                                                                                                                              |
| -------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`      | permissions | Stores your settings (collection scope, keep limit, blocked domains, language) and the history of sessions you collected. Settings use the browser's synced storage; the tab history stays in local storage on this device.                                |
| `tabs`         | permissions | Reads the title and address of the tabs you choose to collect — that is exactly what a restored session shows. It also closes those tabs and reopens them on restore. Without this permission the browser hides tab addresses and the feature cannot work. |
| `contextMenus` | permissions | Adds the right-click entries "Collect this tab", "Collect this window" and "Merge duplicate tabs" on pages and on the toolbar icon.                                                                                                                        |
| `alarms`       | permissions | Runs the optional daily job that collects tabs you have not visited for N days, and clears the toolbar count after a context-menu action. Only scheduled while that option is enabled.                                                                     |
| `favicon`      | permissions | Draws each site's own icon next to its title in the history list, so a list of links stays scannable. Icons come from the browser's local favicon cache. Chromium only — this permission is not requested in the Firefox build.                            |

No `host_permissions` are requested: the extension never reads or modifies page content.

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

<!-- CWS 把 "collect" 定义为"传输到设备之外"。本扩展没有任何网络请求，因此选 No。
     但必须在下方明确说明本地存储了什么，避免审核认为声明与行为不符。 -->

No data about you is collected: there is no analytics, no telemetry, no remote logging, and no
server operated by this extension. Your tab history is never uploaded.

One third-party request does exist and is disclosed below and in the privacy policy: the history
page loads its typeface from Google Fonts.

What it stores **locally** and why:

| Stored locally                                                     | Where                    | Why                                               | Leaves the device?                                               |
| ------------------------------------------------------------------ | ------------------------ | ------------------------------------------------- | ---------------------------------------------------------------- |
| Titles and addresses of tabs you collected                         | IndexedDB on this device | Shown in the history list so you can restore them | No                                                               |
| Links you starred                                                  | IndexedDB on this device | The Favorites list                                | No                                                               |
| Settings (scope, keep limit, blocked domains, idle days, language) | Browser synced storage   | So your preferences follow you between devices    | Synced by the browser vendor's own sync, never by this extension |

**Third-party request (disclosed, not data collection):**

| Request                                               | Destination                                 | What it reveals                                       | What it does not carry                                                                                |
| ----------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Typeface stylesheet + font files for the history page | `fonts.googleapis.com`, `fonts.gstatic.com` | The IP address and user agent any web request carries | No tab data, no identifiers, no cookies set by the extension, no query parameters describing the user |

- If that request fails (offline, blocked, or blocked by policy) the interface falls back to system
  fonts and every feature keeps working.
- The popup and the settings page load nothing remotely.
- Clearing history or favorites in the extension deletes those records immediately.
- Uninstalling removes all local data.
- Blocked domains are honoured before anything is recorded: sites listed there are never saved.

### Data Use Certification

- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]

<https://heibaige123.github.io/close-tab/privacy.html>

<!-- 政策正文已入库：docs/privacy.md（唯一来源，别再往这里抄第二份）。
     上线只差一步：GitHub 仓库 Settings → Pages → Source = "Deploy from a branch" →
     Branch = main, Folder = /docs。开启后上面的地址即生效（首次部署约 1 分钟）。
     提交前务必打开该 URL 确认不是 404 —— 商店会比对这里的地址与数据使用表单。 -->

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]

heibaige123

**Contact Email** [REQUIRED]

heibaige123@qq.com

**Support URL / Email** [RECOMMENDED]

https://github.com/heibaige123/close-tab/issues

**Homepage URL** [RECOMMENDED]

https://github.com/heibaige123/close-tab

## Version History

| Version | Date       | Changes                                                                                                                                                                                                                 | Status |
| ------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1.0.0   | 2026-11-26 | First submission. Collect tabs into daily-grouped sessions and restore them; per-link favorites; filter and sticky day headers; undo for deletes; blocked domains; idle-tab collection; English and Simplified Chinese. | Draft  |

<!-- 发布新版本时：bump package.json version → 这里加一行 → 更新上面的截图与权限说明。 -->

## Review Notes

### Known Issues / Limitations

- **Firefox build is separate**: the Firefox target is a convenience build. `favicon` is a
  Chromium-only permission and is not requested there; site icons fall back to a plain dot.
- **Undo has a time limit**: destructive actions can be undone for about six seconds via the
  bottom-right prompt. It pauses while a keyboard user is focused inside it. Reviewers may ask why
  "Clear history" has no confirmation dialog — the answer is the second-click confirmation plus the
  Undo window.
- **One third-party request**: the history page loads its typeface from Google Fonts. It is declared
  in the privacy policy and in the data-use notes above. A reviewer inspecting traffic will see
  exactly one outbound request pair (stylesheet + font files) and nothing else. Self-hosting the
  typeface would remove it entirely; it is a known follow-up, not a hidden behaviour.
- **No other network access**: no fetch calls, no XHR, no beacons, no analytics endpoint.
- **Very large histories**: the history list is capped by the "Sessions to keep" setting
  (default 50, max 500); older sessions are pruned automatically.

### Rejection History

_None yet._
