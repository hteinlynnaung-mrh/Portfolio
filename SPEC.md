# Technical Specification

## 1. Runtime architecture

The portfolio has two web runtimes. The Next.js App Router is the primary runtime for npm, Vercel, and Docker. Laravel serves independent Blade templates for the same page URLs. Shared browser code, content, and assets live in `public/`.

### 1.1 Next.js

- [`app/layout.tsx`](app/layout.tsx) defines metadata, global CSS, the shared stylesheets, Google Fonts, Font Awesome, Devicon, and the Three.js r128 script.
- [`app/page.tsx`](app/page.tsx) renders the portfolio shell, profile cards, navigation, and theme and language controls. Browser modules populate the content placeholders.
- [`components/ScrollSpy.tsx`](components/ScrollSpy.tsx) updates the active section and its `aria-current` state, including Contact at the bottom of the page. [`components/ScrollReveal.tsx`](components/ScrollReveal.tsx) observes elements with `.animate-box` and reveals content inserted by browser modules.
- [`app/admin/page.tsx`](app/admin/page.tsx) contains a static dashboard prototype and loads its Bootstrap 5.3.8 stylesheet on that page. [`app/json-generator/page.tsx`](app/json-generator/page.tsx) contains the React draft form.
- `next build` prerenders the three pages. `next.config.ts` disables the Next.js `X-Powered-By` header.

### 1.2 Laravel and Blade

- [`routes/web.php`](routes/web.php) maps requests to [`PortfolioController`](app/Http/Controllers/PortfolioController.php). The controller returns the `home`, `admin`, and `json-generator` views in [`resources/views/`](resources/views/).
- `public/index.php` is the Laravel front controller. `api/index.php` delegates to it when a PHP host routes requests through that entry point. `public/.htaccess` rewrites Apache requests for non-file paths to the front controller.
- The Blade homepage loads the shared portfolio scripts and local jQuery and Waypoints scripts. The home and generator views load Bootstrap 3.3.5 CSS. The Blade dashboard loads Bootstrap 5.3.8 from a CDN.
- The Blade pages load their local assets directly from `public/`. Use `composer run dev` or `php artisan serve` for Laravel and `npm run dev` for Next.js.

### 1.3 Shared browser modules

| Module | Responsibility |
| --- | --- |
| `public/index.js` | Imports bilingual data, renders content with Lit HTML, and fetches repository, blog, and title data |
| `public/js/i18n.js` | Stores the language and translates elements marked with `data-i18n` |
| `public/js/theme.js` | Applies the theme and updates the controls and accessible labels |
| `public/js/main.js` | Handles sidebar height, the offcanvas menu, section-link scrolling, and the legacy accordion |
| `public/js/profile-card.js` | Fills the Blade LinkedIn and GitHub placeholders |
| `public/js/technology-skills-globe.js` | Builds the Earth scene, handles pointer interactions, and renders fallback chips when initialization fails |

## 2. Routes and pages

| Path | Next.js | Laravel | Purpose |
| --- | --- | --- | --- |
| `/` | `app/page.tsx` | `PortfolioController@home` | Portfolio |
| `/admin` | `app/admin/page.tsx` | `PortfolioController@admin` | Public dashboard with hard-coded statistics and placeholder actions |
| `/json-generator` | `app/json-generator/page.tsx` | `PortfolioController@jsonGenerator` | Client-side JSON draft generator |

The portfolio application routes are public and read-only. Laravel also registers `GET /up` through `bootstrap/app.php` and framework storage routes when serving the local disk is enabled. With the checked-in local disk configuration, the route list includes `GET` and `PUT` handlers for signed requests to `/storage/{path}`. Those handlers belong to Laravel's filesystem layer. The portfolio renderer reads content from browser assets and public services.

## 3. User interface and interaction

### 3.1 Page structure and navigation

Both home pages contain About, Skills, LinkedIn and GitHub profiles, Work Experience, Education, Top Repositories, Latest Blogs, Contact, and footer links. The navigation associates `data-nav-section` links with `data-section` sections. Both shells use the offcanvas menu in `main.js` at smaller widths. The Next.js shell also provides section anchors, with React handling active-section tracking and scroll reveal. Blade displays section content as it renders. The shared jQuery startup installs the menu and section-link scrolling.

