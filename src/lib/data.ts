import pluginJson from '../generated/plugin.json';
import showcaseJson from '../generated/showcase.json';

/** Mirrors `plugin.schema.json` in obsidian-plugin-workflows. */
export interface PluginInfo {
	id: string;
	name: string;
	description: string;
	version: string;
	minAppVersion: string;
	repoUrl: string;
	websiteUrl: string;
	author?: string;
	authorUrl?: string;
	releaseUrl?: string;
	fundingUrl?: string;
}

/** Mirrors `showcase.schema.json` in obsidian-plugin-workflows. */
export interface ShowcaseItem {
	title: string;
	description: string;
	before: string;
	after: string;
	language?: string;
}

export function loadPlugin(): PluginInfo {
	return pluginJson as PluginInfo;
}

export function loadShowcase(): ShowcaseItem[] {
	return showcaseJson as ShowcaseItem[];
}
