---
name: Closed tabs
description: 吉卜力式暖色乡野午后 — 纸岛、麦芽金与圆头日文字
colors:
  malt-gold: '#e8a830'
  malt-gold-hover: '#d09020'
  malt-gold-ink: '#8a5f14'
  ink-on-accent: '#33291a'
  ink-on-accent-hover: '#2b2216'
  moss-green: '#68a078'
  moss-green-ink: '#3f6b4f'
  warm-clay: '#d08070'
  warm-clay-ink: '#a8493a'
  camphor-ink-strong: '#4a4038'
  camphor-ink-soft: '#6f6255'
  camphor-ink-faint: '#7c6f61'
  paper-cream: '#fbf8f2'
  afternoon-sky: '#e8f0f8'
  sky-top: '#e4f2fa'
  sky-warm: '#fbf6ee'
  old-sand-line: 'rgb(212 180 140 / 0.38)'
  old-sand-line-strong: 'rgb(196 160 120 / 0.52)'
  island-paper: 'rgb(255 252 248 / 0.38)'
  island-paper-raised: 'rgb(255 252 248 / 0.48)'
  nav-active-fill: 'rgb(240 224 168 / 0.32)'
  fav-active-fill: 'rgb(168 212 176 / 0.34)'
  nav-fav-active-border: 'rgb(120 168 136 / 0.32)'
  scene-sun: 'rgb(255 248 224 / 0.55)'
  scene-sun-soft: 'rgb(255 248 224 / 0.42)'
  scene-grass: 'rgb(216 238 200 / 0.28)'
  scene-grass-soft: 'rgb(216 238 200 / 0.18)'
  scene-cloud-dot: 'rgb(255 255 255 / 0.28)'
typography:
  display:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: 'clamp(1.5rem, 3.5vw, 1.75rem)'
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: '0.03em'
  headline:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: '0.98rem'
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: '-0.02em'
  body:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: '-0.008em'
  label:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: '0.8rem'
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: '0.02em'
  caption:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: '0.72rem'
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: '0.02em'
  metric:
    fontFamily: 'Noto Sans SC, PingFang SC, Hiragino Sans GB, Microsoft YaHei, system-ui, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.01em'
    fontFeature: 'tnum'
rounded:
  card: '1.35rem'
  btn: '2rem'
  control: 'calc(2rem - 0.125rem)'
  island: '18px 10px 18px 10px'
  island-md: '14px 8px 14px 8px'
  island-sm: '12px 7px 12px 7px'
  pill: '9999px'
  favicon: '0.2rem'
spacing:
  island-padding: '1.75rem'
  card-padding: '1rem'
  card-padding-md: '1.25rem'
  row-padding: '0.4rem 0.5rem'
  session-gap: '1.25rem'
  body-pad-top: '0.875rem'
  body-pad-bottom: '3rem'
components:
  button-primary:
    backgroundColor: '{colors.malt-gold}'
    textColor: '#33291a'
    rounded: '{rounded.btn}'
    padding: '0.375rem 1rem'
    height: '2rem'
  button-primary-hover:
    backgroundColor: '{colors.malt-gold-hover}'
    textColor: '#2b2216'
    rounded: '{rounded.btn}'
    height: '2rem'
  button-danger:
    backgroundColor: 'rgb(208 128 112 / 0.12)'
    textColor: '{colors.warm-clay-ink}'
    rounded: '{rounded.btn}'
    padding: '0.375rem 1rem'
    height: '2rem'
  session-btn:
    backgroundColor: '{colors.island-paper-raised}'
    textColor: '{colors.camphor-ink-soft}'
    rounded: '{rounded.btn}'
    padding: '0 0.7rem'
    height: '2rem'
  session-btn-accent:
    backgroundColor: '{colors.nav-active-fill}'
    textColor: '{colors.malt-gold-ink}'
    rounded: '{rounded.btn}'
    padding: '0 0.7rem'
    height: '2rem'
  island-card:
    backgroundColor: '{colors.island-paper-raised}'
    textColor: '{colors.camphor-ink-strong}'
    rounded: '{rounded.island-md}'
    padding: '{spacing.card-padding}'
  island-shell:
    backgroundColor: '{colors.island-paper}'
    rounded: '{rounded.island}'
    padding: '{spacing.island-padding}'
  nav-item-active:
    backgroundColor: '{colors.nav-active-fill}'
    textColor: '{colors.camphor-ink-strong}'
    rounded: '{rounded.island-md}'
    width: '4.25rem'
    height: '4.25rem'
  nav-item-favorites-active:
    backgroundColor: '{colors.fav-active-fill}'
    textColor: '{colors.moss-green-ink}'
    rounded: '{rounded.island-md}'
    width: '4.25rem'
    height: '4.25rem'
  tab-star-active:
    backgroundColor: '{colors.nav-active-fill}'
    textColor: '{colors.malt-gold-ink}'
    rounded: '{rounded.control}'
    size: '1.65rem'
  badge:
    backgroundColor: '{colors.nav-active-fill}'
    textColor: '{colors.camphor-ink-strong}'
    rounded: '{rounded.island-sm}'
    padding: '0.25rem 0.75rem'
