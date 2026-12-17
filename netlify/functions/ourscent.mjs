const API = 'https://api.ourscent.online/v1';

export default async (request) => {
  const key = process.env.OURSCENT_API_KEY;
  if (!key) return json({ error: 'missing_api_key', message: 'Set OURSCENT_API_KEY in Netlify environment variables.' }, 503);

  const url = new URL(request.url);
  const action = url.searchParams.get('action');
  let endpoint;
  if (action === 'search') {
    const q = (url.searchParams.get('q') || '').trim();
    if (q.length < 2 || q.length > 120) return json({ error: 'invalid_query' }, 400);
    endpoint = `/perfumes/search?q=${encodeURIComponent(q)}&lang=en`;
  } else if (action === 'images') {
    const id = url.searchParams.get('id') || '';
    if (!/^[A-Za-z0-9._-]{2,180}$/.test(id)) return json({ error: 'invalid_id' }, 400);
    endpoint = `/perfumes/${encodeURIComponent(id)}/images`;
  } else if (action === 'notes') {
    const cursor = url.searchParams.get('cursor') || '';
    if (cursor && !/^\d{1,6}$/.test(cursor)) return json({ error: 'invalid_cursor' }, 400);
    endpoint = '/notes' + (cursor ? `?cursor=${cursor}` : '');
  } else {
    return json({ error: 'invalid_action' }, 400);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const upstream = await fetch(API + endpoint, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: controller.signal
    });
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { message: 'Invalid response from image provider' }; }
    return json(data, upstream.status, { 'Cache-Control': 'public, max-age=300' });
  } catch (error) {
    return json({ error: error.name === 'AbortError' ? 'upstream_timeout' : 'upstream_unavailable' }, 502);
  } finally {
    clearTimeout(timer);
  }
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
  });
}
