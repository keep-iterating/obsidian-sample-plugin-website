import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { applySiteSetup, validateCustomDomain } from './setup-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rl = createInterface({ input: stdin, output: stdout });

async function ask(question, { fallback = '', validate } = {}) {
	for (;;) {
		const suffix = fallback ? ` (${fallback})` : '';
		const answer = (await rl.question(`${question}${suffix}: `)).trim();
		const value = answer || fallback;
		const error = validate ? validate(value) : null;
		if (!error) return value;
		console.log(error);
	}
}

const requireValue = (value) => (value ? null : 'This value is required.');

try {
	console.log('Set up your new plugin website. Press Enter to accept a default.\n');
	const title = await ask('Site title (your plugin name)', {
		validate: requireValue,
	});
	const owner = await ask('GitHub owner (user or organisation)', {
		validate: requireValue,
	});
	const repo = await ask('Website repository name', { validate: requireValue });
	const customDomain = await ask(
		'Custom domain, or leave empty for GitHub Pages (for example docs.example.com)',
		{ validate: validateCustomDomain },
	);

	applySiteSetup(root, { title, owner, repo, customDomain });

	console.log(`
Done. ${title} is set up.

Next:
  - Fill in the \`links\` (issues, Discord, Reddit) in site.config.json. Empty links are hidden.
  - In ${owner}/${repo}, open Settings > Pages and set the source to "GitHub Actions".
  - Push to main. deploy.yml builds and publishes the site.
  - Connect your plugin repository's release sync to this repo. Its setup
    instructions cover the token and variables.
Until the first release sync, the site shows placeholder content.`);
} finally {
	rl.close();
}
