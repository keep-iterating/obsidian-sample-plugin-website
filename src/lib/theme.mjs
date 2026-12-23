import config from '../../site.config.json';

export const siteConfig = config;

const { accent, accentDark } = config.colors;

/**
 * CSS custom properties for the docs (--sl-*) and the landing page (--site-*).
 * The accent colours come only from `site.config.json` `colors`; the neutrals are fixed.
 * Button text is white on the light accent (5.7:1) and near-black on the dark accent (6.5:1), both WCAG AA.
 */
export const themeCss = `:root{--sl-color-accent:${accent};--sl-color-accent-high:color-mix(in srgb,${accent} 70%,black);--sl-color-accent-low:color-mix(in srgb,${accent} 14%,white);--site-accent:${accent};--site-on-accent:#ffffff;--site-link:color-mix(in srgb,${accent} 75%,black);--site-font:'Inter Variable',system-ui,sans-serif;--site-bg:#ffffff;--site-surface:#f6f6f8;--site-text:#24272f;--site-strong:#17181c;--site-muted:#4a4d57;--site-line:#d9dbe1}:root[data-theme='dark']{--sl-color-accent:${accentDark};--sl-color-accent-high:color-mix(in srgb,${accentDark} 45%,white);--sl-color-accent-low:color-mix(in srgb,${accentDark} 25%,black);--site-accent:${accentDark};--site-on-accent:#17181c;--site-link:color-mix(in srgb,${accentDark} 70%,white);--site-bg:#17181c;--site-surface:#1f2026;--site-text:#eceef2;--site-strong:#ffffff;--site-muted:#b8bbc5;--site-line:#353741}`;