The Next.js profile cards link directly to the profiles. Blade builds its profile cards at page load and uses GitHub's public API for the GitHub avatar and counts. The footer places the four link cards directly in a responsive navigation grid inside the outer footer. Repository and Contact cards share their hover lift, transition, and shadow. The View Profile buttons use the same default fill and border color as the Contact cards. The View Profile buttons and the Repository and Contact cards use the footer link cards’ background color on hover and keyboard focus. Contact cards provide keyboard focus feedback and suppress the lift when reduced motion is requested.

### 3.2 Theme and language

- The home shells initialize `data-theme` from `portfolio-theme` or the browser's color-scheme preference. The theme module updates the icon, label, `aria-label`, and `aria-pressed` when the theme changes. The sidebar theme toggle matches the View Profile buttons’ background, border, and hover colors.
- The light home page uses `public/images/homepage-background.webp` with a 70% background wash, which gives the photo 30% opacity. The sidebar, Earth panel, footer and its four link cards, and the About Me, LinkedIn, GitHub, Work Experience, Education, Top Repositories, and Contact cards share a sky-blue fill sampled from the background photo (`#9cc9e1`) and a 1px deeper blue border sampled from the photo (`#3b92c1`). The dark portfolio theme uses black backgrounds and its own border and text colors.
- `lang` defaults to `en`. Switching to `jp` sets the document language to `ja`, translates the marked labels, and dispatches `languagechange` so the renderer and theme controls refresh. The HTML shells start with `lang="en"`. The saved content preference is read at startup, and the document language is updated when the user switches languages.

### 3.3 Skills and Earth scene

`populateSkills()` uses ordered lists of names to select records for Programming Languages, Frameworks and Libraries, Databases, Tools and Technologies, and Language. Names must match the entries in `data.js`. Language credentials use a hyphen to separate the label and level. JLPT N2 and CEFR B2 render as two-part badges. Skill group dividers use the same 1px border color as the portfolio cards.

The Three.js module has its own list of 21 technologies. Three tilted orbits carry hexagonal skill icons and moving stars around a translucent Earth. The Earth writes to the depth buffer so icons disappear behind it, and the hover logic suppresses their tooltips while occluded. The scene supports drag rotation, mouse or touch tooltips, responsive framing, and theme updates. Reduced motion pauses automatic orbital movement, and the frame loop pauses while the document is hidden.

