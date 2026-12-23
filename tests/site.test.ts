import { afterEach, describe, expect, it, vi } from 'vitest';
import { withBase } from '../src/lib/site';

afterEach(() => {
	vi.unstubAllEnvs();
});

describe('site', () => {
	it('links honour base', () => {
		vi.stubEnv('BASE_URL', '/obsidian-sample-plugin-website/');
		expect(withBase('/docs/')).toBe('/obsidian-sample-plugin-website/docs/');
		vi.stubEnv('BASE_URL', '/');
		expect(withBase('docs/')).toBe('/docs/');
	});

	it('joins with exactly one slash when base has no trailing slash', () => {
		vi.stubEnv('BASE_URL', '/obsidian-sample-plugin-website');
		expect(withBase('docs/')).toBe('/obsidian-sample-plugin-website/docs/');
	});
});
