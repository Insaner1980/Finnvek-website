<!-- generated-by: gsd-doc-writer -->
# Finnvek.com current implementation reference

Last source verification: 4 September 2026

## Purpose and authority

This document is a detailed map of the implementation currently present in the `finnvek-site` repository. It is intended to support code-review questions, UI decisions, accessibility reviews, content changes, security reviews, and release checks.

The live source is authoritative. This file explains where to look and which contracts connect the files, but it is not proof that a behavior still exists after later changes. When sources disagree, use this order:

1. Current tracked source and configuration
2. A fresh local production build and its generated output
3. This `PROJECT.md` reference
4. `UI-SPEC.md` and `README.md`
5. Historical plans or specifications outside this repository

The Git repository root is `finnvek-site/`. The parent file `../finnvek-site-spec.md` is outside this repository and is not implementation evidence. `UI-SPEC.md` is a useful companion for UI intent, but UI claims must still be checked against `src/styles/global.css`, the Astro markup, and the browser scripts.

## Product and repository scope

Finnvek.com is an English-language static website for Android apps created by Emma Hotakainen. The current site:

- introduces Emma and presents KnitTools, Clocklings, and dBcheck on the home page;
- publishes a privacy policy for KnitTools;
- loads Cloudflare Web Analytics on every page;
- generates canonical metadata and an XML sitemap at build time.

The repository does not implement the Android apps or the subscription backend. It also contains no authentication, user accounts, database, server-rendered route, Astro API endpoint, content collection, CMS integration, middleware, service worker, client-side router, UI-framework island, automated deployment workflow, or test suite.

The privacy page proves which statements the website publishes. It does not prove that the separate Android applications still behave as described. App-specific privacy claims must be revalidated in the corresponding app repositories before a policy or release review treats them as current facts.

## Implemented routes

Astro file-based routing currently builds three pages:

| Source | Built route | Layout path | Page title source | Authored browser bundles |
| --- | --- | --- | --- | --- |
| `src/pages/index.astro` | `/` | `BaseLayout` directly | `BaseLayout` default | shared header bundle plus home bundle |
| `src/pages/privacy/knittools.md` | `/privacy/knittools/` | `PolicyLayout` then `BaseLayout` | Markdown frontmatter | shared header bundle |
| `src/pages/404.astro` | `/404.html` | `BaseLayout` directly | explicit `Page not found \| Finnvek` prop | shared header bundle |

The former About page (`/about/`) has been removed; its introduction and signature now live on the home page. There are no dynamic parameters, redirects, locale-prefixed routes, feeds, or endpoint files under `src/pages/`.

The footer links to `/privacy` without a trailing slash. The generated canonical URL and sitemap entry are `/privacy/`.

## Technology and dependency baseline

### Direct project requirements

`package.json` declares:

| Item | Declared value | Current role |
| --- | --- | --- |
| Package name | `finnvek` | npm project identity |
| Package version | `0.0.1` | local package metadata; not a site release version |
| Module mode | `type: module` | ESM configuration and scripts |
| Node.js | `>=22.12.0` | required runtime for Astro and Vite |
| `astro` | `^7.3.1` | static page, Markdown, image, SVG, script, style, and font build pipeline |
| `@astrojs/sitemap` | `^3.7.4` | generated sitemap index and URL set |
| `gsap` | `^3.15.0` | browser motion, ScrollTrigger, and SplitText |

`package-lock.json` uses lockfile version 3 and currently resolves the direct dependencies to Astro 7.3.1, `@astrojs/sitemap` 3.7.4, and GSAP 3.15.0. Reviews that change dependency ranges must inspect the resolved lockfile graph as well as `package.json`.

There are no `devDependencies`. Build tooling, image processing, Markdown handling, Vite, and their platform-specific binaries arrive transitively through Astro and its dependencies.

### Available commands

| Command | Exact script | Result |
| --- | --- | --- |
| `npm run dev` | `astro dev` | starts the local development server |
| `npm run build` | `astro build` | writes the static production artifact to `dist/` |
| `npm run preview` | `astro preview` | serves a previously built artifact locally |
| `npm run astro -- <args>` | `astro` | forwards arguments to the Astro CLI |

There is no npm script for linting, formatting, type-checking, unit tests, browser tests, accessibility tests, security scanning, or deployment. `astro check` is not configured as a script, and `@astrojs/check` is not a direct dependency. A passing `astro build` is therefore not evidence that a dedicated Astro type check or any browser-level behavior passed.

### Editor configuration

- `.vscode/extensions.json` recommends `astro-build.astro-vscode`.
- `.vscode/launch.json` starts `./node_modules/.bin/astro dev` through a Node terminal configuration named `Development server`.
- `tsconfig.json` extends `astro/tsconfigs/strict`, includes `.astro/types.d.ts` and all project files, and excludes `dist`.

## Astro configuration and build model

`astro.config.mjs` owns the project-wide Astro configuration:

- `site` is `https://finnvek.com`;
- `@astrojs/sitemap` is the only integration;
- no adapter is configured;
- no `output` override is configured, so the project uses Astro's static output;
- no custom `base`, trailing-slash policy, output directory, public directory, image service, Vite plugin, headers, redirects, prefetching, or experimental feature is configured.

The build is a static generation pipeline:

```text
src/pages files
  -> Astro layouts and components
  -> static HTML pages
  -> Vite browser-module bundles for authored scripts
  -> one generated global CSS asset
  -> optimized imported images and SVG assets
  -> copied public assets
  -> sitemap-index.xml and sitemap-0.xml
```

No application server is required to render the built pages. Runtime behavior in the browser comes from native DOM APIs, `fetch`, GSAP, and the externally loaded Cloudflare analytics script.

### Font configuration

Astro Font is configured with the Google provider for:

| Name | CSS variable | Configured weight range | Styles |
| --- | --- | --- | --- |
| IBM Plex Sans | `--font-body` | 400 through 700 | normal and italic |
| Epilogue | `--font-sans` | 400 through 500 | normal and italic |

`BaseLayout.astro` uses Astro's `<Font>` component with `preload` for both variables. A successful production build emits hashed local WOFF2 font assets and preload links. Browsers consume those built assets; the current HTML does not include a Google Fonts stylesheet URL.

First, League Gothic, and Teko are separate repository-owned static font files declared with `@font-face` in `global.css`.

## Source and ownership map

| Path | Responsibility | Review when changing |
| --- | --- | --- |
| `package.json` | direct dependencies, Node engine, npm commands | toolchain, scripts, direct dependency policy |
| `package-lock.json` | exact resolved dependency graph | reproducibility, transitive risk, integrity |
| `astro.config.mjs` | canonical origin, sitemap, Astro Font | routing metadata, font build, deployment assumptions |
| `tsconfig.json` | strict Astro TypeScript baseline | source inclusion and editor diagnostics |
| `src/layouts/BaseLayout.astro` | complete HTML document shell | metadata, icons, fonts, analytics, global CSS |
| `src/layouts/PolicyLayout.astro` | privacy-page composition | frontmatter precedence, header/footer, prose wrapper |
| `src/components/SiteHeader.astro` | shared header markup and prop contract | navigation, home mode, accessible menu |
| `src/components/SiteFooter.astro` | shared footer markup and prop contract | links, current-page semantics, brand home link |
| `src/pages/index.astro` | home content and all app presentations | product status, outbound links, form markup, motion hooks |
| `src/pages/privacy/knittools.md` | published KnitTools privacy policy | legal copy and cross-repository app behavior claims |
| `src/scripts/site-header.ts` | menu and compact-home-logo state | breakpoint parity, focus, event state, observer threshold |
| `src/scripts/brand-link-animations.ts` | shared Finnvek wordmark interactions | pointer modes, focus behavior, reduced motion |
| `src/scripts/home-animations.ts` | home motion and the app scroll showcase | selectors, data hooks, network state, GSAP timelines |
| `src/styles/global.css` | all authored site CSS | tokens, typography, layout, responsive behavior, focus states |
| `src/assets/` | build-processed portrait, Clocklings icon, and dBcheck SVG | generated variants and imported component markup |
| `public/` | assets copied without source transformation | public URLs, security contact, fonts, icons, robots |
| `README.md` | concise setup and repository introduction | keep aligned with actual commands and routes |
| `UI-SPEC.md` | UI maintenance companion | revalidate against live source before relying on it |

## Shared document shell

### `BaseLayout.astro`

`BaseLayout` accepts optional `title` and `description` string props. Its defaults are:

- title: `Finnvek | Apps by Emma Hotakainen`
- description: `Android apps by Emma Hotakainen, including KnitTools, Clocklings, and dBcheck.`

It renders the only `<!doctype html>`, `<html>`, `<head>`, and `<body>` shell used by the site. The document contract is:

- language `en`;
- UTF-8 encoding;
- responsive viewport;
- Astro generator metadata;
- description metadata;
- theme color `#08080A`;
- SVG favicon, 48 by 48 PNG favicon, and 180 by 180 Apple touch icon;
- canonical URL created with `new URL(Astro.url.pathname, Astro.site)`;
- Open Graph type, title, description, and URL;
- Twitter summary card, title, and description;
- preloads for Astro Font variables, First, and regular League Gothic;
- imported global CSS;
- deferred Cloudflare Web Analytics beacon;
- one unwrapped page slot in `<body>`.

The layout does not currently provide an Open Graph image, Twitter image, structured data, manifest link, robots meta tag, locale metadata, skip link, CSP, or other response headers. Header policy cannot be inferred from deployment because no deployment configuration is tracked here.

### `PolicyLayout.astro`

`PolicyLayout` resolves metadata in this precedence order:

1. direct layout prop;
2. matching Markdown `frontmatter` field;
3. built-in fallback.

It composes `BaseLayout`, the standard `SiteHeader`, a `<section class="prose privacy-policy">` around the Markdown slot, and `SiteFooter current="privacy"`. The privacy wrapper is a `section`, not a `main` element.

Its built-in fallbacks are title `Finnvek` and description `Privacy policy for Finnvek, finnvek.com, knittoolsapp.com, and KnitTools.` The current Markdown route supplies both values in frontmatter, so neither fallback appears in the generated Privacy page.

## Shared navigation components

### Header prop contract and markup

`SiteHeader.astro` takes no props. It contains:

- a compact `FINNVEK` link to `/` with `aria-label="Finnvek home"`;
- a native button with `aria-controls="primary-navigation"`, initial `aria-expanded="false"`, and an accessible open-state label;
- a labelled primary `<nav>`;
- Apps linking to `/#apps`;
- Contact linking to `mailto:contact@finnvek.com`.