The Earth texture at `public/images/earth-blue-marble.webp` is derived from [NASA's Blue Marble: Next Generation imagery](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/).

The module waits about five seconds for the Three.js global, then leaves the canvas empty if the CDN script never becomes available. Renderer creation or startup failures after Three.js is available display text chips. Individual icons fall back to short text labels when their glyphs are unavailable.

## 4. Content and export formats

### 4.1 Portfolio data

[`public/user-data/data.js`](public/user-data/data.js) holds the browser's English and Japanese records. Call `getPortfolioData()` after a language change to retrieve the active language.

```text
bio: string[]
skills: { name, icon, color }[]
experience: { title, duration, subtitle, details: string[], tags: string[], icon }[]
education: { title, duration, subtitle, details: string[], tags: string[], icon }[]
contactLinks: { label, link, icon }[]
footer: { label, data: ({ text, link } | string)[] }[]
```

The `copyright-text` footer record supplies the strings beneath the quick links. [`public/user-data/portfolio.json`](public/user-data/portfolio.json) is a manual export with `schemaVersion: 1`, `source`, and `languages.en` and `languages.jp`. Use `data.js` for live edits.

### 4.2 JSON generator drafts

Both generators format JSON in the browser and offer clipboard copy. Their output is a draft that requires manual adaptation before use as portfolio data.

| Field | Next.js generator | Blade generator |
| --- | --- | --- |
| `bio` | Array from nonempty textarea lines | Array from nonempty bio fields |
| `skills` | Array of `{ name }` objects | Array of selected skill-name strings |
| `experience`, `education` | Entries with a `details` string and an array of selected `tags` | Entries with a `details` array, all selected `tags`, and an `icon` |
| `contactLinks` | `{ text, link }` | `{ label, link, icon }` |
| `footer` | Omitted from the draft | `{ label, data }` entries from plain lines or text and URL pairs separated by a pipe |

Both generators prefill from `getPortfolioData()` using the saved language, or English by default. Blade preserves the original detail entries when the prefilled text is unchanged and splits edited details at commas. Both drafts require adapting fields to the live schema, including skill icons and colors.

## 5. Browser integrations

| Service | Source | Rendering behavior |
| --- | --- | --- |
| Pinned repositories | `pinned.berrysauce.dev` via `public/user-data/urls.js` | Renders up to four entries from the returned array. Empty responses leave the card area empty. |
| Medium through RSS2JSON | `api.rss2json.com` via `public/user-data/urls.js` | Uses the first three `items`, strips markup from blog excerpts, and formats relative dates. Empty or failed feeds collapse the blog card list. Blade also hides the Blogs section at widths of 992 px and below. |
| GitConnected | `gitconnected.com` via `public/user-data/urls.js` | Uses `basics.name` as the browser document title when returned. |
| GitHub Users API | `api.github.com/users/` via `public/js/profile-card.js` | Populates the Blade GitHub card with the public avatar, profile URL, repository count, and follower and following counts. |

These integrations are public browser reads and rely on endpoint availability, compatible responses, and CORS. The profile-card module contains an optional LeetCode handler for pages with a `.leetcode-card` placeholder. Third-party CDNs also serve fonts, icon glyphs, Lit modules, and Three.js. Keep external fields escaped or validated when extending the renderer.

## 6. Laravel infrastructure

The Laravel runtime uses its framework migrations for users, sessions, cache, and jobs. The checked-in Composer lock requires PHP 8.4.1 or later. The example environment uses SQLite, database-backed sessions, cache and queues, and the log mailer. `App\Models\User` is the application model, and the default seeder creates a sample user. The portfolio content is stored in its shared browser assets.

The admin dashboard is a display prototype. Application writes would require a data model, authentication, authorization, validation, and CSRF protection. Keep application keys and deployment credentials in the environment. The default console route provides the sample `inspire` command. The application currently defines zero scheduled tasks.

## 7. Operations and maintenance

### 7.1 Verification

```sh
npm run build
php artisan test
php artisan view:cache
php artisan route:list --except-vendor
docker compose config --quiet
git diff --check
```

The PHPUnit tests cover successful responses for the three portfolio pages and include the two scaffold examples. Use `php artisan route:list` for the full Laravel route inventory. Browser verification complements the build and feature tests:

- Open the portfolio on desktop and mobile. Switch language and theme, reload, and check that the preferences persist.
- Confirm the badges, scroll navigation, profile cards, timelines, Contact links, and footer layout. Check the Earth with normal and reduced motion, including drag, hover, and the globe hiding icons as they orbit behind it.
- Check the repository and blog lists with data and with empty responses. On each runtime, open the generator with a saved language, confirm the prefill, add a skill, and generate a draft. Test clipboard copy on localhost or HTTPS.

### 7.2 Next.js deployment

`vercel.json` selects the Next.js preset and `npm run build`. Docker uses Node 22 Bookworm Slim and a cache-backed `npm ci` install. It builds Next.js in a separate stage and prunes development dependencies from the same install for the runtime image. The container starts as the non-root `node` user. Compose publishes port 3000 and uses the `unless-stopped` restart policy.

### 7.3 Laravel

Serve the Laravel application from `public/`. Configure `APP_KEY`, database credentials, `APP_DEBUG=false`, and HTTPS. Keep `storage/` and `bootstrap/cache/` writable.

```sh
composer install --no-dev --prefer-dist --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 7.4 Maintenance

- Keep the English and Japanese content keys aligned. For interface text, update both dictionaries in `public/js/i18n.js`.
- When adding a skill, update its record and its category membership. Update the globe list for technologies that should orbit the Earth. Synchronize the manual export when publishing a refreshed snapshot.
- Keep the Next.js and Blade shells in step for shared layout changes. Test changes to motion, language, and navigation at both desktop and mobile widths.
- Keep generator prefills and output contracts deliberate. Use explicit field mapping when adapting a generated draft for the live portfolio.
