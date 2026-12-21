import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://bearmon510.github.io',
  base: '/tairetsu-maker-info',
  trailingSlash: 'always',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
