import config from '../../site.config.json';

export const siteConfig = config;

/** CSS custom properties derived from `site.config.json` `colors`. The only place accent colours are set. */
export const themeCss = `:root{--sl-color-accent:${config.colors.accent};--site-accent:${config.colors.accent};--sl-color-accent-high:color-mix(in srgb,${config.colors.accent} 70%,black);--sl-color-accent-low:color-mix(in srgb,${config.colors.accent} 14%,white)}:root[data-theme='dark']{--sl-color-accent:${config.colors.accentDark};--site-accent:${config.colors.accentDark};--sl-color-accent-high:color-mix(in srgb,${config.colors.accentDark} 45%,white);--sl-color-accent-low:color-mix(in srgb,${config.colors.accentDark} 25%,black)}`;
