// /api/label: reads what is printed on perfume bottles or boxes in a photo
// (brand, perfume name, strength such as EDP or Elixir, size in ml) using Cloudflare Workers AI.
// Needs the "ai" binding in wrangler.jsonc. Nothing is stored.
const MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/google/gemma-3-12b-it'];
const PROMPT = `Read the perfume bottles or boxes in this photo. Reply with JSON only, no other text:
{"bottles":[{"brand":"","name":"","concentration":"","ml":null}]}
- One entry per different perfume you can see, at most 6. Leave "bottles" empty if there is no perfume.
- brand: the perfume house as printed (for example Dior, Mancera, Lattafa, Armaf).
- name: the perfume's own name as printed, without the brand and without the strength (for example "Sauvage", "Intense Cedrat Boise", "Club de Nuit Intense Man").
- concentration: exactly one of "Eau Fraiche", "Cologne", "EDT", "EDP", "Parfum", "Extrait", "Elixir", "Perfume oil", or "" if it is not printed. "Eau de Parfum" is EDP, "Eau de Toilette" is EDT, "Extrait de Parfum" is Extrait, attar is Perfume oil.
- ml: the size printed on it as a number (for example 100), or null.
Copy the words printed on the label. If you cannot read a name, leave it empty rather than guessing.`;
const CONCS = ['Eau Fraiche', 'Cologne', 'EDT', 'EDP', 'Parfum', 'Extrait', 'Elixir', 'Perfume oil'];

export async function readLabel(request, env) {
  const url = new URL(request.url);
  const from = request.headers.get('Origin') || ''; let fromHost = ''; try { fromHost = new URL(from).host; } catch (e) {}
  const site = request.headers.get('Sec-Fetch-Site');
  if (fromHost !== url.host || (site && site !== 'same-origin')) return json({ error: 'forbidden' }, 403); // only the app's own pages
  if (request.method !== 'POST') return json({ error: 'post_only' }, 405);
  if (!env.AI) return json({ error: 'reader_off' }, 503);
  const type = request.headers.get('Content-Type') || '';
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: 'invalid_image' }, 400);
  const buf = new Uint8Array(await request.arrayBuffer());
  if (!buf.byteLength || buf.byteLength > 4 * 1024 * 1024) return json({ error: 'image_too_large' }, 413);
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  const messages = [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: `data:${type};base64,${btoa(s)}` } }] }];
  for (const model of MODELS) {
    try {
      const r = await env.AI.run(model, { messages, max_tokens: 400, temperature: 0 });
      const out = parse(r && r.response);
      if (out) return json({ bottles: out, model: model.split('/').pop() });
    } catch (e) { /* try the next model */ }
  }
  return json({ error: 'unreadable' }, 502);
}

function parse(v) {
  let o = v;
  if (typeof v === 'string') { const m = v.match(/\{[\s\S]*\}/); if (!m) return null; try { o = JSON.parse(m[0]); } catch { return null; } }
  if (!o || typeof o !== 'object') return null;
  const list = Array.isArray(o.bottles) ? o.bottles : Array.isArray(o) ? o : [o];
  const str = x => (typeof x === 'string' ? x : '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80);
  return list.slice(0, 6).map(b => {
    const c = str(b && b.concentration);
    const ml = Number(b && b.ml);
    return { brand: str(b && b.brand), name: str(b && b.name), conc: CONCS.find(x => x.toLowerCase() === c.toLowerCase()) || '', ml: ml > 0 && ml < 2000 ? Math.round(ml) : null };
  }).filter(b => b.name || b.brand);
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
