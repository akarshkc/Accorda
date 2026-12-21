/* Accord app. Uses engine.js (DB, profile, pair, story, ACC, SNAME, BYID, AUDN) and config.js. */
const CFG = window.ACCORD_CONFIG || {};
const PREVIEW = !!CFG.preview; // design preview inside Claude: sample weather, your own bottle photos
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const MEM = {}; // used when the browser blocks storage (private mode)
const LS = { get(k, d) { try { const v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) {} return k in MEM ? MEM[k] : d; }, set(k, v) { MEM[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const YEAR = new Date().getFullYear();
async function getJSON(u, ms = 8000) { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } }

/* ---------- icons ---------- */
const I = {
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="bagbody" d="M5.2 8.5h13.6l-1 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.3A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3z"/></svg>',
  bottle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="8" width="12" height="13" rx="3"/><path d="M10 8V5.5h4V8M9 3h6v2.5H9z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  layer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.4"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m20.5 16-5-5-7.5 8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.6 4.2-5.3 7.5-5.3s6.2 1.7 7.5 5.3"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5M10 16l-4-4 4-4M6 12h10"/></svg>',
};
const SEASON_IC = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-3.6-2.6-6-6.5-6 0 3.6 2.6 6 6.5 6z"/><path d="M12 11c0-3.3 2.3-5.6 6-5.6 0 3.3-2.3 5.6-6 5.6z"/><path d="M8 21h8"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14zM5 19l7-7"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></svg>'
];
const DAY_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/></svg>';
const NIGHT_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/></svg>';

/* ---------- state ---------- */
const st = { sb: null, user: null, prof: null, items: [], favs: [], wish: [], colView: 'all', tab: 'collection', q: '', fam: 'all', layer: [null, null], wx: null, sheet: null, booting: true };

/* ---------- small helpers ---------- */
let toastT;
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
const errMsg = e => (e && (e.message || e.error_description)) || 'Something went wrong. Try again.';
async function guard(fn) { try { await fn(); } catch (e) { console.error(e); toast(errMsg(e)); } }
const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const ageNow = () => st.prof && st.prof.age ? st.prof.age + (YEAR - (st.prof.age_year || YEAR)) : null;
const firstName = () => (st.prof && st.prof.name || '').trim().split(/\s+/)[0] || '';

/* ---------- theme ---------- */
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = (st.prof && st.prof.theme) || LS.get('accord.theme', 'dark');
  const dark = t !== 'light';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#111110' : '#F4F1EB';
}
mq.addEventListener && mq.addEventListener('change', applyTheme);

/* ---------- data: Supabase when set up, this device otherwise ---------- */
const PF = ['name', 'gender', 'age', 'age_year', 'city', 'lat', 'lon', 'suggest', 'theme'];
async function initBackend() {
  if (!(CFG.supabaseUrl && CFG.supabaseAnonKey)) return;
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    st.sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    const { data } = await st.sb.auth.getSession();
    st.user = data.session ? data.session.user : null;
    st.sb.auth.onAuthStateChange((ev, ses) => {
      const was = st.user && st.user.id; st.user = ses ? ses.user : null;
      if (ev === 'PASSWORD_RECOVERY') { openSheet({ kind: 'newpass' }); return; }
      if ((st.user && st.user.id) !== was) start();
    });
  } catch (e) { console.warn('Sign-in service unavailable', e); st.sb = null; st.sbDown = true; }
}
async function loadData() {
  if (st.sb) {
    if (!st.user) { st.prof = null; st.items = []; return; }
    const [p, c, fv, ws] = await Promise.all([
      st.sb.from('profiles').select('*').eq('id', st.user.id).maybeSingle(),
      st.sb.from('collection').select('*').order('added_at', { ascending: false }),
      st.sb.from('favorites').select('*').order('added_at', { ascending: false }),
      st.sb.from('wishlist').select('*').order('added_at', { ascending: false })
    ]);
    if (p.error) throw p.error; if (c.error) throw c.error;
    st.prof = p.data; st.items = c.data || []; st.favs = (!fv.error && fv.data) || []; st.wish = (!ws.error && ws.data) || [];
    cacheNow();
  } else {
    st.prof = LS.get('accord.profile', null); st.items = LS.get('accord.items', []); st.favs = LS.get('accord.favs', []); st.wish = LS.get('accord.wish', []);
  }
}
async function saveProfile(patch) {
  const p = { ...(st.prof || {}), ...patch };
  if (st.sb) {
    const row = { id: st.user.id, updated_at: new Date().toISOString() }; PF.forEach(k => { if (p[k] !== undefined) row[k] = p[k]; });
    const { error } = await st.sb.from('profiles').upsert(row); if (error) throw error;
  } else LS.set('accord.profile', p);
  st.prof = p; LS.set('accord.theme', p.theme || 'dark'); applyTheme(); cacheNow();
}
function cacheNow() { if (st.sb && st.user) LS.set('accord.cache', { uid: st.user.id, prof: st.prof, items: st.items, favs: st.favs, wish: st.wish }); saveSafe(); }

/* ---------- keeping people's data safe through every update ----------
   Rules for all future versions of Accord:
   1. Never rename or delete these storage keys; only add new ones: accord.profile, accord.items, accord.favs, accord.wish.
   2. Never remove a field from saved rows. New fields must be optional, with a default.
   3. Any change to the shape of saved data goes through a numbered MIGRATION below; migrations only add or repair, never delete.
   4. Perfumes in the built-in list keep their ids. If one must be renamed, map the old id to the new one in DB_MOVED.
   5. Database (supabase.sql): only "create ... if not exists" and "add column if not exists"; never drop a table or column. */
const SCHEMA = 2;
const DB_MOVED = {}; // old built-in perfume id -> new id
const MIGRATIONS = {
  2: () => { ['accord.items', 'accord.favs', 'accord.wish'].forEach(k => { const v = LS.get(k, []); if (!Array.isArray(v)) LS.set(k, []); }); } // wishlist added; lists are always lists
};
async function migrate() {
  let v = +LS.get('accord.schema', 1) || 1;
  if (v >= SCHEMA) return; // up to date, or saved by a newer version: leave it as it is
  try { await idbPut('before-v' + SCHEMA, rawSnap()); } catch (e) {} // a copy from before the change, in case something goes wrong
  while (v < SCHEMA) { v++; try { if (MIGRATIONS[v]) MIGRATIONS[v](); } catch (e) { console.warn('update step', v, e); return; } LS.set('accord.schema', v); }
}
// A second copy on this device (IndexedDB), with one copy per day for the last 7 days.
let SAFE_DB = null;
const idb = () => SAFE_DB || (SAFE_DB = new Promise((res, rej) => { if (!('indexedDB' in window)) return rej(new Error('no indexedDB')); const r = indexedDB.open('accord-safe', 1); r.onupgradeneeded = () => r.result.createObjectStore('snap'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const idbDo = (mode, fn) => idb().then(d => new Promise((res, rej) => { const t = d.transaction('snap', mode); const q = fn(t.objectStore('snap')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
const idbPut = (k, v) => idbDo('readwrite', s => s.put(v, k));
const idbGet = k => idbDo('readonly', s => s.get(k));
const idbKeys = () => idbDo('readonly', s => s.getAllKeys());
const idbDel = k => idbDo('readwrite', s => s.delete(k));
const rawSnap = () => ({ app: 'accord', schema: SCHEMA, at: new Date().toISOString(), profile: LS.get('accord.profile', null), items: LS.get('accord.items', []), favs: LS.get('accord.favs', []), wish: LS.get('accord.wish', []) });
const liveSnap = () => ({ app: 'accord', schema: SCHEMA, at: new Date().toISOString(), profile: st.prof, items: st.items, favs: st.favs, wish: st.wish });
let safeT;
function saveSafe() {
  clearTimeout(safeT);
  safeT = setTimeout(async () => {
    try {
      const s = liveSnap(); if (!s.profile && !s.items.length) return;
      await idbPut('latest', s); await idbPut('day-' + s.at.slice(0, 10), s);
      const old = (await idbKeys()).filter(k => String(k).startsWith('day-')).sort().slice(0, -7);
      for (const k of old) await idbDel(k);
    } catch (e) { console.warn('backup copy', e); }
  }, 800);
}
// If this device's saved data went missing (but not the second copy), put it back.
async function recoverIfLost() {
  if (st.sb || LS.get('accord.profile', null)) return;
  try {
    const s = await idbGet('latest'); if (!s || !s.profile) return;
    LS.set('accord.profile', s.profile); LS.set('accord.items', s.items || []); LS.set('accord.favs', s.favs || []); LS.set('accord.wish', s.wish || []);
    st.recovered = true;
  } catch (e) {}
}
// Ask the browser to keep Accord's data even when the phone is short of space.
function keepStorage() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) {} }

/* backup file: everything you saved, in one small file you keep */
function backupFile() {
  const s = liveSnap(); const clean = r => { const o = { ...r }; delete o.user_id; return o; };
  const data = { ...s, items: s.items.map(clean), favs: s.favs.map(clean), wish: s.wish.map(clean), profile: s.profile && (({ name, gender, age, age_year, city, lat, lon, suggest, theme }) => ({ name, gender, age, age_year, city, lat, lon, suggest, theme }))(s.profile) };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Accord backup ' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  LS.set('accord.lastBackup', Date.now()); toast('Backup saved to your downloads');
}
const sTxt = (v, n = 160) => typeof v === 'string' ? v.slice(0, n) : '';
const sRow = r => r && typeof r === 'object' && ['db', 'os', 'custom'].includes(r.src) && sTxt(r.name) ? { id: sTxt(r.id, 80), pid: sTxt(r.pid, 120) || null, src: r.src, name: sTxt(r.name), brand: sTxt(r.brand) || null, added_at: sTxt(r.added_at, 40) || new Date().toISOString(), ...(r.custom && typeof r.custom === 'object' && JSON.stringify(r.custom).length < 4000 ? { custom: JSON.parse(JSON.stringify(r.custom)) } : {}) } : null;
async function restoreBackup(file) {
  if (file.size > 2e6) throw new Error('That file is too big to be an Accord backup.');
  let d; try { d = JSON.parse(await file.text()); } catch (e) { throw new Error('That file isn\'t an Accord backup.'); }
  if (!d || d.app !== 'accord') throw new Error('That file isn\'t an Accord backup.');
  return restoreData(d);
}
// Adds saved data (a backup file, or what was on this phone before signing in) without changing or removing anything already here.
async function restoreData(d) {
  const items = (Array.isArray(d.items) ? d.items : []).map(sRow).filter(Boolean);
  const favs = (Array.isArray(d.favs) ? d.favs : []).map(sRow).filter(r => r && r.pid);
  const wish = (Array.isArray(d.wish) ? d.wish : []).map(sRow).filter(r => r && r.pid);
  // Profile: fill in what's missing, keep what's already here
  const bp = d.profile && typeof d.profile === 'object' ? d.profile : {}; const patch = {};
  ['name', 'gender', 'city', 'suggest', 'theme'].forEach(k => { if (!(st.prof && st.prof[k]) && sTxt(bp[k])) patch[k] = sTxt(bp[k]); });
  ['age', 'age_year', 'lat', 'lon'].forEach(k => { if ((!st.prof || st.prof[k] == null || st.prof[k] === '') && Number.isFinite(+bp[k]) && bp[k] !== null && bp[k] !== '') patch[k] = +bp[k]; });
  if (Object.keys(patch).length) await saveProfile(patch);
  // Add what isn't here yet; nothing already saved is changed or removed
  const idMap = {}; let added = 0;
  for (const r of items) {
    if (owned(r)) { const o = owned(r); idMap[r.id] = o.id; continue; }
    const row = { pid: r.pid, src: r.src, name: r.name, brand: r.brand, custom: r.custom || null };
    if (st.sb) { const { data, error } = await st.sb.from('collection').insert(row).select().single(); if (error) throw error; st.items.push(data); idMap[r.id] = data.id; }
    else { row.id = r.id && !st.items.some(x => x.id === r.id) ? r.id : 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); row.added_at = r.added_at; st.items.push(row); idMap[r.id] = row.id; }
    added++;
  }
  const addTo = async (list, table, rows) => {
    for (const r of rows) {
      const pid = r.src === 'custom' ? idMap[r.pid] : r.pid; if (!pid || list.some(f => f.src === r.src && f.pid === pid)) continue;
      const row = { src: r.src, pid, name: r.name, brand: r.brand };
      if (st.sb) { const { data, error } = await st.sb.from(table).insert(row).select().single(); if (error) throw error; list.push(data); }
      else { row.id = (table === 'wishlist' ? 'w' : 'f') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); row.added_at = r.added_at; list.push(row); }
      added++;
    }
  };
  await addTo(st.favs, 'favorites', favs); await addTo(st.wish, 'wishlist', wish);
  if (!st.sb) { LS.set('accord.items', st.items); LS.set('accord.favs', st.favs); LS.set('accord.wish', st.wish); }
  cacheNow();
  return added;
}
function owned(x) {
  const k = norm((x.name || '') + ' ' + (x.brand || ''));
  return st.items.find(it => (x.pid && it.pid === x.pid && it.src === x.src) || norm(it.name + ' ' + (it.brand || '')) === k) || null;
}
async function addItem(x) {
  if (owned(x)) { toast('Already in your collection'); return; }
  const row = { pid: x.pid || null, src: x.src, name: x.name, brand: x.brand || null, custom: x.custom || null };
  if (st.sb) {
    const { data, error } = await st.sb.from('collection').insert(row).select().single(); if (error) throw error;
    st.items.unshift(data);
  } else {
    row.id = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); row.added_at = new Date().toISOString();
    st.items.unshift(row); LS.set('accord.items', st.items);
  }
  const w = st.wish.find(f => (x.pid && f.pid === x.pid && f.src === x.src) || norm(f.name + ' ' + (f.brand || '')) === norm(x.name + ' ' + (x.brand || '')));
  if (w) await toggleWish(favRef(w), true).catch(() => {}); // bought it: off the wishlist
  cacheNow(); toast(x.name + ' added to your collection'); render(); if (st.sheet) renderSheet();
}
/* ---------- favourites (owned or not) ---------- */
// key for a perfume page reference: db:<id>, os:<id>, or item:<collection id> for perfumes added by hand
function favKey(ref) {
  const R = resolveRef(ref); if (!R) return null; const { p, it } = R;
  if (it && it.src === 'custom') return { src: 'custom', pid: it.id, name: p.name, brand: p.brand };
  if (p.osid) return { src: 'os', pid: p.osid, name: p.name, brand: p.brand };
  return { src: 'db', pid: p.id, name: p.name, brand: p.brand };
}
const isFav = k => !!(k && st.favs.find(f => f.src === k.src && f.pid === k.pid));
const favOfItem = it => it.src === 'custom' ? { src: 'custom', pid: it.id } : { src: it.src, pid: it.pid };
const favRef = f => f.src === 'custom' ? 'item:' + f.pid : f.src + ':' + f.pid;
async function toggleFav(ref) {
  const k = favKey(ref); if (!k) return;
  const on = st.favs.find(f => f.src === k.src && f.pid === k.pid);
  if (on) {
    st.favs = st.favs.filter(f => f !== on);
    if (st.sb) { const { error } = await st.sb.from('favorites').delete().eq('id', on.id); if (error) { st.favs.unshift(on); throw error; } }
  } else {
    const row = { ...k };
    if (st.sb) { const { data, error } = await st.sb.from('favorites').insert(row).select().single(); if (error) throw error; st.favs.unshift(data); }
    else { row.id = 'f' + Date.now().toString(36); row.added_at = new Date().toISOString(); st.favs.unshift(row); }
  }
  if (!st.sb) LS.set('accord.favs', st.favs); cacheNow();
  toast(on ? 'Removed from favourites' : 'Added to favourites');
  renderSheet(); render();
}
/* ---------- wishlist: perfumes you want to buy ---------- */
const isWish = k => !!(k && st.wish.find(f => f.src === k.src && f.pid === k.pid));
async function toggleWish(ref, quiet) {
  const k = favKey(ref); if (!k) return;
  const on = st.wish.find(f => f.src === k.src && f.pid === k.pid);
  if (on) {
    st.wish = st.wish.filter(f => f !== on);
    if (st.sb) { const { error } = await st.sb.from('wishlist').delete().eq('id', on.id); if (error) { st.wish.unshift(on); throw error; } }
  } else {
    const row = { ...k };
    if (st.sb) { const { data, error } = await st.sb.from('wishlist').insert(row).select().single(); if (error) throw error; st.wish.unshift(data); }
    else { row.id = 'w' + Date.now().toString(36); row.added_at = new Date().toISOString(); st.wish.unshift(row); }
  }
  if (!st.sb) LS.set('accord.wish', st.wish); cacheNow();
  if (quiet) return;
  toast(on ? 'Removed from your wishlist' : 'Saved to your wishlist');
  renderSheet(); render();
}
const wishBtn = (ref, name, cls = '') => { const on = isWish(favKey(ref)); return `<button class="bagbtn${cls}${on ? ' on' : ''}" data-wish="${esc(ref)}" aria-pressed="${on}" aria-label="${on ? 'Remove ' + esc(name) + ' from your wishlist' : 'Save ' + esc(name) + ' to your wishlist'}">${I.bag}</button>`; };
const favBadge = on => on ? `<span class="favdot" aria-label="Favourite">${I.heart}</span>` : '';

async function removeItem(id) {
  if (st.sb) { const { error } = await st.sb.from('collection').delete().eq('id', id); if (error) throw error; }
  st.items = st.items.filter(x => x.id !== id); if (!st.sb) LS.set('accord.items', st.items);
  const fc = st.favs.find(f => f.src === 'custom' && f.pid === id); if (fc) { st.favs = st.favs.filter(f => f !== fc); if (st.sb) await st.sb.from('favorites').delete().eq('id', fc.id); else LS.set('accord.favs', st.favs); }
  st.layer = st.layer.map(r => r && r.id === id ? null : r);
  cacheNow(); toast('Removed from your collection'); render();
}

/* ---------- OurScent (through our server function; shown per request, not stored) ---------- */
let osActive = 0; const osQ = [];
const osSlot = () => new Promise(r => { if (osActive < 4) { osActive++; r(); } else osQ.push(r); });
const osFree = () => { const n = osQ.shift(); if (n) n(); else osActive--; };
const nap = ms => new Promise(r => setTimeout(r, ms));
async function os(action, params = {}, body, type) {
  for (let tries = 0; ; tries++) {
    await osSlot();
    let r, j;
    try {
      const u = new URL(CFG.apiBase || '/api/ourscent', location.href);
      u.searchParams.set('action', action); Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
      const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), body ? 25000 : 15000);
      r = await fetch(u, body ? { method: 'POST', body, headers: { 'Content-Type': type || 'image/jpeg' }, signal: ac.signal } : { signal: ac.signal }).finally(() => clearTimeout(tm));
      j = await r.json().catch(() => ({}));
    } finally { osFree(); }
    // Busy or briefly unavailable: wait and ask again (a few times), instead of giving up.
    if ((r.status === 429 || r.status === 502 || r.status === 503 && j.error !== 'missing_api_key') && tries < 3) {
      const ra = +(r.headers.get('Retry-After') || 0); await nap(ra ? Math.min(ra, 10) * 1000 : 1200 * (tries + 1) + Math.random() * 600); continue;
    }
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; throw e; }
    return j;
  }
}
const arrFrom = j => Array.isArray(j) ? j : (j && (j.results || j.items || j.perfumes || j.data || j.candidates)) || [];
const imgUrl = o => {
  if (typeof o === 'string') return /^https:\/\//i.test(o) ? o : null;
  if (Array.isArray(o)) { for (const v of o) { const z = imgUrl(v); if (z) return z; } return null; }
  if (!o || typeof o !== 'object') return null;
  for (const k of ['w800', 'w400', 'url', 'original', 'src', 'image_url', 'thumbnail_url', 'thumb', 'bottle']) { const z = imgUrl(o[k]); if (z) return z; }
  return null;
};
const stripBrand = (name, brand) => { let n = String(name || '').trim(); const b = String(brand || '').trim(); if (b && n.toLowerCase().endsWith(' ' + b.toLowerCase())) n = n.slice(0, -b.length - 1).trim(); return n; };
const brandOf = x => (x && x.brand && (x.brand.name || x.brand)) || '';
const hitFrom = x => { const brand = String(brandOf(x)); return { id: x.id || x.perfume_id, name: stripBrand(x.name, brand), brand, year: x.year || '', conc: x.concentration || '', img: imgUrl(x.thumbnail_url || x.image || x.images), score: x.score }; };
const OSID = window.ACCORD_OSID || {}; // built-in perfume id -> OurScent id
const osThumb = id => id && !PREVIEW ? `https://ourscent.online/perfume-images/${encodeURIComponent(id)}/images/img_1.jpg` : null;
const verified = p => PREVIEW || !!OSID[p.id]; // notes confirmed by OurScent
const OS_SEARCH = new Map(), OS_REC = new Map(), OS_MATCH = new Map(), PENDING = new Map();
const once = (key, fn) => { if (PENDING.has(key)) return PENDING.get(key); const p = fn().finally(() => PENDING.delete(key)); PENDING.set(key, p); return p; };
async function osSearch(q) {
  const k = norm(q); if (OS_SEARCH.has(k)) return OS_SEARCH.get(k);
  return once('s:' + k, async () => { const j = await os('search', { q }); const h = arrFrom(j).map(hitFrom).filter(h => h.id && h.name); OS_SEARCH.set(k, h); return h; });
}
const txt = v => typeof v === 'string' ? v.trim() : v && typeof v === 'object' ? txt(v.text || v.name || v.author || v.title || v.label || '') : '';
const credOf = im => { if (!im || typeof im !== 'object') return ''; const a = txt(im.attribution || im.credit || im.author); const l = txt(im.license || im.licence); return [a, l].filter(Boolean).join(', '); };
const layerOf = n => { const l = String(n.layer || n.level || n.position || n.tier || n.type || '').toLowerCase(); return /^(top|head|t$)/.test(l) ? 'top' : /^(base|bottom|b$)/.test(l) ? 'base' : 'heart'; };
function recNotes(rec) {
  let N = rec.notes || rec.pyramid || {}; const g = { top: [], heart: [], base: [] };
  if (Array.isArray(N)) N.forEach(n => g[layerOf(n)].push(n));
  else { g.top = N.top || N.head || []; g.heart = N.heart || N.middle || N.mid || []; g.base = N.base || N.bottom || []; }
  const m = a => (Array.isArray(a) ? a : []).map(n => typeof n === 'string' ? { name: n } : { name: n.name || n.name_en || n.label || '', img: imgUrl((n.image && n.image.thumb) || n.thumb || n.image || n.image_url), credit: credOf(n.image) }).filter(n => n.name);
  return { top: m(g.top), heart: m(g.heart), base: m(g.base) };
}
function recAccords(rec) {
  const a = Array.isArray(rec.accords) ? rec.accords : []; if (!a.length) return null;
  const rows = a.map((x, i) => typeof x === 'string' ? { name: x, w: 1 - i * .1 } : { name: x.name || x.label || x.accord || '', w: +(x.strength ?? x.score ?? x.percent ?? x.value ?? x.weight ?? (1 - i * .1)) }).filter(x => x.name);
  const mx = Math.max(...rows.map(r => r.w), 1e-6); return rows.slice(0, 8).map(r => ({ name: r.name, w: Math.max(.18, r.w / mx) }));
}
function recToP(rec) {
  const brand = String(brandOf(rec)); const nn = recNotes(rec); const g = String(rec.gender || '').toLowerCase();
  return { id: 'os:' + rec.id, osid: rec.id, src: 'os', name: stripBrand(rec.name, brand), brand, year: rec.year || '', conc: rec.concentration || '',
    top: nn.top.map(n => n.name), heart: nn.heart.map(n => n.name), base: nn.base.map(n => n.name), noteMeta: nn, accords: recAccords(rec), perf: rec.performance || null,
    img: imgUrl((rec.images && (rec.images.bottle || rec.images)) || rec.thumbnail_url), aud: /wom|fem/.test(g) ? 'f' : /^men|male/.test(g) ? 'm' : 'u' };
}
async function osRecord(id) {
  if (OS_REC.has(id)) return OS_REC.get(id);
  return once('r:' + id, async () => { const rec = await os('perfume', { id }); const p = recToP({ id, ...rec }); OS_REC.set(id, p); return p; });
}
const OS_CONC = /\b(eau de parfum|eau de toilette|eau de cologne|extrait de parfum|edp|edt|parfum|extrait|intense)\b/g;
const osCore = s => norm(s).replace(OS_CONC, ' ').replace(/\s+/g, ' ').trim();
function bestMatch(list, p) {
  const b = norm(p.brand || ''), n = norm(p.name), c = osCore(p.name);
  const r = list.map(x => { const xb = norm(x.brand), xn = norm(x.name); let s = (!b || xb === b || xb.includes(b) || b.includes(xb)) ? 8 : 0; if (xn === n) s += 20; else if (c && osCore(xn) === c) s += 12; return { x, s }; }).sort((a, b) => b.s - a.s)[0];
  return r && r.s >= 20 ? r.x : null;
}
async function osMatch(p) {
  if (OSID[p.id]) return { id: OSID[p.id], img: osThumb(OSID[p.id]) };
  if (OS_MATCH.has(p.id)) return OS_MATCH.get(p.id);
  return once('m:' + p.id, async () => { const m = bestMatch(await osSearch(((p.brand || '') + ' ' + p.name).trim()), p); OS_MATCH.set(p.id, m); return m; });
}
function exactDB(h) { const n = osCore(h.name), b = norm(h.brand).split(' ')[0], k = concKey({ conc: h.conc, name: h.name }); return DB.find(p => osCore(p.name) === n && norm(p.brand).split(' ')[0] === b && (!k || !concKey(p) || concKey(p) === k || norm(p.name).split(' ').includes(k))) || null; } // same house, name and strength: Sauvage EDP is not Sauvage EDT

