import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'christmas-snow-globe',
    compatibilityDate: '2026-12-25'
  }
});
