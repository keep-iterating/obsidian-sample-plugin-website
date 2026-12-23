import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Footer from '../src/components/Footer.astro';
import Header from '../src/components/Header.astro';
import Showcase from '../src/components/Showcase.astro';

// Inline data, so these tests still pass after `npm run setup` replaces the demo fixtures.
const PLUGIN = { id: 'x', name: 'X', description: 'd', version: '1.0.0', minAppVersion: '1.8.7', repoUrl: 'https://example.com/r', websiteUrl: 'https://example.com' };
const ITEMS = [
	{ title: 'Remove extra spaces', description: 'Collapses spaces.', before: 'a   b', after: 'a b' },
];

afterEach(() => {
	vi.doUnmock('../src/lib/data');
	vi.doUnmock('../src/lib/theme.mjs');
	vi.resetModules();
});

async function render(component: unknown, props?: Record<string, unknown>) {
	const container = await AstroContainer.create();
	return container.renderToString(component as never, { props });
}

describe('Showcase', () => {
	it('renders items', async () => {
		const html = await render(Showcase, { items: ITEMS });
		expect(html).toContain('id="showcase"');
		expect(html).toContain('Remove extra spaces');
	});

	it('renders no section for an empty list', async () => {
		const html = await render(Showcase, { items: [] });
		expect(html).not.toContain('showcase');
	});
});

describe('Header', () => {
	async function headerWith(plugin: object, showcase: unknown[]) {
		vi.resetModules();
		vi.doMock('../src/lib/data', () => ({ loadPlugin: () => plugin, loadShowcase: () => showcase }));
		const mod = await import('../src/components/Header.astro');
		return render(mod.default);
	}

	it('shows Sponsor only when fundingUrl is set', async () => {
		const base = PLUGIN;
		const without = await headerWith(base, ITEMS);
		expect(without).not.toContain('Sponsor');
		const withFunding = await headerWith({ ...base, fundingUrl: 'https://example.com/sponsor' }, ITEMS);
		expect(withFunding).toContain('href="https://example.com/sponsor"');
		expect(withFunding).toContain('Sponsor');
	});

	it('omits the Showcase nav item when there is no showcase', async () => {
		expect(await headerWith(PLUGIN, [])).not.toContain('#showcase');
		expect(await headerWith(PLUGIN, ITEMS)).toContain('#showcase');
	});

	it('always lists the other nav items', async () => {
		const html = await render(Header);
		for (const label of ['Features', 'Install', 'Docs']) expect(html).toContain(label);
	});
});

describe('Footer', () => {
	it('renders only non-empty links plus the repo', async () => {
		const html = await render(Footer);
		expect(html).toContain('>GitHub<');
		expect(html).toContain('>Report an issue<');
		expect(html).toContain('>Author<');
		expect(html).not.toContain('Discord');
		expect(html).not.toContain('Reddit');
	});

	it('includes a link once it is set in the config', async () => {
		vi.resetModules();
		const real = await import('../src/lib/theme.mjs');
		vi.doMock('../src/lib/theme.mjs', () => ({
			...real,
			siteConfig: { ...real.siteConfig, links: { ...real.siteConfig.links, discord: 'https://discord.gg/x' } },
		}));
		const mod = await import('../src/components/Footer.astro');
		const html = await render(mod.default);
		expect(html).toContain('>Discord<');
	});
});
