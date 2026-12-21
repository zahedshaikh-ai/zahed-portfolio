# Updating Zahed Shaikh’s portfolio

The six public pages are static HTML. Edit the source modules, regenerate the HTML and review the result before deployment. The generated files are kept in the same locations as the original portfolio so existing links keep working.

## Build and preview locally

Run these commands from the project root in PowerShell with Node.js 22 or newer. The build and preview use only the Node standard library.

```powershell
node src/build.mjs
node src/preview.mjs
```

Open [the local preview](http://127.0.0.1:4173/). Stop it with Ctrl+C. For a different port, set `$env:PORT = 4174` before starting the server. Use HTTP because shared assets use paths relative to the website root. While the server runs, regenerate pages in a second terminal after content edits and refresh the browser. Changes to CSS and browser JavaScript need only a refresh.

## Profile and contact

- Edit `profile` in `src/profile.mjs` for name, title, course status, bio, city, state, country, public email and scheduling link. The email draft form uses this address. It opens the visitor’s email client and never sends by itself. Test with a draft only. No server or API key is required.
- Edit the experience, education and skills arrays in the same module. Keep dates and statuses explicit. Check degree names against your records.
- Edit `socials` for the hero, sidebar, mobile menu, contact links, footer and Person metadata. Each row contains a display name, a symbol ID from `assets/icons.svg` and a public URL. Keep the Reddit URL in the automated check in sync if your username changes.
- Put a public PDF at `/files/zahed-shaikh.pdf` (create the folder if needed) and set `profile.resume` to that path to enable the About download. To replace it, update the PDF and verify the downloaded file. Keep the field empty when unavailable.
- Profile and sharing assets live in `img/web/`. The portrait is `zahed.webp`, the 1200 × 630 social image is `preview.jpg`, and the icons are `favicon.png` and `apple.png`. The original PNGs remain available in `img/`.

## Projects and case studies

1. In `src/projects.mjs`, copy an existing project object. Use a unique lowercase `id` with letters, digits and hyphens. Set title, category, summary, problem, solution, features, alt and groups. Use the existing filter constants. The first six entries also appear around the desktop planet.
2. Add optional status, featured flag, tech, research and note fields where supported. For a concept, use `status: "Concept"` and describe proposed functionality. Include only confirmed public HTTPS links in `live` and `repo`. Omit unknown fields. A custom `demoLabel` can identify the host.
3. For an illustration, set `image` to a root-relative image URL such as `/img/web/resq.svg`. For a responsive cover, omit `image` and save square WebP files as `img/web/ID-480.webp`, `ID-720.webp` and `ID-960.webp`, replacing ID with the exact project ID. Keep the subject centred because cards crop the top and bottom. Use `screen` for an optional 1280 × 800 screenshot path and `screenAlt` to describe the interface. Remove personal information from screenshots.
4. To create a case study, set `study` to a unique URL slug and add square `ID-challenge.webp` and `ID-architecture.webp` images in `img/web/`. The builder generates `projects/SLUG-case-study.html` and updates the sitemap. Preserve published slugs to keep inbound links valid. The original case illustrations are in `projects/projects_img/`.
5. Run the build and review each filter and dialog. Update the expected filter counts in `src/check.cjs` when changing the range of projects. Confirm that demos load beyond any provider wake-up screen.

## Achievements and learning

Add awards to `achievements` in `src/profile.mjs`, newest first. Include title, date, category, detail and text. Set `featured: true` for the highlighted trophy design. A related `link` and `label` are optional. Identify research presentations and publications separately.

To add training or a certification, add an object to `learning` with the exact title and a detail line identifying the issuer. Both arrays accept an optional `certificate` with a verified public HTTPS URL or a root-relative path such as `/certificates/course.pdf`. Create that folder when needed. Use a tagged PDF with readable text and remove sensitive details. The link opens a labelled new-tab preview. Omit it until the credential can be shared.

## Review and test

The build checks local file references, duplicate identifiers and filter names. Review the generated changes with `git diff` and `git status --short`. Keep originals and generated files together. The optional browser suite uses Playwright outside the site. With the preview running on port 4173, run the following in a second terminal.

```powershell
$qa = Join-Path $env:TEMP 'zahed-qa'
npm install --prefix $qa playwright
& "$qa/node_modules/.bin/playwright.cmd" install chromium firefox webkit
$env:NODE_PATH = "$qa/node_modules"
node src/check.cjs
```

Use `node src/check.cjs chromium` for a single engine. The suite redirects the valid draft test to a local fragment. It writes layout results and representative screenshots to the temporary QA folder. It does not verify external account ownership, send email or measure real-user performance. Review keyboard navigation, zoom, a physical phone keyboard and screen reader output before release.

## Vercel

Review the static pages locally first. Keep the existing project and domain settings. For a fresh configuration, use the Other preset with the repository root as the static output directory. The checked-in pages can be served with an empty build command, or set the build command to `node src/build.mjs` to regenerate them on Vercel. See [Vercel build settings](https://vercel.com/docs/builds/configure-a-build).

When ready to publish, use your existing Git integration or run `vercel` for a preview, inspect its six URLs and metadata, then use `vercel --prod` only after approving production. Check the sitemap, robots file, social card and Google verification file at the public domain. If the domain changes, update `profile.url` with a trailing slash and rebuild.