The component imports both `brand-link-animations.ts` and `site-header.ts` into a shared browser module used by every route.

### Header layout and mobile menu

The header wrapper reserves `4.75rem` in normal mode and zero height on the home page. `.site-header-inner` is fixed to the viewport top with `z-index: 100`, a minimum height of `4.75rem`, and `1.75rem` padding.

At `760px` and below:

- header minimum height becomes `4.25rem`;
- inner padding becomes `0.75rem 1.25rem`;
- the hamburger button is displayed;
- navigation becomes an absolute, right-aligned vertical disclosure below the header;
- the closed menu uses opacity, visibility, pointer-event, and translate state;
- each mobile navigation link has a minimum height of `2.75rem`, or 44px.

`site-header.ts` keeps CSS and accessibility state synchronized:

- button click toggles `is-menu-open`, `aria-expanded`, and the accessible label;
- clicking a navigation anchor closes the menu;
- a pointer press outside the header closes it;
- Escape closes it and returns focus to the menu button;
- entering the `(min-width: 761px)` media query closes any mobile menu left open.

The menu does not trap focus and does not use the native popover or dialog APIs. Those are not current requirements encoded in the component.

### Home compact-logo transition

On the home page the compact header logo starts hidden and non-interactive while the large hero wordmark is visible. `site-header.ts` observes `.hero-wordmark` with thresholds `0` and `0.12`.

The header gains `is-logo-visible` when the hero wordmark is outside the viewport or its intersection ratio is below 0.12. On the transition from hidden to visible, the script dispatches `finnvek:logo-visible` on the compact logo. The shared brand animation listens for this event.

### Footer prop contract and behavior

`SiteFooter.astro` accepts `current?: 'privacy'`. It renders:

- a `FINNVEK` brand link to `/` with `aria-label="Finnvek home"`;
- the tagline `built to last`;
- a `.footer-social` list with Instagram and TikTok icon links for `oneideatoomany` and an X link for `finnvek` (`rel="me"`, accessible names such as `X, @finnvek`); the icons are Simple Icons (CC0) SVGs in `src/assets/icons/`, filled with `currentColor`, muted by default and gold on hover or focus, each with a 44px target;
- Contact and KnitTools Privacy Policy links;
- hard-coded copyright year 2026.

`current` applies `aria-current="page"` to the Privacy link. There is currently no CSS selector for `aria-current`; the state is semantic and does not receive a distinct persistent color. Header and footer `.site-link` elements become gold on hover, active press, or keyboard focus only.

The footer brand always navigates to the site home page. It does not scroll the current page to its top.

## Home page

### Content order and semantics

`src/pages/index.astro` renders in this order:

1. shared header in home mode;
2. hero section;
3. one horizontal divider with `id="apps"`;
4. the Apps section: an `Apps` heading and an `<ol class="app-showcase">` with one `AppPanel` per app (KnitTools, Clocklings, dBcheck);
5. shared footer.

The home page does not currently wrap its content in a `<main>` landmark. Its `<h1>` is the hero statement; `Apps` is an `<h2>`, and each app panel has its own `<h3>` name. The Apps anchor is an `<hr>`, not a heading.

### Hero

The hero contains:

- a large text `FINNVEK` home link;
- the two-line heading `Software made for years. Not weeks.`;
- an italic, gold `years.` span;
- a decorative vertical scroll cue hidden from assistive technology.

Desktop layout uses a 12-column grid, full viewport minimum height, and `1.75rem` padding. The wordmark occupies columns 1 through 8 and the tagline columns 5 through the end. The scroll cue is centered at the bottom.

At `760px` and below, the hero becomes one column, uses `1.5rem 1.25rem` padding, and has a minimum height of `calc(100svh - 7rem)` with a `100vh` fallback. It is therefore intentionally shorter than a full mobile viewport.

### About intro and signature

The hero heading is plain text ("Hi, I'm Emma."). Emma's handwritten signature (`src/assets/emma-signature-clean-transparent.png`, light strokes on transparency) signs off the short intro in `#about`, like a letter: `.home-about-signature` with `alt="Emma"`, tilted slightly. When the intro scrolls into view, `home-animations.ts` fades the paragraphs in and then writes the signature in left to right with a `clip-path` reveal.

### Laptop note

