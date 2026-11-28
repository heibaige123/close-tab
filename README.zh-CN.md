# 已关闭的标签页

[English](README.md) | **简体中文**

WXT + React + Dexie + Tailwind 写的浏览器扩展：把打开的标签页记进历史，一次性关掉，需要时还原任意会话。界面主题：吉卜力。

## 截图

<p align="left">
  <img src="docs/screenshots/zh/popup.png" width="250" alt="popup：收纳固定页面开关、语言切换、立即收纳" />
  &nbsp;
  <img src="docs/screenshots/zh/popup-pinned-on.png" width="250" alt="打开「收纳固定页面」后固定页也会被收纳" />
</p>

管理页：

![已关闭的标签页管理页](docs/screenshots/zh/closed-tabs.png)

收藏页（点标签页行尾的 ★ 可以把单条网址存下来）：

![收藏页](docs/screenshots/zh/favorites.png)

设置页（`chrome://extensions` → 详细信息 → 扩展程序选项，或侧栏里的 ⚙）：

![设置页](docs/screenshots/zh/options.png)

## 使用

**popup**（点击工具栏图标）：

- **立即收纳** —— 把打开的标签页记进历史、关闭它们，然后打开管理页。
- **收纳固定页面** —— 关闭时固定标签页保持不动（不记录也不关闭）。
- **语言** —— English / 中文，选择会被记住。
- 底部快捷入口：**合并重复** / **设置** / **管理页**。

**右键**页面或工具栏图标可以得到 `仅收纳此标签页`、`收纳当前窗口`、`合并重复标签页`。右键操作不会静默完成——工具栏图标会显示处理了多少个标签页，约 30 秒后自动消失。

**管理页**：

- 会话按日期分组，卡片头上只显示标签页数量与关闭时间；每个会话可以全部还原、**在新窗口打开**、删除（删除图标在悬停或键盘聚焦时才出现）。
- 页面**跟着数据实时变**：在 popup 里收纳之后，已经打开的管理页自己刷新。
- 记录多到三条以上时，顶部会出现**粘性筛选条**，匹配标题、网址和站点。筛选是会话级的——`全部还原` 始终还原整组。日期头也会粘住，滚动时始终知道自己在哪天。
- 每个标签页行尾都有自己的 ★，可以只收藏这一条网址，而不是整组会话。
- 删除会话、删除单个标签页、取消收藏都会出现几秒钟的 **撤销** 提示；撤销只补回被动的那一条。
- `清空历史` 与 `清空收藏` 需要点第二次才真的执行，之后同样可以撤销。
- 读取时显示骨架卡，不会先闪一句「暂无记录」；读取失败会给出错误与重试。

**收藏页**（侧栏 ★）：

- 一条网址一行的平铺列表，行样式与历史页的标签页行一致（图标、标题、网址），点击在新标签页打开。
- 收藏与历史互相独立：清理或删除历史不会影响收藏，收藏某条网址也不会把它从会话里拿走。
- 行尾的垃圾桶取消这一条收藏，`清空收藏` 清掉全部；两者都会弹出可撤销提示。
- 在历史页再点一次实心 ★ 也会把它从收藏里移除。

## 设置

存在 `browser.storage.sync`（同时镜像到 `storage.local`），所以设置能跨设备同步，sync 不可用时也不丢。

| 设置                   | 默认       | 说明                                                         |
| ---------------------- | ---------- | ------------------------------------------------------------ |
| 收纳范围               | 当前窗口   | 只收当前窗口，或所有窗口                                     |
| 收纳固定页面           | 关闭       | 固定标签页是否也被记录并关闭                                 |
| 收纳后打开管理页       | 开启       | 已经开着管理页时直接切过去，不重复开                         |
| 保留会话数             | 50         | 超出后删除最旧的会话（5–500）                                |
| 从旧会话里移除重复网址 | 关闭       | 关闭时每个会话保留自己的标签页；开启时同一网址只留在最新会话 |
| 永不收纳               | 空         | 永不记录/关闭的域名（含子域名）                              |
| 自动收纳闲置标签页     | 0（关闭）  | 每天一次，把超过 N 天没访问的标签页收进历史                  |
| 语言                   | 跟随浏览器 | `zh-*` 浏览器首次为中文，其余英文                            |

## 权限

- `storage` —— 设置与会话数据库
- `tabs` —— 读取、打开、关闭标签页
- `contextMenus` —— 右键菜单项
- `alarms` —— 每日闲置标签页清理
- `favicon` —— 历史列表里的站点图标（`_favicon`；仅 Chromium，Firefox 构建不声明这条权限，图标退化成小圆点）

## 隐私

标签历史只存在你自己的设备上，不上传、不需要账号、没有统计、没有服务器。设置走浏览器自带的同步服务，所以能跟着你换设备。

