# Before you deploy — 3 quick things

## 1. Set your real domain (required for SEO / social sharing) — ✅ DONE (2026-07-18)
The OpenGraph tags, canonical links, `sitemap.xml`, `robots.txt`, and JSON-LD were
originally written with the placeholder domain `your-domain.example` (an RFC-reserved
name that never resolves). That placeholder has been replaced site-wide with the real
origin **`https://symptomfinder.vercel.app`**, e.g.:

    grep -rl "your-domain.example" . | xargs sed -i '' 's#https://your-domain.example#https://symptomfinder.vercel.app#g'

Verified: `grep -r "your-domain.example"` across the site now returns zero hits (this
file and `PROJECT-MAP.md`, which document the change, are the only remaining mentions —
they reference the old placeholder by name on purpose).

## 2. Provide a raster OG image (recommended)
`og-image.svg` is the 1200×630 source. Facebook/LinkedIn accept SVG inconsistently and
X/Twitter does not, so export it to **`og-image.png`** (1200×630) — the `og:image` tags
already point to `/og-image.png`. Any SVG→PNG tool works (e.g. `rsvg-convert -w 1200 -h 630
og-image.svg > og-image.png`, or an online converter).

## 3. Security headers (host config)
`_headers` sets CSP + HSTS + X-Content-Type-Options + X-Frame-Options + Referrer-Policy +
Permissions-Policy and works as-is on Netlify / Cloudflare Pages. For other hosts, port the
same values (Vercel `vercel.json`, Apache `.htaccess`, or Nginx `add_header`). Also enable
HTTP→HTTPS redirect at the host (most static hosts do this automatically).

After deploy, test OG tags with the sharing debuggers (they cache, so re-scrape), and run
Lighthouse (mobile + desktop) — these need the live URL and can't be run pre-deploy.
