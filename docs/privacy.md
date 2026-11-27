---
title: Privacy Policy
description: How the Closed tabs browser extension handles your data.
---

# Closed tabs — Privacy Policy

**Last updated: 2026-11-26** · Applies to version 1.0.0 and later.

Closed tabs saves the tabs you have open into a local history and closes them, so you can restore
them later. This page explains exactly what that means for your data.

## The short version

- Your tab history never leaves your device. There is no account, no sign-in, and no server
  operated by this extension.
- There is no analytics, no telemetry, no advertising, and no tracking of any kind.
- One third-party request exists: the history page loads its typeface from Google Fonts. It carries
  no data about you beyond the IP address any web request reveals.

## What the extension stores, and where

| What                                                                         | Where                                   | Why                                               |
| ---------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------- |
| Titles and addresses of the tabs you collected                               | IndexedDB on this device                | Shown in the history list so you can restore them |
| Links you starred                                                            | IndexedDB on this device                | The Favorites list                                |
| Settings: collection scope, keep limit, blocked domains, idle days, language | Your browser's synced extension storage | So your preferences follow you between devices    |

Your **tab history** (the first two rows) is stored only on the device where you collected it. It is
never synced and never uploaded.

Your **settings** use the browser's own sync service (for example Chrome Sync or Firefox Sync), so
they can follow you to your other devices. That sync is operated by your browser vendor under their
privacy policy — this extension only reads and writes the values.

## Third-party requests

The history page loads its typeface (Zen Maru Gothic) from **Google Fonts**
(`fonts.googleapis.com`, `fonts.gstatic.com`).

- That request reveals your IP address and browser user agent to Google, as any web request does.
- No tab data, browsing history or identifiers are attached to it. There are no cookies set by this
  extension and no query parameters describing you.
- If the request fails — offline, blocked, or blocked by policy — the interface falls back to your
  system fonts and everything keeps working.

Google's handling of those requests is described in
[Google's privacy policy](https://policies.google.com/privacy).

The popup and the settings page do not load anything remotely.

## What the extension does not do

- It does not read the content of the pages you visit. It only reads the title and address of tabs
  you explicitly collect.
- It does not modify any page.
- It does not record anything from a domain you added to **Never collect** — those tabs are skipped
  before a session is created.
- It does not send your data to the developer, to advertisers, or to any third party other than the
  font request described above.
- It does not sell data. It has no data to sell.

## Permissions and why they exist

| Permission     | Why it is requested                                                                        |
| -------------- | ------------------------------------------------------------------------------------------ |
| `storage`      | Save your settings and the sessions you collected                                          |
| `tabs`         | Read the title and address of the tabs you collect, close them, and reopen them on restore |
| `contextMenus` | The right-click entries for collecting a tab or window                                     |
| `alarms`       | The optional daily job that collects tabs you have not visited for a while                 |
| `favicon`      | Show each site's icon in the list, from the browser's local icon cache (Chromium only)     |

The extension requests no host permissions: it never runs on, reads, or changes the pages you visit.

## Deleting your data

- **Clear history** and **Clear favorites** in the extension delete those records immediately.
- Individual sessions and single links can be deleted at any time.
- Uninstalling the extension removes everything it stored on that device.
- Settings that synced to other devices are removed from the browser's sync storage when you change
  or clear them; the sync service itself is managed by your browser vendor.

## Changes to this policy

If a future version changes what is collected or where it goes, this page will be updated and the
change noted in the extension's version history before that version is published.

## Contact

Questions or concerns: [open an issue](https://github.com/heibaige123/close-tab/issues) or email
<heibaige123@qq.com>.