/* ---------- perfumes behind collection items ---------- */
const REG = new Map(); // id -> perfume, for image loading
function pOfItem(it) {
  let p;
  const dbId = it.src === 'db' ? (BYID[it.pid] ? it.pid : DB_MOVED[it.pid] || (DB.find(q => norm(q.name + ' ' + q.brand) === norm(it.name + ' ' + (it.brand || ''))) || {}).id) : null;
  if (dbId) p = BYID[dbId];
  else if (it.src === 'db') p = { id: 'k:' + it.id, src: 'u', name: it.name, brand: it.brand || '', conc: '', top: [], heart: [], base: [], aud: 'u' }; // no longer in the built-in list: still shown, never lost
  else if (it.src === 'custom') { const c = it.custom || {}; p = { id: 'c:' + it.id, src: 'u', name: it.name, brand: it.brand || '', conc: c.conc || '', year: c.year || '', top: c.top || [], heart: c.heart || [], base: c.base || [], aud: 'u', myHours: +c.hours || 0 }; }
  else { p = OS_REC.get(it.pid); if (!p) { p = { id: 'os:' + it.pid, osid: it.pid, src: 'os', name: it.name, brand: it.brand || '', conc: '', top: [], heart: [], base: [], aud: 'u', loading: true }; loadRec(it.pid); } }
  if (it.src !== 'custom' && it.custom && it.custom.conc) p = { ...p, conc: it.custom.conc };
  REG.set(p.id, p); return p;
}
const REC_FAIL = new Set();
function loadRec(id) { if (OS_REC.has(id) || PENDING.has('r:' + id) || REC_FAIL.has(id)) return; osRecord(id).then(() => { render(); if (st.sheet) renderSheet(); }).catch(() => { REC_FAIL.add(id); if (st.sheet) renderSheet(); }); }
const col = () => st.items.map(it => ({ it, p: pOfItem(it) }));
const hasNotes = p => p.top.length + p.heart.length + p.base.length > 0;

/* ---------- bottle photos ---------- */
const IMG = new Map(); // perfume id -> url or null
const ph = p => `<span class="ph"><svg viewBox="0 0 40 56" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="7" y="18" width="26" height="34" rx="6"/><path d="M16 18v-5h8v5M14 6h12v7H14z"/></svg><small>${esc((p.brand || '').slice(0, 22))}</small></span>`;
const imgTag = (u, p) => `<img src="${esc(u)}" alt="${esc(p.name)} bottle" decoding="async" referrerpolicy="no-referrer" data-fail="bottle">`;
function mount(p, cls = '') { REG.set(p.id, p); const u = p.img || IMG.get(p.id) || osThumb(p.osid || OSID[p.id]); return `<div class="mount ${cls}" data-mount="${esc(p.id)}">${u ? imgTag(u, p) : ph(p)}</div>`; }
const IMG_TRY = new Map();
document.addEventListener('error', e => { // a photo that fails to load (no inline handlers, see the security policy)
  const el = e.target; if (!el || el.tagName !== 'IMG' || !el.dataset.fail) return;
  if (el.dataset.fail === 'note') return el.replaceWith(Object.assign(document.createElement('span'), { textContent: el.alt[0] || '' }));
  window.__accImgFail(el);
}, true);
window.__accImgFail = el => { const m = el.closest('.mount[data-mount]'); const p = m && REG.get(m.dataset.mount); if (!p) { el.remove(); return; }
  const bad = el.getAttribute('src'); m.innerHTML = ph(p); IMG.set(p.id, null);
  // the direct photo link didn't work: ask OurScent for this perfume's photos once
  const id = p.osid || OSID[p.id]; if (id) osRecord(id).then(r => { if (r.img && r.img !== bad) { IMG.set(p.id, r.img); document.querySelectorAll(`[data-mount="${CSS.escape(p.id)}"]`).forEach(x => x.innerHTML = imgTag(r.img, p)); } }).catch(() => {}); };
async function findImg(p) {
  if (p.img || IMG.has(p.id)) return p.img || IMG.get(p.id);
  let u = null;
  try {
    if (p.osid) u = (await osRecord(p.osid)).img;
    else { const m = await osMatch(p); u = m && m.img; }
  } catch (e) {
    const n = (IMG_TRY.get(p.id) || 0) + 1; IMG_TRY.set(p.id, n);
    if (n <= 3) { await nap(2500 * n); return findImg(p); }
    return null;
  }
  IMG.set(p.id, u || null); return u;
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target); const id = e.target.dataset.mount; const p = REG.get(id); if (!p) return;
  findImg(p).then(u => { if (u) document.querySelectorAll(`[data-mount="${CSS.escape(id)}"]`).forEach(el => { if (!el.querySelector('img')) el.innerHTML = imgTag(u, p); }); });
}), { rootMargin: '600px' }) : null;
function watchImgs(root) { if (io) root.querySelectorAll('.mount[data-mount]').forEach(el => { if (!el.querySelector('img') && !IMG.has(el.dataset.mount)) io.observe(el); }); }

