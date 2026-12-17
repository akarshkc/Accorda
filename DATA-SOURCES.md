# Accorda data and image sources

This project uses a source-separated catalogue. It does **not** copy Fragrantica's database or images.

## Perfume facts and note pyramids

- **Scento Perfume API / dataset** — https://www.scento.com/developers/perfume-api and https://github.com/Scento-com/perfume-dataset
- Licence: Creative Commons Attribution 4.0 (CC BY 4.0).
- Attribution: `Scento — https://www.scento.com/perfume-database`.
- The live API is read-only, requires no API key, and publishes more than 1,500 perfumes, more than 160 houses and more than 400 raw materials. The downloadable snapshot may contain fewer records than the live API.
- Accorda queries the live API for perfume search and retrieves the note pyramid when available. Records imported into a personal shelf retain their Scento source URL and source marker.
- Missing note tiers remain empty. Accorda must not invent a note pyramid to fill gaps.

## Ingredient / note imagery

- **fragrance-notes library** — https://github.com/asifnawaz/fragrance-notes
- Repository licence: MIT. It documents 540+ fragrance-note image assets, including transparent WebP variants.
- Accorda uses the transparent WebP CDN path as a display fallback when no owner-uploaded or previously licensed note photo exists. If an asset is unavailable, the existing local fallback illustration remains.
- Review the repository's current licence and asset provenance before commercial distribution; do not assume that every asset is a documentary photograph.

## Perfume bottle photographs

- **Open Beauty Facts** product records are queried on demand for an exact product-name and brand match. Only records with an image and a strong name/brand match are accepted.
- The Fragrance Notes open database documents its product photos as coming from Open Beauty Facts and identifies the photos as CC BY-SA. See https://fragrancenotes.app/database.
- Image availability and exact bottle-version matching are not guaranteed. Accorda keeps its existing user-uploaded and manually licensed images ahead of this fallback. No image is fabricated or labelled as an exact match unless the product record matches.
- Open Beauty Facts product attribution is shown in the perfume detail view when an image is returned.

## Fragrantica

Fragrantica's current Terms of Service prohibit unauthorised automated access, scraping, reuse of internal endpoints, and dataset creation from its content; commercial use requires written permission. Accorda therefore does not harvest its records, note pyramids, user photos, bottle photos, ratings or reviews. A Fragrantica import can be added only after a written licence explicitly authorises the fields, images, storage, display and commercial scope required by Accorda.

## Important distinction

A public note pyramid is not a complete chemical formula or INCI ingredient declaration. Accorda labels note-pyramid facts separately from any verified packaging ingredient list and from AI-generated layering interpretation.

## Search coverage update

- Added Guerlain Shalimar Eau de Parfum as a verified local catalogue record so it appears even when the external catalogue search does not return it.
- Its note summary is based on Guerlain's official Shalimar page. The official product bottle image is linked from Guerlain's product-image CDN; it is not copied into this project.
- Discover now merges local catalogue matches with external search results and displays local matches immediately, rather than depending entirely on the remote search provider.
- Official source: https://www.guerlain.com/us/en-us/p/shalimar-eau-de-parfum-G011353.html
