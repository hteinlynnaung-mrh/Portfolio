# Htein Lynn Aung Portfolio

A bilingual software engineering portfolio with English and Japanese content, light and dark themes, and an interactive 3D Earth. The light theme pairs a photo background with sky-blue cards and deeper blue borders. The Skills section has a categorized badge list with JLPT N2 and CEFR B2, plus a separate orbiting technology display.

The project has two independent web runtimes. **Next.js** is the primary runtime for npm, Docker, and Vercel. **Laravel with Blade** serves a parallel copy of the public pages. Both load the shared styles, scripts, images, and localized content in [`public/`](public/).

## Project structure

- [`app/`](app/) contains the Next.js pages and layout alongside Laravel classes in `Http/`, `Models/`, and `Providers/`. [`components/`](components/) contains the Next.js scroll behavior.
- [`routes/web.php`](routes/web.php) and [`resources/views/`](resources/views/) define the Laravel pages. [`config/`](config/) and [`database/`](database/) hold the framework configuration and migrations.
- [`public/`](public/) contains the shared browser assets and portfolio data. [`tests/`](tests/) contains the Laravel tests.
- [`Dockerfile`](Dockerfile), [`compose.yaml`](compose.yaml), and [`vercel.json`](vercel.json) configure Next.js deployment.

## Run locally

### Next.js

Use Node.js 22 to match Docker. The locked Next.js version requires Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To run the production build locally, use `npm run build` followed by `npm run start`.

### Docker

```sh
docker compose up --build
```

Open [localhost:3000](http://localhost:3000). Compose builds and runs the production Next.js image on port 3000.

### Laravel

Use PHP 8.4.1 or later and Composer 2 for the versions in `composer.lock`. Enable PDO SQLite for the default database, which stores sessions, cache entries, and jobs.

From a fresh checkout, run:

```sh
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

Open [localhost:8000](http://localhost:8000). After setup, `composer run dev` also starts the Laravel development server. The Blade pages load their assets directly from `public/`.

On a fresh checkout with PHP and Node.js installed, `composer run setup` installs both sets of locked dependencies, generates a local application key, runs migrations, and builds Next.js.

## Pages

| URL | Purpose |
| --- | --- |
| `/` | About, Skills, profile cards, Work Experience, Education, Top Repositories, Latest Blogs, Contact, and footer |
| `/admin` | Public dashboard prototype with sample statistics |
| `/json-generator` | Browser-based JSON draft tool with clipboard copy |

Laravel also provides its framework health endpoint at `/up`. See [SPEC.md](SPEC.md) for runtime differences, framework routes, and generator output formats.

## Update the portfolio

- Edit [`public/user-data/data.js`](public/user-data/data.js) for displayed content. Update the `en` and `jp` records together.
- Edit [`public/js/i18n.js`](public/js/i18n.js) for interface labels. The browser stores the selected language under `lang` and the theme under `portfolio-theme`.
- Edit the category list in [`public/index.js`](public/index.js) to place a skill badge. Edit [`public/js/technology-skills-globe.js`](public/js/technology-skills-globe.js) to change the separate orbiting technology list.
- Edit [`public/css/style.css`](public/css/style.css) for shared styling. The theme uses [`homepage-background.webp`](public/images/homepage-background.webp) for the light home page background and [`earth-blue-marble.webp`](public/images/earth-blue-marble.webp) for the Earth texture.
- Update the [Next.js home page](app/page.tsx) and [Blade home view](resources/views/home.blade.php) together when changing shared markup. Next.js renders the two profile cards directly. Blade obtains its GitHub avatar and statistics through the public GitHub Users API.
- Treat [`public/user-data/portfolio.json`](public/user-data/portfolio.json) as a manually maintained export. Drafts from either JSON generator need to be adapted to the active `data.js` structure before use.

Pinned repositories, Medium posts via RSS2JSON, and the GitConnected page title load in the browser. See [`public/user-data/urls.js`](public/user-data/urls.js) for the profile handles and endpoints. The interactive globe and some rendering modules also depend on browser-loaded CDN scripts.

## Verify and deploy

```sh
npm run build
php artisan test
php artisan view:cache
php artisan route:list --except-vendor
docker compose config --quiet
git diff --check
```

The PHPUnit suite checks that the three Laravel pages respond successfully. Run `php artisan route:list` to include Laravel’s framework routes. Use the Next.js build and the browser checks in [SPEC.md](SPEC.md#71-verification) to verify the frontend.

- **Vercel** uses the Next.js framework preset and `npm run build` from [`vercel.json`](vercel.json).
- **Docker** runs the built Next.js app as the non-root `node` user. See [`Dockerfile`](Dockerfile) and [`compose.yaml`](compose.yaml).
- **Laravel** uses `public/` as its web root. Configure a production application key and database, keep `storage/` and `bootstrap/cache/` writable, use HTTPS, and set `APP_DEBUG=false`. See [Laravel deployment](SPEC.md#73-laravel) for the setup commands.

See [LICENSE](LICENSE) for the MIT license.