/* ---------- weather (Open-Meteo, free) ---------- */
const WMO = c => c === 0 ? 'Clear' : c <= 3 ? 'Partly cloudy' : c <= 48 ? 'Foggy' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Thunderstorms';
const curSeason = () => { const m = new Date().getMonth(); return m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3; };
async function loadWeather(force) {
  const p = st.prof; if (!p || p.lat == null) { if (PREVIEW && p) sampleWeather(); return; }
  const c = LS.get('accord.wx', null);
  if (!force && c && c.lat === p.lat && c.lon === p.lon && Date.now() - c.at < 30 * 60e3) { st.wx = c; render(); if (st.sheet) renderSheet(); return; } // weather saved a moment ago: show it straight away
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code&timezone=auto`;
    const j = await getJSON(u); const x = j.current;
    st.wx = { lat: p.lat, lon: p.lon, at: Date.now(), temp: Math.round(x.temperature_2m), feels: Math.round(x.apparent_temperature), hum: x.relative_humidity_2m, day: !!x.is_day, code: x.weather_code };
    LS.set('accord.wx', st.wx); render(); if (st.sheet) renderSheet();
  } catch (e) { console.warn('weather', e); if (PREVIEW) sampleWeather(); }
}
function sampleWeather() { const h = new Date().getHours(); st.wx = { temp: 24, feels: 25, hum: 62, day: h >= 6 && h < 18, code: 2, sample: true }; render(); }
const tod = () => st.wx ? (st.wx.day ? 'day' : 'night') : (h => h >= 6 && h < 18 ? 'day' : 'night')(new Date().getHours());
function wxWeights() { if (!st.wx) { const w = [0, 0, 0, 0]; w[curSeason()] = 1; return w; } const t = st.wx.feels; return t >= 30 ? [.2, 1, 0, 0] : t >= 25 ? [.5, .8, .1, 0] : t >= 20 ? [1, .4, .4, 0] : t >= 15 ? [.5, 0, 1, .3] : t >= 8 ? [.1, 0, .7, 1] : [0, 0, .3, 1]; }
function fitNow(p) {
  const P = profile(p); const w = wxWeights(); let f = w.reduce((s, x, i) => s + x * P.seas[i], 0) / w.reduce((s, x) => s + x, 0);
  if (st.wx && st.wx.hum > 70 && st.wx.feels > 24) f -= .3 * Math.max(0, P.heavy - .5) + .2 * (P.v.gourmand || 0);
  f *= tod() === 'day' ? .5 + P.day : 1.5 - P.day;
  if (st.wx) { const sg = strengthOf(p); if (st.wx.feels >= 28) f -= .14 * (sg - .4); else if (st.wx.feels < 18) f += .08 * (sg - .4); }
  return f;
}
function fitWord(p) {
  const P = profile(p), f = fitNow(p), t = st.wx ? st.wx.feels : null, night = tod() === 'night';
  if (f >= .58) {
    // a reason that agrees with "Great now"
    const why = t != null && t >= 27 && P.heavy < .4 ? 'light enough for this warmth' : t != null && t < 18 && P.heavy > .55 ? 'rich enough for the cool air' : night && P.day < .45 ? 'made for the evening' : !night && P.day > .55 ? 'made for daytime' : 'suits the weather right now';
    return ['Great now', '', why];
  }
  const why = t != null && t >= 28 && strengthOf(p) >= .8 ? CONC[concKey(p)].label + ' strength is a lot in this heat; one spray at most' : t != null && t >= 27 && P.heavy > .62 ? 'too heavy for this heat' : t != null && t >= 27 && st.wx.hum > 70 && (P.v.gourmand || 0) > .18 ? 'sweet notes turn cloying in humidity' : t != null && t < 16 && P.heavy < .32 ? 'too light for the cold' : night && P.day > .62 ? 'better in daytime' : !night && P.day < .38 ? 'better for the evening' : 'fine for today';
  return f >= .44 ? ['Works today', 'ok', why] : ['Save for later', 'no', why];
}
const feelWord = () => { if (!st.wx) return ''; const t = st.wx.feels; return (t >= 32 ? 'Hot' : t >= 27 ? 'Warm' : t >= 21 ? 'Mild' : t >= 15 ? 'Cool' : 'Cold') + (st.wx.hum > 70 && t > 24 ? ' and humid' : '') + (st.wx.day ? ' day' : ' evening'); };
const wxTip = () => { if (!st.wx) return ''; const t = st.wx.feels; return t >= 28 && st.wx.hum > 70 ? 'Go fresh and light, 1–2 sprays, on clothes rather than hot skin.' : t >= 28 ? 'Fresh and woody scents last best; reapply at midday.' : t >= 20 ? 'Almost anything works; medium scents shine at 2–3 sprays.' : t >= 12 ? 'Warm, spicy and woody scents bloom in cool air.' : 'Rich amber, vanilla, oud and leather come through best.'; };

/* ---------- strength and how long it lasts ----------
   Start from the concentration's typical oil share and wear time, then adjust for
   the notes (rich base notes last, citrus and fresh notes fly off), the weather
   (heat and humidity shorten wear, cool air lengthens it) and OurScent's own
   longevity estimate for that perfume when we have it. */
const CONC = {
  fraiche: { label: 'Eau Fraîche', oil: '1–3%', hours: 1.5, rank: 0 },
  edc: { label: 'Cologne', oil: '2–5%', hours: 2.5, rank: 1 },
  edt: { label: 'EDT', oil: '5–15%', hours: 4.5, rank: 2 },
  edp: { label: 'EDP', oil: '15–20%', hours: 7, rank: 3 },
  parfum: { label: 'Parfum', oil: '20–30%', hours: 8, rank: 4 },
  extrait: { label: 'Extrait', oil: '20–40%', hours: 9, rank: 5 },
  elixir: { label: 'Elixir', oil: 'about 20–30%', hours: 9, rank: 5 },
  oil: { label: 'Perfume oil', oil: '15–30%, no alcohol', hours: 10, rank: 5 }
};
const CONC_ORDER = ['edc', 'edt', 'edp', 'parfum', 'extrait', 'elixir', 'oil'];
function concKey(p) {
  const by = x => /extrait/.test(x) ? 'extrait' : /elixir/.test(x) ? 'elixir' : /attar|perfume oil|\boil\b/.test(x) ? 'oil' : /\beau fraiche\b|^fraiche$/.test(x) ? 'fraiche'
    : /eau de toilette|\bedt\b/.test(x) ? 'edt' : /eau de cologne|\bedc\b|\bcologne\b/.test(x) ? 'edc' : /eau de parfum|\bedp\b/.test(x) ? 'edp' : /\bparfum\b|\bpure perfume\b/.test(x) ? 'parfum' : null;
  return by(norm(p.conc || '')) || by(norm(p.name || ''));
}
const OS_LONG = [0.6, 0.8, 1, 1.2, 1.4]; // OurScent scale: very weak … eternal
function lasting(p, rec) {
  const known = concKey(p); const k = known || 'edp'; const C = CONC[k];
  const P = hasNotes(p) ? profile(p) : null; const heavy = P ? P.heavy : .5;
  const why = [`${C.label}: usually ${C.oil} perfume oil${k === 'oil' ? '' : ', the rest mostly alcohol'}, about ${C.hours} hours as a starting point${known ? '' : ' (strength not listed, so EDP is assumed)'}.`];
  let h = C.hours;
  const noteF = .7 + .6 * heavy; h *= noteF;
  const fams = P ? P.dom.slice(0, 2).map(([a]) => ACC[a][0].toLowerCase()).join(' and ') : '';
  if (P) why.push(noteF >= 1.05 ? `Rich ${fams} notes hold on longer: +${Math.round((noteF - 1) * 100)}%.` : noteF <= .95 ? `Light ${fams} notes fade sooner: −${Math.round((1 - noteF) * 100)}%.` : `Balanced ${fams} notes: no change.`);
  const pl = rec && rec.perf && rec.perf.longevity; const perf = pl && pl.options && pl.options[0];
  if (perf >= 1 && perf <= 5) { const m = (1 + OS_LONG[perf - 1]) / 2; h *= m; const lab = ((pl.labels || {}).en || [])[0] || ''; if (Math.abs(m - 1) > .01) why.push(`OurScent rates its longevity “${lab}”: ${m > 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)}%.`); }
  let heat = 0;
  if (st.wx) { const t = st.wx.feels; const wf = t >= 30 ? .85 : t >= 26 && st.wx.hum > 70 ? .9 : t < 15 ? 1.1 : 1; h *= wf; heat = t >= 28 ? 1 : 0; if (wf !== 1) why.push(`${t}° today: ${wf < 1 ? 'warmth makes it evaporate faster' : 'cool air slows evaporation'}, ${wf < 1 ? '−' : '+'}${Math.round(Math.abs(1 - wf) * 100)}%.`); }
  let lo = Math.max(1, Math.round(h * .8)), hi = Math.max(lo + 1, Math.round(h * 1.2));
  const mine = p.myHours > 0; if (mine) { h = p.myHours; lo = hi = Math.round(h * 2) / 2; } // what you measured on your own skin
  const ps = C.rank / 5 * .6 + heavy * .4;
  const proj = ps < .35 ? 'Stays close to the skin' : ps < .6 ? 'Moderate: noticed at arm’s length' : 'Strong: fills a room for the first hour';
  const occ = st.occ, place = st.place; st.occ = 'every'; st.place = 'out'; const sprays = sprayFor(p, heat); st.occ = occ; st.place = place;
  const topMin = Math.round(15 + 15 * (1 - heavy)), heartEnd = Math.max(1.5, Math.round(h * .45 * 2) / 2);
  return { key: k, known: !!known, C, lo, hi, hours: h, mine, ps, heat, proj, sprays, why, topMin, heartEnd };
}
const hrs = L => L.lo === L.hi ? L.lo + ' hours' : L.lo + '–' + L.hi + ' hours';
// How likely a perfume is to bother people nearby (headaches, nausea): how far it carries, and notes many people find heavy.
const HEADY = /tuberose|jasmin|gardenia|ylang|lily|narcissus|indol|honeysuckle|frangipani|champaca/;
function aroundOthers(p, rec) {
  if (!hasNotes(p)) return null;
  const P = profile(p); const r = CONC[concKey(p) || 'edp'].rank / 5;
  const loud = (P.v.oud || 0) + .9 * (P.v.smoky || 0) + .7 * (P.v.leather || 0) + .6 * (P.v.warmspice || 0) + .6 * (P.v.gourmand || 0) + .5 * (P.v.amber || 0);
  const all = [...p.top, ...p.heart, ...p.base].map(n => String(n).toLowerCase());
  const punch = all.some(n => /ambrox|ambergris|norlimbanol|akigalawood|iso e/.test(n)) ? .08 : 0; // aroma chemicals made to carry far
  let x = .35 * r + .3 * P.heavy + .35 * Math.min(1, loud * 1.6) + Math.min(.12, all.filter(n => HEADY.test(n)).length * .04) + punch;
  const sl = rec && rec.perf && rec.perf.sillage && rec.perf.sillage.options && rec.perf.sillage.options[0];
  if (sl >= 1 && sl <= 4) x = x * .7 + .3 * ((sl - 1) / 3 * .9 + .1);
  const oil = concKey(p) === 'oil';
  return x < .42 ? ['Gentle on others', '', 'Unlikely to bother people near you.']
    : x < .58 ? ['Go light near others', 'ok', oil ? 'One or two small dabs at work or in closed rooms.' : '1–2 sprays at work or in closed rooms.']
    : ['May cause headaches', 'bad', oil ? 'Strong for people near you. One small dab, or wear it in open air.' : 'Strong for people near you. One spray, or wear it in open air.'];
}
const strengthOf = p => CONC[concKey(p) || 'edp'].rank / 5;

/* ---------- Where are you going? (occasion + AC/outdoors) ---------- */
const OCC = {
  every: { label: 'Everyday', want: {}, avoid: {}, quiet: 0 },
  office: { label: 'Office', for: 'the office', want: { fresh: .35, citrus: .3, aromatic: .3, musk: .3, powdery: .2, green: .2, woody: .1 }, avoid: { oud: .4, gourmand: .3, smoky: .35, leather: .25, amber: .15 }, quiet: 1, cap: 3 },
  wedding: { label: 'Wedding', for: 'a wedding', want: { floral: .3, amber: .3, oud: .3, warmspice: .25, woody: .15, gourmand: .1 }, avoid: { citrus: .1 }, quiet: 0, bold: 1, evening: 1 },
  date: { label: 'Date', for: 'a date', want: { gourmand: .3, amber: .3, musk: .3, floral: .2, warmspice: .2, leather: .15 }, avoid: { green: .2, aromatic: .1 }, quiet: 0, bold: 1, evening: 1 },
  worship: { label: 'Place of worship', for: 'a place of worship', want: { woody: .3, floral: .25, earthy: .2, musk: .2, smoky: .15 }, avoid: { gourmand: .3, leather: .35, fruity: .15 }, quiet: 1, cap: 3 },
  gym: { label: 'Gym', for: 'the gym', want: { fresh: .45, citrus: .4, green: .25 }, avoid: { gourmand: .4, amber: .35, oud: .45, leather: .35, warmspice: .25 }, quiet: 2, cap: 2 }
};
const OCC_ORDER = ['every', 'office', 'wedding', 'date', 'worship', 'gym'];
st.occ = LS.get('accord.occ', 'every'); if (st.occ === 'temple') st.occ = 'worship'; if (!OCC[st.occ]) st.occ = 'every';
st.place = LS.get('accord.place', 'out');
// In an air-conditioned room the weather outside matters little, and a strong scent carries further.
const withWx = (wx, fn) => { const o = st.wx; st.wx = wx; try { return fn(); } finally { st.wx = o; } };
const placeWx = () => { let w = st.place === 'ac' && st.wx ? { ...st.wx, feels: 23, temp: 23, hum: 50 } : st.wx; if (w && OCC[st.occ] && OCC[st.occ].evening && st.place !== 'ac') w = { ...w, day: false, feels: w.feels - 3 }; return w; }; // weddings and dates are mostly evenings
function occFit(p) {
  const O = OCC[st.occ]; if (st.occ === 'every') return 0;
  const P = profile(p); let f = 0;
  Object.entries(O.want).forEach(([k, w]) => f += (P.v[k] || 0) * w);
  Object.entries(O.avoid).forEach(([k, w]) => f -= (P.v[k] || 0) * w);
  const r = CONC[concKey(p) || 'edp'].rank;
  if (O.cap != null && r > O.cap) f -= .08 * (r - O.cap);
  if (O.quiet) f -= .12 * O.quiet * Math.max(0, P.heavy - .55);
  if (O.bold) f += .1 * Math.max(0, P.heavy - .4);
  return f * 2.6;
}
function sprayFor(p, heat) {
  const k = concKey(p) || 'edp'; const r = CONC[k].rank;
  let lvl = r <= 1 ? 0 : r === 2 ? 1 : r === 3 ? 2 : 3;
  lvl += (heat ? 1 : 0) + (st.occ !== 'every' ? OCC[st.occ].quiet : 0) + (st.place === 'ac' ? 1 : 0) - (OCC[st.occ].bold && !heat ? 1 : 0);
  lvl = Math.max(0, Math.min(4, lvl));
  return k === 'oil' ? ['3–4 dabs', '2–3 dabs', '1–2 dabs', '1 dab', '1 light dab'][lvl] : ['4–6 sprays', '3–4 sprays', '2–3 sprays', '1–2 sprays', '1 spray'][lvl];
}
function wearToday(ready) {
  return withWx(placeWx(), () => ready.map(x => ({ ...x, f: fitNow(x.p) + occFit(x.p) })).sort((a, b) => b.f - a.f));
}

/* ---------- Should I buy this? ---------- */
// Where the user is: India gets its own seasons (with the monsoon); everywhere else uses the four seasons of their hemisphere.
const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
const inIndia = () => { const p = st.prof || {}; if (p.lat != null && p.lon != null) return p.lat > 6 && p.lat < 37.5 && p.lon > 68 && p.lon < 97.5 && !(p.lat < 10 && p.lon > 79.6); return /^Asia\/(Kolkata|Calcutta)$/.test(TZ); };
const NORTH = [['Dec–Feb', [0, 0, 0, 1]], ['Mar–May', [1, 0, 0, 0]], ['Jun–Aug', [0, 1, 0, 0]], ['Sep–Nov', [0, 0, 1, 0]]];
const SOUTH = [['Dec–Feb', [0, 1, 0, 0]], ['Mar–May', [0, 0, 1, 0]], ['Jun–Aug', [0, 0, 0, 1]], ['Sep–Nov', [1, 0, 0, 0]]];
const monthsHere = () => inIndia() ? IN_MONTHS : (st.prof && st.prof.lat < 0 ? SOUTH : NORTH);
const IN_MONTHS = [['Dec–Feb', [0, .2, .5, 1]], ['Mar–May', [.4, 1, 0, 0]], ['Jun–Sep', [.8, .6, .3, 0]], ['Oct–Nov', [.4, .2, 1, .3]]];
function buyCheck(p) {
  const mine = col().filter(x => hasNotes(x.p)); if (!mine.length || !hasNotes(p)) return null;
  const P = profile(p);
  const sims = mine.map(x => ({ x, s: cos(P.v, profile(x.p).v) })).sort((a, b) => b.s - a.s); const top = sims[0];
  const cover = {}; mine.forEach(x => Object.entries(profile(x.p).v).forEach(([a, v]) => cover[a] = Math.max(cover[a] || 0, v)));
  const gaps = P.dom.slice(0, 3).filter(([a, v]) => v > .12 && (cover[a] || 0) < .08).map(([a]) => ACC[a][0].toLowerCase());
  // Seasons where the user lives, scored from the perfume's season profile; in India the humid monsoon is hard on heavy, sweet scents
  const MS = monthsHere();
  const sc = MS.map(([lab, w], i) => { let v = w.reduce((s, x, j) => s + x * P.seas[j], 0) / w.reduce((s, x) => s + x, 0); if (MS === IN_MONTHS && i === 2) v -= .25 * Math.max(0, P.heavy - .5) + .2 * (P.v.gourmand || 0); return [lab, v]; });
  const mx = Math.max(...sc.map(x => x[1]), .01); const good = sc.filter(x => x[1] >= mx * .72).map(x => x[0]);
  const near = top.s > .86, close = top.s > .7;
  const verdict = near ? ['Skip', 'no', `Very close to ${top.x.p.name}, which you own.`]
    : gaps.length ? ['Good buy', '', `It adds ${list(gaps)} to your collection.`]
    : close ? ['Think twice', 'ok', `Quite like ${top.x.p.name}, which you own.`]
    : ['Nice to have', '', 'Different from what you own, though it doesn’t fill a gap.'];
  return { verdict, top, good };
}

/* ---------- Trip packer ---------- */
// Holiday regions people type that aren't towns: search their main town instead.
const TRIP_ALIAS = { goa: 'Panaji', 'north goa': 'Mapusa', 'south goa': 'Margao', coorg: 'Madikeri', kodagu: 'Madikeri', ladakh: 'Leh', kashmir: 'Srinagar', andaman: 'Port Blair', andamans: 'Port Blair', kerala: 'Kochi', sikkim: 'Gangtok', meghalaya: 'Shillong', himachal: 'Shimla', rajasthan: 'Jaipur', uttarakhand: 'Dehradun', 'rann of kutch': 'Bhuj', kutch: 'Bhuj', wayanad: 'Kalpetta', munnar: 'Munnar', ooty: 'Ooty', kodaikanal: 'Kodaikanal' };
async function tripSearch(q) {
  const a = TRIP_ALIAS[norm(q)]; const title = q.trim().replace(/\b\w/g, c => c.toUpperCase());
  const [inR, allR] = await Promise.all([geocode(a || q, inIndia() ? 'IN' : '').catch(() => []), a ? Promise.resolve([]) : geocode(q).catch(() => [])]);
  const seen = new Set(); const out = [];
  [...inR.map(r => a ? { ...r, name: title, admin1: r.name + ', ' + (r.admin1 || '') } : r), ...allR].forEach(r => { if (!seen.has(r.id)) { seen.add(r.id); out.push(r); } });
  return out.slice(0, 6);
}
async function tripForecast(t) {
  const d0 = t.start, d1 = new Date(new Date(d0 + 'T00:00:00').getTime() + (t.days - 1) * 864e5).toISOString().slice(0, 10);
  const base = `https://api.open-meteo.com/v1/forecast?latitude=${t.place.lat}&longitude=${t.place.lon}&timezone=auto&start_date=${d0}&end_date=${d1}&daily=apparent_temperature_max,apparent_temperature_min,precipitation_sum`;
  let j; try { j = await getJSON(base + ',relative_humidity_2m_mean', 9000); } catch (e) { j = await getJSON(base, 9000); } // humidity is optional
  const D = j.daily || {};
  const avg = a => { const v = (a || []).filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const day = avg(D.apparent_temperature_max), night = avg(D.apparent_temperature_min), hum = avg(D.relative_humidity_2m_mean);
  if (day == null) throw new Error('No forecast for those dates. Forecasts reach about two weeks ahead.');
  const rain = (D.precipitation_sum || []).filter(x => x > 2).length;
  return { day: Math.round(day), night: Math.round(night), hum: Math.round(hum || 60), rain, n: (D.time || []).length };
}
function tripPlan(fc) {
  const ready = col().filter(x => hasNotes(x.p)); if (ready.length < 1) return null;
  const occ = st.occ, place = st.place; st.occ = 'every'; st.place = 'out';
  try {
    const score = (wx) => withWx(wx, () => ready.map(x => ({ x, f: fitNow(x.p) })).sort((a, b) => b.f - a.f));
    const dayWx = { feels: fc.day, temp: fc.day, hum: fc.hum, day: true }, nightWx = { feels: fc.night, temp: fc.night, hum: fc.hum, day: false };
    const D = score(dayWx), N = score(nightWx);
    const picks = []; const take = (arr, role, wx) => { const c = arr.find(a => !picks.some(p => p.x.it.id === a.x.it.id)); if (c) picks.push({ ...c, role, spray: withWx(wx, () => sprayFor(c.x.p, wx.feels >= 28)), wx }); };
    take(D, 'For the days', dayWx); take(N, 'For the evenings', nightWx);
    if (fc.n >= 3) { const both = ready.map(x => ({ x, f: Math.min(withWx(dayWx, () => fitNow(x.p)), withWx(nightWx, () => fitNow(x.p))) })).filter(a => a.f >= .45).sort((a, b) => b.f - a.f); take(both, 'Works any time', dayWx); }
    return picks.map(c => { const P = profile(c.x.p); return { ...c, why: P.dom.slice(0, 2).map(([a]) => ACC[a][0].toLowerCase()).join(' and ') }; });
  } finally { st.occ = occ; st.place = place; }
}
const ymd = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function sheetTrip(s) {
  const today = new Date(), max = new Date(today.getTime() + 15 * 864e5);
  let h = head('Pack for a trip', 'Accord checks the forecast there and picks from your collection.');
  h += `<label class="f"><span>Where to?</span><input class="in" data-tripsearch placeholder="Any city, e.g. Goa or Shimla" value="${esc(s.q || '')}" autocomplete="off"></label><div id="tripRes">${tripRes(s)}</div>`;
  if (s.place) {
    h += `<div class="row2"><label class="f"><span>From</span><input class="in" type="date" data-tripdate min="${ymd(today)}" max="${ymd(max)}" value="${esc(s.start)}"></label>
    <label class="f"><span>Days</span><select class="in" data-tripdays>${Array.from({ length: 14 }, (_, i) => i + 1).map(n => `<option ${n === s.days ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <p class="note">Forecasts reach about two weeks ahead.</p>`;
    if (s.busy) h += `<div class="r" style="padding:0"><span class="spin"></span><span class="mute">Checking the weather in ${esc(s.place.name)}…</span></div>`;
    else if (s.err) h += `<p class="mute">${esc(s.err)}</p>`;
    else if (s.fc && s.plan) {
      const fc = s.fc;
      h += `<div class="tripsum"><b>${esc(s.place.name)}</b><span>Days around ${fc.day}°, evenings ${fc.night}°${fc.hum > 70 ? ', humid' : ''}${fc.rain ? `, rain on ${fc.rain} of ${fc.n} days` : ''}.</span></div>
      <p class="eyebrow" style="margin:16px 2px 8px">Pack these</p>
      ${s.plan.map(c => `<button class="sugrow" data-item="${esc(c.x.it.id)}">${mount(c.x.p)}<div class="txt"><span class="mood">${esc(c.role)}</span><b>${esc(c.x.p.name)}</b><span>${esc(c.why[0].toUpperCase() + c.why.slice(1))} · ${esc(c.spray)}</span></div></button>`).join('')}`;
    }
  }
  return h;
}
const tripRes = s => s.place ? `<button class="pairrow" data-act="tripchange"><div class="txt"><b>${esc(s.place.name)}</b><span>${esc(s.place.sub)} · Change</span></div></button>`
  : (s.res || []).map((r, i) => `<button class="pairrow" data-tripplace="${i}"><div class="txt"><b>${esc(r.name)}</b><span>${esc([r.admin1, r.country].filter(Boolean).join(', '))}</span></div></button>`).join('') + (s.busyQ ? '<span class="spin"></span>' : (s.q && s.q.length > 1 && s.res && !s.res.length ? '<p class="mute small">No place found.</p>' : ''));
async function runTrip() {
  const s = st.sheet; if (!s || s.kind !== 'trip' || !s.place) return;
  s.busy = true; s.err = ''; renderSheet();
  try { s.fc = await tripForecast(s); s.plan = tripPlan(s.fc); if (!s.plan) s.err = 'Add a perfume to your collection first.'; }
  catch (e) { s.err = e.message && /forecast/i.test(e.message) ? e.message : 'Couldn’t get the forecast right now. Try again in a moment.'; }
  if (st.sheet === s) { s.busy = false; renderSheet(); }
}

/* ---------- what suits this person ---------- */
const AUD_OPTS = [['a', 'All'], ['f', 'Women'], ['m', 'Men'], ['u', 'Unisex']];
const audSel = () => { const s = (st.prof && st.prof.suggest) || 'a'; return AUD_OPTS.some(o => o[0] === s) ? s : 'a'; };
function audOk(p) { const s = audSel(); return s === 'a' || (p.aud || 'u') === s; }
function ageFit(p) {
  const a = ageNow(); if (!a) return 0; const v = profile(p).v; const g = k => v[k] || 0;
  if (a < 25) return (g('fresh') + g('fruity') + g('citrus') + g('gourmand')) * .6 - (g('oud') + g('leather') + g('smoky')) * .5;
  if (a >= 40) return (g('woody') + g('leather') + g('amber') + g('aromatic') + g('earthy')) * .5 - (g('fruity') + g('gourmand')) * .5;
  return (g('woody') + g('freshspice') + g('aromatic')) * .25;
}
// What the collection doesn't cover yet: kinds of notes, weather and occasions (not single perfumes).
// A gap is a kind the best perfume you own scores below most of the perfumes we know (70th percentile).
const GAP_FAM = [['citrus', 'Citrus', 'Lemon, bergamot, orange'], ['fresh', 'Fresh & marine', 'Sea air, clean and cool'], ['green', 'Green', 'Leaves, cut grass, fig'], ['aromatic', 'Herbal', 'Lavender, sage, mint'], ['fruity', 'Fruity', 'Berries, pear, peach'], ['floral', 'Floral', 'Rose, jasmine, lily'], ['powdery', 'Powdery', 'Iris, violet, soft'], ['musk', 'Clean musk', 'Skin-like, laundry-soft'], ['woody', 'Woody', 'Cedar, sandalwood'], ['warmspice', 'Warm spicy', 'Cinnamon, cardamom, clove'], ['gourmand', 'Sweet', 'Vanilla, caramel, tonka'], ['amber', 'Amber', 'Resins, warm and glowing'], ['leather', 'Leather', 'Suede, smooth or smoky'], ['oud', 'Oud', 'Deep, rich agarwood'], ['smoky', 'Smoky', 'Incense, birch tar']];
function occFor(p, o) { const k = st.occ; st.occ = o; try { return occFit(p); } finally { st.occ = k; } }
const GAP_KINDS = () => [
  ['w:hot', 'Hot days', 'For heat and humidity', p => profile(p).seas[1]],
  ['w:cold', 'Cold days', 'Warm and cosy', p => profile(p).seas[3]],
  ['w:day', 'Daytime', 'Light, easy to wear', p => profile(p).day],
  ['w:night', 'Evenings', 'Deeper, for nights out', p => 1 - profile(p).day],
  ...OCC_ORDER.filter(o => o !== 'every').map(o => ['o:' + o, OCC[o].label, 'For ' + OCC[o].for, p => occFor(p, o)]),
  ...GAP_FAM.map(([k, l, d]) => ['n:' + k, l, d, p => profile(p).v[k] || 0])];
let GAP_BAR = null;
function gapsFor() {
  const S = col().map(x => x.p).filter(hasNotes); if (!S.length) return [];
  const K = GAP_KINDS(), known = DB.filter(verified);
  if (!GAP_BAR) GAP_BAR = Object.fromEntries(K.map(([key, , , f]) => { const v = known.map(f).sort((a, b) => a - b); return [key, v[Math.floor(.7 * (v.length - 1))]]; }));
  return K.filter(([key, , , f]) => key.startsWith('n:') ? Math.max(...S.map(f)) < .08 : Math.max(...S.map(f)) < GAP_BAR[key]).map(([key, label, sub, f]) => ({ key, label, sub, f }));
}
// Perfumes that really have it (strong on that note, or above most perfumes for that weather or occasion), for whom you're shopping first.
function gapPicks(g) {
  const bar = g.key.startsWith('n:') ? .1 : (GAP_BAR[g.key] ?? -Infinity);
  const R = DB.filter(q => verified(q) && !owned({ pid: q.id, src: 'db', name: q.name, brand: q.brand })).map(q => ({ q, k: g.f(q) })).filter(x => x.k >= bar).sort((a, b) => b.k - a.k);
  const fits = x => audOk(x.q) || (x.q.aud || 'u') === 'u'; // the chosen audience, plus unisex
  const mine = R.filter(fits);
  return { mine: mine.map(x => x.q), more: mine.length >= 3 ? [] : R.filter(x => !fits(x)).map(x => x.q) };
}
// Order for buying: first the ones that layer best with what you own, then the ones that are lovely worn alone, then the rest of the family.
function gapOrder(P) {
  const S = col().filter(x => hasNotes(x.p));
  const R = P.map(q => {
    const pr = S.map(x => ({ x, r: pair(q, x.p) })).filter(z => z.r.kind !== 'alike').sort((a, b) => b.r.raw - a.r.raw);
    const with2 = pr.length ? (pr[0].r.s + (pr[1] ? pr[1].r.s : pr[0].r.s)) / 2 : 0;
    return { q, best: pr[0], with2, solo: fitNow(q) + ageFit(q) * .5 };
  });
  const A = R.filter(r => r.best && r.best.r.s >= 80).sort((a, b) => b.with2 - a.with2 || b.best.r.s - a.best.r.s);
  const rest = R.filter(r => !A.includes(r));
  const B = rest.slice().sort((a, b) => b.solo - a.solo).slice(0, Math.max(2, Math.min(4, Math.ceil(rest.length / 3))));
  const C = rest.filter(r => !B.includes(r));
  return [...A.map(r => ({ q: r.q, why: 'Goes with your ' + r.best.x.p.name })), ...B.map(r => ({ q: r.q, why: 'Lovely on its own' })), ...C.map(r => ({ q: r.q, why: profile(r.q).dom.slice(0, 2).map(([k]) => ACC[k][0]).join(' · ') }))];
}
function gapsHTML() {
  const G = gapsFor(); if (!G.length) return '';
  const dot = g => g.key.startsWith('n:') ? ACC[g.key.slice(2)][1] : 'var(--accent)';
  const card = g => `<button class="gap" data-gap="${esc(g.key)}"><i style="background:${dot(g)}"></i><b>${esc(g.label)}</b><span>${esc(g.sub)}</span></button>`;
  const more = G.length > 3;
  return `<div class="sh"><h2>Not in your collection yet</h2>${more ? `<button class="linkbtn" data-act="gapall">${st.gapAll ? 'Show less' : 'See all'}</button>` : ''}</div>
  <div class="gaps${st.gapAll ? ' all' : ''}">${G.map(card).join('')}</div>`;
}
function sheetGap(s) {
  const g = gapsFor().find(x => x.key === s.key) || GAP_KINDS().map(([key, label, sub, f]) => ({ key, label, sub, f })).find(x => x.key === s.key);
  if (!g) return head('Suggestions');
  gapsFor(); const G = gapPicks(g), P = [...G.mine, ...G.more];
  if (!P.length) return head(esc(g.label), 'You don’t own anything like this yet.') + `<p class="mute">Search Discover for ${esc(g.label.toLowerCase())} perfumes to find one.</p>`;
  return head(esc(g.label), 'Best picks for your collection first. Tap the bag to save one to your wishlist.') + `<div class="rows">${[...gapOrder(G.mine), ...gapOrder(G.more)].map(({ q, why }) => rowFor(q, 'db:' + q.id, q.brand + ' · ' + why, true)).join('')}</div>`;
}
function picksForMe(n) {
  const S = col().map(x => x.p).filter(hasNotes);
  return DB.filter(q => verified(q) && !owned({ pid: q.id, src: 'db', name: q.name, brand: q.brand }) && audOk(q) && !S.some(p => cos(profile(p).v, profile(q).v) > .9)).map(q => {
    let k = 40, why;
    if (S.length) {
      const sc = S.map(p => ({ p, r: pair(q, p) })).sort((x, y) => y.r.raw - x.r.raw);
      k = (sc[0].r.raw + (sc[1] ? sc[1].r.raw : sc[0].r.raw)) / 2;
      const cover = {}; S.forEach(p => Object.entries(profile(p).v).forEach(([a, x]) => cover[a] = Math.max(cover[a] || 0, x)));
      const gaps = profile(q).dom.slice(0, 3).filter(([a, x]) => x > .12 && (cover[a] || 0) < .08).map(([a]) => ACC[a][0].toLowerCase());
      k += gaps.length * 6; why = gaps.length ? 'Adds ' + list(gaps) + ' to your collection' : 'Layers well with ' + sc[0].p.name;
    } else why = profile(q).dom.slice(0, 2).map(([a]) => ACC[a][0]).join(' · ');
    k += fitNow(q) * 14 + ageFit(q) * 20;
    return { q, k, why };
  }).sort((a, b) => b.k - a.k).slice(0, n);
}

/* ---------- search (instant list + live worldwide) ---------- */
const ALIAS = { jpg: 'jean paul gaultier', ysl: 'yves saint laurent', tf: 'tom ford', ck: 'calvin klein', mfk: 'maison francis kurkdjian', pdm: 'parfums de marly', adg: 'acqua di gio', br540: 'baccarat rouge 540', cdg: 'comme des garcons', dg: 'dolce gabbana', nr: 'narciso rodriguez', edp: '', edt: '', perfume: '', parfum: '' };
const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
const qTokens = q => norm(q).split(' ').flatMap(t => t in ALIAS ? (ALIAS[t] ? ALIAS[t].split(' ') : []) : [t]).filter(Boolean);
const expandQ = q => qTokens(q).join(' ');
function localSearch(q) {
  const ts = qTokens(q); if (!ts.length) return [];
  return DB.filter(verified).map(p => {
    const toks = norm(p.name + ' ' + p.brand).split(' '); const pairs = toks.slice(1).map((t, i) => toks[i] + t);
    let s = 0, miss = 0; ts.forEach(t => { const hit = toks.some(k => k === t || (t.length >= 2 && k.startsWith(t)) || (t.length >= 4 && lev(t, k) <= (t.length >= 7 ? 2 : 1))) || pairs.some(k => k === t || (t.length >= 5 && lev(t, k) <= 2)); hit ? s++ : miss++; });
    return { p, s, miss };
  }).filter(r => r.s && !r.miss).sort((a, b) => b.s - a.s).slice(0, 8).map(r => r.p);
}
let qTimer, wState = {};
function onSearch(q) {
  st.q = q; clearTimeout(qTimer); renderResults();
  const k = norm(expandQ(q)); if (k.length < 2 || (OS_SEARCH.has(k) && BRAND_FIND.has(k))) return;
  qTimer = setTimeout(async () => {
    wState[k] = 'loading'; renderResults();
    const eq = expandQ(q);
    const [sr, br] = await Promise.allSettled([osSearch(eq), findBrand(eq)]);
    wState[k] = sr.status === 'fulfilled' ? 'ok' : 'err';
    const b = br.status === 'fulfilled' ? br.value : null;
    if (b) { try { await loadBrand(b); } catch (e) {} }
    if (norm(expandQ(st.q)) === k) renderResults();
  }, 550);
}

/* ---------- rendering: shell ---------- */
const TABS = [['collection', 'Collection', I.bottle], ['discover', 'Discover', I.search], ['layer', 'Layer', I.layer]];
function shell() {
  const city = st.prof && st.prof.city ? st.prof.city.split(',')[0] : 'Set city';
  const init = (firstName()[0] || (st.user && st.user.email || 'A')[0] || 'A').toUpperCase();
  $('#app').innerHTML = `
  <header class="top"><div class="wrap"><div class="brand">Accord<i>.</i></div>
   <button class="chipbtn" data-act="city" aria-label="Change city">${I.pin}<span>${esc(city)}</span></button>
   <button class="sw themesw" role="switch" data-act="theme"><i></i></button>
   <button class="sw gpssw" role="switch" data-act="livegps"><i></i></button>
   <button class="avatar" data-act="profile" aria-label="Your profile">${esc(init)}</button></div></header>
  <main><div class="wrap" id="view"></div></main>
  <div class="tabs"><nav aria-label="Sections">${TABS.map(([k, l, ic]) => `<button data-tab="${k}" ${st.tab === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></button>`).join('')}</nav></div>
  <div id="sheetRoot"></div>`;
  themeBtn();
}
// The two switches in the header: light/dark (sun on the left, moon on the right) and live location.
function themeBtn() {
  const t = $('.themesw'); if (t) { const dark = document.documentElement.dataset.theme !== 'light';
    t.setAttribute('aria-checked', dark); t.setAttribute('aria-label', 'Dark mode'); t.title = dark ? 'Dark mode on' : 'Light mode on'; t.firstChild.innerHTML = dark ? I.moon : I.sun; }
  const g = $('.gpssw'); if (g) { const on = !!(st.prof && st.prof.gps);
    g.setAttribute('aria-checked', on); g.setAttribute('aria-label', 'Live location'); g.title = on ? 'Live location on' : 'Live location off (city chosen by hand)'; g.firstChild.innerHTML = I.locate; g.classList.toggle('busy', !!st.gpsBusy); }
}
function render() {
  if (!$('#view')) return;
  const v = $('#view'); const y = scrollY;
  v.innerHTML = `<section class="view">${st.tab === 'discover' ? viewDiscover() : st.tab === 'layer' ? viewLayer() : viewCollection()}</section><footer class="credit"><b>Accord</b> · Designed by Akarsh K C · © ${YEAR}</footer>`;
  document.querySelectorAll('.tabs button').forEach(b => { if (b.dataset.tab === st.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  scrollTo(0, y); watchImgs(v);
  if (st.tab === 'discover') { const i = $('#q'); if (i && st.focusQ) { i.focus(); st.focusQ = false; } }
}
function go(tab) { st.tab = tab; history.replaceState(null, '', '#' + tab); scrollTo(0, 0); render(); }

/* ---------- Collection ---------- */
function viewCollection() {
  const C = col(); const name = firstName();
  const greet = (h => h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening')(new Date().getHours());
  let html = `<div class="vh"><p class="eyebrow">${greet}${name ? ', ' + esc(name) : ''}</p><h1>Your collection</h1></div>`;
  if (st.wx) html += `<div class="wx"><div class="t">${st.wx.feels}°</div><div class="d"><b>${esc((st.prof.city || '').split(',')[0])} · ${esc(feelWord())}</b><span>${esc(WMO(st.wx.code))}, ${st.wx.temp}° (feels ${st.wx.feels}°), humidity ${st.wx.hum}%. ${esc(wxTip())}${st.wx.sample ? ' <i>Sample weather in this preview.</i>' : ''}</span></div></div>`;
  else if (st.prof && st.prof.lat == null) html += `<button class="wx" data-act="city" style="width:100%;text-align:left"><div class="d"><b>${st.prof.city ? 'Getting the weather for ' + esc(st.prof.city.split(',')[0]) + '…' : 'Add your city'}</b><span>${st.prof.city ? 'If this doesn\'t update, tap to choose your city again.' : 'Accord picks what to wear from the live weather where you are.'}</span></div></button>`;
  const ready = C.filter(x => hasNotes(x.p));
  if (ready.length >= 1) {
    const best = wearToday(ready).slice(0, Math.min(4, ready.length));
    const heat = !!(placeWx() && placeWx().feels >= 28);
    html += `<div class="sh"><h2>Wear today</h2><div class="seg mini" role="group" aria-label="Where you'll be"><button data-place="out" aria-pressed="${st.place !== 'ac'}">Outdoors</button><button data-place="ac" aria-pressed="${st.place === 'ac'}">In AC</button></div></div>
    <div class="chips occ" role="group" aria-label="Where are you going?">${OCC_ORDER.map(k => `<button data-occ="${k}" aria-pressed="${st.occ === k}">${OCC[k].label}</button>`).join('')}</div>
    <div class="picks">${best.map((x, i) => { const O = OCC[st.occ]; const [w, c] = st.occ === 'every' ? withWx(placeWx(), () => fitWord(x.p)) : i === 0 && occFit(x.p) > -0.02 ? ['Best for ' + O.for, ''] : occFit(x.p) < -0.04 ? ['Skip for ' + O.for, 'no'] : ['Works for ' + O.for, 'ok']; return `<button class="pick" data-item="${esc(x.it.id)}">${mount(x.p)}<b>${esc(x.p.name)}</b><span class="tag ${c}">${w}</span><small class="spr">${esc(sprayFor(x.p, heat))}</small></button>`; }).join('')}</div>
    ${(W => W && st.place !== 'ac' && (W.feels >= 30 || (W.feels >= 27 && W.hum >= 70)) ? `<p class="tipline"><b>${W.hum >= 70 ? 'Hot and humid' : 'Hot'} today:</b> add one spray on your clothes too, at the collar or a scarf. Scent lasts longer on fabric than on warm skin. Skip silk and white fabric.</p>` : '')(st.wx)}
    <button class="tripln" data-act="trip">Going somewhere? <b>Pack for a trip</b> →</button>`;
  }
  if (!C.length) return html + `<div class="empty"><h3>Start your collection</h3><p class="mute">Add the perfumes you own. Accord will tell you what to wear today and what layers well.</p>
   <div class="stack"><button class="btn p full" data-act="add-search">${I.search} Find your perfumes</button></div><p class="mute small" style="margin-top:12px">Search by name or brand, scan a bottle, or add one by hand.</p></div>`;
  const nf = st.favs.length;
  html += `<div class="seg viewseg" role="tablist"><button data-colview="all" aria-pressed="${st.colView === 'all'}">All perfumes <span class="cnt">${C.length}</span></button><button data-colview="fav" aria-pressed="${st.colView === 'fav'}"><span class="hearticon">${I.heart}</span> Favourites <span class="cnt">${nf}</span></button><button data-colview="wish" aria-pressed="${st.colView === 'wish'}"><span class="bagicon">${I.bag}</span> Wishlist <span class="cnt">${st.wish.length}</span></button></div>`;
  if (st.colView === 'wish') {
    if (!st.wish.length) return html + `<div class="empty"><h3>Your wishlist is empty</h3><p class="mute">Perfumes you'd like to buy live here. Tap the bag on any perfume you don't own yet to save it.</p></div>`;
    const W = st.wish.map(f => { const R = resolveRef(favRef(f)); return R && { f, p: R.p }; }).filter(Boolean);
    return html + `<div class="grid">${W.map(x => `<button class="card" data-open="${esc(favRef(x.f))}">${mount(x.p)}<b>${esc(x.p.name || x.f.name)}</b><span>${esc(x.p.brand || x.f.brand || '')}</span></button>`).join('')}</div>`;
  }
  if (st.colView === 'fav') {
    if (!nf) return html + `<div class="empty"><h3>No favourites yet</h3><p class="mute">Open any perfume and tap the heart. It turns red and the perfume appears here, whether you own it or not.</p></div>`;
    const F = st.favs.map(f => { const R = resolveRef(favRef(f)); return R && { f, p: R.p, own: !!R.it }; }).filter(Boolean);
    return html + `<div class="grid">${F.map(x => `<button class="card" data-open="${esc(favRef(x.f))}">${mount(x.p)}${favBadge(true)}<b>${esc(x.p.name || x.f.name)}</b><span>${esc(x.p.brand || x.f.brand || '')}${x.own ? '' : ' · Not owned yet'}</span></button>`).join('')}</div>`;
  }
  html += `<div class="addrow"><button class="addpill" data-act="add">${I.plus} Add a perfume</button></div><div class="grid">
  ${C.map(x => `<button class="card" data-item="${esc(x.it.id)}">${mount(x.p)}${favBadge(isFav(favOfItem(x.it)))}<b>${esc(x.p.name)}</b><span>${esc(x.p.brand)}</span></button>`).join('')}</div>`;
  return html;
}

/* ---------- Discover ---------- */
function viewDiscover() {
  return `<div class="vh"><h1>Discover</h1><p>Search any perfume in the world, or scan a bottle.</p></div>
  <div class="search">${I.search}<input id="q" class="in" type="search" placeholder="Try “JPG Ultra Male” or “Tom Ford”" value="${esc(st.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search perfumes">
   <button class="scan" data-act="scan" aria-label="Scan a bottle">${I.camera}</button></div>
  <div id="results">${resultsHTML()}</div>`;
}
// wish: the button saves the perfume to your wishlist instead of adding it to the collection
function rowFor(p, ref, sub, wish) {
  const own = owned(p.osid ? { pid: p.osid, src: 'os', name: p.name, brand: p.brand } : { pid: p.id, src: 'db', name: p.name, brand: p.brand });
  const btn = own ? '<span class="owned">Owned</span>' : wish ? wishBtn(ref, p.name, ' mini') : `<button class="iconbtn" data-add="${esc(ref)}" aria-label="Add ${esc(p.name)}">${I.plus}</button>`;
  return `<div class="r">${mount(p)}<button class="txt" data-open="${esc(ref)}"><b>${esc(p.name)}</b><span>${esc(sub)}</span></button>${btn}</div>`;
}
const HITS = new Map();
function hitP(h) { const d = exactDB(h); if (d) { if (h.img && !IMG.get(d.id)) IMG.set(d.id, h.img); return { p: d, ref: 'db:' + d.id }; } const p = OS_REC.get(h.id) || { id: 'os:' + h.id, osid: h.id, src: 'os', name: h.name, brand: h.brand, conc: h.conc, year: h.year, img: h.img, top: [], heart: [], base: [], aud: 'u' }; HITS.set(h.id, h); return { p, ref: 'os:' + h.id }; }
function resultsHTML() {
  const q = st.q.trim();
  if (q.length < 2) {
    const P = picksForMe(8);
    const fams = [['all', 'All'], ['citrus', 'Citrus'], ['fresh', 'Fresh'], ['aromatic', 'Aromatic'], ['floral', 'Floral'], ['woody', 'Woody'], ['warmspice', 'Spicy'], ['gourmand', 'Sweet'], ['amber', 'Amber'], ['leather', 'Leather'], ['oud', 'Oud']];
    const browse = DB.filter(verified).filter(audOk).filter(p => st.fam === 'all' || profile(p).dom.slice(0, 2).some(([k]) => k === st.fam));
    return `<div class="chips audrow" role="group" aria-label="Show perfumes for">${AUD_OPTS.map(([k, l]) => `<button data-aud="${k}" aria-pressed="${audSel() === k}">${l}</button>`).join('')}</div>
    <div class="sh"><h2>Picked for you</h2><span class="mute">${ageNow() ? 'your age, ' : ''}weather${st.items.length ? ', collection' : ''}</span></div>
    <div class="picks">${P.map(x => `<button class="pick" data-open="db:${esc(x.q.id)}">${mount(x.q)}<b>${esc(x.q.name)}</b><span>${esc(x.why)}</span></button>`).join('')}</div>
    ${gapsHTML()}
    <div class="sh"><h2>Browse</h2></div>
    <div class="chips">${fams.map(([k, l]) => `<button data-fam="${k}" aria-pressed="${st.fam === k}">${l}</button>`).join('')}</div>
    <div class="grid">${browse.map(p => `<button class="card" data-open="db:${esc(p.id)}">${mount(p)}<b>${esc(p.name)}</b><span>${esc(p.brand)}</span></button>`).join('')}</div>`;
  }
  const k = norm(expandQ(q)); const hits = OS_SEARCH.get(k) || [];
  const rows = []; const seen = new Set();
  const br = BRAND_FIND.get(k), BL = br && BRAND_LIST.get(br.id);
  let brandHead = '', more = '';
  if (BL && BL.items.length) {
    brandHead = `<p class="eyebrow" style="margin:4px 2px 10px">All ${esc(br.name)}${/perfumes?$/i.test(br.name) ? "" : " perfumes"}</p>`;
    BL.items.forEach(h => { const { p, ref } = hitP(h); if (seen.has(ref)) return; seen.add(ref); rows.push(rowFor(p, ref, [p.conc, p.year].filter(Boolean).join(' · ') || p.brand)); });
    if (BL.next) more = `<div class="r"><button class="btn full" data-act="brandmore">Show more ${esc(br.name)}</button></div>`;
  }
  if (!BL) hits.forEach(h => { const { p, ref } = hitP(h); if (seen.has(ref)) return; seen.add(ref); rows.push(rowFor(p, ref, [p.brand, p.conc, p.year].filter(Boolean).join(' · '))); });
  localSearch(q).forEach(p => { const ref = 'db:' + p.id; if (seen.has(ref)) return; seen.add(ref); rows.push(rowFor(p, ref, [p.brand, p.conc, p.year].filter(Boolean).join(' · '))); });
  const s = wState[k];
  let tail = '';
  if (!OS_SEARCH.has(k) && s !== 'err') tail = `<div class="r"><span class="spin"></span><span class="mute small">Searching perfumes worldwide…</span></div>`;
  else if (s === 'err') tail = PREVIEW ? `<div class="r"><span class="mute small">Worldwide search, bottle photos and scanning switch on once the app is hosted.</span></div>` : `<div class="r"><span class="mute small" style="flex:1">Worldwide search isn't available right now.</span><button class="btn sm" data-act="retry">Try again</button></div>`;
  if (!rows.length && OS_SEARCH.has(k)) tail = `<div class="r"><span class="mute small">No perfume found for “${esc(q)}”. Check the spelling, or add it by hand.</span></div>`;
  return `${brandHead}<div class="rows">${rows.join('')}${more}${tail}<div class="r"><button class="txt" data-act="manual"><b>Can't find it?</b><span>Add it by hand with its notes</span></button></div></div>`;
}
function renderResults() { const r = $('#results'); if (r) { r.innerHTML = resultsHTML(); watchImgs(r); } }

/* ---------- Layer ---------- */
// A layering slot holds a perfume you own ({ id }) or any perfume in the world ({ ref }).
function slotX(s, C) {
  if (!s) return null;
  if (s.id) return C.find(x => x.it.id === s.id) || null;
  const R = resolveRef(s.ref); if (!R) return null;
  if (R.it) { const mine = C.find(x => x.it.id === R.it.id); if (mine) return mine; }
  return { it: { id: 'ref:' + s.ref }, p: R.p, ext: true };
}
function viewLayer() {
  const C = col().filter(x => hasNotes(x.p));
  let html = `<div class="vh"><h1>Layer</h1><p>Pick two perfumes, yours or any in the world, to see how they blend.</p></div>`;
  const [a0, b0] = st.layer.map(s => slotX(s, C));
  const loading = [a0, b0].some(x => x && !hasNotes(x.p));
  const [a, b] = [a0, b0].map(x => x && hasNotes(x.p) ? x : null);
  const slot = (x, i) => x ? `<button class="slot filled" data-unslot="${i}" aria-label="Remove ${esc(x.p.name)}"><span class="slotx" aria-hidden="true">${I.close}</span>${mount(x.p)}<b>${esc(x.p.name)}</b><span class="mute small">${x.ext ? 'Not in your collection · ' : ''}Tap to remove</span></button>` : `<button class="slot emptyslot" data-slot="${i}">${I.plus}<span>Choose a perfume</span></button>`;
  html += `<div class="slots">${slot(a0, 0)}<span class="plus">+</span>${slot(b0, 1)}</div>`;
  if (loading) html += `<div class="r" style="padding:0 2px 18px;border:0"><span class="spin"></span><span class="mute">Getting the notes…</span></div>`;
  const one = loading ? null : a && !b ? a : (!a && b ? b : null);
  if (one && C.some(x => x.it.id !== one.it.id)) {
    const sug = suggestFor(one.p, C.filter(x => x.it.id !== one.it.id));
    const feel = profile(one.p).dom.slice(0, 2).map(([k]) => (MOOD[k] || ACC[k][0]).toLowerCase());
    html += `<div class="suggest"><p class="eyebrow">Suggested for you</p><h3>${esc(one.p.name)} is ${esc(list(feel))}.</h3><p class="mute">Pick the feel you'd like to add:</p>
    ${sug.map(s => `<button class="sugrow" data-pickslot="${a ? 1 : 0}|${esc(s.x.it.id)}">${mount(s.x.p)}<div class="txt"><span class="mood">${esc(s.mood)}</span><b>${esc(s.x.p.name)}</b><span>${esc(s.r.verdict[0])}</span></div><span class="score">${s.r.s}</span></button>`).join('')}
    <button class="btn full" data-slot="${a ? 1 : 0}" style="margin-top:6px">Search any perfume, or see all yours</button></div>`;
  }
  if (a && b) {
    const r = pair(a.p, b.p), s = story(a.p, b.p);
    html += `<div class="result">${a.ext || b.ext ? `<p class="tipline" style="margin:0 0 14px">${esc((a.ext ? a : b).p.name)} isn't in your collection. Try a sample before you buy a bottle.</p>` : ''}<div class="ring"><span class="n" style="color:${r.verdict[1]}">${r.s}</span><div><b>${r.verdict[0]}</b><span class="mute small">out of 100</span></div></div>
    <ul class="why">${r.why.slice(0, 2).map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    ${r.kind === 'clash' ? `<div class="how">Better worn on separate days. Two rich perfumes together turn muddy.</div>` : r.kind === 'alike' ? `<div class="how">Wear one or the other. Layering them adds almost nothing.</div>` : wearSteps(a, b, C) + (r.kind === 'test' ? `<p class="tipline">Try it at home first: one spray each on your arm, and smell it again after an hour.</p>` : '')}
    <h3 class="tlh">How it will smell</h3>
    <ol class="tl short">${s.short.map(([t, w, d]) => `<li><b>${t}</b><small>${w}</small><p>${esc(d)}</p></li>`).join('')}</ol><p class="overall">Best for ${esc(s.occ)}.</p></div>`;
  }
  if (C.length < 2) return html + (a0 || b0 ? '' : `<p class="mute" style="margin:4px 2px 0">Add perfumes to your collection to see your best pairs here.</p>`);
  const pairs = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) pairs.push({ a: C[i], b: C[j], r: pair(C[i].p, C[j].p) });
  pairs.sort((x, y) => y.r.raw - x.r.raw);
  html += `<div class="blk"><h3>Best pairs you own</h3>${pairs.slice(0, 5).map(x => `<button class="pairrow" data-pair="${esc(x.a.it.id)}|${esc(x.b.it.id)}">${mount(x.a.p)}<div class="txt"><b>${esc(x.a.p.name)} + ${esc(x.b.p.name)}</b><span>${esc(x.r.verdict[0])}</span></div><span class="score">${x.r.s}</span></button>`).join('')}</div>`;
  return html;
}

// How much of each, so neither covers the other: the stronger one (by strength and heaviness) gets less.
// The total is kept modest (fewer in heat or with a strong perfume), and every perfume gets at least one.
function blendAmounts(ps) {
  const L = ps.map(p => lasting(p)), hot = L.some(x => x.heat), strong = L.some(x => x.ps >= .6);
  const T = Math.max(ps.length, (ps.length === 3 ? 5 : 4) - (hot ? 1 : 0) - (strong ? 1 : 0));
  const inv = L.map(x => 1 / Math.max(.15, x.ps)), sum = inv.reduce((a, b) => a + b, 0);
  let n = inv.map(v => Math.max(1, Math.round(T * v / sum)));
  while (n.reduce((a, b) => a + b, 0) > T && Math.max(...n) > 1) n[n.indexOf(Math.max(...n))]--;
  return ps.map((p, i) => ({ p, n: n[i], L: L[i], unit: L[i].key === 'oil' ? (n[i] > 1 ? 'dabs' : 'dab') : (n[i] > 1 ? 'sprays' : 'spray') }));
}
const amt = x => `${x.n} ${x.unit} of ${x.p.name}`;
/* LAYERING RULES (from perfumers and houses; keep every rule below when changing this):
   1. The richer, heavier one goes on first and is left to dry; the lighter one follows. Perfume oil (attar) always goes on first.
   2. Different spots, not one on top of the other: the base on the chest or inner arms, the lighter one on the neck or wrists.
   3. One leads, the other supports: the stronger one gets fewer sprays, and the total stays small (less in heat).
   4. Two perfumes by default. A third is shown ONLY when it truly lifts the pair: the pair is already good, the third
      scores well with both, it is light and simple (a cologne, EDT or few notes), and it adds something neither has.
      If any of these fail, no third is suggested.
   5. Words stay short: what to apply, how much, where, in which order. */
function layerOrder(a, b) {
  const A = lasting(a), B = lasting(b);
  const first = A.key === 'oil' && B.key !== 'oil' ? true : B.key === 'oil' && A.key !== 'oil' ? false
    : A.mine || B.mine ? A.hours >= B.hours : A.ps > B.ps + .05 || (Math.abs(A.ps - B.ps) <= .05 && A.hours >= B.hours);
  return first ? [a, b] : [b, a];
}
// Rule 4: a third perfume only when it truly lifts the pair; otherwise nothing.
function thirdFor(a, b, C) {
  if (pair(a.p, b.p).s < 80) return null;
  if (profile(a.p).heavy >= .6 && profile(b.p).heavy >= .6) return null; // two rich perfumes are already full; a third would muddy them
  const PA = profile(a.p).v, PB = profile(b.p).v; let best = null;
  for (const x of C) {
    if (x.p === a.p || x.p === b.p) continue;
    const P = profile(x.p), k = concKey(x.p), notes = x.p.top.length + x.p.heart.length + x.p.base.length;
    // light and simple: a cologne or EDT with few notes (perfumers allow a third only with simple scents)
    const light = (k === 'edc' || k === 'edt' || k === 'fraiche') && notes <= 7 && P.heavy < .5;
    if (!light) continue;
    // it must share a note with both, so it joins the blend instead of sitting apart
    const ca = profile(a.p).canon, cb = profile(b.p).canon;
    if (![...P.canon].some(n => ca.has(n)) || ![...P.canon].some(n => cb.has(n))) continue;
    const add = P.dom.find(([acc, v]) => v > .12 && (PA[acc] || 0) < .06 && (PB[acc] || 0) < .06);
    if (!add) continue;
    const r1 = pair(a.p, x.p).s, r2 = pair(b.p, x.p).s, lo = Math.min(r1, r2);
    if (lo >= 82 && (!best || lo > best.lo)) { const w = ACC[add[0]][0].toLowerCase(); best = { x, lo, adds: (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w + ' note' }; }
  }
  return best;
}
function wearSteps(a, b, C) {
  const [x, y] = layerOrder(a.p, b.p), m = blendAmounts([x, y]), oil = z => z.L.key === 'oil';
  const T = thirdFor(a, b, C);
  const lasts = Math.max(m[0].L.hi, m[1].L.hi);
  const step = (z, i, where) => `<li><span class="sn">${i}</span><div><b>${esc(z.p.name)}</b><span>${z.n} ${z.unit} · ${where}</span></div></li>`;
  let html = `<div class="how wear2"><p class="hh">How to wear</p><ol class="wsteps">${step(m[0], 1, oil(m[0]) ? 'chest or inner arms' : 'chest or inner arms')}${step(m[1], 2, 'neck or wrists, once the first has dried')}`;
  if (T) { const t = blendAmounts([x, y, T.x.p])[2]; html += step({ ...t, n: 1, unit: t.L.key === 'oil' ? 'dab' : 'spray' }, 3, 'wrists, last'); }
  html += `</ol><p class="hn">Not on the same spot. Lasts about ${lasts} hours${m.some(z => z.L.heat) ? ' in today’s heat' : ''}.</p>`;
  if (T) html += `<p class="hn">${esc(T.x.p.name)} adds ${esc(T.adds)} neither has.</p>`;
  return html + '</div>';
}
const MOOD = { citrus: 'Bright & citrusy', fresh: 'Fresh & clean', green: 'Green & crisp', aromatic: 'Herbal & fresh', fruity: 'Fruity', floral: 'Flowery', freshspice: 'Peppery & lively', powdery: 'Soft & powdery', musk: 'Clean & musky', woody: 'Bold & woody', earthy: 'Earthy & mossy', warmspice: 'Warm & spicy', leather: 'Leathery & rugged', gourmand: 'Sweet & cosy', amber: 'Warm amber glow', smoky: 'Smoky & dark', oud: 'Rich oud' };
// What a partner adds to a perfume: the strongest accord it brings that the first one lacks.
function moodOf(base, q) { const B = profile(base).v; const Q = profile(q).dom; const add = Q.find(([k, x]) => x > .1 && (B[k] || 0) < .08) || Q[0]; return add ? (MOOD[add[0]] || ACC[add[0]][0]) : ''; }
function suggestFor(p, others) {
  const all = others.map(x => ({ x, r: pair(p, x.p), mood: moodOf(p, x.p) })).sort((a, b) => b.r.raw - a.r.raw);
  const out = [], seen = new Set();
  all.forEach(s => { if (out.length < 4 && s.r.s >= 52 && s.r.kind !== 'alike' && !seen.has(s.mood)) { seen.add(s.mood); out.push(s); } });
  all.forEach(s => { if (out.length < 3 && !out.includes(s)) out.push(s); });
  return out;
}

/* ---------- sheets ---------- */
function openSheet(s) { st.sheet = s; renderSheet(); document.body.style.overflow = 'hidden'; }
function closeSheet() { st.sheet = null; const r = $('#sheetRoot'); if (r) r.innerHTML = ''; document.body.style.overflow = ''; }
function renderSheet() {
  const r = $('#sheetRoot'); if (!r || !st.sheet) return;
  const s = st.sheet; const keepY = r.querySelector('.panel') ? r.querySelector('.panel').scrollTop : 0;
  const body = s.kind === 'perfume' ? sheetPerfume(s) : s.kind === 'scanpick' ? sheetScanPick() : s.kind === 'trip' ? sheetTrip(s) : s.kind === 'manual' ? sheetManual() : s.kind === 'scan' ? sheetScan(s) : s.kind === 'profile' ? sheetProfile() : s.kind === 'city' ? sheetCity(s) : s.kind === 'gap' ? sheetGap(s) : s.kind === 'pick' ? sheetPick(s) : s.kind === 'newpass' ? sheetNewPass() : s.kind === 'remove' ? sheetRemove(s) : s.kind === 'hours' ? sheetHours(s) : '';
  const mid = s.kind === 'scan' && s.state === 'busy'; // a short wait is shown in the middle of the screen, where people are looking
  r.innerHTML = `<div class="sheet${mid ? ' mid' : ''}" data-backdrop><div class="panel" role="dialog" aria-modal="true">${mid ? '' : '<div class="grab"></div>'}${body}</div></div>`;
  r.querySelector('.panel').scrollTop = keepY; watchImgs(r);
}
const head = (t, sub) => `<div class="sheethead"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="iconbtn" data-act="close" aria-label="Close">${I.close}</button></div>`;

function resolveRef(ref) {
  const [kind, id] = [ref.slice(0, ref.indexOf(':')), ref.slice(ref.indexOf(':') + 1)];
  if (kind === 'item') { const it = st.items.find(x => x.id === id); return it ? { p: pOfItem(it), it } : null; }
  if (kind === 'db') { const p = BYID[id]; return p ? { p, it: owned({ pid: id, src: 'db', name: p.name, brand: p.brand }) } : null; }
  if (kind === 'os') {
    let p = OS_REC.get(id); if (!p) { const h = HITS.get(id) || {}; p = { id: 'os:' + id, osid: id, src: 'os', name: h.name || '', brand: h.brand || '', conc: h.conc || '', year: h.year || '', img: h.img, top: [], heart: [], base: [], aud: 'u', loading: true }; loadRec(id); }
    return { p, it: owned({ pid: id, src: 'os', name: p.name, brand: p.brand }) };
  }
  return null;
}
const pk0 = (p, s) => s.conc ? { ...p, conc: CONC[s.conc].label } : p;
const CREDITS = new Set(); // photo credits seen this visit, listed in the profile
const ACC_COL = name => { const s = String(name).toLowerCase(); const hit = RULES.find(r => r[1].test(s)); const key = hit ? hit[0] : Object.keys(ACC).find(k => ACC[k][0].toLowerCase().includes(s.split(' ')[0])); return key ? ACC[key][1] : 'var(--accent)'; };
// Price: one line that opens today's prices from shops near the user (no reliable price data to show a number).
function priceLine(p, s, it) {
  if (String(p.id).startsWith('c:')) return '';
  const k = (it && it.custom && it.custom.conc && concKey({ conc: it.custom.conc })) || s.conc || concKey(p);
  const q = [p.brand, p.name, k ? CONC_Q[k] || CONC[k].label : '', 'price'].filter(Boolean).join(' ');
  return `<p class="pricehint"><a href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">See today's price →</a></p>`;
}
function sheetPerfume(s) {
  const R = resolveRef(s.ref); if (!R) return head('Not found');
  const { p, it } = R; const P = hasNotes(p) ? profile(p) : null;
  // A perfume from our list: fetch its OurScent record for note photos (shown per visit, not stored).
  let rec = p.osid ? OS_REC.get(p.osid) : null;
  if (!p.osid && !String(p.id).startsWith('c:')) { const m = OSID[p.id] ? { id: OSID[p.id] } : OS_MATCH.get(p.id); if (m) { rec = OS_REC.get(m.id); if (!rec) loadRec(m.id); } else if (!OS_MATCH.has(p.id)) osMatch(p).then(m2 => { if (m2) loadRec(m2.id); }).catch(() => {}); }
  const meta = rec && rec.noteMeta; const img = p.img || (rec && rec.img) || IMG.get(p.id);
  const pp = img ? { ...p, img } : p;
  let h = `<div style="display:flex;justify-content:flex-end;margin-bottom:-36px;position:relative;z-index:2"><button class="iconbtn" data-act="close" aria-label="Close">${I.close}</button></div>
  <div class="hero">${mount(pp)}</div><div class="ptitle"><div><p class="eyebrow">${esc(p.brand)}</p><h2>${esc(p.name)}</h2><p>${esc([p.conc, p.year, AUDN[p.aud] || ''].filter(Boolean).join(' · '))}</p>${priceLine(p, s, it)}</div><div class="pacts">${(() => { const on = isFav(favKey(s.ref)); return `<button class="heart${on ? ' on' : ''}" data-fav="${esc(s.ref)}" aria-pressed="${on}" aria-label="${on ? 'Remove from favourites' : 'Add to favourites'}">${I.heart}</button>`; })()}${it ? '' : wishBtn(s.ref, p.name)}</div></div>
  <div class="acts">${it ? `<button class="btn" data-remove="${esc(it.id)}">Remove from collection</button>` : `<button class="btn a" data-add="${esc(s.ref)}">${I.plus} Add to collection</button>`}</div>`;
  const B = !it && P ? buyCheck(pk0(p, s)) : null;
  if (B) h += `<div class="buy"><p class="eyebrow">Should I buy it?</p><div class="bv"><span class="tag ${B.verdict[1]}">${B.verdict[0]}</span> ${esc(B.verdict[2])}</div>
  <ul><li><span>Closest you own</span><b>${B.top.s >= .3 ? esc(B.top.x.p.name) + ' · ' + Math.round(B.top.s * 100) + '% alike' : 'Nothing like it yet'}</b></li><li><span>Best months where you live</span><b>${B.good.length === 4 ? 'All year' : esc(B.good.join(', '))}</b></li><li><span>Lasts about</span><b>${hrs(lasting(pk0(p, s), rec))}</b></li></ul></div>`;
  if (!P) return h + (p.loading ? `<div class="blk"><div class="r" style="padding:0"><span class="spin"></span><span class="mute small">Loading notes…</span></div></div>` : `<p class="mute">No notes for this perfume yet.</p>`);
  const acc = (rec && rec.accords) || p.accords || P.dom.slice(0, 7).map(([k, x]) => ({ name: ACC[k][0], w: x / P.dom[0][1], c: ACC[k][1] }));
  h += `<div class="blk"><h3>Main accords</h3><div class="acc">${acc.map(a => `<div style="width:${Math.round(a.w * 100)}%;background:${a.c || ACC_COL(a.name)}">${esc(a.name)}</div>`).join('')}</div></div>`;
  const smx = Math.max(...P.seas, .01), dn = Math.max(P.day, 1 - P.day, .01);
  const seasons = [['Spring', SEASON_IC[0], P.seas[0] / smx], ['Summer', SEASON_IC[1], P.seas[1] / smx], ['Autumn', SEASON_IC[2], P.seas[2] / smx], ['Winter', SEASON_IC[3], P.seas[3] / smx]];
  const times = [['Day', DAY_IC, P.day / dn], ['Night', NIGHT_IC, (1 - P.day) / dn]];
  const [fw, fc, why] = fitWord(p);
  const wtile = ([l, ic, x]) => `<div class="${x >= .999 ? 'best' : ''}">${ic}<b>${l}</b><i style="--w:${Math.round(x * 100)}%"></i></div>`;
  h += `<div class="blk"><h3>When to wear</h3>
  <h4 class="wl">Weather &amp; season</h4><div class="wear w4">${seasons.map(wtile).join('')}</div>
  <h4 class="wl">Time of day</h4><div class="wear w2">${times.map(wtile).join('')}</div>
  <h4 class="wl">Right now${st.wx ? ' in ' + esc((st.prof.city || '').split(',')[0]) + ' · ' + st.wx.feels + '°' : ''}</h4><p class="nowline"><span class="tag ${fc}">${fw}</span> ${esc(why[0].toUpperCase() + why.slice(1))}.</p></div>`;
  const pk = s.conc ? { ...p, conc: CONC[s.conc].label } : p; const L = lasting(pk, rec);
  h += `<div class="blk"><h3>How long it lasts</h3>
  <h4 class="wl">Strength${it ? '' : ' of your bottle'}</h4><div class="chips concs">${CONC_ORDER.map(k => `<button data-conc="${k}" aria-pressed="${L.key === k && (L.known || !!s.conc)}">${CONC[k].label}</button>`).join('')}</div>
  ${L.known || s.conc ? '' : '<p class="note">The strength isn’t listed for this one. Tap the one on your bottle.</p>'}
  <div class="last"><div class="big">${L.lo === L.hi ? L.lo : L.lo + '–' + L.hi}<small> hours</small></div><div><b>${esc(L.proj)}</b><span>${esc(L.sprays)} ${st.wx ? 'in today’s weather' : 'is plenty'}.</span></div></div>
  ${(A => A ? `<p class="nowline others"><span class="tag ${A[1]}">${A[0]}</span> ${esc(A[2])}</p>` : '')(aroundOthers(pk, rec))}
  ${it && it.src === 'custom' ? `<button class="txt mytest" data-hours="${esc(it.id)}">${L.mine ? `<b>Your skin test: ${hrs(L)}</b><span>Change</span>` : `<b>Tested it on your skin?</b><span>Add how many hours it lasted</span>`}</button>` : ''}</div>`;
  const fmtH = x => x < 1 ? Math.round(x * 60) + ' minutes' : (Number.isInteger(x) ? x : x.toFixed(1)) + ' hours';
  const T = meta && (meta.top.length + meta.heart.length + meta.base.length) ? meta : { top: p.top.map(n => ({ name: n })), heart: p.heart.map(n => ({ name: n })), base: p.base.map(n => ({ name: n })) };
  const rid = p.osid || OSID[p.id] || (OS_MATCH.get(p.id) || {}).id;
  const waiting = !meta && rid && !REC_FAIL.has(rid);
  const tile = n => `<div class="nt" title="${esc(n.credit || n.name)}"><div class="ni">${n.img ? `<img src="${esc(n.img)}" alt="${esc(n.name)}" decoding="async" referrerpolicy="no-referrer" data-fail="note">` : waiting ? '<i class="shim"></i>' : `<span>${esc(n.name[0] || '')}</span>`}</div>${esc(n.name)}</div>`;
  const tiers = [['Top notes', `first ${L.topMin} minutes`, T.top], ['Heart (middle) notes', `${L.topMin} minutes to ${fmtH(L.heartEnd)}`, T.heart], ['Base notes', `${fmtH(L.heartEnd)} to about ${L.hi} hours`, T.base]].filter(x => x[2].length);
  const creds = [...new Set([...T.top, ...T.heart, ...T.base].filter(n => n.img && n.credit).map(n => n.name + ': ' + n.credit))];
  h += `<div class="blk"><h3>Notes</h3>${tiers.map(([t, w, a]) => `<div class="tier"><h4>${t}<small>${w}</small></h4><div class="notes">${a.map(tile).join('')}</div></div>`).join('')}
  ${(creds.forEach(c => CREDITS.add(c)), '')}</div>`;
  const others = col().filter(x => hasNotes(x.p) && x.p.id !== p.id && (!it || x.it.id !== it.id));
  if (others.length) {
    const top = others.map(x => ({ x, r: pair(p, x.p) })).sort((a, b) => b.r.raw - a.r.raw).slice(0, 3);
    h += `<div class="blk"><h3>${it ? 'Layers well with' : 'With your collection'}<small>${it ? 'from what you own' : 'how it pairs with what you own'}</small></h3>
    ${top.map(({ x, r }) => `<button class="pairrow" ${it ? `data-pair="${esc(it.id)}|${esc(x.it.id)}"` : `data-item="${esc(x.it.id)}"`}>${mount(x.p)}<div class="txt"><b>${esc(x.p.name)}</b><span>${esc(r.verdict[0])}${it ? ' · see the blend' : ''}</span></div><span class="score">${r.s}</span></button>`).join('')}</div>`;
  } else if (!it) h += `<div class="blk"><p class="mute">Add perfumes to your collection to see how this one pairs with them.</p></div>`;
  return h;
}
const BRAND_LIST = new Map(); // brand id -> { items, next }
const BRAND_FIND = new Map();
async function findBrand(q) {
  const k = norm(q); if (BRAND_FIND.has(k)) return BRAND_FIND.get(k);
  const j = await os('brands', { q }).catch(() => null);
  const list = arrFrom(j).map(b => ({ id: b.id || b.brand_id, name: b.name || '' })).filter(b => b.id && b.name);
  const hit = list.find(b => norm(b.name) === k) || (k.length >= 3 ? list.find(b => norm(b.name).startsWith(k)) : null) || null;
  BRAND_FIND.set(k, hit); return hit;
}
async function loadBrand(b, more) {
  const cur = BRAND_LIST.get(b.id); if (cur && !more) return cur;
  const j = await os('brand', { id: b.id, ...(more && cur && cur.next ? { cursor: cur.next } : {}) });
  const items = arrFrom(j).map(x => hitFrom({ ...x, brand: x.brand || { name: b.name } })).filter(h => h.id && h.name);
  const next = j.next_cursor || j.cursor || j.next || (j.page && j.page.next_cursor) || null;
  const v = { items: [...(more && cur ? cur.items : []), ...items], next }; BRAND_LIST.set(b.id, v); return v;
}
function sheetHours(s) {
  const it = st.items.find(x => x.id === s.id); if (!it) return head('Not found'); const v = +(it.custom || {}).hours || '';
  return head('How long did it last?', 'From putting it on until you could no longer smell it on your skin.') + `<form data-form="hours" data-id="${esc(it.id)}"><label class="f"><span>${esc(it.name)}</span>
  <div class="hrsin"><input class="in" name="hours" type="number" inputmode="decimal" min="0.5" max="48" step="0.5" value="${v}" placeholder="e.g. 8" required><b>hours</b></div></label>
  <button class="btn p full">Save</button>${v ? '<button type="button" class="btn full" data-act="clearhours" style="margin-top:10px">Clear my test</button>' : ''}</form>`;
}
async function setItemHours(id, hours) {
  const it = st.items.find(x => x.id === id); if (!it) return;
  const custom = { ...(it.custom || {}) }; if (hours) custom.hours = hours; else delete custom.hours;
  if (st.sb) { const { error } = await st.sb.from('collection').update({ custom }).eq('id', id); if (error) throw error; }
  it.custom = custom; if (!st.sb) LS.set('accord.items', st.items); cacheNow();
  const back = st.sheet && st.sheet.back; if (back) { st.sheet = back; renderSheet(); } else closeSheet(); render();
}
function sheetManual() {
  return head('Add by hand', 'Type the notes from the box or the brand\'s website.') + `<form data-form="manual">
  <label class="f"><span>Perfume name</span><input class="in" name="name" required maxlength="80" placeholder="e.g. Bleu de Chanel"></label>
  <div class="row2"><label class="f"><span>Brand</span><input class="in" name="brand" maxlength="60"></label><label class="f"><span>Strength</span><select class="in" name="conc"><option>EDP</option><option>EDT</option><option>Parfum</option><option>Extrait</option><option>Elixir</option><option>Cologne</option><option value="Attar">Attar / perfume oil</option></select></label></div>
  <label class="f"><span>Top notes</span><input class="in" name="top" placeholder="Bergamot, Pepper"></label>
  <label class="f"><span>Heart (middle) notes</span><input class="in" name="heart" placeholder="Lavender, Geranium"></label>
  <label class="f"><span>Base notes</span><input class="in" name="base" placeholder="Vetiver, Amber"></label>
  <p class="note">Separate notes with commas.</p><button class="btn p full" type="submit">Add to collection</button></form>`;
}
function sheetScanPick() {
  return head('Add from a photo', 'Use a photo of the bottle or its box.') + `<div class="menu">
  <button data-act="cam"><span class="ico">${I.camera}</span><span>Take a photo<small>Point the camera at the bottle or box</small></span></button>
  <button data-act="pick"><span class="ico">${I.photo}</span><span>Choose from Photos<small>Pick one or several pictures</small></span></button></div>`;
}
function sheetScan(s) {
  if (s.state === 'busy') return `<div class="busycard"><span class="spin"></span><h2>${s.n > 1 ? `Adding ${s.n} perfumes…` : 'Adding your perfume…'}</h2><p class="mute">${s.n > 1 ? `${s.done} of ${s.n} ready. ` : ''}This takes a few seconds.</p><button class="linkbtn" data-act="close">Cancel</button></div>`;
  if (s.state === 'err') return head('Couldn\'t add from that photo') + `<p class="mute">${esc(s.msg || 'Try again with the label facing the camera in good light.')}</p><div class="acts"><button class="btn p" data-act="scan">${I.camera} Try again</button><button class="btn" data-act="add-search">Search instead</button></div>`;
  const F = s.found || [];
  const isOwned = h => { const { p } = hitP(h); return !!owned(p.osid ? { pid: p.osid, src: 'os', name: p.name, brand: p.brand } : { pid: p.id, src: 'db', name: p.name, brand: p.brand }); };
  const ready = F.filter(f => f.pick >= 0 && !isOwned(f.cands[f.pick]));
  const sub = (h, p, f) => { const k = concKey(p) || f.conc; return [p.brand, k ? CONC[k].label : ''].filter(Boolean).join(' · '); };
  const one = (f, i) => {
    if (f.pick >= 0) {
      const h = f.cands[f.pick], { p } = hitP(h), own = isOwned(h);
      return `<div class="r found">${mount(p)}<span class="txt"><b>${esc(p.name)}</b><span>${esc(sub(h, p, f))}</span></span>${own ? '<span class="owned">Owned</span>' : `<button class="pm minus" data-scanminus="${i}" aria-label="Don't add ${esc(p.name)}">−</button>`}</div>`;
    }
    return `<div class="foundq"><p class="mute">${f.dropped ? 'Left out. Pick the right one, or skip it:' : 'Which one is yours?'}</p>${f.cands.map((h, j) => { const { p } = hitP(h); return `<div class="r pickr">${mount(p)}<span class="txt"><b>${esc(p.name)}</b><span>${esc(sub(h, p, f))}</span></span><button class="pm plus" data-scanpick="${i}|${j}" aria-label="Add ${esc(p.name)}">+</button></div>`; }).join('')}</div>`;
  };
  const n = ready.length;
  return head(F.length > 1 ? `Ready to add ${F.length} perfumes` : 'Ready to add', 'Tap − to leave one out, or + to choose the right one.') + `<div class="rows">${F.map(one).join('')}</div>
  ${s.missed ? `<p class="mute" style="margin-top:12px">${s.missed} photo${s.missed > 1 ? 's' : ''} couldn't be matched. Try a clearer photo of the label.</p>` : ''}
  <div class="acts">${n ? `<button class="btn p" data-act="addfound">${I.plus} ${n > 1 ? `Add ${n} to collection` : 'Add to collection'}</button>` : ''}<button class="btn" data-act="scan">${I.camera} More photos</button></div>`;
}
function sheetPick(s) {
  const C = col().filter(x => hasNotes(x.p));
  const other0 = slotX(st.layer[s.slot ? 0 : 1], C), other = other0 && hasNotes(other0.p) ? other0 : null;
  const search = `<label class="f" style="margin-bottom:10px"><span class="sr">Search any perfume</span><input class="in" data-picksearch placeholder="Search any perfume in the world" value="${esc(s.q || '')}" autocomplete="off" enterkeyhint="search"></label><div id="pickRes">${pickRes(s)}</div>`;
  const mineHead = C.length ? `<p class="eyebrow" style="margin:18px 2px 10px">From your collection</p>` : '';
  if (!other) return head('Choose a perfume') + search + mineHead + (C.length ? `<div class="grid">${C.map(x => `<button class="card" data-pickslot="${s.slot}|${esc(x.it.id)}">${mount(x.p)}<b>${esc(x.p.name)}</b><span>${esc(x.p.brand)}</span></button>`).join('')}</div>` : '');
  const R = C.filter(x => x.it.id !== other.it.id).map(x => ({ x, r: pair(other.p, x.p), mood: moodOf(other.p, x.p) })).sort((a, b) => b.r.raw - a.r.raw);
  return head('Choose a partner', 'Search any perfume, or pick from yours. Best matches for ' + esc(other.p.name) + ' come first.') + search + (R.length ? mineHead : '') + R.map(s2 => `<button class="sugrow" data-pickslot="${s.slot}|${esc(s2.x.it.id)}">${mount(s2.x.p)}<div class="txt"><span class="mood">${esc(s2.mood)}</span><b>${esc(s2.x.p.name)}</b><span>${esc(s2.r.verdict[0])}</span></div><span class="score">${s2.r.s}</span></button>`).join('');
}
// Results for the layering search: the built-in list straight away, then perfumes from around the world.
function pickRes(s) {
  const q = (s.q || '').trim(); if (q.length < 2) return '';
  const k = norm(expandQ(q)), seen = new Set(), rows = [];
  const row = (p, ref, sub) => { if (seen.has(ref)) return; seen.add(ref); rows.push(`<button class="r pickrow" data-pickref="${s.slot}|${esc(ref)}">${mount(p)}<span class="txt"><b>${esc(p.name)}</b><span>${esc(sub)}</span></span></button>`); };
  localSearch(q).forEach(p => row(p, 'db:' + p.id, [p.brand, p.conc].filter(Boolean).join(' · ')));
  (OS_SEARCH.get(k) || []).forEach(h => { const { p, ref } = hitP(h); row(p, ref, [p.brand, p.conc, p.year].filter(Boolean).join(' · ')); });
  const busy = !OS_SEARCH.has(k) && s.err !== k;
  const tail = busy ? `<div class="r"><span class="spin"></span><span class="mute small">Searching perfumes worldwide…</span></div>` : !rows.length ? `<div class="r"><span class="mute small">No perfume found for “${esc(q)}”.</span></div>` : '';
  return `<div class="rows">${rows.slice(0, 12).join('')}${tail}</div>`;
}
const segs = (name, val, opts) => `<div class="seg" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${val === v}">${l}</button>`).join('')}</div>`;
function profileFields(p) {
  return `<label class="f"><span>Name <span class="mute">(optional)</span></span><input class="in" name="name" maxlength="40" value="${esc(p.name || '')}" autocomplete="given-name"></label>
  <div class="f" style="margin-bottom:16px"><span class="fl">I am</span>${segs('gender', p.gender, [['female', 'Woman'], ['male', 'Man'], ['nonbinary', 'Non-binary'], ['other', 'Prefer not to say']])}</div>
  <label class="f"><span>Age</span><input class="in" name="age" type="number" inputmode="numeric" min="13" max="110" required value="${esc(ageNow() || '')}"></label>
  <p class="note">Just your age. Accord adds a year for you every year.</p>`;
}
function sheetProfile() {
  const p = st.prof || {};
  return head('Your profile', st.user ? esc(st.user.email) : 'Saved on this device') + `<form data-form="profile">${profileFields(p)}
  <div class="f" style="margin-bottom:20px"><span class="fl">City</span><button type="button" class="btn full" data-act="city" style="justify-content:flex-start">${I.pin} ${esc(p.city || 'Choose your city')}</button></div>
  <button class="btn p full" type="submit">Save</button></form>
  ${CREDITS.size ? `<details class="credits" style="margin-top:18px"><summary>Photo credits</summary>${[...CREDITS].map(esc).join('<br>')}</details>` : ''}
  <p class="eyebrow" style="margin:24px 2px 10px">Your data</p>
  <div class="menu"><button data-act="backup"><span class="ico">${I.down}</span><span>Save a backup file<small>${LS.get('accord.lastBackup', 0) ? 'Last saved ' + new Date(LS.get('accord.lastBackup', 0)).toLocaleDateString() : 'Your collection, favourites and wishlist in one file'}</small></span></button><button data-act="restore"><span class="ico">${I.up}</span><span>Restore from a backup<small>Adds what's in the file; nothing here is removed</small></span></button></div>
  <div class="menu" style="margin-top:22px">${st.sb ? `<button data-act="signout"><span class="ico">${I.out}</span><span>Sign out</span></button>` : `<div class="mi"><span class="ico">${I.user}</span><span>Saved on this device<small>Sign-in isn't switched on yet, so your collection stays on this device.</small></span></div>`}</div>`;
}
function sheetCity(s) {
  const cur = st.prof && st.prof.city || '';
  return head('Your city', 'Accord uses the live weather here to suggest what to wear.') + `
  ${placePicker()}
  <button class="btn full" data-act="gps" style="margin-bottom:18px">${I.locate} Use where I am now</button>
  <label class="f"><span>Somewhere else</span><input class="in" data-citysearch placeholder="Type any city in the world" value="${esc(s.q || '')}" autocomplete="off"></label>
  <div id="cityRes">${cityRes(s)}</div>
  <p class="note" style="margin-top:14px">Place names: Countries States Cities Database (ODbL) and Wikipedia.</p>`;
}
const cityRes = s => (s.res || []).map((r, i) => `<button class="pairrow" data-cityres="${i}"><div class="txt"><b>${esc(r.name)}</b><span>${esc([r.admin1, r.country].filter(Boolean).join(', '))}</span></div></button>`).join('') + (s.busy ? '<span class="spin"></span>' : (s.q && s.q.length > 1 && s.res && !s.res.length ? '<p class="mute small">No city found.</p>' : ''));
function sheetRemove(s) { return head('Remove ' + esc(s.name) + '?', 'It will be taken out of your collection. You can add it again any time.') + `<div class="stack" style="margin-top:8px"><button class="btn p full" data-confirmremove="${esc(s.id)}">Remove</button><button class="btn full" data-act="close">Keep it</button></div>`; }
function sheetNewPass() { return head('Choose a new password') + `<form data-form="newpass"><label class="f"><span>New password</span><input class="in" name="pw" type="password" minlength="8" required autocomplete="new-password"></label><button class="btn p full">Save password</button></form>`; }

/* ---------- place picker: every country, every state or region, every district, city and town ---------- */
// Place lists: Countries States Cities Database (ODbL 1.0) and India's districts (Wikipedia, Nov 2026). Served from this app; nothing is sent anywhere.
const GEO = { world: null, c: {} };
const geoWorld = async () => GEO.world || (GEO.world = await getJSON('/geo/world.json', 15000));
const geoCountry = async cc => GEO.c[cc] || (GEO.c[cc] = await getJSON('/geo/c/' + cc + '.json', 20000).catch(() => ({})));
st.pick = st.pick || {};
const guessCC = () => { if (inIndia()) return 'IN'; const m = String(navigator.language || '').match(/-([A-Z]{2})\b/); return m ? m[1] : ''; };
const placePicker = () => `<div data-placepick><label class="f"><span>Country</span><select class="in" data-pcountry><option value="">Loading…</option></select></label>
  <label class="f"><span>State or region</span><select class="in" data-pstate disabled><option value="">Choose a country first</option></select></label>
  <label class="f"><span>District, city or town</span><select class="in" data-pcity disabled><option value="">Choose a state first</option></select></label></div>`;
const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
async function hydratePicker() {
  const root = $('[data-placepick]'); if (!root) return; const P = st.pick; const W = await geoWorld();
  if (!P.cc) P.cc = guessCC(); if (!W.some(c => c[0] === P.cc)) P.cc = '';
  root.querySelector('[data-pcountry]').innerHTML = opt('', 'Select…') + W.map(c => opt(c[0], c[1], c[0] === P.cc)).join('');
  await fillStates(root);
}
async function fillStates(root) {
  const P = st.pick, W = await geoWorld(), C = W.find(c => c[0] === P.cc), sel = root.querySelector('[data-pstate]'), cs = root.querySelector('[data-pcity]');
  cs.disabled = true; cs.innerHTML = opt('', 'Choose a state first');
  if (!C) { sel.disabled = true; sel.innerHTML = opt('', 'Choose a country first'); return; }
  sel.disabled = false; sel.innerHTML = opt('', 'Select…') + (C[4].length ? C[4] : [[C[1], C[2], C[3]]]).map(s => opt(s[0], s[0], s[0] === P.state)).join('');
  if (P.state) await fillCities(root);
}
async function fillCities(root) {
  const P = st.pick, cs = root.querySelector('[data-pcity]'); cs.disabled = true; cs.innerHTML = opt('', 'Loading…');
  const D = (await geoCountry(P.cc))[P.state] || {}; P.list = { d: D.d || [], c: D.c || [] };
  const parts = [];
  if (P.list.d.length) parts.push(`<optgroup label="Districts">${P.list.d.map((n, i) => opt('d' + i, n)).join('')}</optgroup>`);
  if (P.list.c.length) parts.push(`<optgroup label="${P.list.d.length ? 'Cities and towns' : 'Cities, towns and districts'}">${P.list.c.map((x, i) => opt('c' + i, x[0])).join('')}</optgroup>`);
  if (!parts.length) parts.push(opt('s', 'All of ' + P.state));
  cs.innerHTML = opt('', 'Select…') + parts.join(''); cs.disabled = false;
}
// The chosen place, with its map position (districts are looked up by name within their state).
async function pickedPlace(v) {
  const P = st.pick, W = await geoWorld(), C = W.find(c => c[0] === P.cc) || [], S = (C[4] || []).find(s => s[0] === P.state) || [P.state, C[2], C[3]];
  let name, lat, lon;
  if (v[0] === 'c') [name, lat, lon] = P.list.c[+v.slice(1)];
  else if (v[0] === 'd') { name = P.list.d[+v.slice(1)]; const rs = await geocode(name.replace(/\s*\(.*\)/, ''), P.cc).catch(() => []); const r = rs.find(x => (x.admin1 || '').toLowerCase() === P.state.toLowerCase()) || rs.find(x => (x.admin1 || '').toLowerCase().includes(P.state.toLowerCase().split(' ')[0])); lat = r ? r.latitude : S[1]; lon = r ? r.longitude : S[2]; }
  else { name = P.state; lat = S[1]; lon = S[2]; }
  return { city: name === P.state ? name + ', ' + (C[1] || '') : name + ', ' + P.state, lat, lon };
}

/* ---------- city & location ---------- */
async function geocode(name, country) {
  const u = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=6&language=en&format=json${country ? '&countryCode=' + country : ''}`;
  const j = await getJSON(u, 6000); return j.results || [];
}
async function setCity(city, lat, lon, quiet) { await saveProfile({ city, lat: +(+lat).toFixed(3), lon: +(+lon).toFixed(3) }); if (!quiet) toast('City set to ' + city.split(',')[0]); shell(); render(); loadWeather(true); }
async function locateCity(v) { const [c, stt] = String(v || '').split(', '); const rs = await geocode(c); return rs.find(x => (x.admin1 || '').toLowerCase().includes((stt || '').split(' ')[0].toLowerCase())) || rs[0] || null; }
// Live location: on = the city and weather follow where you are (asks the phone once); off = the city you pick.
let gpsWatch = null, gpsLast = null;
const kmBetween = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
function where(opts) { return new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('Location isn\'t available on this device.')); navigator.geolocation.getCurrentPosition(res, e => rej(new Error(e && e.code === 1 ? 'Location permission was not given. Allow location for Accord in your phone\'s settings, or pick your city.' : 'Couldn\'t get your location right now. Try again outdoors, or pick your city.')), opts || { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60000 }); }); }
async function placeFrom(lat, lon) {
  let name = 'Current location';
  try { const j = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`, 5000); name = [j.city || j.locality, j.principalSubdivision].filter(Boolean).join(', ') || name; } catch (e) {}
  return name;
}
async function gpsFix(pos, quiet) {
  const p = { lat: pos.coords.latitude, lon: pos.coords.longitude };
  if (gpsLast && kmBetween(gpsLast, p) < 3) return; // only when you've moved a few km
  gpsLast = p; const name = await placeFrom(p.lat, p.lon);
  if (!(st.prof && st.prof.gps)) return;
  await setCity(name, p.lat, p.lon, quiet);
}
function gpsFollow() {
  if (gpsWatch != null || !navigator.geolocation) return;
  gpsWatch = navigator.geolocation.watchPosition(pos => guard(() => gpsFix(pos, true)), () => {}, { enableHighAccuracy: false, maximumAge: 5 * 60000, timeout: 60000 });
}
function gpsStop() { if (gpsWatch != null && navigator.geolocation) navigator.geolocation.clearWatch(gpsWatch); gpsWatch = null; gpsLast = null; }
async function liveOn() {
  st.gpsBusy = true; themeBtn();
  try {
    const pos = await where({ enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
    await saveProfile({ gps: true }); gpsLast = null;
    await gpsFix(pos, true); toast('Live location on: ' + ((st.prof.city || '').split(',')[0] || 'your location')); gpsFollow();
  } catch (e) { await saveProfile({ gps: false }); gpsStop(); toast(errMsg(e)); }
  finally { st.gpsBusy = false; themeBtn(); }
}
async function liveOff(msg = true) { gpsStop(); await saveProfile({ gps: false }); themeBtn(); if (msg) toast('Live location off. Using ' + ((st.prof && st.prof.city || 'your city').split(',')[0]) + '.'); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st.prof && st.prof.gps) guard(async () => { const pos = await where().catch(() => null); if (pos) await gpsFix(pos, true); gpsFollow(); }); });
async function useGps() {
  const pos = await new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('Location isn\'t available on this device.')); navigator.geolocation.getCurrentPosition(res, () => rej(new Error('Location permission was not given. Choose your city from the list instead.')), { timeout: 10000, maximumAge: 6e5 }); });
  const { latitude: lat, longitude: lon } = pos.coords; let name = 'Current location';
  try { const j = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`, 5000); name = [j.city || j.locality, j.principalSubdivision].filter(Boolean).join(', ') || name; } catch (e) {}
  await setCity(name, lat, lon);
}

/* ---------- scanning a bottle ---------- */
async function shrink(file, max = 1280) {
  const bmp = await (window.createImageBitmap ? createImageBitmap(file) : new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); }));
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height)); const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .86));
}
// Reads the words on a label (on the phone itself, nothing is uploaded for this part).
let readerP = null;
function warmReader() {
  if (PREVIEW || readerP) return readerP;
  readerP = import('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js')
    .then(T => (T.createWorker || T.default.createWorker)('eng'))
    .catch(e => { readerP = null; throw e; });
  return readerP;
}
const LABEL_SKIP = new Set('paris london milano roma extrait de du la le parfum perfume perfumes eau toilette cologne edp edt ml fl oz floz vaporisateur natural spray made in france italy uae dubai united arab emirates spain usa net vol and the by for'.split(' '));
const LABEL_BRANDS = () => [...new Set([...DB.map(p => p.brand), 'Rasasi Armaf Afnan Ajmal Montale Amouage Nishane Gucci Burberry Valentino Bvlgari Azzaro Hermes Kenzo Mugler Nautica Zara Swiss Arabian Ard Zaafaran Maison Alhambra'].join(' ').split(/\s+/).map(norm).filter(w => w.length >= 4))];
function labelWords(text) {
  const B = LABEL_BRANDS();
  const words = String(text || '').toUpperCase().replace(/[^A-Z0-9' ]+/g, ' ').split(/\s+/)
    .map(w => w.replace(/^'+|'+$/g, '').toLowerCase()).filter(w => w.length >= 3 && !/^\d+$/.test(w) && !LABEL_SKIP.has(w))
    .map(w => B.find(b => w !== b && w.includes(b)) || w); // "nmancera" -> "mancera"
  return [...new Set(words)].slice(0, 6);
}
const labelQuery = text => labelWords(text).join(' ');
const GENERIC = new Set('for women men and him her the eau de parfum toilette cologne'.split(' '));
function labelScore(h, flat) {
  const nb = norm(h.brand).split(' ').filter(x => x.length > 2), nn = norm(h.name).split(' ').filter(x => x.length > 1 && !GENERIC.has(x));
  const got = nn.filter(x => flat.includes(x)).length;
  return (nb.some(x => flat.includes(x)) ? 1 : 0) + got / Math.max(nn.length, 1) * 2 - (nn.length - got) * .3 + got * .2;
}
async function labelHits(blob) {
  const w = await Promise.race([warmReader(), nap(9000).then(() => { throw new Error('slow'); })]);
  const { data } = await Promise.race([w.recognize(blob), nap(9000).then(() => { throw new Error('slow'); })]);
  const flat = norm(data.text || '').replace(/ /g, ''); // "inten se" still counts as "intense"
  const W = labelWords(data.text); if (W.length < 2) return [];
  const rank = hits => hits.map(h => ({ ...h, via: 'label', ls: labelScore(h, flat) })).filter(h => h.ls >= 2).sort((a, b) => b.ls - a.ls);
  let best = rank(await osSearch(W.join(' ')).catch(() => []));
  if (!best.length && W.length > 2) {
    // a stray word from the label can spoil the search: try without the last, then without the first
    const more = await Promise.all([W.slice(0, -1), W.slice(1)].map(q => osSearch(q.join(' ')).catch(() => [])));
    best = rank(more.flat());
  }
  const seen = new Set(); return best.filter(h => !seen.has(h.id) && seen.add(h.id)).slice(0, 3);
}
// Reads the printed label with the AI reader on Accord's own server (brand, name, EDP/EDT/Elixir…, ml).
async function readLabelAI(blob) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(new URL('/api/label', location.href), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob, signal: ctl.signal });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('reader'), { code: j.error || r.status });
    return (j.bottles || []).filter(b => b.name);
  } finally { clearTimeout(t); }
}
const VARIANT = new Set('intense elixir extreme absolu absolute noir sport fraiche night blue black gold oud private reserve limited edition eau premiere vintage voile leau'.split(' '));
const CONC_RX = /\b(eau de parfum|eau de toilette|eau de cologne|extrait de parfum|eau fraiche|parfum|extrait|cologne|edp|edt|edc|spray|vaporisateur)\b/g;
const STOPW = new Set('for women men and him her the de du la le pour homme femme by'.split(' '));
const toks = s2 => norm(s2).replace(CONC_RX, ' ').split(' ').filter(x => (x.length > 1 || /\d/.test(x)) && !STOPW.has(x));
const CONC_Q = { edt: 'eau de toilette', edp: 'eau de parfum', edc: 'cologne', parfum: 'parfum', extrait: 'extrait de parfum', elixir: 'elixir', oil: 'oil', fraiche: 'eau fraiche' };
async function matchBottle(b) {
  const want = b.conc ? concKey({ conc: b.conc }) : null;
  const L = toks(b.name), B = norm(b.brand);
  const score = h => {
    const hb = norm(h.brand), hn = toks(h.name).filter(x => !(hb && hb.split(' ').includes(x)));
    const got = L.filter(x => hn.includes(x)).length;
    const extra = hn.filter(x => !L.includes(x) && !B.split(' ').includes(x));
    let v = got / Math.max(L.length, 1) * 3 - (L.length - got) * 1 - extra.length * .8 - extra.filter(x => VARIANT.has(x)).length * .6; // "Sauvage" is not "Sauvage Elixir"
    const sameBrand = !B || !hb || hb === B || hb.includes(B) || B.includes(hb) || hb.split(' ')[0] === B.split(' ')[0];
    v += B && hb && sameBrand ? 2 : sameBrand ? 0 : -3; // another house's perfume is never the one on your label
    const hk = concKey({ conc: h.conc, name: h.name });
    if (want && hk) v += hk === want ? 1.5 : -2; else if (!want && hk === 'edp') v += .3; // the strength must match the label; most bottles are EDP when it doesn't say
    return v;
  };
  const base = [b.brand, b.name].filter(Boolean).join(' ');
  const qs = [base, base + ' ' + (CONC_Q[want] || 'eau de parfum'), b.name].filter((q, i, a) => q.trim().length > 1 && a.indexOf(q) === i);
  const lists = await Promise.all(qs.slice(0, 2).map(q => osSearch(q).catch(() => [])));
  let hits = lists.flat(); if (!hits.length) hits = await osSearch(b.name).catch(() => []);
  const seen = new Set(); hits = hits.filter(h => !seen.has(h.id) && seen.add(h.id));
  // The perfume database sometimes lists the same perfume twice (same house, name and strength): show it once.
  const same = h => norm(h.brand) + '|' + osCore(h.name) + '|' + (concKey({ conc: h.conc, name: h.name }) || '');
  const once1 = new Set();
  const ranked = hits.map(h => ({ ...h, via: 'label', ls: score(h) })).sort((x, y) => y.ls - x.ls || !!y.img - !!x.img).filter(h => !once1.has(same(h)) && once1.add(same(h))).slice(0, 4);
  // Sure only when the name matches clearly and, if the label shows a strength, the match is that same strength.
  const topK = ranked[0] && concKey({ conc: ranked[0].conc, name: ranked[0].name });
  const topBrand = ranked[0] && norm(ranked[0].brand), LB = norm(b.brand);
  const brandOk = !LB || !topBrand || topBrand.includes(LB) || LB.includes(topBrand) || topBrand.split(' ')[0] === LB.split(' ')[0];
  const sure = ranked.length > 0 && ranked[0].ls >= 4 && (!ranked[1] || ranked[0].ls - ranked[1].ls >= .6) && !(want && topK && topK !== want) && brandOk;
  return { label: b, cands: ranked, pick: sure ? 0 : -1, conc: want };
}
async function scanOne(file) {
  const blob = await shrink(file);
  const ai = await readLabelAI(blob).catch(() => readLabelAI(blob)).catch(() => null); // one retry: the reader can be briefly busy
  if (ai && ai.length) {
    const found = (await Promise.all(ai.map(matchBottle))).filter(m => m.cands.length);
    if (found.length) return found;
  }
  // Fallbacks when the label can't be read: the words read on the phone, then the bottle's shape.
  const lab = await Promise.race([labelHits(blob), nap(11000).then(() => [])]).catch(() => []);
  let cands = lab;
  if (!cands.length) { const vis = await os('identify', {}, blob, 'image/jpeg').catch(() => null); cands = vis ? arrFrom(vis).map(c => hitFrom({ ...c, id: c.perfume_id || c.id })).filter(c => c.id && c.name).slice(0, 4) : []; }
  return cands.length ? [{ label: null, cands, pick: -1, conc: null }] : [];
}
async function scanFiles(files) {
  files = [...files].slice(0, 10);
  const s = { kind: 'scan', state: 'busy', n: files.length, done: 0 }; openSheet(s);
  try {
    const out = new Array(files.length); let next = 0;
    await Promise.all([0, 1].map(async () => { while (next < files.length) { const i = next++; out[i] = await scanOne(files[i]).catch(() => []); s.done++; if (st.sheet === s) renderSheet(); } }));
    if (st.sheet !== s) return; // closed while reading
    const found = out.flat(); const missed = out.filter(x => !x.length).length;
    if (!found.length) throw new Error(files.length > 1 ? 'We couldn\'t find these perfumes. Try clearer photos of the labels.' : 'We couldn\'t find this perfume. Try a clearer photo of the label.');
    openSheet({ kind: 'scan', found, missed });
  } catch (e) { openSheet({ kind: 'scan', state: 'err', msg: errMsg(e) }); }
}
const scanFile = f => scanFiles([f]);
async function addFound(f) {
  const h = f.cands[f.pick]; if (!h) return;
  const { p, ref } = hitP(h); const k = concKey(p) || f.conc; const custom = k ? { conc: CONC[k].label } : null; // the bottle you picked; the label's strength if the match doesn't list one
  if (ref.startsWith('db:')) await addItem({ src: 'db', pid: p.id, name: p.name, brand: p.brand, custom });
  else await addItem({ src: 'os', pid: p.osid, name: p.name, brand: p.brand, custom });
}

/* ---------- adding from a reference ---------- */
async function addRef(ref) {
  const R = resolveRef(ref); if (!R) return;
  const { p } = R; const pick = st.sheet && st.sheet.kind === 'perfume' && st.sheet.ref === ref && st.sheet.conc;
  const k = pick || concKey(p); const custom = k ? { conc: CONC[k].label } : null;
  if (ref.startsWith('db:')) await addItem({ src: 'db', pid: p.id, name: p.name, brand: p.brand, custom });
  else await addItem({ src: 'os', pid: p.osid, name: p.name, brand: p.brand, custom });
}
async function setItemConc(id, k) {
  const it = st.items.find(x => x.id === id); if (!it) return;
  const custom = { ...(it.custom || {}), conc: CONC[k].label };
  if (st.sb) { const { error } = await st.sb.from('collection').update({ custom }).eq('id', id); if (error) throw error; }
  it.custom = custom; if (!st.sb) LS.set('accord.items', st.items); cacheNow();
  toast('Strength set to ' + CONC[k].label); render(); renderSheet();
}

/* ---------- gate: sign in, sign up, onboarding ---------- */
function gateAuth(mode = 'in', msg = '') {
  const titles = { in: ['Welcome back', 'Sign in to your collection.'], up: ['Create your account', 'Your collection, notes and layering in one place.'], reset: ['Reset your password', 'We\'ll email you a link.'] };
  $('#app').innerHTML = `<div class="gate"><img class="logo" src="icons/icon-192.png" alt=""><h1>Accord</h1><p class="lead">${titles[mode][1]}</p>
  <form data-form="auth" data-mode="${mode}">${msg ? `<p class="err">${esc(msg)}</p>` : ''}
  <label class="f"><span>Email</span><input class="in" name="email" type="email" required autocomplete="email" inputmode="email"></label>
  ${mode !== 'reset' ? `<label class="f"><span>Password</span><input class="in" name="pw" type="password" minlength="8" required autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}"></label>` : ''}
  ${mode === 'up' ? '<p class="note">At least 8 characters.</p>' : ''}
  <button class="btn p full" type="submit">${mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}</button></form>
  <p class="switch">${mode === 'in' ? `New to Accord? <button data-auth="up">Create an account</button><br><button data-auth="reset" style="margin-top:10px">Forgot password?</button>` : `Already have an account? <button data-auth="in">Sign in</button>`}</p></div>`;
}
function gateOnboard(err = '') {
  const p = st.prof || {};
  $('#app').innerHTML = `<div class="gate"><p class="eyebrow">Welcome to Accord</p><h1 style="font-size:44px;margin:6px 0 8px">Tell us about you</h1><p class="lead" style="margin-bottom:22px">So suggestions fit you and your weather.</p>
  <form data-form="onboard">${err ? `<p class="err">${esc(err)}</p>` : ''}${profileFields(p)}
  ${placePicker()}<input type="hidden" name="city" value=""><input type="hidden" name="lat" value=""><input type="hidden" name="lon" value="">
  <p class="note">You can change it any time from the top of the app, or use your current location.</p>
  <button class="btn p full" type="submit">Continue</button></form>
  <button class="linkbtn restorelink" data-act="restore">Used Accord before? Restore from a backup file</button></div>`;
  hydratePicker().catch(() => {});
}

/* ---------- events ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-open],[data-item]'); if (!b || PREVIEW) return;
  let p = null;
  if (b.dataset.item) { const it = st.items.find(x => x.id === b.dataset.item); p = it && pOfItem(it); }
  else { const R = resolveRef(b.dataset.open); p = R && R.p; }
  const id = p && (p.osid || OSID[p.id]); if (id) loadRec(id);
}, { passive: true });
document.addEventListener('click', e => guard(async () => {
  const t = e.target.closest('button,[data-backdrop]'); if (!t) return;
  if (t.matches('[data-backdrop]')) { if (e.target === t) closeSheet(); return; }
  const d = t.dataset;
  if (t.form && (t.type === 'submit')) { e.preventDefault(); if (t.form.reportValidity()) handleForm(t.form); return; }
  if (d.tab) return go(d.tab);
  if (d.auth) return gateAuth(d.auth);
  if (d.seg === undefined && t.parentElement && t.parentElement.dataset.seg) { t.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
  if (d.item) return openSheet({ kind: 'perfume', ref: 'item:' + d.item });
  if (d.open) return openSheet({ kind: 'perfume', ref: d.open });
  if (d.add) { t.disabled = true; await addRef(d.add); return; }
  if (d.occ) { st.occ = d.occ; LS.set('accord.occ', st.occ); return render(); }
  if (d.place) { st.place = d.place; LS.set('accord.place', st.place); return render(); }
  if (d.tripplace) { const s2 = st.sheet, r = s2.res[+d.tripplace]; s2.place = { name: r.name, sub: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }; return runTrip(); }
  if (d.conc && st.sheet && st.sheet.kind === 'perfume') { const R = resolveRef(st.sheet.ref); if (R && R.it) return setItemConc(R.it.id, d.conc); st.sheet.conc = d.conc; return renderSheet(); }
  if (d.hours) return openSheet({ kind: 'hours', id: d.hours, back: st.sheet });
  if (d.scanminus !== undefined && st.sheet && st.sheet.found) { const f = st.sheet.found[+d.scanminus]; f.pick = -1; f.dropped = true; return renderSheet(); }
  if (d.scanpick && st.sheet && st.sheet.found) { const [i, j] = d.scanpick.split('|').map(Number); const f = st.sheet.found[i]; f.pick = j; f.dropped = false; return renderSheet(); }
  if (d.remove) { const it = st.items.find(x => x.id === d.remove); return openSheet({ kind: 'remove', id: d.remove, name: it ? it.name : 'this perfume', back: st.sheet }); }
  if (d.confirmremove) { closeSheet(); return removeItem(d.confirmremove); }
  if (d.fam) { st.fam = d.fam; return renderResults(); }
  if (d.aud) { await saveProfile({ suggest: d.aud }); return renderResults(); }
  if (d.fav) { t.classList.toggle('on'); return toggleFav(d.fav); }
  if (d.wish) { t.classList.toggle('on'); return toggleWish(d.wish); }
  if (d.colview) { st.colView = d.colview; return render(); }
  if (d.slot) return openSheet({ kind: 'pick', slot: +d.slot });
  if (d.unslot !== undefined) { st.layer[+d.unslot] = null; return render(); }
  if (d.pickref) { const i = d.pickref.indexOf('|'); st.layer[+d.pickref.slice(0, i)] = { ref: d.pickref.slice(i + 1) }; closeSheet(); return render(); }
  if (d.gap) return openSheet({ kind: 'gap', key: d.gap });
  if (d.act === 'gapall') { st.gapAll = !st.gapAll; return renderResults(); }
  if (d.pickslot) { const [i, id] = d.pickslot.split('|'); st.layer[+i] = { id }; closeSheet(); return render(); }
  if (d.pair) { const [a, b] = d.pair.split('|'); st.layer = [{ id: a }, { id: b }]; closeSheet(); return go('layer'); }
  if (d.cityres) { const r = st.sheet.res[+d.cityres]; closeSheet(); if (st.prof && st.prof.gps) await liveOff(false); return setCity([r.name, r.admin1 || r.country].filter(Boolean).join(', '), r.latitude, r.longitude); }
  switch (d.act) {
    case 'close': return closeSheet();
    case 'add': case 'add-search': closeSheet(); st.focusQ = true; return go('discover');
    case 'manual': return openSheet({ kind: 'manual' });
    case 'scan': warmReader(); return openSheet({ kind: 'scanpick' });
    case 'trip': return openSheet({ kind: 'trip', q: '', days: 3, start: ymd(new Date()) });
    case 'tripchange': st.sheet.place = null; st.sheet.plan = null; st.sheet.fc = null; return renderSheet();
    case 'cam': warmReader(); return $('#camFile').click();
    case 'pick': warmReader(); return $('#picFile').click();
    case 'backup': return backupFile();
    case 'restore': return $('#backupFile').click();
    case 'addfound': {
      t.disabled = true; const s2 = st.sheet; let n = 0;
      for (const f of s2.found) if (f.pick >= 0) { const before = st.items.length; await addFound(f); if (st.items.length > before) n++; }
      closeSheet(); render(); return toast(n ? `${n} perfume${n > 1 ? 's' : ''} added to your collection` : 'Already in your collection');
    }
    case 'brandmore': { const b = BRAND_FIND.get(norm(expandQ(st.q))); if (!b) return; await loadBrand(b, true); return renderResults(); }
    case 'profile': return openSheet({ kind: 'profile' });
    case 'city': openSheet({ kind: 'city' }); return hydratePicker();
    case 'gps': t.disabled = true; closeSheet(); return liveOn();
    case 'retry': OS_SEARCH.delete(norm(expandQ(st.q))); wState = {}; return onSearch(st.q);
    case 'theme': await saveProfile({ theme: (st.prof && st.prof.theme) === 'light' ? 'dark' : 'light' }); return themeBtn();
    case 'livegps': if (st.gpsBusy) return; return st.prof && st.prof.gps ? liveOff() : liveOn();
    case 'clearhours': return setItemHours(st.sheet.id, 0);
    case 'signout': closeSheet(); LS.set('accord.cache', null); await st.sb.auth.signOut(); return;
  }
}));
document.addEventListener('input', e => {
  if (e.target.id === 'q') return onSearch(e.target.value);
  if (e.target.matches('[data-tripsearch]')) {
    const s2 = st.sheet, q = e.target.value.trim(); s2.q = q; s2.res = null; s2.busyQ = q.length > 1; { const r = $('#tripRes'); if (r) r.innerHTML = tripRes(s2); } clearTimeout(st.tripT);
    st.tripT = setTimeout(() => guard(async () => { if (q.length < 2) return; s2.busyQ = true; s2.res = await tripSearch(q); s2.busyQ = false; const r = $('#tripRes'); if (r && st.sheet === s2) r.innerHTML = tripRes(s2); }), 400);
    return;
  }
  if (e.target.matches('[data-picksearch]')) {
    const s2 = st.sheet, q = e.target.value; s2.q = q; const put = () => { const r = $('#pickRes'); if (r && st.sheet === s2) { r.innerHTML = pickRes(s2); watchImgs(r); } }; put(); clearTimeout(st.pickT);
    const k = norm(expandQ(q)); if (k.length < 2 || OS_SEARCH.has(k)) return;
    st.pickT = setTimeout(() => osSearch(expandQ(q)).catch(() => { s2.err = k; }).finally(put), 450);
    return;
  }
  if (e.target.matches('[data-citysearch]')) {
    const q = e.target.value.trim(); st.sheet.q = q; clearTimeout(st.cityT);
    st.cityT = setTimeout(() => guard(async () => { if (q.length < 2) return; st.sheet.busy = true; st.sheet.res = await geocode(q); st.sheet.busy = false; const res = $('#cityRes'); if (res && st.sheet) res.innerHTML = cityRes(st.sheet); }), 400);
  }
});
document.addEventListener('change', e => guard(async () => {
  if (e.target.matches('[data-tripdate]') && st.sheet) { st.sheet.start = e.target.value || ymd(new Date()); return runTrip(); }
  if (e.target.matches('[data-tripdays]') && st.sheet) { st.sheet.days = +e.target.value; return runTrip(); }
  if (e.target.id === 'backupFile') {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const n = await restoreBackup(f); closeSheet();
    toast(n ? `Restored ${n} perfume${n === 1 ? '' : 's'}` : 'Everything in that backup is already here');
    if (!st.prof || !st.prof.gender || !st.prof.age) return gateOnboard(); return start();
  }
  if (e.target.id === 'camFile' || e.target.id === 'picFile') { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) await scanFiles(fs); }
  if (e.target.matches('[data-pcountry]')) { st.pick = { cc: e.target.value }; return fillStates(e.target.closest('[data-placepick]')); }
  if (e.target.matches('[data-pstate]')) { st.pick.state = e.target.value; return st.pick.state && fillCities(e.target.closest('[data-placepick]')); }
  if (e.target.matches('[data-pcity]') && e.target.value) {
    const pl = await pickedPlace(e.target.value); const f = e.target.closest('form');
    if (f && f.dataset.form === 'onboard') { f.elements.city.value = pl.city; f.elements.lat.value = pl.lat == null ? '' : pl.lat; f.elements.lon.value = pl.lon == null ? '' : pl.lon; return; }
    closeSheet(); if (st.prof && st.prof.gps) await liveOff(false);
    if (pl.lat == null) throw new Error('Couldn\'t find the weather for ' + pl.city.split(',')[0] + '.');
    return setCity(pl.city, pl.lat, pl.lon);
  }
  if (e.target.matches('[data-cityselect]') && e.target.value) { const v = e.target.value; closeSheet(); if (st.prof && st.prof.gps) await liveOff(false); await saveProfile({ city: v }); shell(); render(); const r = await locateCity(v); if (!r) throw new Error('Couldn\'t find the weather for ' + v.split(',')[0] + '.'); await setCity(v, r.latitude, r.longitude); }
}));
document.addEventListener('submit', e => { e.preventDefault(); handleForm(e.target); });
function handleForm(f) {
  if (f.dataset.busy) return; const fd = Object.fromEntries(new FormData(f)); const segv = n => { const b = f.querySelector(`[data-seg="${n}"] [aria-pressed="true"]`); return b ? b.dataset.v : null; };
  const btn = f.querySelector('[type=submit],button:not([type])'); if (btn) btn.disabled = true; f.dataset.busy = '1';
  guard(async () => {
    try {
      const kind = f.dataset.form;
      if (kind === 'auth') {
        const mode = f.dataset.mode;
        if (mode === 'in') { const { error } = await st.sb.auth.signInWithPassword({ email: fd.email, password: fd.pw }); if (error) return gateAuth('in', error.message); }
        else if (mode === 'up') { const { data, error } = await st.sb.auth.signUp({ email: fd.email, password: fd.pw, options: { emailRedirectTo: location.origin + location.pathname } }); if (error) return gateAuth('up', error.message); if (!data.session) return gateAuth('in', 'Check your email and tap the confirmation link, then sign in here.'); }
        else { const { error } = await st.sb.auth.resetPasswordForEmail(fd.email, { redirectTo: location.origin + location.pathname }); return gateAuth('in', error ? error.message : 'If that email has an account, a reset link is on its way.'); }
        return;
      }
      if (kind === 'onboard' || kind === 'profile') {
        const g = segv('gender'); const age = parseInt(fd.age, 10);
        if (!g) { if (kind === 'onboard') return gateOnboard('Choose an option for “I am”.'); throw new Error('Choose an option for “I am”.'); }
        if (!(age >= 13 && age <= 110)) throw new Error('Enter an age between 13 and 110.');
        const patch = { name: (fd.name || '').trim(), gender: g, age, age_year: YEAR };
        if (kind === 'profile') { patch.suggest = audSel(); patch.theme = (st.prof && st.prof.theme) === 'light' ? 'light' : 'dark'; await saveProfile(patch); closeSheet(); shell(); render(); return toast('Profile saved'); }
        patch.suggest = 'a'; patch.theme = 'dark';
        if (!fd.city) return gateOnboard('Choose your country, state and city.');
        patch.city = fd.city; patch.lat = fd.lat === '' ? null : +(+fd.lat).toFixed(3); patch.lon = fd.lon === '' ? null : +(+fd.lon).toFixed(3);
        await saveProfile(patch); start();
        if (patch.lat == null) locateCity(fd.city).then(r => r && setCity(fd.city, r.latitude, r.longitude, true)).catch(() => {}); else loadWeather(true);
        return;
      }
      if (kind === 'manual') {
        const sp = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 15);
        const custom = { conc: fd.conc, top: sp(fd.top), heart: sp(fd.heart), base: sp(fd.base) };
        if (!custom.top.length && !custom.heart.length && !custom.base.length) throw new Error('Add at least a few notes so Accord can match and layer it.');
        await addItem({ src: 'custom', name: fd.name.trim(), brand: (fd.brand || '').trim(), custom }); return closeSheet();
      }
      if (kind === 'hours') { const h = Math.round(parseFloat(fd.hours) * 2) / 2; if (!(h >= .5 && h <= 48)) throw new Error('Enter the hours, from 0.5 to 48.'); await setItemHours(f.dataset.id, h); return toast('Saved. Accord will use this for layering.'); }
      if (kind === 'newpass') { const { error } = await st.sb.auth.updateUser({ password: fd.pw }); if (error) throw error; closeSheet(); return toast('Password updated'); }
    } finally { delete f.dataset.busy; if (btn && btn.isConnected) btn.disabled = false; }
  });
}
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.some(x => x[0] === t) && t !== st.tab) { st.tab = t; render(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && st.sheet) closeSheet(); });

/* ---------- start ---------- */
async function start() {
  try { await migrate(); await recoverIfLost(); } catch (e) { console.warn(e); }
  try { await loadData(); } catch (e) { console.error(e); toast('Couldn\'t load your collection. Check your connection.'); }
  applyTheme();
  if (st.sb && !st.user) return gateAuth('in', st.sbDown ? 'Sign-in is unavailable right now.' : '');
  // First sign-in on a phone that already has Accord data: copy it into the account (the copy on the phone stays too).
  if (st.sb && st.user && LS.get('accord.movedTo', null) !== st.user.id) {
    const local = rawSnap();
    if (local.profile || local.items.length || local.favs.length || local.wish.length) {
      try { await restoreData(local); LS.set('accord.movedTo', st.user.id); if (local.items.length) toast('Your collection from this phone is now in your account'); } catch (e) { console.warn('moving data to account', e); }
    } else LS.set('accord.movedTo', st.user.id);
  }
  if (!st.prof || !st.prof.gender || !st.prof.age) return gateOnboard();
  // Sign-up used to set the perfume filter from gender; show everything unless the person chooses otherwise.
  if (!LS.get('accord.neutral1', false)) { LS.set('accord.neutral1', true); if (st.prof.suggest && st.prof.suggest !== 'a') saveProfile({ suggest: 'a' }).catch(() => {}); }
  if (PREVIEW && !st.items.length && !LS.get('accord.seeded', false) && CFG.previewItems) { st.items = CFG.previewItems.filter(id => BYID[id]).map(id => ({ id: 'l' + id, pid: id, src: 'db', name: BYID[id].name, brand: BYID[id].brand })); LS.set('accord.items', st.items); LS.set('accord.seeded', true); }
  const t = location.hash.slice(1); if (TABS.some(x => x[0] === t)) st.tab = t;
  shell(); render(); loadWeather(); keepStorage(); saveSafe();
  if (st.recovered) { st.recovered = false; toast('Your collection was restored from the copy on this phone'); }
  if (st.prof.gps) guard(async () => { const pos = await where().catch(() => null); if (pos) await gpsFix(pos, true); gpsFollow(); });
}
(async () => {
  applyTheme();
  if (CFG.previewImages) Object.entries(CFG.previewImages).forEach(([id, u]) => IMG.set(id, u));
  // Open instantly from the copy saved on this device, then refresh in the background.
  const cached = CFG.supabaseUrl ? LS.get('accord.cache', null) : null;
  if (cached && cached.prof && cached.prof.age && cached.prof.gender) {
    st.prof = cached.prof; st.items = cached.items || []; st.favs = cached.favs || []; st.wish = cached.wish || []; applyTheme();
    const t = location.hash.slice(1); if (TABS.some(x => x[0] === t)) st.tab = t;
    shell(); render(); loadWeather();
  }
  await initBackend();
  await start();
  setInterval(() => loadWeather(), 30 * 60e3);
  if (!PREVIEW && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();