---

# Design System: Closed tabs

## Overview

**Creative North Star: "樟树下的候车站"**

这是一个把标签页当长椅用的界面。人不整理、不归档、不命名，只是把手里这一摞东西放下就走；回来时靠天色（今天 / 昨天 / 更早）认出它们。所以界面上没有文件夹、没有树、没有标签云——只有一叠按时间码好的纸片，安静地停在乡野午后的光里。永远不催促，也不用红色喊人。

世界观落在两层材质上：**底是风景**（天空到草地的竖向渐变、远山剪影、两朵缓慢漂移的云、地面上的草叶），**上是纸岛**（半透明暖白面板 + 1px 暖砂描边 + 1px 白色内光 + 微到几乎看不见的硬偏移阴影）。风景永远从纸岛的边缘和缝隙里透出来——正是因为"背后有地方"，这批被关掉的东西才显得是被放在那儿，而不是被删掉。

字体只有一种声音：思源黑体（Noto Sans SC）子集。不做衬线/等宽的对比，不用第二个家族换语气；数字靠 `tabular-nums` 而不是换字体。字体自带进包里（68 KB 变量子集，OFL），所以中文不再看系统脸色，也没有任何第三方请求。字号普遍偏小（正文 0.82–0.94rem，提示 0.70–0.78rem）——这是刻意的：一屏里能看见更多标签，才是这个产品的用处。

**动作语法**：入场是 10px 上浮 + `rotate(-0.4deg)` 的轻微摆正（520ms / 480ms，`cubic-bezier(0.22, 1, 0.36, 1)`），会话卡片依次延迟 60 / 120 / 180ms 落下；云 14s / 16s 交替漂移，环境光 10s 呼吸。悬浮**不加位移动画**（`transform: none`），只让纸变厚一点、描边深一点——移动是纸片被风吹，不是按钮在跳。`:active` 才是唯一的缩放（0.98）。

**Key Characteristics:**

- 暖白纸岛浮在固定的乡野风景上，风景从半透明处透出
- 单一圆头字族，小字号密排，数字等宽
- 一个强色（麦芽金）只做面，文字用它的深琥珀影
- 阴影是纸的厚度（硬偏移、极低透明度），不是光
- 大面板圆角统一、小岛屿四角错开
- 状态过渡 160–200ms，入场 320–520ms，全部尊重 `prefers-reduced-motion`

## Colors

整张调色板都从"午后阳光照在暖纸上"取色：所有中性色都偏褐，连阴影的 tint 都是暖褐（`90 78 68`）而不是黑；唯一的冷色系是天空那三档背景渐变，且饱和度低到接近白。

### Primary

