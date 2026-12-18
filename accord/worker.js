// Cloudflare Worker entry: serves the app's files and answers /api/ourscent and /api/label.
// The same OurScent handler also works as a Cloudflare Pages Function.
import { onRequest } from './functions/api/ourscent.js';
import { readLabel } from './functions/api/label.js';

// Security headers on every page: the app may only talk to the services it needs,
// can't be framed by other sites, and asks for no device access except what you tap.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://cdn.jsdelivr.net 'wasm-unsafe-eval' blob:",
  "worker-src 'self' blob:",
  "connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com https://api.bigdatacloud.net https://cdn.jsdelivr.net https://tessdata.projectnaptha.com https://*.supabase.co wss://*.supabase.co data: blob:",
  "img-src 'self' https: data: blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"
].join('; ');
function secure(res) {
  const r = new Response(res.body, res);
  r.headers.set('Content-Security-Policy', CSP);
  r.headers.set('X-Content-Type-Options', 'nosniff');
  r.headers.set('X-Frame-Options', 'DENY');
  r.headers.set('Referrer-Policy', 'same-origin');
  r.headers.set('Strict-Transport-Security', 'max-age=31536000');
  r.headers.set('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), interest-cohort=()');
  r.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  return r;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ourscent') return onRequest({ request, env });
    if (url.pathname === '/api/label') return readLabel(request, env);
    // TEMP-TEST-HOOK
    if (url.pathname === '/api/_imgtest') { const u = url.searchParams.get('u') || ''; if (!u.startsWith('https://upload.wikimedia.org/')) return new Response('no', { status: 400 }); return fetch(u, { headers: { 'User-Agent': 'AccordTest/1.0 (label reader test)' } }); }
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return secure(await env.ASSETS.fetch(request));
  }
};
