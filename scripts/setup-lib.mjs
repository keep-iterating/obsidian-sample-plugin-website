import {
	existsSync,
	readFileSync,
	rmSync,
	writeFileSync,
	mkdirSync,
	readdirSync,
} from 'node:fs';
import { join } from 'node:path';

/**
 * @param {string} domain
 * @returns {string | null} an error message, or null when valid. Empty is valid (no domain).
 */
export function validateCustomDomain(domain) {
	if (!domain) return null;
	if (/[/:\s]/.test(domain)) {
		return 'Enter the bare domain, for example docs.example.com (no https:// and no slashes).';
	}
	if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(domain)) {
		return 'That does not look like a domain name.';
	}
	return null;
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, data) =>
	writeFileSync(path, JSON.stringify(data, null, '\t') + '\n');

/** Minimal valid fixtures, so the build works before the first release sync. */
function writePlaceholders(root, { title, owner, repo }, siteUrl) {
	const slug =
		title
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '') || 'plugin';
	const generated = join(root, 'src', 'generated');
	mkdirSync(generated, { recursive: true });
	writeJson(join(generated, 'plugin.json'), {
		id: slug,
		name: title,
		description: `${title} is an Obsidian plugin.`,
		version: '0.0.0',
		minAppVersion: '1.8.7',
		author: owner,
		authorUrl: `https://github.com/${owner}`,
		repoUrl: `https://github.com/${owner}/${repo.replace(/-website$/, '')}`,
		websiteUrl: siteUrl,
	});
	writeJson(join(generated, 'showcase.json'), []);

	const docs = join(root, 'src', 'content', 'docs', 'docs');
	rmSync(docs, { recursive: true, force: true });
	mkdirSync(docs, { recursive: true });
	writeFileSync(
		join(docs, 'index.md'),
		`---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(`Documentation for ${title}.`)}\n---\n\nThis page is a placeholder. The real documentation is synced here from the plugin repository on its first release.\n`,
	);
}

/**
 * Turn the template into a new website, in place.
 * @param {string} root repository root to rewrite
 * @param {{ title: string, owner: string, repo: string, customDomain: string }} answers
 */
export function applySiteSetup(root, answers) {
	const domainError = validateCustomDomain(answers.customDomain);
	if (domainError) throw new Error(domainError);

	const configPath = join(root, 'site.config.json');
	const config = readJson(configPath);
	const customDomain = answers.customDomain.trim();
	const siteUrl = customDomain
		? `https://${customDomain}`
		: `https://${answers.owner}.github.io`;
	Object.assign(config, {
		title: answers.title,
		site: siteUrl,
		base: customDomain ? '/' : `/${answers.repo}`,
		customDomain,
	});
	// Links that point at the template's own repos would be wrong for the new site.
	const links = Object.fromEntries(
		Object.entries(config.links ?? {}).map(([key, url]) => [
			key,
			typeof url === 'string' && url.includes('github.com/keep-iterating') ? '' : url,
		]),
	);
	config.links = {
		...links,
		author: `https://github.com/${answers.owner}`,
	};
	writeJson(configPath, config);

	const cname = join(root, 'public', 'CNAME');
	if (customDomain) {
		mkdirSync(join(root, 'public'), { recursive: true });
		writeFileSync(cname, `${customDomain}\n`);
	} else {
		rmSync(cname, { force: true });
	}

	writePlaceholders(
		root,
		answers,
		customDomain ? siteUrl : `${siteUrl}/${answers.repo}`,
	);

	// Template-only files: the new site has no use for them, and its own
	// `npm test` must not depend on files setup deletes. Run last: when root is
	// the template itself this deletes the running script, which Node has loaded.
	const pkgPath = join(root, 'package.json');
	const pkg = readJson(pkgPath);
	delete pkg.scripts?.setup;
	writeJson(pkgPath, pkg);
	rmSync(join(root, 'tests', 'setup.test.ts'), { force: true });
	for (const rel of ['setup.mjs', 'setup-lib.mjs']) {
		rmSync(join(root, 'scripts', rel), { force: true });
	}
	const scripts = join(root, 'scripts');
	if (existsSync(scripts) && readdirSync(scripts).length === 0) {
		rmSync(scripts, { recursive: true, force: true });
	}
}
