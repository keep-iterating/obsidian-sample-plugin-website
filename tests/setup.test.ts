import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applySiteSetup, validateCustomDomain } from '../scripts/setup-lib.mjs';

const COPIED = ['site.config.json', 'package.json', 'public', 'src/generated', 'src/content/docs', 'scripts', 'tests'];

const answers = { title: 'Tidy Links', owner: 'o', repo: 'tidy-links-website', customDomain: '' };
const repoRoot = join(import.meta.dirname, '..');
const read = (rel: string) => readFileSync(join(dir, rel), 'utf8');
let dir: string;

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'site-setup-test-'));
	for (const rel of COPIED) cpSync(join(repoRoot, rel), join(dir, rel), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('applySiteSetup', () => {
	it('uses the repo as base and writes no CNAME without a custom domain', () => {
		writeFileSync(join(dir, 'public', 'CNAME'), 'stale.example.com\n');
		applySiteSetup(dir, answers);
		const config = JSON.parse(read('site.config.json'));
		expect(config.base).toBe('/tidy-links-website');
		expect(config.site).toBe('https://o.github.io');
		expect(config.title).toBe('Tidy Links');
		expect(config.customDomain).toBe('');
		expect(existsSync(join(dir, 'public', 'CNAME'))).toBe(false);
	});

	it('writes CNAME and a root base with a custom domain', () => {
		applySiteSetup(dir, { ...answers, customDomain: 'tidylinks.dev' });
		expect(read('public/CNAME')).toBe('tidylinks.dev\n');
		const config = JSON.parse(read('site.config.json'));
		expect(config.site).toBe('https://tidylinks.dev');
		expect(config.base).toBe('/');
		expect(config.customDomain).toBe('tidylinks.dev');
	});

	it('resets the generated fixtures to valid placeholders', () => {
		applySiteSetup(dir, answers);
		const plugin = JSON.parse(read('src/generated/plugin.json'));
		expect(plugin.name).toBe('Tidy Links');
		expect(plugin.id).toBe('tidy-links');
		expect(plugin.version).toMatch(/^\d+\.\d+\.\d+/);
		expect(plugin.websiteUrl).toBe('https://o.github.io/tidy-links-website');
		expect(JSON.parse(read('src/generated/showcase.json'))).toEqual([]);
		expect(read('src/content/docs/docs/index.md')).toMatch(/^---\ntitle: "Tidy Links"\n/);
		expect(existsSync(join(dir, 'src/content/docs/docs/changelog.md'))).toBe(false);
	});

	it('removes its own template-only files and the setup script', () => {
		applySiteSetup(dir, answers);
		expect(JSON.parse(read('package.json')).scripts.setup).toBeUndefined();
		expect(existsSync(join(dir, 'scripts'))).toBe(false);
		expect(existsSync(join(dir, 'tests', 'setup.test.ts'))).toBe(false);
		expect(existsSync(join(dir, 'src/content/docs/_README.md'))).toBe(true);
	});

	it('quotes the title in placeholder frontmatter', () => {
		applySiteSetup(dir, { ...answers, title: 'Tidy: Links #1' });
		const index = read('src/content/docs/docs/index.md');
		expect(index).toContain('title: "Tidy: Links #1"');
		expect(index).toContain('description: "Documentation for Tidy: Links #1."');
	});

	it('clears links that point at the template repos', () => {
		applySiteSetup(dir, answers);
		const { links } = JSON.parse(read('site.config.json'));
		expect(links.issues).toBe('');
		expect(links.author).toBe('https://github.com/o');
	});

	it('rejects an invalid custom domain', () => {
		expect(() => applySiteSetup(dir, { ...answers, customDomain: 'https://x.dev/' })).toThrow();
	});
});

describe('validateCustomDomain', () => {
	it('accepts empty and bare domains', () => {
		expect(validateCustomDomain('')).toBeNull();
		expect(validateCustomDomain('docs.example.com')).toBeNull();
	});
	it('rejects schemes, slashes and non-domains', () => {
		for (const bad of ['https://example.com', 'example.com/docs', 'example', 'a b.com']) {
			expect(validateCustomDomain(bad)).not.toBeNull();
		}
	});
});
