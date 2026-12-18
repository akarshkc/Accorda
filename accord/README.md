# Accord — installable app (iPad, iPhone, Android)

Accord is the app version of Accorda: your collection, perfume pages with notes and
ingredient photos, live-weather picks, Discover search, bottle scanning and Layering.
It installs from the browser to the Home Screen and opens full screen like any app.

Everything for the app is in this `accord/` folder.

## 1. Host it on Cloudflare (free)

Either type of Cloudflare project works:
- **Worker** (Cloudflare's default for new projects): uses `wrangler.jsonc` and `worker.js`.
  In the Worker's **Settings → Build**, set Root directory **`accord`** and Deploy command
  **`npx wrangler deploy`**. The Worker must be named **accorda** (or change `name` in `wrangler.jsonc`).
- **Pages**: uses `functions/api/ourscent.js` with the steps below.

### Pages steps

1. Sign in at dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pick the **akarshkc/Accorda** repository, branch **main**.
3. Build settings: Framework preset **None**, Build command **empty**,
   Build output directory **`.`**, Root directory **`accord`**.
4. **Save and Deploy.**
5. Project → **Settings → Variables and Secrets → Add**: name `OURSCENT_API_KEY`,
   type **Secret**, value = your OurScent key. Then **Deployments → Retry deployment**.

Your app address will look like `accord-xxx.pages.dev`.

## 2. Turn on email sign-in (Supabase, free)

1. Create a project at supabase.com (choose a region near you, e.g. Mumbai).
2. **SQL Editor → New query**: paste everything in `supabase.sql` → **Run**.
3. **Authentication → URL Configuration**: set **Site URL** to your Cloudflare address.
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key into
   `config.js` (`supabaseUrl`, `supabaseAnonKey`) and save to GitHub.
   The anon key is designed to be public; the rules in `supabase.sql` keep each
   person's profile and collection private to them.

Until step 2 is done, Accord works without sign-in and keeps the collection on the device.

## 3. Install on a device

- **iPad / iPhone (Safari):** open the address → Share → **Add to Home Screen**.
- **Android (Chrome):** open the address → ⋮ menu → **Install app**.

## Data and credits

- Weather: Open-Meteo (free, no key). City search: Open-Meteo geocoding.
- Bottle photos, notes, ingredient photos and bottle scanning: OurScent API through
  `functions/api/ourscent.js`. OurScent marks notes, accords and images as
  "per request" fields, so the app shows them live and does not store them.
  Note-photo credits are shown on each perfume page.
- Search uses credits; a perfume page uses about 0.1 credit; a bottle scan uses 1 credit.
