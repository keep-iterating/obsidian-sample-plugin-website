import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import InstallButton from '../src/components/InstallButton.astro';
import { loadPlugin, loadShowcase } from '../src/lib/data';

describe('data', () => {
	it('loadShowcase returns a list', () => {
		expect(Array.isArray(loadShowcase())).toBe(true);
	});

	it('loadPlugin returns the plugin info', () => {
		expect(loadPlugin().id).toMatch(/^[a-z0-9-]+$/);
	});
});

describe('InstallButton', () => {
	it('links to the plugin in Obsidian', async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(InstallButton, { props: { pluginId: 'template-demo' } });
		expect(html).toContain('obsidian://show-plugin?id=template-demo');
	});
});
