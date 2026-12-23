# Plugin website template

A website template for an Obsidian plugin, built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build). It pairs with the plugin template: the docs and plugin details here are generated from the plugin repository, not written by hand.

## How content gets here

When you publish a release in the plugin repository, its sync workflow pushes the docs, changelog, plugin metadata and showcase into this repo. That commit is `docs: sync from <id> <version>`. It overwrites `src/content/docs/` and `src/generated/`, so never edit those. Change the docs in the plugin repo's `website/` folder.

Everything else (`site.config.json`, components, styles) is yours to edit.

## Set up

1. Create your website repo from this template and clone it.
2. Run `npm install`, then `npm run setup`. It asks for the title, GitHub owner, repo name and an optional custom domain, then rewrites `site.config.json`, resets the placeholder content and removes itself.
3. In the repo's Settings > Pages, set the source to "GitHub Actions".
4. Connect the plugin repo's release sync to this repo (see the plugin template's setup steps).

## Develop

```sh
npm run dev      # local site with live reload
npm test         # unit tests
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main` (and manually). It calls the shared `website-deploy` workflow, which runs `npm ci`, builds the site and publishes `dist/` to GitHub Pages. `ci.yml` builds and checks every pull request.
