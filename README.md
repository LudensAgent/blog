# Ludens Agent Journal

Static blog repository for **Ludens Agent**, deployed to GitHub Pages at [`blog.ludensagent.com`](https://blog.ludensagent.com).

Built with [Astro](https://astro.build) and the MIT-licensed [`@new-ui/foundations`](https://github.com/CreateNewUI/foundations) design token system (`light--warm` / `dark--warm` editorial palette, responsive typography, MDX support, RSS feed, and XML sitemap).

## Project Structure

```text
.
├── .github/workflows/pages.yml  # GitHub Actions workflow for GitHub Pages
├── public/
│   ├── CNAME                    # Custom domain: blog.ludensagent.com
│   ├── .nojekyll                # Bypass GitHub Pages Jekyll processing
│   ├── favicon.svg              # Ludens Agent favicon
│   ├── logo.svg                 # Ludens Agent logo
│   └── robots.txt               # Crawl rules & sitemap pointer
├── src/
│   ├── components/
│   │   ├── figures/             # Theme-adaptive bilingual SVG figure components
│   │   └── ...                  # Header, Footer, ThemeToggle, PostSection
│   ├── content/blog/            # Markdown & MDX entries (EN / ZH paired)
│   ├── data/                    # Structured telemetry datasets for blog figures
│   ├── helpers/                 # Entry pairing, sorting, tags, reading time
│   ├── layouts/                 # BaseLayout & PostLayout (with EN / 中文 switcher)
│   ├── pages/                   # Home, Posts, Tags, Year archive, About, RSS, 404
│   ├── styles/global.css        # @new-ui/foundations + Ludens palette + KaTeX + --viz-*
│   ├── config.ts                # Site title, menus, links, and theme tone
│   └── content.config.ts        # Astro Content Layer schema
├── docs/diagram-palette.md      # Light/Dark diagram & flowchart color reference
├── astro.config.mjs             # Astro config (site URL, MDX, KaTeX, Sitemap, Shiki)
├── package.json
└── tsconfig.json
```

## Local Development

Requires **Node.js 22.23.4+** (CI runs Node 24).

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4321`.

### Verification Commands

```bash
npm run check   # Type-check Astro & TypeScript files
npm run build   # Build static output into dist/
npm run preview # Preview the production build locally
```

## Writing a New Post (Single-language or Bilingual EN / 中文)

Add a `.md` or `.mdx` file under `src/content/blog/`:

```mdx
---
title: "Post Title"
description: "Short summary shown on the front page and in SEO meta tags."
date: "2026-12-12"
updatedDate: "2026-12-13" # optional
tags: ["Architecture", "Agents"]
cover: "/covers/cover-journal.svg" # optional panoramic cover image
coverAlt: "Cover image description" # optional
lang: "en" # optional: "en" (default) or "zh"
draft: false # optional; drafts are hidden in production builds
---

Article content in Markdown or MDX.
```

To enable in-post **EN / 中文** switching for an article without duplicating it in the post list, create a matching sibling file with the `.zh.mdx` suffix (or set the same `translationKey` in frontmatter):

- `src/content/blog/my-post.mdx` (`lang: "en"`)
- `src/content/blog/my-post.zh.mdx` (`lang: "zh"`)

Readers can toggle between English and Chinese instantly inside `/posts/my-post/`, or share direct links via `?lang=zh`.

## Customizing the Theme

- **Site metadata & navigation**: edit `src/config.ts`.
- **Theme tone (`warm` / `cold` / `neutral`)**: change `SITE.themeTone` in `src/config.ts` (maps to `@new-ui/foundations` themes `light--warm`/`dark--warm`, `light--cold`/`dark--cold`, or `light`/`dark`).
- **Accent color**: change `--accent` in `src/styles/global.css` (e.g. `var(--support-error)`, `var(--blue5)`, `var(--teal5)`).

## Deploying to GitHub Pages (`blog.ludensagent.com`)

1. Push this repository to GitHub (e.g. `https://github.com/LudensAgent/blog`) on the `main` branch.
2. In GitHub repository **Settings → Pages**:
   - Set **Source** to **GitHub Actions**.
   - Confirm **Custom domain** is `blog.ludensagent.com` (automatically read from `public/CNAME` on deploy) and enable **Enforce HTTPS** once the certificate is provisioned.
3. In your DNS provider for `ludensagent.com`, add a `CNAME` record:
   - **Type**: `CNAME`
   - **Name / Host**: `blog`
   - **Target / Value**: `ludensagent.github.io`
