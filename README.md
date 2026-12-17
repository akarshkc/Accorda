# Accorda: handoff brief

Accorda is a perfume collection and layering app. It is a working web prototype today. Next it should become an Android app and an iOS app that look and work the same.

This folder holds everything built so far:

| Path | What it is |
|---|---|
| `index.html` | The whole working app in one file (HTML, CSS and JavaScript, about 140 KB). Edit this file directly. |
| `photos/my-bottles/` | 17 photos of the owner's own bottles, cropped. File name = perfume id. |
| `photos/ingredients/` | 10 real ingredient photos, cropped to squares, with `credits.json` (licence and author for each). |
| `photos/bottles-licensed/` | Real bottle photos with a free licence (one so far: JPG Ultra Male), with `credits.json`. |
| `README.md` | This brief. |

---

## 1. What the owner wants (all requirements so far)

**Core**
- Web first, then the same app on Android and iOS. A Capacitor wrap of the web app is the suggested route.
- Each person signs in and keeps their **own private collection**.
- When an account is created, ask for **gender** (female, male or prefer not to say) and **age**. Also ask which perfumes to suggest: women + unisex, men + unisex, or everyone.
- Add a perfume by typing its name, picking it from results, and adding it to the collection.

**Search (latest instruction: most important)**
- A **direct, real-time worldwide search**. Results should come live from a worldwide lookup, not from a list kept inside the app.
- It must take **one step**: type, see results, tap Add. No extra screens or dialogs.
- It must understand nicknames and misspellings:
  - "JPG" means Jean Paul Gaultier, plus YSL, TF, MFK, PDM, CK, CDG, D&G, BR540 and so on.
  - "ultramail" means "Ultra Male".
- It must show the whole perfume line together: original, Elixir, Parfum, Intense, Le Beau and so on.

**Layering**
- Suggest which perfumes in the collection layer well together.
- Explain after a deep analysis what the blend will smell like over time: opening, heart, dry-down and overall.
- Also suggest perfumes the person **doesn't own** that would pair well with what they have. This must work for any user and any perfume, not only the owner's.

**Seasons, weather, real time**
- Use GPS location, with the city as a fallback, to get the current weather.
- Suggestions should take location and weather into account.
- Add a "Wearable right now" section that sorts the collection into "Great right now", "Works" and "Save for later" from the live weather and time of day.
- Show season and day/night suitability, like Fragrantica's "When to wear".

**Photos**
- Scan a bottle photo with the camera to read the perfume name.
- The owner wants **real, professionally photographed bottle photos** for every perfume, not drawings, cartoons or generated images.
- Each photo must show **the current bottle design** of that exact version, not a vintage or old bottle, so people can recognise the bottle they own.
- The owner also wants **real cropped ingredient photos** for top, heart and base notes, Fragrantica-style (bergamot, oud, and so on).
- Remove any choice between "my photos" and "generated images". Just show the real photo.

**Design**
- Professional, elegant and premium, with no learning curve. Every tab should be obvious.
- The perfume page should follow Fragrantica's structure:
  - bottle beside the main accord bars
  - a "When to wear" icon row (seasons and day/night)
  - a centred note pyramid (Top, Middle, Base) with photo tiles
- Collection screen: keep it simple and calm. No sort dropdown and no photo dropdown, just the bottles and one "+ Add a perfume" button.
- Current palette is charcoal and blush pink. Fonts are Cormorant Garamond for headings and Jost for text. The owner has changed colours several times and may ask again.
- Name: **Accorda**. Other names the owner liked: Odora, Olfacta.

---

## 2. What works today (in `index.html`)

- **Four tabs** in a bottom bar: Collection, Discover, Wear today, Layering.
- **Collection:** a shelf of bottles on a wooden plank, with "+ Add a perfume".
  - The owner can add their 17 bottles in one tap (list in section 5).
  - Each bottle opens the perfume page.
- **Discover:**
  - live worldwide search, typed results with Add buttons, and a camera button to scan a bottle
  - "Browse by character" chips over a built-in list of 76 perfumes
  - perfume suggestions for the user
- **Perfume page:**
  - bottle, accord bars, When-to-wear icons and the note pyramid with ingredient tiles
  - best layering partners from the collection
  - "worth adding" perfumes they don't own
- **Wear today:**
  - weather card (GPS, then city, then a manual weather pick)
  - today's picks
  - Great right now / Works / Save for later columns
  - a day/night switch and season panels