- **麦芽金** (#e8a830)：主按钮的渐变底（上浅下深）、徽标底、活跃星标的底。**只做面，不做字。**
- **深麦芽** (#d09020)：麦芽金在深一档状态里的替代（导航图标 hover、色板里的 `--accent-hover`）。
- **麦芽墨** (#8a5f14)：琥珀色的**文字与图标**形态。恢复按钮、星标激活、链接、`Saved` 提示都走这一档。
- **麦芽底上的墨** (#33291a / hover #2b2216)：主按钮的文字色。两处都不写成字面值，走 `--ink-on-accent` / `--ink-on-accent-hover`——它们本质是「黄色上的深褐」，不是中性色。
- **麦芽软底** (`--accent-soft`，麦芽金 14% 透明）：分段控件的选中底、编辑器输入框外的轻强调。

### Secondary

- **苔痕绿** (#68a078)：收藏这条线的主色（侧栏收藏激活态、标签行 hover 的 URL、星标 hover）。
- **苔痕墨** (#3f6b4f)：绿色版本的文字色（收藏激活的标签、`--warn-ink`）。
- **苔痕软底** (`rgb(168 212 176 / 0.34)`)：收藏激活的填充。

### Tertiary

- **炉床陶土** (#d08070)：唯一用于"删除"的色相。永远不用于装饰。
- **陶土墨** (#a8493a)：删除类文字与图标（按钮、行尾垃圾桶、清空历史）。

### Neutral

- **樟木墨·浓** (#4a4038)：正文、标题、卡片内的主文字。
- **樟木墨·中** (#6f6255)：次级说明、按钮默认态文字、日期分隔。
- **樟木墨·淡** (#7c6f61)：URL、时间戳、提示文字、空态图标。
- **陈纸白** (#fbf8f2)：页面底色（`--bg-0`），面板的不透明白。
- **午后青** (#e8f0f8)：`html` 渐变的起点（`--bg-1`），也是徽标底的一点点掺色。
- **天空顶 / 天空暖** (#e4f2fa / #fbf6ee)：风景渐变的两个停点。
- **旧砂描边** (`rgb(212 180 140 / 0.38)`) 与 **旧砂深描边** (`rgb(196 160 120 / 0.52)`)：所有 1px 分界线、卡片外框、hover 后的边框。

### 场景层（Scenery）

风景是氛围不是界面，所以单独一组 token，不参与控件的语义色：

- **午后日照** (`rgb(255 248 224 / 0.55)` / `0.42`)：页面右上与右下的两块径向暖光。
- **草坡光** (`rgb(216 238 200 / 0.28)` / `0.18`)：左侧草地径向光与底部地面渐变。
- **云点** (`rgb(255 255 255 / 0.28)`)：`app-shell::after` 里那颗小圆点。
- **收藏激活描边** (`rgb(120 168 136 / 0.32)`)：侧栏收藏入口激活态。

**场景层规则.** 风景里的任何颜色都必须走 `--scene-*` 或已有语义 token；直接在 `background` 里写字面值会让它变成「未备案值」，也是改主题时最难找的那类漂移。

### Named Rules

**The Amber Ink Rule（麦芽金只做面）.** `#e8a830` 在陈纸白上只有 1.97:1，**禁止**用作文字或图标色。凡是要被读的琥珀，一律换成 `#8a5f14`（`--accent-ink`）。这条写进了代码注释，不允许被"调亮主色"绕过。

**The No-Cold-Gray Rule（暖中性唯一法）.** 中性色一律带褐，阴影 tint 固定 `90 78 68`。不出现纯灰（`#888` 一类）、不出现带蓝紫的暗面。用户确认这是世界的红线。

**The One Strong Color Rule（强色只有一个）.** 页面里唯一的强色是麦芽金；绿色只属于"收藏/正向"，陶土只属于"删除"。任何第四种色相只允许出现在 favicon 里。

**The Low-Saturation Rule（不要发光）.** 任何颜色不得提高到会"发光"的程度：不做高饱和满色区块、不做霓虹描边、不做彩色 `box-shadow` 光晕（`--accent-ring` 只是 0.22 透明度的同色阴影，不是光）。

## Typography

**Display / Body / Label / Metric Font:** 同一个字族 —— 思源黑体 Noto Sans SC（自托管子集 68 KB，变量轴 100–900），回落 `PingFang SC → Hiragino Sans GB → Microsoft YaHei → system-ui`。
**Mono:** 无独立等宽字族 —— 数字统一用 `font-variant-numeric: tabular-nums` 达成等宽。

**Character:** 一个字族、四种字重（400 / 500 / 600 / 700，外加标题的 650）走完全部界面。中性的现代黑体，笔画匀、字面方正、小字密度高时不糊——这是"一屏看见更多标签"这个产品主张的字形保障。唯一的例外是 favicon 与用户内容（标题、URL 里的原文），它们不参与排版系统。

**为什么不是圆体（2026-11 决定）.** 原先用的是 Zen Maru Gothic —— 日文字体，简体覆盖只有 50%。实测界面的 202 个汉字里有 49 个（24%）缺字形，95 条中文文案里 69 条被拆成"一半圆体一半系统黑体"，同一个词里两种笔画。要保住圆角就得再引入一款简体圆体（资源圆体一类）并承担子集维护；用户选了更稳的一条：整体换成思源黑体，中英一致、覆盖 100%、体积更小。**这条决定优先于"圆润手作感"的措辞**——界面语气继续靠配色、圆角半径、留白和动效承担，不靠字体。

**实现.** `entrypoints/closed-tabs/themes/nuanyun/fonts.css` 声明 `@font-face`，字体文件是同目录的 `fonts/noto-sans-sc-subset.woff2`；子集只含 `i18n/messages/*.ts` 里出现过的字符（约 326 个），改过文案就跑 `pnpm fonts:subset` 重新生成。许可 SIL OFL 1.1，`public/fonts/OFL.txt` 随产物一起发布。缺字时的回落是同骨架的系统黑体，肉眼几乎无感——这也是选自托管子集而不是完整 17 MB 字体的原因。

### Hierarchy

- **Display** (700, `clamp(1.5rem, 3.5vw, 1.75rem)`, line-height 1.25, tracking `+0.03em`)：页面主标题（`h1.page-title`）。**注意方向翻转**：主题层把基础层的负字距改成了正字距——圆头大字加一点开距才不挤。
- **Headline** (600, 0.98rem, line-height 1.3, tracking `-0.02em`)：会话卡片的"N tabs"、弹出窗口标题（1rem / 650）、设置页小节标题（0.82rem / 650）。
- **Title** (600, 0.82rem)：行标签（`popup-row-label`、`options-label`）、导航文字（0.6875rem / 600 / tracking `0.06em`）。
- **Body** (400, 0.9375rem, line-height 1.6)：标签标题。次级行（URL）0.8125rem / `#7c6f61`。**不要**把正文抬到 1rem —— 密度即功能。
- **Label** (600, 0.8rem, tracking `0.02em`)：所有按钮文字（主按钮、会话按钮）。
- **Caption** (400, 0.72rem, line-height 1.35)：提示、`Saved`、页脚寄语（0.75rem / 500 / tracking `0.08em`）。会话时间戳是 `HH:mm`（**不到秒**）——日期已经写在它上方的日期头里，重复一遍只是噪音。
- **Metric** (700, 1.375rem, line-height 1, tabular-nums)：会话卡里的标签数字，`vertical-align: -0.06em` 让它与 0.8125rem 的"N tabs"基线对齐。

### Named Rules

**The One-Voice Rule（一个声音）.** 不引入第二个字族来表达层级；层级只靠字号、字重、颜色。需要强调数字时用 `tabular-nums`，不要换等宽字体。字体文件只有一份自托管子集，缺字靠同骨架的系统黑体兜底，而不是再挂一个 webfont。

**The Dense Type Rule（小字密排）.** 正文 0.82–0.94rem、辅助 0.70–0.78rem、行高 1.45–1.6。这是用户确认的现状与选择：同一屏能看见更多标签 > 单行更好读。整体抬一档字号属于产品决策，不属于视觉调整。

**The No Shouting Rule（不用大写喊）.** 全大写只出现在 `tracking` 极小的导航标签（11px）上，且靠字距而非粗体取胜。不使用 `text-transform: uppercase` 做大标题。

## Layout

**两种骨架，一套间距。**

- **全页（History / Favorites）**：固定胶囊侧栏 `w-24`（6rem）贴在左侧，内含三个 4.25rem 高的纵向入口，设置固定贴底（`margin-top: auto`）；内容区 `padding-left: 7rem`（≥768px）、`max-width: 72rem`（`max-w-6xl`）。侧栏高度 `100dvh - 上下 body padding - 1rem`，永远不撑出滚动条。
- **弹出窗口**：`width: 320px` 写死，`min-height: 288px` 写死 —— 后者是为了 React 挂载前窗口不先塌成一条再跳回来。内部是横向两栏的行式布局（标签 0.82rem / 右侧控件），一整件事在一屏里说完。
- **设置页**：单列 `max-width: 44rem`，行与行之间用**虚线**分隔（`border-top: 1px dashed`，比实线更弱），`padding: 2rem 1.25rem 3rem`。

**节奏**：会话列表 `gap: 1.25rem`，日期组之间 `space-y-5`（同为 1.25rem）——即"组"和"卡"用同一个间距，读起来是一层而不是两层。卡片内边距 `1rem`（≥768px 时 `1.25rem`），岛屿外壳 `1.75rem`。标签行 `padding: 0.4rem 0.5rem`，行内 `gap: 0.25rem / 0.625rem`。

**粘性导航**：长历史里有两个东西粘住顶部。

- **筛选条**：`position: sticky; top: 0`（贴视口顶端——留出 body padding 会让 14px 内容从条上方穿过去），高 2.25rem，胶囊描边 + `blur(12px)` 背景。**会话数 ≥ 3 时才出现**——为三个会话先给一个搜索框是噪音。`main-wrap.has-filter` 把 `--filter-h` 设为 2.75rem。
- **日期头**：`top: calc(var(--filter-h) + 0.25rem)`，`z-index` 低于筛选条。滚动时始终知道自己在哪天。
- 两者都靠 `.app-content { overflow: visible }` 保住 sticky 上下文；一旦给任一祖先开 `overflow` 裁切，它们会默默失效。

**页面留白**：`--body-pad-top: 0.875rem`（≥768px 为 1rem）、`--body-pad-bottom: 3rem`（≥768px 为 4rem）；底部留得比顶部多，因为页脚那句寄语需要空地。

**响应式只有两个断点**：`768px` 是唯一的布局断点（侧栏出现、内边距变大、主标题开始 `clamp` 缩放）；`1024px+` 只改 `max-width`，不改结构。`prefers-reduced-transparency: reduce` 会让侧栏换成不透明底并关掉 `backdrop-filter`。

## Elevation & Depth

**纸的厚度，不是光。**

深度只有一套语言：半透明暖白（`rgb(255 252 248 / 0.38)` → `0.48`）+ `1px` 旧砂描边 + `1px` 白色**内光**（`0 0 0 1px rgb(255 255 255 / 0.35) inset`）+ 一个几乎看不见的**硬偏移阴影**（`4px 5px 0 rgb(90 78 68 / 0.03)`）+ `backdrop-filter: blur(16px) saturate(1.04)` 让背后的风景变成毛面。

悬浮时**不位移**（主题层把 `transform` 显式归零），反馈按层级分工：

- **卡片**：只把描边加深一档（`/0.22` → `/0.35`）。背景与阴影不变——整卡提亮会让 20 行的高卡片在鼠标下呼吸，是噪音。
- **行（tab-row）**：换苔痕软底，URL 变苔痕绿。行才是可点对象，反馈交给它。
- **导航项**：图标底提亮。

基础层（`shared.css`，即没有主题时的形态）用的是另一套**散焦阴影**：`0 1px 2px rgb(90 78 68 / 0.04), 0 10px 22px rgb(90 78 68 / 0.06)`，hover 时长到 `0 14px 26px / 0.09` + `translateY(-1px)`。这是无主题时的兜底；**主题生效时一律用纸岛那套**，两者不要混用。

### Shadow Vocabulary

- **纸厚** (`4px 5px 0 rgb(90 78 68 / 0.03)`): 所有岛屿/卡片静止态。
- **内光** (`0 0 0 1px rgb(255 255 255 / 0.35) inset`): 所有岛屿/卡片，永远第一层。
- **导航内衬** (`inset 0 0 0 1px rgb(255 255 255 / 0.45)`): 侧栏激活态，配合 `nav-active-fill`。
- **浮起** (`0 10px 24px rgb(90 78 68 / 0.16)`): 只为 Toast —— 它是唯一真正浮在内容之上的东西。
- **焦点环** (`0 0 0 2px ...`): 永远 2px、`outline: none`、颜色随语义（麦芽 `--accent-ring` / 陶土 `--danger-ring` / 苔痕 `color-mix(warn, transparent 68%)`）。

### Named Rules

**The Paper Thickness Rule（阴影不是光）.** 静止与 hover 的阴影都是 `0` 模糊半径的偏移，透明度 ≤ 0.05。不用黑色、不用扩散、不用彩色光晕。要表达"更高"就把偏移加 1px，不要加大模糊。

**The Inner Ring Rule（每张纸都有内光）.** 任何背景是半透明的面板，必须同时带 `1px` 内光 + `1px` 描边。只给模糊不给描边的玻璃会把边缘糊进风景里，纸感立刻消失。

**The Toast Exception（只有 Toast 可以飘）.** 除撤销提示外，任何元素都不使用大模糊外阴影。

## Shapes

**大面统一，小面错位。**

圆角阶梯只有四档，且用途固定：

- **纸岛**（侧栏、主面板、主题切换器）：四角**交替**错开 —— `18px 10px 18px 10px`，中号 `14px 8px 14px 8px`，小号 `12px 7px 12px 7px`。对角两个大圆、两个小圆，像手工裁的纸。这是整套系统最有辨识度的一笔。
- **卡片**：`1.35rem`，四角同值。卡片是"叠在岛上的第二层纸"，不再错边，避免两层错边互相打架。
- **按钮**：`2rem`（接近胶囊但不完全等于 9999px），小图标按钮 `calc(2rem - 0.125rem)` = 1.875rem。
- **胶囊**：`9999px` 只给徽标（`badge`）、开关外壳与滑块、分段控件的整体外框。

其它固定形状：favicon `0.2rem` 圆角（`1rem` 见方）；空态图标圆底 `9999px`；虚线只用于两处 —— 空态外壳（`border: 1px dashed`）与设置页行分隔（`1px dashed`）。

### Named Rules

**The Wobble Corner Rule（岛屿错边）.** 只有"浮在风景上的大面板"使用交替圆角；卡片以下的一切元素四角同值。错边是层次信号，不是装饰花纹。

**The Small-Box Is Pill Rule（小方块也是圆的）.** 1.65rem 见方的星标/垃圾桶不是方角按钮 —— 它们的 `calc(2rem - 0.125rem)` 圆角在这个尺寸下已经接近正圆，视觉上与胶囊按钮同族。

## Components

### Buttons

- **Shape:** 近胶囊（`2rem`），高度固定 `2rem`，`inline-flex` + `gap: 0.375rem` 居中；图标下移 1px（`transform: translateY(1px)`）抵消字体 ascent/descent 的视觉偏心。
- **Primary:** 上下渐变（`color-mix(accent, white 12%)` → `accent`）+ 深一档描边 + `0 2px 8px` 麦芽环 + 内光；文字 `#33291a`（不是白）。hover 提亮渐变并加深描边，**不位移**；`:active` 缩到 0.98。
- **Secondary（会话按钮）:** 三个按钮同一尺寸（`2rem` / `padding 0 0.7rem` / 0.8rem 字），纸岛底 + 旧砂描边 + 内光；`-accent` 用 `nav-active-fill` 底 + 麦芽墨字，`-danger` 只改文字为陶土墨，hover 才换底。
- **Danger:** 陶土软底（0.12）+ 陶土描边，文字陶土墨；从不使用实心红填充。
- **Ghost（行尾图标按钮）:** 星标与垃圾桶都是 1.65rem 见方、默认透明无边，hover 才出现软底 + 弱描边 + 内光。
- **安静的页头危险入口（`btn-quiet-danger`）:** 「清空」平时只是 2rem 高的无底色、淡褐字按钮，hover 才露陶土底。点一次变成 `confirm-row`：实心 `btn-danger`（「清空全部会话？」）+ 描边 `btn-cancel`（「取消」），5 秒无操作自动收回。不弹窗。
- **卡片级删除（`session-delete`）:** 图标化、只留 14px 垃圾桶（`aria-label` 带「删除会话」）。默认 `opacity: 0` + `pointer-events: none`，卡片 hover / `:focus-within` / 自身 `:focus-visible` 时现身；`hover: none` 的设备（触屏）常驻显示。

### Cards / Containers

- **Corner Style:** `1.35rem` 四角同值。
- **Background:** 主题层覆盖为 `island-fill-nested`（`rgb(255 252 248 / 0.45)`）；基础层是 `panel-strong`。
- **Shadow Strategy:** 见 Elevation —— 内光 + 纸厚；hover 只改描边，不改阴影。
- **Border:** `1px` 旧砂（`/0.22`），hover 转 `/0.35`。
- **Internal Padding:** `1rem`，≥768px `1.25rem`。
- **结构：** 会话卡 = 头部（`N tabs` + 关闭时间，底部 `1px` 旧砂线）+ 操作行（Restore all / New window / Delete session）+ 扁平标签行列表（**不嵌套卡片**，行与行只靠间距和 hover 底区分）。

### Tab Row（签名组件）

整行是一个 0.4rem × 0.5rem 内边距的透明块：`favicon 1rem` + 标题（0.9375rem，`truncate`）+ `｜` 分隔 + URL（0.82rem，`truncate`，淡褐）+ 右侧两颗图标按钮。hover 时整行换苔痕软底、标题变浓、**URL 变苔痕绿**；这是全系统唯一"文字颜色跟着 hover 变"的地方。行尾星标激活时换麦芽底 + 麦芽墨星。

**筛选命中时**：命中的行保持原样，未命中的行降到 `opacity: 0.42`（hover 回到 0.8），会话头在多出一个小号麦芽墨计数（`2 of 4 match`）。会话本身永不因为筛选被拆开——`Restore all` 始终还原整组。

### Navigation

侧栏是纵向三个 4.25rem 高的入口（图标在 2rem 圆底里 + 11px 字距 0.06em 的标签）。默认透明；hover 有极轻的 `translateY(-1px)` + 提亮图标底；激活态整块换 `nav-active-fill` + 旧砂描边 + 内衬，**取消位移**（激活的块不该在动）。收藏入口激活时整套换绿（`fav-active-fill` + 苔痕墨），让"历史"和"收藏"在颜色上就是两条线。

### Switch & Segment（开关 / 分段）

2.5rem × 1.4rem 的胶囊开关，关闭态是"淡墨掺白 52%"，打开态换麦芽色；滑块 1rem 白色圆点，`left` 过渡 180ms。分段控件是胶囊外壳内嵌胶囊选中块，选中底为 `--accent-soft`、文字为麦芽墨。二者在 popup 与 options 各有一份实现（`popup-switch` / `opt-switch`，样式逐字相同）。

### Toast（撤销提示）

右下角 `1.25rem`，纸岛族（`panel-strong` + 旧砂描边 + `1.35rem` + 大模糊 `0 10px 24px /0.16`），240ms 入场。文字 0.8rem，`Undo` 是麦芽墨文字按钮（hover 下划线），关闭是 1.6rem 圆形淡底按钮。停留时间到即淡出，不阻塞任何操作。提示区是带名字的 landmark（`section[aria-label]`），条本身是隐式 `status`；**焦点进到条里的按钮时倒计时暂停**，离开才继续——键盘用户按到「Undo」时提示不该在他手上消失。

### Filter Bar（筛选条）

- **Shape:** 胶囊（`radius-btn`），高 2.25rem，`1px` 旧砂描边。
- **Composition:** 左侧 14px 放大镜（淡褐）→ 占满剩余宽度的无边框输入框（0.82rem）→ 右侧 `4 of 12 sessions`（0.72rem，tabular-nums，淡褐）→ 1.5rem 圆形清除叉。
- **Focus:** 整个条一起响应（`:focus-within` → 描边加深 + 2px 麦芽环），不是输入框自己画框。
- **语义:** 会话级筛选——任何一行命中就留下**整组**，所以 `Restore all` 的语义不受筛选影响。收藏页则是行级筛选。

### 读取中的骨架（`skeleton-*`）

1–2 张只有描边、内含四条 `0.75rem` 高胶囊条的卡片：头部条 6rem、正文条 72%、最后一条 44%。条色是 `ink-faint` 86% 透明，`1.6s` 呼吸式明暗（`prefers-reduced-motion` 时改成静态 70% 不透明）。作用是**占住结构**：第一帧不要先喊「什么都没有」。

### 错误态（`empty-shell--error`）

与空态同一外形，但描边换成实线、陶土色，圆底图标换成 `TriangleAlert`（陶土软底），下面给一个描边 `session-btn`（「重试」）。空态是虚线和询问，错误态是实线和陈述：它是异常，不是「还没有」。

### Named Rules

**The One Control, Two Pages Rule（别造第三份控件）.** 开关与分段控件已经在 popup 和 options 各复制了一份。**第三次需要同样的控件时，先进 `shared.css`，不要再复制。** 同理：任何新组件先找 `.session-btn` / `.tab-star` / `.icon` 这几套现成的形态。

**The Icon Alignment Rule（图标下移 1px）.** 图标与文字并排时统一 `transform: translateY(1px)`，抵消字体 ascent/descent 的不对称。图标一律 lucide 线性描边（`strokeWidth: 1.8`，尺寸 14–18px），`aria-hidden="true"`。

## Do's and Don'ts

### Do:

- **Do** 用 `#8a5f14`（`--accent-ink`）承载任何琥珀色的文字或图标；`#e8a830` 只做填充。
- **Do** 让每张半透明纸都带 `1px` 内光 + `1px` 旧砂描边，并用 `backdrop-filter: blur(16px)` 把风景变成毛面。
- **Do** 用交替圆角（`18px 10px 18px 10px` 与它的 md/sm 变体）标记"浮在风景上的大面板"，卡片以下四角同值。
- **Do** 保持小字密排：正文 0.82–0.94rem、提示 0.70–0.78rem、行高 1.45–1.6；数字用 `tabular-nums`。
- **Do** 用 `0` 模糊半径、透明度 ≤ 0.05 的硬偏移阴影表达"纸的厚度"；要更高就加 1px 偏移。
- **Do** 让 hover 只改颜色、底色与边框（160–200ms），`transform` 留给 `:active`（0.98）与入场。
- **Do** 为所有新增动效补 `prefers-reduced-motion: reduce` 分支，为所有新面板补 `prefers-reduced-transparency: reduce` 分支。- **Do** 新文案同时进 `i18n/messages/en.ts` 与 `zh.ts`（产品硬约束）。
- **Do** 让长列表顶部的导航（筛选条、日期头）真粘住：`position: sticky` + 祖先保持 `overflow: visible`。
- **Do** 读取中用骨架占位；把「还没读到」与「真的没有」当成两个屏。
- **Do** 把破坏性操作做成两次点击（确认按钮 + 取消），不用弹窗。

### Don't:

- **Don't** 用纯灰或带蓝紫的暗面；中性色一律偏褐，阴影 tint 固定 `90 78 68`（用户确认的红线）。
- **Don't** 做高饱和满色块、霓虹描边或彩色光晕阴影（用户确认的红线）。
- **Don't** 把麦芽金当文字色（对比度 1.97:1），也不要靠"调亮主色"来绕过 —— 加深它。
- **Don't** 用黑色阴影或大模糊外阴影（Toast 是唯一例外）。
- **Don't** 在卡片或按钮上再用交替圆角；错边只属于岛屿层。
- **Don't** 在 hover 时 `translateY` 或放大（主题层已把岛屿与卡片的 `transform` 归零）；不要让整块面板"跳一下"。
- **Don't** 为同一个控件复制第三份 CSS；也不要引入第二个字族、emoji 图标或彩色插画图标。
- **Don't** 整体抬字号来表达"更可读"；密度是这个产品的功能，改动它需要产品决策。
- **Don't** 把加载、空、错误三种状态画成同一个壳：虚线是「还没有」，实线 + 陶土是「读不出来」。
- **Don't** 在风景的 `background` 里直接写字面色值；走 `--scene-*`。
