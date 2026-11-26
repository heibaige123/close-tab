import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    default_locale: 'en',
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    permissions: ['storage', 'tabs', 'contextMenus', 'alarms', 'favicon'],
    action: {
      default_title: '__MSG_extName__',
    },
    commands: {
      'collect-tabs': {
        suggested_key: {
          default: 'Alt+Shift+X',
          mac: 'Alt+Shift+X',
        },
        description: '__MSG_commandCollect__',
      },
    },
  },
  outDir: 'output',
});
