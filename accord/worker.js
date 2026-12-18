// Cloudflare Worker entry: serves the app's files and answers /api/ourscent.
// The same OurScent handler also works as a Cloudflare Pages Function.
import { onRequest } from './functions/api/ourscent.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ourscent') return onRequest({ request, env });
    return env.ASSETS.fetch(request);
  }
};
