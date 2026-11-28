#!/usr/bin/env node
/* eslint-disable no-console, no-await-in-loop -- CLI 脚本：日志就是输出，导航必须一条条来 */
// 商店截图流水线：用临时 profile 的 Chromium 加载 output/chrome-mv3，注入固定演示数据，
// 截 1280×800（面板页）与 640×576（popup，即 320×288 @2x），输出到 docs/screenshots/{en,zh}/。
//
//   pnpm build && pnpm shots
//
// 为什么用 ego lite 而不是 Google Chrome：Chrome 137+ 屏蔽了 --load-extension，
// 而 ego lite 自带 Chromium 156 仍然支持。全部跑在 /tmp 的临时 profile 里，
// 不碰本机任何浏览器配置。
//
// 演示数据就是这个文件里的 DATA —— 不读取真实浏览记录。

import { createHash } from 'node:crypto';
import { mkdir, writeFile, rm, access } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const EXT = join(ROOT, 'output/chrome-mv3');
const OUT = join(ROOT, 'docs/screenshots');
const BROWSER = process.env.SHOT_BROWSER ?? '/Applications/ego lite.app/Contents/MacOS/ego lite';

const DATA = {
  en: {
    sessions: [
      {
        when: ['today', '10:42'],
        tabs: [
          [
            'Chrome Extensions: Manifest V3 overview',
            'https://developer.chrome.com/docs/extensions/develop/migrate',
          ],
          ['Dexie.js — A Minimalistic Wrapper for IndexedDB', 'https://dexie.org/docs/'],
          ['Tailwind CSS v4.0 — What is new', 'https://tailwindcss.com/blog/tailwindcss-v4'],
        ],
      },
      {
        when: ['today', '08:20'],
        tabs: [
          ['WXT — Next-gen Web Extension Framework', 'https://wxt.dev/guide/introduction.html'],
          ['React 19 — Actions and useOptimistic', 'https://react.dev/blog/2024/12/05/react-19'],
          ['Vitest — Blazing fast unit test framework', 'https://vitest.dev/guide/'],
          [
            'IndexedDB API — MDN Web Docs',
            'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
          ],
        ],
      },
      {
        when: ['yesterday', '21:05'],
        tabs: [
          [
            'content-visibility: the new CSS property that boosts rendering performance',
            'https://web.dev/articles/content-visibility',
          ],
          [
            'CSS Nesting — Chrome for Developers',
            'https://developer.chrome.com/docs/css-ui/css-nesting',
          ],
          [
            'Notifications API — MDN Web Docs',
            'https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API',
          ],
          [
            'A Complete Guide to Flexbox',
            'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
          ],
          [
            'PostgreSQL 16 Documentation: Indexes',
            'https://www.postgresql.org/docs/current/indexes.html',
          ],
        ],
      },
      {
        when: ['days', '2', '14:30'],
        tabs: [
          [
            'The Rust Book — Enums and Pattern Matching',
            'https://doc.rust-lang.org/book/ch06-00-enums.html',
          ],
          ['tokio — an asynchronous Rust runtime', 'https://tokio.rs/tokio/tutorial'],
        ],
      },
    ],
    favorites: [
      ['Fix clipboard permissions on macOS', 'https://stackoverflow.com/questions/57702806'],
      ['Ghibli palette, catalogued', 'https://colorhunt.co/palette/fbf8f2e8f0f8d8eec8e8a830'],
      ['Kagi — search changelog', 'https://blog.kagi.com/'],
    ],
  },
  zh: {
    sessions: [
      {
        when: ['today', '10:42'],
        tabs: [
          [
            'Chrome 扩展：Manifest V3 迁移指南',
            'https://developer.chrome.com/docs/extensions/develop/migrate',
          ],
          ['Dexie.js —— IndexedDB 的简洁封装', 'https://dexie.org/docs/'],
          ['Tailwind CSS v4.0 有哪些新东西', 'https://tailwindcss.com/blog/tailwindcss-v4'],
        ],
      },
      {
        when: ['today', '08:20'],
        tabs: [
          ['WXT —— 下一代浏览器扩展框架', 'https://wxt.dev/guide/introduction.html'],
          ['React 19：Actions 与 useOptimistic', 'https://react.dev/blog/2024/12/05/react-19'],
          ['Vitest —— 极速单元测试框架', 'https://vitest.dev/guide/'],
          [
            'IndexedDB API —— MDN 文档',
            'https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API',
          ],
        ],
      },
      {
        when: ['yesterday', '21:05'],
        tabs: [
          [
            'content-visibility：提升渲染性能的新 CSS 属性',
            'https://web.dev/articles/content-visibility',
          ],
          ['CSS 嵌套语法速查', 'https://developer.chrome.com/docs/css-ui/css-nesting'],
          [
            'Notification API 使用要点',
            'https://developer.mozilla.org/zh-CN/docs/Web/API/Notifications_API',
          ],
          ['Flexbox 完全指南', 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/'],
          ['PostgreSQL 16 文档：索引', 'https://www.postgresql.org/docs/current/indexes.html'],
        ],
      },
      {
        when: ['days', '2', '14:30'],
        tabs: [
          [
            'Rust 程序设计语言：枚举与模式匹配',
            'https://doc.rust-lang.org/book/ch06-00-enums.html',
          ],
          ['tokio：Rust 的异步运行时', 'https://tokio.rs/tokio/tutorial'],
        ],
      },
    ],
    favorites: [
      ['macOS 剪贴板权限修复', 'https://stackoverflow.com/questions/57702806'],
      ['吉卜力配色整理', 'https://colorhunt.co/palette/fbf8f2e8f0f8d8eec8e8a830'],
      ['Kagi 搜索更新日志', 'https://blog.kagi.com/'],
    ],
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 未打包扩展的 ID＝路径 sha256 前 32 位按 0-f → a-p 映射 */
function unpackedId(path) {
  const hash = createHash('sha256').update(path).digest('hex').slice(0, 32);
  return [...hash].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
}

async function waitFor(check, timeout = 20000, step = 200) {
  const start = Date.now();
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() - start > timeout) throw new Error('browser did not come up');
    await sleep(step);
  }
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      const waiter = this.pending.get(msg.id);
      if (!waiter) return;
      this.pending.delete(msg.id);
      if (msg.error) waiter.reject(new Error(JSON.stringify(msg.error)));
      else waiter.resolve(msg.result);
    });
  }

  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });
    return new Cdp(ws);
  }

  send(method, params = {}) {
    const id = ++this.nextId;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  async evaluate(expression) {
    const r = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  }
}