The hero laptop image (`src/assets/laptop-blank-screen.png`) has an empty screen area; the handwritten two-line note on it is real HTML text (`.laptop-note`) set in Caveat (`--font-hand`, configured in `astro.config.mjs` and preloaded only on the home page through `BaseLayout`'s `head` slot). Its position, size, tilt and skew are `cqi` values against the image width, tuned to match the screen's perspective.

The notes live in `laptopNotes` at the top of `index.astro`: each has a starting hour (`from`, Finnish time) and two short lines. The 09:00 note is rendered into the HTML so it shows without JavaScript; `src/scripts/laptop-note.ts` picks the note for the current hour in `Europe/Helsinki`, checks again every minute and cross-fades when the note changes. `home-animations.ts` writes the lines in left to right after the laptop appears. Keep each line short (about 17 characters) so it does not run into the face.

### Laptop floor light and shadow

An inline SVG (`.laptop-floor`) behind the laptop image grounds it on the dark page: a faint elliptical pool of light on the floor, a blurred shadow shaped like the laptop's base, and a narrow contact shadow along the front edges. The SVG uses the image's own `viewBox` (`laptop.width` × `laptop.height`), so its points are source-image pixels and it scales with the image; the base corners were measured from the image's alpha channel (left 24,805 / front 850,1063 / right 1318,790). It sits at `z-index: -1` inside `.hero-laptop` (`isolation: isolate`) and may extend past the image box (`overflow: visible`). Without the light pool the shadow would not show against the near-black background.

### Laptop code reveal

Under the cursor, a soft circular lens on the laptop screen reveals Kotlin/Compose code (`src/assets/code/RowCounter.kt`, highlighted at build time with Astro's `<Code>` and the `css-variables` theme, mapped to site colors on `.laptop-reveal`). The layer is decorative: `aria-hidden` and `inert`, so the `tabindex` Shiki adds to `<pre>` cannot take focus.

`src/scripts/laptop-reveal.ts` owns the geometry: `SCREEN_QUAD` holds the screen corners in source-image pixels (measured on `laptop-blank-screen.png`; re-measure if the image changes). On every resize it scales them to the rendered image, maps the flat 1000 × 625 code plane onto them with a `matrix3d` homography, and clips the layer to the screen polygon. The lens position and radius are the CSS custom properties `--lens-x`, `--lens-y` and `--lens-r`, used in a radial `mask-image`. That lens mask is intersected with `src/assets/laptop-screen-matte.png` (passed as `--reveal-matte`), an alpha matte that is opaque over the dark screen background and transparent over Emma's silhouette with a soft edge, so the code only appears around her and her face is never covered. The matte was generated from `laptop-blank-screen.png` (luminance threshold, hole filling and a 10 px margin inside the same screen quad); regenerate it if the laptop image changes.

The lens follows fine pointers that can hover. About 2.6 seconds after load it sweeps once across the screen as a hint; on touch devices this sweep is the only way to see the code. Under reduced motion there is no sweep and the lens follows the pointer without easing.

### App scroll showcase

The apps are shown as a scroll scene (`<ol class="app-showcase">` inside `.app-showcase-stage`). `src/components/AppPanel.astro` renders one `<li class="app-panel">` per app with the name as an `<h3>` in League Gothic, the description, a status pill (`.app-status`) and the domain link (`.product-link`) on the left, and the logo (default slot) in its own glow on the right. Each panel takes its colors from `--app-bg-<id>` (panel background) and `--app-glow-<id>` (radial glow and status pill) in `global.css`.

Above `760px` without reduced motion, when every panel fits below the header, `home-animations.ts` adds `.is-pinned`: the stage is pinned just under the fixed header, the panels are stacked on top of each other inside a stage of `min(100svh - 7.75rem, 48rem)`, and one viewport height of scrolling moves to the next app. The next panel fades in over the previous one, so the background slides from one app's color to the next without a dark gap; the previous text and logo fade out, the next text rises in, and each logo plays its own reveal the first time its panel becomes active. Scroll snaps to whole panels. Hidden panels use `opacity`, not `visibility`, so their links stay in the keyboard order; when focus moves into a hidden panel the page jumps to that panel's scroll position. When space is too short, motion is reduced, or JavaScript is unavailable, the cards stay in document order. At `760px` and below the logo sits above the text, and keyboard focus reveals the text immediately.

| App | Logo | Destination | Status | Motion hook |
| --- | --- | --- | --- | --- |
| KnitTools | `public/images/knittools.webp` (500 by 500) | `https://knittoolsapp.com` | Coming soon to Google Play | `data-logo-roll` |
| Clocklings | `src/assets/clocklings-tell-time-app-icon.png` (141 by 141, transparent rounded corners) via Astro `<Image>` as WebP | `https://clocklings.app` | In the works | `data-logo-clock` |
| dBcheck | imported SVG component | `https://dbcheck.app` | In the works | `data-logo-signal` and internal part markers |

The Clocklings icon was cropped from a 175 by 174 screenshot of the app icon; it is shown at most 10rem wide so it is not stretched far past its natural size. Replace it with a larger export when one exists.

All current external app links open in the same browsing context. No `target` or `rel` attribute is supplied.

## Privacy page

`src/pages/privacy/knittools.md` is Markdown with frontmatter for `PolicyLayout`, the title, and the description, and is published at `/privacy/knittools/`. It covers only the KnitTools Android app; `public/_redirects` sends `/privacy` and `/privacy/` there with a 301. Clocklings and dBcheck do not have a policy page on this site yet.

Review boundary: changes to app permissions, SDKs, identifiers, storage, backup behavior, exports, remote services, billing, retention, or deletion behavior must trigger a privacy-page review, but those facts must be proven in the app repositories. This website repository can only prove the text and links that will be published.

## Browser scripts and event contracts

All authored TypeScript modules execute as top-level browser modules. The site does not use Astro view transitions or a client-side navigation lifecycle, so there is no mount/unmount abstraction.

### `site-header.ts`

Owns:

- mobile menu open state;
- accessible button state and label;
- close-on-link, outside-pointer, Escape, and desktop-transition behavior;
- focus return after Escape;
- home hero observer and compact-logo event dispatch.

Required selectors and event contracts:

| Producer | Consumer | Contract |
| --- | --- | --- |
| `SiteHeader.astro` | `site-header.ts` | `[data-site-header]`, `[data-menu-toggle]`, `.site-nav` |
| `index.astro` | `site-header.ts` | `.hero-wordmark` exists in home mode |
| `site-header.ts` | CSS | `is-menu-open`, `is-logo-visible` classes |
| `site-header.ts` | `brand-link-animations.ts` | `finnvek:logo-visible` event on compact logo |

### `brand-link-animations.ts`

This module registers GSAP SplitText and exits without creating animations when reduced motion is requested.

For each Finnvek wordmark it:

- splits visible text into `.split-char` elements;
- preserves an existing accessible name on the animated element;
- blocks a second play while the current timeline is active;
- moves characters from 3px below to their resting position;
- pulses character color to `#D9A24E` and back.

Trigger policy:

| Input context | Compact inner-page logo | Compact home logo | Footer brand |
| --- | --- | --- | --- |
| Fine pointer | focus or pointer enter | focus, pointer enter, or home reveal event | focus or pointer enter |
| Coarse pointer | automatic on load plus focus | home reveal event plus focus | first intersection at threshold 0.55 plus focus |

For the footer, the link itself retains `aria-label="Finnvek home"`; only its inner `.footer-wordmark` is split.

### `home-animations.ts`

This module registers GSAP ScrollTrigger and then invokes its setup functions:

| Function | Current responsibility |
| --- | --- |
| `setupTopbarHeroReveal()` | hero wordmark, tagline, scroll-cue entrance, and gold pulse |
| `setupScrollCueFade()` | scrubbed cue fade over the first 25 percent of hero scrolling |
| `setupHeroMouseParallax()` | delayed fine-pointer hero movement on desktop |
| `setupSectionLines()` | one-way divider growth based on maximum observed scroll progress |
| `setupAppShowcase()` | `gsap.matchMedia()`: pinned, scrubbed scene above 760px when the panels fit, one-time panel reveals at 760px and below, nothing under reduced motion |
| `setupLogoMotion()` | interactive logo-specific responses |
| `setupFooterReveal()` | one-time footer wordmark, tagline, and metadata entrance |

Hero timing and capability gates:

- character reveal begins at 0.15 seconds on a timeline delayed by 0.1 seconds;
- tagline reveal is positioned at 0.9 seconds;
- scroll-cue reveal is positioned at 1.4 seconds;
- wordmark gold pulse begins at 1.8 seconds;
- mouse parallax is registered after a 2.4-second delay;
- parallax requires `(min-width: 761px) and (pointer: fine)`;
- wordmark movement is at most 6px horizontally and 4px vertically;
- tagline movement uses the opposite direction at up to 5px horizontally and 3px vertically.

App showcase behavior:

- pinned scene: `start` is the stage top at the header height plus 16px, `end` is one viewport height per panel gap, `scrub: 0.6`, snapping to the `app-<n>` labels;
- the first logo plays when the stage top reaches 75 percent of the viewport, before pinning;
- stacked scene: each panel's text rises in and its logo plays when the panel top reaches 80 percent of the viewport;
- KnitTools rolls in from `x: 150` and `rotation: 240`;
- Clocklings pops in from a smaller, tilted state and swings like a pendulum on its feet;
- dBcheck reveals its divider, letters, and outer ticks in a staged signal sequence.

Interactive logo behavior: dBcheck uses `mouseenter` and `focusin` on its panel to expand ticks and separate letters, then restores on `mouseleave`.

Footer reveal starts when the footer top reaches 92 percent of the viewport and runs once. It is separate from the wordmark character interaction in `brand-link-animations.ts`.

### Reduced-motion behavior

Reduced motion is enforced across three layers:

- `home-animations.ts` shows hero, divider, app panel, and footer elements in their final states, does not pin the app scene, and skips logo interaction;
- `brand-link-animations.ts` does not split or animate shared wordmarks;
- `global.css` stops the scroll-cue animation and removes structural header/menu transitions.

Review all layers together when changing motion. A reduced-motion check that inspects only GSAP or only CSS is incomplete.

## Styling system

All authored site styling is global and lives in `src/styles/global.css`. There are no component-scoped `<style>` blocks, CSS modules, Tailwind configuration, CSS-in-JS layer, or separate theme files.

### Color tokens

| Token | Value | Current use |
| --- | --- | --- |
| `--color-bg` | `#08080A` | page background and theme color |
| `--color-surface-footer` | `#0C0C0C` | footer background |
| `--color-text` | `#F0F0EC` | primary text and interactive content |
| `--color-text-muted` | `#9A9A95` | secondary copy, labels, metadata |
| `--color-text-dimmed` | `#5F5F5A` | declared low-emphasis color; no current source consumer outside the declaration |
| `--color-border` | `#2A2A2A` | section and form structure |
| `--color-border-faint` | `#1A1A1A` | scroll cue and prose dividers |
| `--red` | `#D9A24E` | current gold accent under a legacy variable name |
| `--red-dark` | `#A9782E` | declared darker gold; no current source consumer outside the declaration |

Selection uses the gold accent as background and the page background as text color.

### Layout tokens

| Token | Default | Small-screen override | Purpose |
| --- | --- | --- | --- |
| `--container-wide` | `1180px` | none | apps section maximum width |
| `--container-prose` | `720px` | none | privacy reading width |
| `--gutter` | `2.5rem` | `1.25rem` at 640px and below | horizontal content gutter |

The footer is not constrained by `--container-wide`; `.footer-inner` spans the viewport with `1.75rem` horizontal padding.

### Typography ownership

| Role | Stack | Source |
| --- | --- | --- |
| body and prose | Astro Font IBM Plex Sans, then system fallback | built WOFF2 assets |
| interface/navigation/tagline | Astro Font Epilogue | built WOFF2 assets |
| editorial display headings and app names | League Gothic | `public/fonts/league-gothic/` |
| handwriting (laptop note) | Astro Font Caveat | built WOFF2 assets |
| Finnvek wordmarks | First | `public/fonts/first.ttf` |
| KnitTools name | Teko, then League Gothic | `public/fonts/teko/` |

Base body line height is 1.5. The home introduction uses 1.65. Display faces use tighter line heights where their classes define them.

### Core interaction styles

- Generic anchors remove underlines and inherit bright text.
- `.site-link` changes from warm white to gold on hover, active, or keyboard focus.
- Header, footer-brand, and form controls each have explicit focus treatments.
- Product text links use a transparent underline border that becomes gold on hover or focus.
- Mobile navigation preserves at least 44px control height.
- `body` uses `overflow-x: clip`.
- Images are block-level, width-constrained, and keep automatic height.

No CSS rule currently gives a persistent visual style to `[aria-current="page"]`.

### Responsive matrix

| Condition | Implemented change |
| --- | --- |
| Above `760px` | two columns per panel, pinned on scroll when all panels fit the available height |
| `760px` and below | the app panels are stacked cards, logo above text |
| `761px` and above | full navigation row; home desktop hero and fine-pointer parallax may run |
| `760px` and below | hamburger menu, shorter header, one-column mobile hero, shorter scroll cue |
| `640px` and below | 1.25rem gutter, constrained logo sizes, stacked footer, 10px navigation text |
| reduced motion | structural transitions and authored animations are removed or resolved to final state |

When reviewing the 760/761 boundary, compare the CSS `max-width: 760px` rule with the script's `min-width: 761px` query. The pinned app stage height in CSS (`7.75rem` subtracted) assumes the 4.75rem desktop header and the script's 16px gap below it; change them together.

## Accessibility and semantic implementation

Currently implemented:

- English document language;
- semantic headings on every route;
- labelled primary navigation;
- native menu button with state and target relationship;
- Escape dismissal with focus return;
- a semantic current-page attribute for Privacy in the footer;
- accessible labels for Finnvek and product-logo links;
- empty alternative text for the decorative KnitTools logo and a hidden dBcheck logo graphic, since each panel names its app in text;
- descriptive alternative text for the Clocklings icon;
- the signature image announced as "Emma";
- visible keyboard focus rules for the principal interactive elements;
- minimum 44px mobile navigation targets;
- reduced-motion handling across JS, CSS, and inline SVG.

Important current boundaries:

- the home route has no `<main>` landmark;
- the privacy route uses a section rather than `<main>`;
- there is no skip-navigation link;
- `aria-current` has no dedicated persistent visual style;
- the mobile disclosure does not trap focus;
- form success and error state changes do not programmatically move focus;
- no automated accessibility test is configured.

These are implementation facts, not automatic defect classifications. A review should assess them against the intended accessibility standard and user flow before proposing changes.

## Assets and publication behavior

### Build-processed assets

| Source | Import mode | Current output behavior |
| --- | --- | --- |
| `src/assets/laptop-blank-screen.png` | Astro image metadata and `<Picture>` | width-specific WebP and PNG variants of the hero laptop |
| `src/assets/laptop-screen-matte.png` | Astro image metadata, URL in an inline custom property | alpha matte for the code lens |
| `src/assets/emma-signature-clean-transparent.png` | Astro `<Image>` | PNG signature under the introduction |
| `src/assets/clocklings-tell-time-app-icon.png` | Astro `<Image>` | WebP Clocklings icon in the app showcase |
| `src/assets/code/RowCounter.kt` | Vite `?raw` import into Astro `<Code>` | syntax-highlighted code for the laptop lens |
| `src/assets/dbcheck-logo.svg` | Astro SVG component | component markup is inlined in the home HTML; the build also emits a hashed SVG asset copy |

### Public assets copied as-is

| Public URL | Source | Current consumer |
| --- | --- | --- |
| `/favicon.svg` | `public/favicon.svg` | `BaseLayout` |
| `/favicon-48x48.png` | `public/favicon-48x48.png` | `BaseLayout` |
| `/apple-touch-icon.png` | `public/apple-touch-icon.png` | `BaseLayout` |
| `/fonts/first.ttf` | `public/fonts/first.ttf` | global First face and preload |
| `/fonts/league-gothic/leaguegothic-regular-webfont.woff` | `public/fonts/league-gothic/leaguegothic-regular-webfont.woff` | regular League Gothic face and explicit preload |
| `/fonts/league-gothic/leaguegothic-italic-webfont.woff` | `public/fonts/league-gothic/leaguegothic-italic-webfont.woff` | italic League Gothic face |
| `/fonts/teko/Teko-VariableFont_wght.ttf` | `public/fonts/teko/Teko-VariableFont_wght.ttf` | KnitTools name |
| `/images/knittools.webp` | `public/images/knittools.webp` | KnitTools home visual |
| `/robots.txt` | `public/robots.txt` | crawler policy |
| `/.well-known/security.txt` | `public/.well-known/security.txt` | security-contact publication |

The tracked `first-font/Befonts-License.txt` records commercial-use permission and its source link. `.gitignore` ignores the `first-font/` source directory for future untracked files while the already tracked license remains versioned.

## SEO, crawling, and security contact

`BaseLayout` owns canonical, Open Graph, and Twitter metadata. The sitemap integration currently emits:

- `https://finnvek.com/`
- `https://finnvek.com/privacy/`

`public/robots.txt` allows all crawlers and points to `https://finnvek.com/sitemap-index.xml`.

`public/.well-known/security.txt` currently declares:

- contact `mailto:contact@finnvek.com`;
- expiry `2027-04-30T21:00:00Z`;
- preferred languages English and Finnish;
- canonical URL `https://finnvek.com/.well-known/security.txt`.

The security contact's fixed expiry date requires review before it passes. The repository does not contain security response procedures, a PGP key, acknowledgement policy, hiring URL, disclosure policy URL, or deployment header configuration.

## External services and network boundaries

| Service or destination | Trigger | Data visible from this repository | Boundary |
| --- | --- | --- | --- |
| Astro Google font provider | production build | configured family, style, and weight requests | build-time dependency; emitted fonts are local assets |
| Cloudflare Web Analytics | every rendered page load | public beacon script and static site token | processing behavior is outside this repository |
| `api.finnvek.com/subscribe` | KnitTools form submission | email, source `finnvek`, honeypot | backend, CORS, storage, retention, and abuse controls are external |
| app product websites | user follows an app link | normal browser navigation | destination sites are separate projects |
| `mailto:contact@finnvek.com` | user selects Contact or privacy email | handled by the user's mail client | no website-side contact form |
| privacy-policy references | user follows a cited policy link | normal browser navigation | external policy content can change independently |

There are no source reads of `import.meta.env`, `process.env`, or Astro environment APIs. `.env` and `.env.production` are ignored, but the current site does not consume them.

The repository includes no first-party server code. Do not answer backend-security, subscriber-retention, production-header, CDN-cache, DNS, or live-deployment questions from this code alone.

## Dormant and intentionally absent paths

The following details matter during cleanup and code review because they can be mistaken for active behavior:

- `home-animations.ts` queries `.topbar`, but current markup contains no element with that class. The guarded topbar opacity operations currently do nothing.
- `--color-text-dimmed` and `--red-dark` are declared but not consumed elsewhere in authored CSS.
- The header has no Privacy link and therefore no privacy current-state prop.
- The site has no persistent visual styling for `aria-current`.
- The project has no tracked deployment configuration despite the Cloudflare analytics integration.

These facts do not by themselves require removal or a fix. Confirm intended product and maintenance behavior before changing them.

## Change-impact guide

Use this map to frame review questions and avoid single-file changes that break cross-file contracts.

| Change | Primary files | Required adjacent review |
| --- | --- | --- |
| add or remove a route | `src/pages/`, relevant layout | title/description, canonical URL, navigation, footer current state, sitemap output |
| change shared metadata | `BaseLayout.astro` | all built HTML files, canonical origin, social previews |
| change privacy metadata or wrapper | `privacy/knittools.md`, `PolicyLayout.astro` | frontmatter precedence, semantic wrapper, header/footer |
| change app name, status, claim, or URL | `index.astro` (`AppPanel` props) | privacy scope where data behavior changes, product typography, external-link accessibility |
| add or remove an app | `index.astro`, `global.css` (`--app-bg-<id>`, `--app-glow-<id>`, logo size) | destination, visual asset, motion hook, privacy coverage, metadata copy; the pinned scene adapts to the panel count |
| change header layout or breakpoint | `SiteHeader.astro`, `global.css`, `site-header.ts` | 760/761 parity, open state, Escape, outside click, home-logo observer |
| change footer links or semantics | `SiteFooter.astro`, `global.css`, brand script | current prop union, focus state, mobile stacking, home-link behavior |
| change a design token | `global.css` `:root` | all route contexts, focus contrast, selection, SVG colors that are not tokenized |
| change typography | `astro.config.mjs`, `BaseLayout.astro`, `global.css`, `public/fonts/` | font ranges, fallback stacks, preload behavior, generated build assets, licenses |
| change the hero laptop image | `src/assets/laptop-blank-screen.png`, `laptop-reveal.ts`, laptop note CSS | re-measure `SCREEN_QUAD`, regenerate the screen matte, re-tune the note position, floor shadow points |
| change dBcheck SVG | `src/assets/dbcheck-logo.svg`, home script | data-part selectors, component output, reveal and focus response |
| change product animation hook | `index.astro`, `home-animations.ts` | initial hidden state, final static state, reduced motion, focus parity |
| change app privacy behavior | `privacy/<app>.md` plus app repository | prove app-side behavior first; website build only proves publication |
| change crawler or security files | `public/robots.txt`, `public/.well-known/security.txt` | built public path, canonical origin, expiry date |
| change dependencies | package manifest and lock | Node engine, resolved graph, build, npm audit, browser bundle behavior |

## Review questions by subsystem

### Architecture and build

- Does the change preserve static output, or does it introduce server behavior that now needs an adapter and deployment configuration?
- Does a new page belong in the sitemap and shared metadata model?
- Is code placed in `public/` expected to remain unprocessed, or should it be imported through `src/assets/`?
- Does a new browser feature require client JavaScript on every route or only on one page?
- Does the lockfile represent the dependency change actually being reviewed?

### UI and responsive behavior

- Which token, selector, or component owns the requested visual change?
- Does it work above and below the independent 64rem, 900px, 760px, and 640px boundaries?
- Does mirrored product ordering remain correct both visually and in DOM reading order?
- Does a fixed-header change preserve the Apps anchor offset and inner-page content spacing?
- Are focus, hover, active, coarse-pointer, and reduced-motion states all defined where relevant?
- Does the design remain coherent without inventing a one-off local style outside `global.css`?

### Interaction and accessibility

- Does markup still match every selector and data hook used by the browser modules?
- Can the mobile menu be opened, closed, and escaped with correct focus and accessible labels?
- Is meaningful link text or an accessible label retained when visible logo text is split or hidden?
- Does the full interaction remain understandable when GSAP is skipped for reduced motion?
- Are form errors and success observable without relying only on animation or color?
- Does a new route or major section need a main landmark, current-page state, or skip-link strategy?

### Content, privacy, and external services

- Is a product claim current in its owning app repository, not merely repeated from this site?
- Does a new SDK, permission, identifier, endpoint, export, or retention rule require policy changes?
- Does a new form or analytics flow collect data not currently described on the website?
- Can the external backend contract be verified outside this repository?
- Are external URLs, contact addresses, security expiry, and app availability still current?

### Security and resilience

- Is raw HTML or SVG still restricted to trusted repository content?
- Is remote error content inserted as text rather than HTML?
- Does an external request have a bounded timeout and a recoverable UI state?
- Are production headers and CSP being assumed even though they are not represented here?
- Does the generated artifact expose an unused or sensitive file copied from `public/`?
- Did dependency scanning complete, and were findings distinguished from a successful build?

## Validation strategy and proof boundaries

### Minimum source validation

For documentation-only changes:

```powershell
git diff --check
git diff -- PROJECT.md
```

For implementation changes:

```powershell
npm ci
npm run build
git diff --check
```

`npm ci` is the reproducible install path because `package-lock.json` is committed. `npm run build` must generate the home, privacy, and 404 pages plus sitemap output. A source change that touches browser behavior or responsive layout also needs browser verification; a build alone cannot exercise pointer, focus, viewport, network, or reduced-motion state.

### Suggested browser matrix

At minimum, verify:

- home and Privacy at a wide desktop width;
- pinned app scene above 760px (scroll, snap, keyboard focus into hidden panels) and stacked app cards at 760px and below;
- navigation immediately above and below 760px;
- footer stacking at 640px and below;
- keyboard-only navigation and visible focus;
- Escape and outside-pointer menu closure;
- fine-pointer and coarse-pointer wordmark behavior;
- `prefers-reduced-motion: reduce`;
- home scroll from hero wordmark to compact header logo;
- long Privacy content and anchor/link wrapping;
- no unintended horizontal overflow.

No automated harness for this matrix is currently committed.

### Verification snapshot from 4 September 2026

Environment used:

- Windows PowerShell
- Node.js 24.19.0
- npm 11.17.0

Observed dependency audit and remediation:

- before remediation, the lockfile resolved Astro 7.0.4 and `npm ci` reported six known vulnerabilities: one moderate finding in Astro and five high findings in the transitive `js-yaml`, `nanoid`, `postcss`, `sharp`, and `svgo` packages;
- a standalone `npm audit --json` later completed successfully. The earlier apparent non-completion was a slow npm registry audit response, not proof of a broken lockfile or an uninspectable dependency graph;
- the audit paths were all inside the Astro dependency graph: Astro brought in `js-yaml`, `sharp`, and `svgo`, while Astro's Vite path brought in `postcss` and then `nanoid`;
- `package.json` was updated within the existing major versions from Astro `^7.0.4` to `^7.3.1` and `@astrojs/sitemap` `^3.7.3` to `^3.7.4`;
- the lockfile was refreshed so the relevant resolved versions are Astro 7.3.1, `@astrojs/sitemap` 3.7.4, `js-yaml` 4.3.2, `nanoid` 3.3.18, `postcss` 8.5.28, `sharp` 0.35.4, and `svgo` 4.1.0. No override and no new direct dependency were added;
- `npm ci --no-audit` completed from the updated lockfile and installed 192 packages;
- a fresh separate `npm audit --json` completed with zero known vulnerabilities in every severity class. Its metadata reported 185 production dependencies, no development dependencies, 106 optional dependencies, and 290 dependencies in total;
- `npm outdated --json` returned an empty object, so npm reported no outdated direct dependency at that point;

Observed build results:

- `npm run build` completed successfully in static mode;
- exactly three pages were generated: `/`, `/about/`, and `/privacy/`;
- the sitemap contained the same three canonical URLs;
- the About portrait generated 12 optimized variants across AVIF, WebP, and PNG;
- all pages referenced the shared header JavaScript and global CSS bundle;
- only the home page referenced the additional home JavaScript bundle;
- the build copied the public security contact, robots file, icons, local fonts, and public images;
- no live deployment, API, cross-browser, mobile-device, visual-regression, or accessibility-runtime verification was performed.

The dated results above are evidence for that checkout and environment only. Re-run them after dependency, content, asset, configuration, or source changes. A successful local build is not proof that `https://finnvek.com` has been deployed or that the external subscription API is healthy.
