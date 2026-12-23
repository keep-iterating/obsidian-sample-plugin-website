import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	// docsLoader ignores files starting with `_`, so the sync marker `_README.md` is not a page.
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
};
