# 已关闭的标签页

[English](README.md) | **简体中文**

WXT + React + Dexie + Tailwind 写的浏览器扩展：把打开的标签页记进历史，一次性关掉，需要时还原任意会话。界面主题：吉卜力。

## 截图

扩展 popup：

<p align="left">
  <img src="docs/screenshots/zh/popup.png" width="260" alt="popup：收纳固定页面开关、语言切换、立即收纳" />
  &nbsp;
  <img src="docs/screenshots/zh/popup-pinned-on.png" width="260" alt="打开「收纳固定页面」后固定页也会被收纳" />
</p>

管理页：

![已关闭的标签页管理页](docs/screenshots/zh/closed-tabs.png)

## 使用

点击工具栏图标打开 popup：

- **立即收纳**：把打开的标签页写进历史，关闭它们，并打开管理页。
- **收纳固定页面**（默认关闭）：关闭时固定标签页保持不动——既不记录也不关闭；打开后固定页也会被一起收纳。
- **语言**：English / 中文，选择会被记住。

管理页里可以还原整个会话、删除某个会话、删掉单条标签页，或者点星标把会话收进「收藏」。

设置存放在 `browser.storage.local` 的 `settings` 键下（`utils/settings.ts`）；收纳逻辑在 `utils/tabCollection.ts`，由 background 执行，所以 popup 关掉也不会中断收纳。

## 国际化

界面文案支持英文与简体中文。

- 首次运行时语言跟随浏览器：`zh-*` 显示中文，其余显示英文。
- 在 popup 里手动选过语言后，选择会存进 `settings.locale` 并一直生效，即使之后浏览器语言变了。
- 管理页监听 `storage.onChanged`，所以在 popup 里切换语言，已经打开的管理页会立刻跟着变。
- manifest 里的名称、描述、工具栏提示走 `public/_locales/{en,zh_CN}/messages.json`（`default_locale: en`），由浏览器自行本地化。

文案在 `i18n/messages/en.ts`（键与类型的唯一来源）和 `i18n/messages/zh.ts`；`i18n/index.ts` 负责查表与 `{name}` 插值，`i18n/useI18n.ts` 是 React hook。要新增语言：新建 `i18n/messages/<code>.ts`，在 `MESSAGES`、`LOCALES`、`LOCALE_LABELS`、`LOCALE_HTML_LANG` 里登记，并补一份 `public/_locales/<code>/messages.json`（如果 manifest 也要本地化）。

## 开发

需要 Node `^20.19.0 || >=22.12.0` 与 pnpm 12（`packageManager` 已锁定 12.21.0）。

```bash
pnpm install
pnpm dev            # Chrome 开发模式
pnpm dev:firefox    # Firefox 开发模式
pnpm build          # 生产构建
pnpm compile        # TypeScript 类型检查
```

## 代码规范

Lint 用 [oxlint](https://oxc.rs/docs/guide/usage/linter/)，格式化用 [oxfmt](https://oxc.rs/docs/guide/usage/formatter/)：

```bash
pnpm lint           # 检查
pnpm lint:fix       # 自动修复
pnpm format         # 格式化
pnpm format:check   # 校验格式（CI 用）
pnpm check          # lint + format:check + compile
```

- 规则配置：`.oxlintrc.json`（correctness=error，suspicious/perf=warn，启用 typescript/react/react-hooks/import/jsx-a11y/promise/unicorn）。
- 格式配置：`.oxfmtrc.json`（printWidth 100、单引号、尾逗号 all、LF）。
- VS Code 装 `oxc.oxc-vscode`，保存即格式化（已在 `.vscode/` 里配好）。

截图放在 `docs/screenshots/{en,zh}/`。

## 许可证

[MIT](LICENSE) © heibaige123
