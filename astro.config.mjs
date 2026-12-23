import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';
import { themeCss } from './src/lib/theme.mjs';

const config = JSON.parse(readFileSync(new URL('./site.config.json', import.meta.url), 'utf8'));
const customDomain = config.customDomain?.trim();

export default defineConfig({
	site: customDomain ? `https://${customDomain}` : config.site,
	base: customDomain ? '/' : config.base,
	integrations: [
		starlight({
			title: config.title,
			description: config.tagline,
			customCss: ['./src/styles/theme.css'],
			head: [{ tag: 'style', content: themeCss }],
			plugins: [starlightLlmsTxt()],
			sidebar: [{ label: 'Docs', items: [{ autogenerate: { directory: 'docs' } }] }],
		}),
	],
});