- **Layering:**
  - pick any two perfumes and get a score (15–96) with a verdict
  - a written description of how the blend smells at opening, heart, dry-down and overall
  - a list of best pairs in the collection
- **Profile:** gender, age, city and which perfumes to suggest.
- **Built-in perfume list:**
  - 76 perfumes with top, heart and base notes, used by the layering engine and suggestions
  - Notes for the owner's bottles were checked against brand or retailer pages
  - Perfumes marked `'g'` are best guesses: the IRS inspired bottles, Royal Dema Fougère and the Lattafa (assumed Oud for Glory)
- **Note drawings:** about 69 drawn ingredient pictures and a drawn bottle are used **only as a last resort** when there is no real photo.

### Known issues
- In the Claude app on a phone, the chat card doesn't run the app. Tap the card to open it full screen.
- Worldwide search speed depends on the AI lookup and takes a few seconds.

---

## 3. How it is built (what another agent must know)

The app runs on Claude's artifact platform. It uses four platform services through `window.claude.use(...)`. **Outside Claude these don't exist and must be replaced:**

| Service in code | What it does here | Replace with (suggestion) |
|---|---|---|
| `C.use('user')` | Sign-in: user id, `isOwner()`, `canEdit()` | Firebase Auth, Supabase Auth or Clerk |
| `C.use('db')` | Firestore-like database: `db.collection(path).onSnapshot`, `.doc(id).set/delete` | Firebase Firestore (same API shape) or Supabase |
| `C.use('sample')` | AI calls (`S.json(prompt,{webSearch, images})`). Used for worldwide perfume search, reading a bottle photo, and looking up weather | An LLM API with web search and vision, called from your own backend so the API key stays secret |
| `C.use('assets')` | Image uploads, served at `/_blob/<id>` | Firebase Storage, Supabase Storage or S3 |

**Weather:** today the weather is fetched through the AI `sample` call. A real weather API is better: Open-Meteo is free and needs no key, or OpenWeather.

**GPS:** `navigator.geolocation` is blocked inside the artifact frame, so the app falls back to the saved city. Inside a Capacitor app, use `@capacitor/geolocation`.

**Offline:** without the platform, the app falls back to the browser's localStorage. Keys:
- `sillage.shelf.v1` (collection)
- `sillage.profile.v1`
- `sillage.wx.v1` (weather)

### Data layout (database)
- `data/users/<uid>/<itemId>`: one document per bottle the user owns.
  - Shape: `{id, pid | null, custom?: {name, brand, conc, year, top[], heart[], base[]}, size, photo?, addedAt}`
  - The same folder also holds a `profile` document: `{gender, age, suggest:'f'|'m'|'a', city}`.
- `bottlephotos/<perfumeId>` = `{id: assetId, credit, label, at}`. A shared real bottle photo; only the owner can write it.
- `notephotos/<ingredientKey>` = `{id: assetId, credit, label, at}`. A shared ingredient photo; only the owner can write it.

### Main code parts (search `index.html` for these names)
- `DB` (built-in perfumes), `RULES` (note → accord), `SEAS`, `DAYW`.
- `pair(a,b)` is the layering score and `story(a,b)` is the blend description.
  - Note tiers are weighted top 0.6, heart 0.9, base 1.1.
  - Base score is 42, with similarity and contrast terms, clamped to 15–96.
- `recsFor(p)` and `shelfRecs()`: "worth adding" suggestions, filtered by the audience setting (`okAud`) and boosted by weather (`wxBoost`).
- `fitNow(p)`, `wearGroups()` and `getWeather()` drive the weather and "wear now" features.
- `worldInline(q)` and `askWorld()`: live worldwide search, with the prompt and JSON shape in `JSON_SHAPE`.
  - `exactDB()` links a worldwide hit to a built-in perfume when the name matches exactly.
  - `search(q)` is a local fuzzy search with nickname aliases (`ALIAS`, `lev()`), used only as a fallback when the worldwide lookup fails.
- `openDetail(p)` builds the perfume page. `tiers()` builds the pyramid and `noteTile()` builds the ingredient tiles.
- `pic(p,item)` chooses the bottle image in this order: licensed real photo, then the user's own photo, then the drawing.
- `renderShelf`, `renderExplore`, `renderSeasons`, `renderLayer`, `render()` (batched with requestAnimationFrame).

---

