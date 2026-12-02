<!-- generated-by: gsd-doc-writer -->
# Finnvek website

The source for [finnvek.com](https://finnvek.com), a static English-language site presenting Emma Hotakainen's Android apps and their privacy policy.

## What is included

- A home page with Emma's introduction and the apps (KnitTools, Clocklings, and dBcheck) in a pinned scroll scene where each app gets its own colored panel
- A dedicated privacy policy for the KnitTools Android app
- Responsive fixed navigation and shared footer components
- GSAP-powered entrance, scroll, logo, and product animations with reduced-motion handling

## Requirements

- Node.js `>=22.12.0`
- npm, using the committed `package-lock.json`

## Installation

```bash
git clone https://github.com/Insaner1980/Finnvek-website.git
cd Finnvek-website/finnvek-site
npm ci
```

## Local development

Start the Astro development server:

```bash
npm run dev
```

Astro serves the site at `http://localhost:4321` by default.

Available routes:

- `/` - home, introduction, and app overview
- `/privacy/knittools/` - KnitTools privacy policy. Cloudflare Pages redirects the former `/privacy/` address here.

## Build and preview

Create the static production output in `dist/`:

```bash
npm run build
```

Preview the completed build locally:

```bash
npm run preview
```

The repository does not contain an automated deployment workflow. The production site target configured in Astro is `https://finnvek.com`.

## Main structure

```text
src/
  assets/       Images and SVG assets processed by Astro
  components/   Shared site header and footer, app panel
  layouts/      Shared document shell and privacy layout
  pages/        Home, Privacy, and 404 routes
  scripts/      Navigation, form, and animation behavior
  styles/       Global design system and responsive rules
public/
  fonts/        Local typefaces
  images/       Static app imagery (KnitTools logo)
  .well-known/  Published security contact
```

## External services

- Astro's Google font provider supplies IBM Plex Sans, Epilogue, and Caveat at build time.
- Cloudflare Web Analytics is loaded from the shared base layout.
- The sitemap integration generates `sitemap-index.xml` for the configured production URL.

No environment variables are read by the current site source.

## Further documentation

- [PROJECT.md](PROJECT.md) describes the current implementation and runtime behavior.
- [UI-SPEC.md](UI-SPEC.md) records the visual, responsive, interaction, and accessibility contracts.
