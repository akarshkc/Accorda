# Accorda – OurScent image integration

Accorda now requests perfume bottle images and ingredient-note photographs through a Netlify Function. The API key is kept server-side and is never embedded in `index.html`.

## Required one-time setup

1. Create an OurScent Intelligence account and generate an API test key: https://intelligence.ourscent.online/en
2. In Netlify, open **Site configuration → Environment variables**.
3. Add `OURSCENT_API_KEY` with the key value. Do not put the key in the HTML, Git repository, or a public message.
4. Trigger a fresh deployment after saving the variable.
5. Open the deployed site and inspect a perfume detail page. The browser should call `/.netlify/functions/ourscent` for image data.

## What is integrated

- Perfume search: `GET /v1/perfumes/search?q=...&lang=en`
- Exact perfume image set: `GET /v1/perfumes/{id}/images`
- Note dictionary and licensed note images: `GET /v1/notes`
- The API key is sent by the Netlify Function as an Authorization Bearer token.
- Requests time out rather than leaving indefinite loading states.
- Perfume matching requires an exact perfume-name match and uses the brand as an additional score. It does not substitute a different flanker merely because the names are similar.
- If a verified image is not returned, the UI shows an unavailable state instead of a random photograph.

## Rights and usage

OurScent's rights register classifies bottle images, cut-outs, notes and accords as API-only/per-call fields. Note images have their own photo licence and attribution requirement. Accorda requests these fields at runtime and does not bulk-export or package the remote image files. Review the provider's current terms and rights register before public/commercial launch:

- https://intelligence.ourscent.online/en/docs/data-rights
- https://intelligence.ourscent.online/en/docs/perfumes

## Important

This integration is prepared but cannot return live OurScent images until `OURSCENT_API_KEY` is configured in Netlify. A test key is sufficient to validate the flow; live keys may consume credits. The provider currently documents a free test allowance of 200 credits/month.

For the complete GitHub-to-Netlify cloud workflow, follow `CLOUD-SETUP-GITHUB-NETLIFY.md`.