## 4. Photos: sources and rules

- `photos/my-bottles/`: the owner's own photos of their 17 bottles.
- `photos/ingredients/` (10 photos), all from Wikimedia Commons, author and licence in `credits.json`:
  - bergamot, lavender, rose, saffron, tonka, oud, pepper, jasmine, lemon, cinnamon
  - CC BY and CC BY-SA licences require showing the credit, which the app does on the perfume page.
- `photos/bottles-licensed/jpg-ultra-male.jpg`: by Amin, CC BY-SA 4.0, via Wikimedia Commons. It shows the current bottle.

**Still to do:** real, current-design bottle photos for every perfume, and ingredient photos for every note.

The previous agent declined to copy images from Fragrantica or brand websites, because those photos belong to Fragrantica and the brands. Usable sources:
- brand press or media kits, used with the brand's permission
- a licensed product-image database or API
- licensed stock photos
- Wikimedia Commons (check the licence and that it shows the current bottle)
- photos the app owner takes or commissions
- user uploads

Ingredient photos for the remaining notes are still missing: sandalwood, cedar, vetiver, patchouli, mandarin and orange, cardamom, iris, mint, apple, pineapple, sea notes, salt, nutmeg, ginger, juniper, geranium, tobacco, oakmoss, frankincense, labdanum, sage, blackcurrant, pink pepper, vanilla, amber, musk, leather, and others.

---

## 5. The owner's collection (17 bottles)

The id is used in the code and photo file names.

| Id | Perfume | Size |
|---|---|---|
| ferragamo-intense-leather | Ferragamo Intense Leather | 50 ml |
| armani-code-edp | Armani Code EDP | 125 ml |
| irs-royal-black-oud | IRS Royal Black Oud (inspired) | — |
| irs-baccarat-rouge | IRS Baccarat Rouge (inspired) | — |
| irs-aventus | IRS Creed Aventus (inspired) | — |
| guerlain-habit-rouge-prive | Guerlain Habit Rouge Rouge Privé | 100 ml |
| prada-lhomme | Prada L'Homme | 100 ml |
| dior-eau-sauvage | Dior Eau Sauvage | 100 ml |
| ysl-y-edp | YSL Y EDP | 60 ml |
| nr-bleu-noir-edp | Narciso Rodriguez Bleu Noir EDP | 100 ml |
| lattafa-oud-for-glory | Lattafa (best guess: Oud for Glory) | — |
| guerlain-vetiver-parfum | Guerlain Vétiver Parfum | 100 ml |
| tf-noir-extreme | Tom Ford Noir Extreme | 50 ml |
| mancera-intense-cedrat-boise | Mancera Intense Cedrat Boisé | 120 ml |
| royal-dema-fougere | Royal Dema Fougère | 30 ml |
| davidoff-cool-water | Davidoff Cool Water | 200 ml |
| issey-le-sel | Issey Miyake Le Sel d'Issey | — |

---

## 6. Suggested next steps

1. Move the four platform services (section 3) to a real backend: auth, database, storage, and a server-side AI endpoint for search, scanning and weather.
2. Make the worldwide search fast: debounce typing, cache results, and show results as they arrive. Keep nickname and typo handling.
3. Source real, current-design bottle photos and ingredient photos from licensed sources (section 4), and keep credits where the licence needs them.
4. Wrap the app with Capacitor for Android and iOS. Use native camera access for bottle scanning and native GPS.
5. Keep the Collection screen simple. The owner prefers calm, uncluttered screens.

---

## 7. Open catalogue and image integrations (December 2026)

- Discover search now queries the Scento Perfume API before using the AI-search fallback. Scento note pyramids are marked as verified source data and the source URL is retained when the perfume is added to the shelf.
- Ingredient tiles now try the `fragrance-notes` image library's transparent WebP assets before falling back to the existing local illustration. The library documents 540+ note image assets and an MIT repository licence. These assets are not represented as guaranteed documentary photographs.
- Perfume detail pages try Open Beauty Facts for a bottle image when there is no user-uploaded or already licensed photo. A strict product-name and brand match is required; availability and current bottle-version accuracy are not guaranteed. Product-record attribution is displayed when an image is used.
- Source and licensing details are in `DATA-SOURCES.md`.
- This is a live-source integration, not a complete offline mirror of every provider record. The app's existing 76-item browse shelf remains a curated local list; the live Scento lookup expands search coverage.
