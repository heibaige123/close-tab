import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  // favicon 权限与 _favicon 接口是 Chromium 专属：Firefox 上声明它只会换来一条
  // 未知权限告警，取图标请求也永远 404（TabFavicon 会自己退化成空点）。
  manifest: ({ browser }) => ({
    default_locale: 'en',
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    permissions: [
      'storage',
      'tabs',
      'contextMenus',
      'alarms',
      ...(browser === 'chrome' ? (['favicon'] as const) : []),
    ],
    action: {
      default_title: '__MSG_extName__',
    },
  }),
  outDir: 'output',
});
