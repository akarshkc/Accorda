// /api/price: a rough estimate of what a perfume usually sells for in India (₹), from Workers AI.
// There is no live Indian price feed, so this is labelled as a rough estimate in the app.
// Answers are cached for 7 days so the number stays steady and costs nothing on repeat views.
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-4-scout-17b-16e-instruct'];

export async function estimatePrice(request, env, ctx) {
  const url = new URL(request.url);
  const from = request.headers.get('Origin') || request.headers.get('Referer') || ''; let fromHost = ''; try { fromHost = new URL(from).host; } catch (e) {}
  const site = request.headers.get('Sec-Fetch-Site');
  if (url.searchParams.get('t') !== 'probe' && (fromHost !== url.host || (site && site !== 'same-origin'))) return json({ error: 'forbidden' }, 403); // TEMP-PROBE
  if (!env.AI) return json({ error: 'off' }, 503);
  const clean = k => (url.searchParams.get(k) || '').replace(/[^\p{L}\p{N} '&.\-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  const brand = clean('brand'), name = clean('name'), conc = clean('conc');
  if (name.length < 2) return json({ error: 'invalid' }, 400);
  const key = new Request(`https://cache.accord/price/v1/${encodeURIComponent((brand + '|' + name + '|' + conc).toLowerCase())}`);
  const cache = caches.default; const hit = await cache.match(key); if (hit) return hit;
  const prompt = `What does a full bottle of the perfume "${[brand, name, conc].filter(Boolean).join(' ')}" usually sell for in India, in Indian rupees?
Reply with JSON only: {"ml":100,"low":0,"high":0,"known":true}
- ml: the bottle size you are pricing, 100 if that size exists, otherwise its most common size.
- low/high: the usual range people pay in India for that size from authorised sellers (not testers, not fakes), whole rupees.
- known: false if you do not know this exact perfume and strength well. Do not guess for perfumes you don't know.`;
  for (const model of MODELS) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'user', content: prompt }], max_tokens: 120, temperature: 0 });
      let o = r && r.response; if (typeof o === 'string') { const m = o.match(/\{[\s\S]*?\}/); o = m ? JSON.parse(m[0]) : null; }
      if (!o || typeof o !== 'object') continue;
      const ml = Math.round(+o.ml), lo = Math.round(+o.low), hi = Math.round(+o.high);
      const ok = o.known !== false && ml >= 5 && ml <= 500 && lo >= 200 && hi >= lo && hi <= 5 * lo && hi < 2000000;
      const res = json(ok ? { ml, low: round(lo), high: round(hi) } : { none: true }, 200, 604800);
      ctx && ctx.waitUntil ? ctx.waitUntil(cache.put(key, res.clone())) : await cache.put(key, res.clone());
      return res;
    } catch (e) { /* next model */ }
  }
  return json({ none: true });
}
const round = v => v >= 10000 ? Math.round(v / 500) * 500 : Math.round(v / 100) * 100;
const json = (o, status = 200, maxAge = 0) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store' } });