本扩展**不发起任何网络请求**：界面字体是随包发布的思源黑体子集（68 KB，SIL OFL 1.1），离线渲染完全一致。完整说明（包括数据怎么删、每个权限为什么需要）：**[隐私政策](https://heibaige123.github.io/close-tab/privacy.html)**（正文源文件：[`docs/privacy.md`](docs/privacy.md)）。

## 国际化

界面文案支持英文与简体中文。

- 首次运行语言跟随浏览器：`zh-*` 显示中文，其余英文。
- 在 popup 或设置页选过语言后存进 `settings.locale`，之后一直生效。
- 管理页监听 `storage.onChanged`，切换语言后已打开的页面立刻跟着变。
- manifest 里的名称、描述、工具栏提示、右键菜单走 `public/_locales/{en,zh_CN}/messages.json`（`default_locale: en`）。

文案在 `i18n/messages/en.ts`（键与类型的唯一来源）和 `i18n/messages/zh.ts`；`i18n/index.ts` 负责查表与 `{name}` 插值，`i18n/useI18n.ts` 是 React hook。新增语言：新建 `i18n/messages/<code>.ts`，在 `MESSAGES`、`LOCALES`、`LOCALE_LABELS`、`LOCALE_HTML_LANG` 里登记，再补一份 `public/_locales/<code>/messages.json`。

## 开发

需要 Node `^20.19.0 || >=22.12.0` 与 pnpm 12（`packageManager` 已锁定 12.21.0）。

```bash
pnpm install
pnpm dev            # Chrome 开发模式
pnpm dev:firefox    # Firefox 开发模式
pnpm build          # 生产构建
pnpm compile        # TypeScript 类型检查
pnpm test           # Vitest 单元测试
```

目录：`entrypoints/{background,popup,closed-tabs,options}`；公共逻辑在 `utils/`（设置、标签页收纳、URL 工具）和 `db/`（Dexie）；文案在 `i18n/`。

### 字体

界面字体是自托管的思源黑体子集（`entrypoints/closed-tabs/themes/nuanyun/fonts/noto-sans-sc-subset.woff2`，68 KB，变量字重 100–900，SIL OFL 1.1）。子集里只包含 `i18n/messages/*.ts` 用到的字符；缺字自动回落到同骨架的系统中文黑体。

改过界面文案后重新生成（需要装了 `fonttools` + `brotli` 的 Python）：

```bash
pnpm fonts:subset
```

## 代码规范

Lint 用 [oxlint](https://oxc.rs/docs/guide/usage/linter/)，格式化用 [oxfmt](https://oxc.rs/docs/guide/usage/formatter/)：

```bash
pnpm lint           # 检查
pnpm lint:fix       # 自动修复
pnpm format         # 格式化
pnpm format:check   # 校验格式
pnpm check          # lint + format:check + compile
```

- 规则配置：`.oxlintrc.json`（correctness=error，suspicious/perf=warn，启用 typescript/react/react-hooks/import/jsx-a11y/promise/unicorn）。
- 格式配置：`.oxfmtrc.json`（printWidth 100、单引号、尾逗号 all、LF）。
- VS Code 装 `oxc.oxc-vscode`，保存即格式化（已在 `.vscode/` 里配好）。

## Git 钩子

[simple-git-hooks](https://github.com/toplenboren/simple-git-hooks) 会在 `pnpm install` 时装好钩子；需要手动重装时跑 `pnpm exec simple-git-hooks`。

| 钩子         | 执行内容      | 作用                                                          |
| ------------ | ------------- | ------------------------------------------------------------- |
| `pre-commit` | `lint-staged` | 对暂存文件跑 `oxlint --fix` + `oxfmt`，并把结果重新加入暂存区 |
| `commit-msg` | `commitlint`  | 校验提交信息符合下方规范                                      |
| `pre-push`   | `pnpm test`   | 单测不通过就推不出去                                          |

提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/)：`type(scope): 描述`，类型限定为 `feat`、`fix`、`refactor`、`perf`、`style`、`test`、`docs`、`build`、`ci`、`chore`、`revert`。规则在 `commitlint.config.js`，主题可用中文或英文，最长 90 字符。

```bash
git commit -m "feat(favorites): 支持只收藏单个网址"
git commit -m "fix(db): 清空历史时保留收藏的网址"
```

单次绕过钩子：`SKIP_SIMPLE_GIT_HOOKS=1`。

## CI

`.github/workflows/ci.yml` 在每次 push / PR 跑 `pnpm check`、`pnpm test`、`pnpm build`、`pnpm zip`，并把打包好的扩展作为 artifact 上传。

截图放在 `docs/screenshots/{en,zh}/`。它们是自动生成的，不是手截的：`pnpm build && pnpm shots` 会起一个临时 Chromium profile、加载构建产物、灌入固定演示数据，输出 1280×800 的页面图与 640×576 的 popup 图。演示数据写在脚本里，不涉及任何真实浏览记录。

## 许可证

[MIT](LICENSE) © heibaige123
