# AGENTS.md

Guidance for AI coding agents and human contributors working on this plugin website. It is an Astro + Starlight site deployed to GitHub Pages.

## Ownership

- Never edit `src/content/docs/` or `src/generated/`. The plugin repository's release sync owns them and overwrites them. Change docs in the plugin repo's `website/`.
- Everything else (components, styles, `site.config.json`, workflows) is hand-owned and safe to edit here.

## Rules

- Use npm only. CI installs with `npm ci`. The Node version is in `.nvmrc`.
- Commands: `npm run dev`, `npm run build`, `npm test`.
- No analytics, trackers or third-party requests at runtime. Fonts are self-hosted. No network calls in site code.
- UI text is sentence case ("Install the plugin", not "Install The Plugin").
- Every internal link and asset path goes through `withBase()` from `src/lib/site.ts`, so the site works under `/<repo>/` without a custom domain.
- Use the theme CSS variables from `src/styles/theme.css`. Do not hard-code colours.
- Never use `innerHTML`. Build markup in Astro templates.