/** 写入演示会话与收藏：直接走 IndexedDB，与扩展自己的 Dexie schema 对齐 */
function seedExpression(locale) {
  const data = DATA[locale];
  const payload = {
    sessions: data.sessions.map((s) => ({
      when: s.when,
      tabs: s.tabs.map(([title, url]) => ({ title, url })),
    })),
    favorites: data.favorites.map(([title, url]) => ({ title, url })),
  };
  return `(async () => {
    const payload = ${JSON.stringify(payload)};
    const midnight = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); })();
    const at = (spec) => {
      const [h, m] = (spec[0] === 'days' ? spec[2] : spec[1]).split(':').map(Number);
      const day = spec[0] === 'today' ? 0 : spec[0] === 'yesterday' ? 1 : Number(spec[1]);
      return midnight - day * 86400e3 + h * 3600e3 + m * 60e3;
    };
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('closedTabsDb');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['sessions', 'favoriteTabs'], 'readwrite');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      const sessions = tx.objectStore('sessions');
      sessions.clear();
      for (const item of payload.sessions) sessions.add({ tabs: item.tabs, closedAt: at(item.when) });
      const favorites = tx.objectStore('favoriteTabs');
      favorites.clear();
      payload.favorites.forEach((item, i) => favorites.put({
        key: item.url, url: item.url, title: item.title, favoritedAt: midnight - i * 3600e3 + 420e3,
      }));
    });
    db.close();
    return true;
  })()`;
}

async function capture(locale, port) {
  const profile = join(tmpdir(), `close-tab-shots-${locale}`);
  const outDir = join(OUT, locale);
  await rm(profile, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const browser = spawn(
    BROWSER,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--lang=${locale === 'zh' ? 'zh-CN' : 'en-US'}`,
      `--disable-extensions-except=${EXT}`,
      `--load-extension=${EXT}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    await waitFor(async () => {
      try {
        return await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      } catch {
        return null;
      }
    });

    // 后台入口是 WXT 的 background.js；浏览器自带组件扩展会一起列出来，按文件名区分
    const extId = await waitFor(async () => {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const hit = list.find((t) =>
        /^chrome-extension:\/\/[a-z]+\/background\.js$/.test(t.url ?? ''),
      );
      return hit ? new URL(hit.url).host : null;
    }).catch(() => unpackedId(EXT));

    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const cdp = await Cdp.connect(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Emulation.setLocaleOverride', { locale: locale === 'zh' ? 'zh-CN' : 'en-US' });

    const base = `chrome-extension://${extId}`;
    const go = async (url, wait = 1500) => {
      await cdp.send('Page.navigate', { url });
      await sleep(wait);
    };

    const save = async (name) => {
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      });
      await writeFile(join(outDir, `${name}.png`), Buffer.from(data, 'base64'));
      console.log(`  ${locale}/${name}.png`);
    };

    // 打开一次让 Dexie 建库，再灌演示数据
    await go(`${base}/closed-tabs.html`, 2500);
    await cdp.evaluate(seedExpression(locale));

    // favicon 来自浏览器本地缓存：先访问一遍，否则列表里全是灰色占位图
    const urls = [
      ...new Set([
        ...DATA[locale].sessions.flatMap((s) => s.tabs.map(([, url]) => url)),
        ...DATA[locale].favorites.map(([, url]) => url),
      ]),
    ];
    for (const url of urls) await go(url, 1600);

    await go(`${base}/closed-tabs.html`, 2200);
    await save('closed-tabs');

    // 收藏是内部视图，点左侧导航切过去
    await cdp.evaluate(`(() => {
      const item = [...document.querySelectorAll('.nav-item')]
        .find((node) => /收藏|Favorites/i.test(node.textContent ?? ''));
      if (!item) throw new Error('favorites nav not found');
      item.click();
    })()`);
    await sleep(1200);
    await save('favorites');

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await go(`${base}/options.html`, 2200);
    await save('options');

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 288,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await go(`${base}/popup.html`, 2200);
    await save('popup');

    await cdp.evaluate(`(() => {
      const toggle = document.querySelector('[role="switch"]');
      if (toggle && toggle.getAttribute('aria-checked') === 'false') toggle.click();
    })()`);
    await sleep(900);
    await save('popup-pinned-on');
  } finally {
    browser.kill('SIGTERM');
    await sleep(600);
    await rm(profile, { recursive: true, force: true });
  }
}

const locales = process.argv.slice(2).filter((arg) => arg in DATA);
const targets = locales.length > 0 ? locales : ['en', 'zh'];

await access(EXT).catch(() => {
  console.error(`找不到构建产物 ${EXT}\n先跑 pnpm build`);
  process.exit(1);
});

for (const [index, locale] of targets.entries()) {
  console.log(`capturing ${locale}…`);
  await capture(locale, 9300 + index);
}

console.log(`done → ${OUT}`);
