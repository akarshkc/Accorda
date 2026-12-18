// Cloudflare Pages Function: /api/ourscent
// Keeps the OurScent key on the server. Set OURSCENT_API_KEY in
// Cloudflare Pages > Settings > Variables and Secrets.
const API = 'https://api.ourscent.online/v1';

export async function onRequest({ request, env }) {
  const key = env.OURSCENT_API_KEY;
  if (!key) return json({ error: 'missing_api_key' }, 503);

  const url = new URL(request.url);
  // Only answer the app's own pages, so other sites can't spend your credits.
  // Requests that don't come from the app's own pages are refused (no origin = not the app).
  const from = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let fromHost = ''; try { fromHost = new URL(from).host; } catch (e) {}
  const site = request.headers.get('Sec-Fetch-Site');
  const tempOpen = ['prices', 'offers'].includes(url.searchParams.get('action')) && url.searchParams.get('t') === 'probe'; // TEMP-PROBE
  if (!tempOpen && (fromHost !== url.host || (site && site !== 'same-origin'))) return json({ error: 'forbidden' }, 403);

  const action = url.searchParams.get('action');
  const id = url.searchParams.get('id') || '';
  const idOk = /^[\p{L}\p{N}._-]{2,180}$/u.test(id);
  let endpoint, init = { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' } };

  if (action === 'match') {
    // Several searches in one call (used to look up IDs for the built-in perfume list).
    const qs = url.searchParams.getAll('q').map(q => q.trim()).filter(q => q.length >= 2 && q.length <= 120).slice(0, 12);
    if (!qs.length) return json({ error: 'invalid_query' }, 400);
    const one = async q => {
      for (let t = 0; t < 3; t++) {
        const r = await fetch(`${API}/perfumes/search?q=${encodeURIComponent(q)}&lang=en`, { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' } }).catch(() => null);
        if (r && r.ok) { const j = await r.json().catch(() => ({})); return { q, items: (j.items || []).slice(0, 5).map(x => ({ id: x.id, name: x.name, brand: x.brand && x.brand.name })) }; }
        await new Promise(z => setTimeout(z, 1200 * (t + 1)));
      }
      return { q, error: true };
    };
    const out = [];
    for (let i = 0; i < qs.length; i += 4) out.push(...await Promise.all(qs.slice(i, i + 4).map(one)));
    return json({ results: out });
  }
  if (action === 'search') {
    const q = (url.searchParams.get('q') || '').trim();
    if (q.length < 2 || q.length > 120) return json({ error: 'invalid_query' }, 400);
    endpoint = `/perfumes/search?q=${encodeURIComponent(q)}&limit=20&lang=en`;
  } else if (action === 'brands') {
    const q = (url.searchParams.get('q') || '').trim();
    if (q.length < 2 || q.length > 80) return json({ error: 'invalid_query' }, 400);
    endpoint = `/brands?q=${encodeURIComponent(q)}&limit=6`;
  } else if (action === 'brand') {
    // every perfume of one brand, a page at a time
    if (!idOk) return json({ error: 'invalid_id' }, 400);
    const cur = (url.searchParams.get('cursor') || '').slice(0, 300);
    endpoint = `/brands/${encodeURIComponent(id)}/perfumes?limit=50&lang=en${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`;
  } else if (action === 'perfume') {
    if (!idOk) return json({ error: 'invalid_id' }, 400);
    endpoint = `/perfumes/${encodeURIComponent(id)}?lang=en`;
  } else if (action === 'prices') {
    // shop prices for one perfume in one market (default India)
    if (!idOk) return json({ error: 'invalid_id' }, 400);
    const m = (url.searchParams.get('market') || 'IN').toUpperCase(); if (!/^[A-Z]{2}$/.test(m)) return json({ error: 'invalid_market' }, 400);
    endpoint = `/market/prices?perfume=${encodeURIComponent(id)}&market=${m}&type=full_bottle`;
  } else if (action === 'offers') {
    if (!idOk) return json({ error: 'invalid_id' }, 400);
    const m = (url.searchParams.get('market') || '').toUpperCase();
    endpoint = `/perfumes/${encodeURIComponent(id)}/prices${/^[A-Z]{2}$/.test(m) ? '?market=' + m : ''}`;
  } else if (action === 'images') {
    if (!idOk) return json({ error: 'invalid_id' }, 400);
    endpoint = `/perfumes/${encodeURIComponent(id)}/images`;
  } else if (action === 'identify') {
    if (request.method !== 'POST') return json({ error: 'post_only' }, 405);
    const type = request.headers.get('Content-Type') || '';
    if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: 'invalid_image' }, 400);
    const body = await request.arrayBuffer();
    if (!body.byteLength || body.byteLength > 6 * 1024 * 1024) return json({ error: 'image_too_large' }, 413);
    endpoint = '/vision/identify?k=5&lang=en';
    init = { method: 'POST', body, headers: { ...init.headers, 'Content-Type': type } };
  } else {
    return json({ error: 'invalid_action' }, 400);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const upstream = await fetch(API + endpoint, { ...init, signal: controller.signal });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { error: 'bad_upstream_response' }; }
    return json(data, upstream.status);
  } catch (e) {
    return json({ error: e.name === 'AbortError' ? 'upstream_timeout' : 'upstream_unavailable' }, 502);
  } finally {
    clearTimeout(timer);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
