// Firestore jaisa chhota client: data Cloudflare D1 se, login Firebase Auth se.
import { getApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";

export class Timestamp {
  constructor(ms) { this.ms = ms; this.seconds = Math.floor(ms / 1000); this.nanoseconds = (ms % 1000) * 1e6; }
  static now() { return new Timestamp(Date.now()); }
  static fromMillis(ms) { return new Timestamp(ms); }
  static fromDate(d) { return new Timestamp(d.getTime()); }
  toMillis() { return this.ms; }
  toDate() { return new Date(this.ms); }
  toJSON() { return { __ts: this.ms }; }
}
const enc = v => v instanceof Date ? { __ts: v.getTime() } : v instanceof Timestamp ? v.toJSON()
  : Array.isArray(v) ? v.map(enc) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(e => e[1] !== undefined).map(([k, x]) => [k, enc(x)])) : v;
const dec = v => v?.__ts !== undefined ? new Timestamp(v.__ts) : Array.isArray(v) ? v.map(dec)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])) : v;

async function token() {
  const auth = getAuth(getApp());
  await auth.authStateReady();
  return auth.currentUser ? auth.currentUser.getIdToken() : "";
}
async function api(body) {
  const res = await fetch("/api/db", { method: "POST", keepalive: body.op === "commit" && JSON.stringify(body).length < 20000, headers: { Authorization: "Bearer " + await token() }, body: JSON.stringify(body) });
  const out = await res.json();
  if (!res.ok) throw Object.assign(new Error(out.error), { code: res.status === 403 ? "permission-denied" : res.status === 409 ? "aborted" : "unavailable" });
  return out;
}

export const getFirestore = () => ({ path: "" });
export const initializeFirestore = getFirestore;
export const persistentLocalCache = () => ({});
export const persistentMultipleTabManager = () => ({});
const ref = path => ({ path, id: path.split("/").pop() });
const join = (base, parts) => [base.path, ...parts].filter(Boolean).join("/");
export const collection = (base, ...p) => ref(join(base, p));
export const doc = (base, ...p) => ref(join(base, p.length ? p : [crypto.randomUUID().replace(/-/g, "")]));
export const where = (...w) => ({ where: w });
export const orderBy = (f, d = "asc") => ({ orderBy: [f, d] });
export const limit = n => ({ limit: n });
export const startAfter = v => ({ after: v });
export const query = (base, ...parts) => {
  const q = { path: base.path, where: [...(base.where || [])], orderBy: base.orderBy, limit: base.limit, after: base.after };
  for (const p of parts) p.where ? q.where.push(p.where) : Object.assign(q, p);
  return q;
};
export const serverTimestamp = () => ({ __t: "ts" });
export const increment = n => ({ __t: "inc", n });
export const deleteField = () => ({ __t: "del" });
export const arrayUnion = (...v) => ({ __t: "union", v: v.map(enc) });
export const arrayRemove = (...v) => ({ __t: "remove", v: v.map(enc) });

const isDoc = r => r.path.split("/").length % 2 === 0;
const meta = { fromCache: false, hasPendingWrites: false };
const snap = (path, data, ver) => ({ ...ref(path), ref: ref(path), ver, metadata: meta, exists: () => !!data, data: () => data ? dec(data) : undefined });
const list = docs => {
  const all = docs.map(d => snap(d.path, d.data, d.ver));
  return { docs: all, size: all.length, empty: !all.length, metadata: meta, forEach: f => all.forEach(f) };
};
// device cache (IndexedDB): data phone me rehta hai, server se sirf badlav aata hai
const uid = () => { try { return getAuth(getApp()).currentUser?.uid || ""; } catch { return ""; } };
const idb = new Promise(res => { try { const o = indexedDB.open("nyfs2", 1); o.onupgradeneeded = () => o.result.createObjectStore("kv"); o.onsuccess = () => res(o.result); o.onerror = () => res(null); } catch { res(null); } });
const store = async (mode, fn) => { const db = await idb; if (!db) return; return new Promise(res => { try { const q = fn(db.transaction("kv", mode).objectStore("kv")); q.onsuccess = () => res(q.result); q.onerror = () => res(); } catch { res(); } }); };
const cget = k => uid() ? store("readonly", o => o.get(uid() + ":" + k)) : Promise.resolve();
const cset = (k, v) => uid() && store("readwrite", o => o.put(v, uid() + ":" + k));
try { Object.keys(localStorage).filter(k => k.startsWith("nyfs1:")).forEach(k => localStorage.removeItem(k)); } catch {}
const qkey = q => JSON.stringify([q.path, enc(q.where), q.orderBy, q.limit, enc(q.after)]);
const once = new Map(); // ek baar wali queries, 2 minute
const get = async path => { const x = await api({ op: "get", path }); cset("d:" + path, { ...x, time: Date.now() }); return x; };
const ask = q => { let after = q.after; if (after?.data && q.orderBy) after = after.data()[q.orderBy[0]]; return api({ op: "query", parent: q.path, where: enc(q.where), orderBy: q.orderBy, limit: q.limit, after: enc(after) }); };

export async function getDoc(r, fresh) {
  const c = await cget("d:" + r.path);
  // doosron ki profile har reload pe dobara nahi
  if (!fresh && c?.data && r.path.startsWith("users/") && r.id !== uid() && Date.now() - c.time < 600000) return snap(r.path, c.data, c.ver);
  try { const x = await get(r.path); return snap(r.path, x.data, x.ver); }
  catch (e) { if (c && !fresh) return snap(r.path, c.data, c.ver); throw e; }
}
export async function getDocs(q, fresh) {
  const k = uid() + qkey({ ...q, after: q.after?.data ? q.after.id : q.after }), c = once.get(k);
  if (!fresh && c && Date.now() - c.time < 120000) return list(c.docs);
  try {
    const { docs } = await ask(q);
    if (docs.length) once.set(k, { docs, time: Date.now(), path: q.path });
    return list(docs);
  } catch (e) { if (c) return list(c.docs); throw e; }
}
export async function getCountFromServer(q) {
  const { size } = await getDocs(q);
  return { data: () => ({ count: size }) };
}

async function commit(writes, reads) {
  for (let i = 0; ; i++) {
    try { await api({ op: "commit", writes, reads }); break; }
    catch (e) { if (e.code !== "aborted" || reads || i > 4) throw e; }
  }
  const paths = writes.flatMap(w => [w.path, w.path.slice(0, w.path.lastIndexOf("/"))]);
  for (const [k, c] of once) if (paths.includes(c.path)) once.delete(k);
  for (const w of writes) await store("readwrite", o => o.delete(uid() + ":d:" + w.path));
  refresh(writes.map(w => w.path));
  if (writes.some(w => w.path.startsWith("groups/"))) subscribe(); // group join ke turant baad live chalu
}
const W = {
  set: (r, data, o) => ({ type: "set", path: r.path, data: enc(data), merge: !!(o?.merge || o?.mergeFields) }),
  update: (r, data) => ({ type: "update", path: r.path, data: enc(data) }),
  delete: r => ({ type: "delete", path: r.path })
};
export const setDoc = (r, d, o) => commit([W.set(r, d, o)]);
export const updateDoc = (r, d) => commit([W.update(r, d)]);
export const deleteDoc = r => commit([W.delete(r)]);
export async function addDoc(c, d) { const r = doc(c); await setDoc(r, d); return r; }
const collector = writes => {
  const t = {};
  for (const k in W) t[k] = (...a) => (writes.push(W[k](...a)), t);
  return t;
};
export function writeBatch() {
  const writes = [];
  return Object.assign(collector(writes), { commit: () => commit(writes) });
}
export async function runTransaction(_, fn) {
  for (let i = 0; ; i++) {
    const writes = [], reads = [], t = collector(writes);
    t.get = async r => { const s = await getDoc(r, true); reads.push({ path: r.path, ver: s.ver }); return s; };
    const result = await fn(t);
    try { await commit(writes, reads); return result; }
    catch (e) { if (e.code !== "aborted" || i > 4) throw e; }
  }
}

const listeners = new Set();
let ws, timer, soon, heard = 0;
const parentOf = p => p.slice(0, p.lastIndexOf("/"));
const targetOf = r => { const mine = r.where?.find(w => w[1] === "array-contains"); return mine ? r.path + "#" + mine[2] : r.path; };
function refresh(paths) {
  for (const l of listeners) {
    const hit = paths.filter(p => p === l.r.path || parentOf(p) === l.r.path);
    if (hit.length) l.run(hit);
  }
}
// har target kis time tak synced hai
function wanted() {
  const m = new Map();
  for (const l of listeners) if (l.at != null) m.set(l.target, Math.min(l.at, m.get(l.target) ?? Infinity));
  return [...m];
}
const targets = () => [...new Set([...listeners].map(l => l.target))];
function receive({ seq, hits = {}, deny = [], done = {} }) {
  let again = false;
  for (const l of listeners) {
    if (deny.includes(l.target)) { if (!l.denied) l.denied = again = true; continue; }
    // time tabhi aage badhao jab is jawab ne iska pura hissa check kiya ho
    const covered = seq && l.at != null && l.at >= done[l.target];
    const h = hits[l.target];
    if (covered) l.at = Math.max(l.at, seq);
    if (!(l.target in hits)) continue;
    if (!h) { l.run(); continue; }
    const news = h.filter(([p, t]) => !(l.seen.get(p) >= t));
    news.forEach(([p, t]) => l.seen.set(p, t));
    if (news.length) l.run(news.map(x => x[0]));
  }
  if (again) subscribe();
}
function subscribe() {
  clearTimeout(soon);
  soon = setTimeout(async () => {
    const t = await token();
    if (ws?.readyState === 1) ws.send(JSON.stringify({ token: t, targets: targets(), want: wanted() }));
  }, 30);
}
function connect() {
  if (ws && ws.readyState < 2) return subscribe();
  const s = ws = new WebSocket(location.origin.replace(/^http/, "ws") + "/api/live");
  heard = Date.now();
  s.onopen = subscribe;
  s.onmessage = e => { if (s !== ws) return; heard = Date.now(); receive(JSON.parse(e.data)); };
  s.onclose = () => { if (s !== ws) return; clearTimeout(timer); if (listeners.size) timer = setTimeout(connect, 1000); };
}
// phone me socket chupchaap mar jata hai: purana phenko, naya banao
function reconnect() { const old = ws; ws = null; try { old?.close(); } catch {} if (listeners.size) connect(); }
// 3 sec safety check: sirf hub se poochta hai, D1 read zero
setInterval(async () => {
  if (document.hidden || !listeners.size) return;
  if (ws?.readyState === 1 && Date.now() - heard < 8000) return ws.send(JSON.stringify({ want: wanted() }));
  if (!ws || ws.readyState !== 0 || Date.now() - heard > 8000) reconnect();
  try { receive(await api({ op: "sync", targets: targets(), want: wanted() })); } catch {}
}, 3000);
const save = l => l.raw && l.at != null && !l.pending.size && cset(l.key, { docs: l.raw, at: l.at, full: l.full });
document.addEventListener("visibilitychange", () => { if (document.hidden) listeners.forEach(save); else reconnect(); });
window.addEventListener("online", reconnect);

function matches(q, d) {
  return (q.where || []).every(([f, op, v]) => {
    const x = f.split(".").reduce((o, k) => o?.[k], d), y = v?.ms ?? v;
    const a = x?.__ts ?? x;
    return op === "array-contains" ? !!x?.includes(y) : op === "==" ? a === y : op === ">=" ? a >= y : a <= y;
  });
}
// sirf badle hue docs mangao; null = poori list chahiye
async function delta(q, rows, paths) {
  if (paths.length > 20) return null;
  const map = new Map(rows.map(d => [d.path, d])), max = q.limit || 500;
  let removed = false;
  await Promise.all(paths.map(async p => {
    let x;
    try { x = await get(p); } catch (e) { if (e.code !== "permission-denied") throw e; }
    if (x?.data && matches(q, x.data)) map.set(p, { path: p, data: x.data, ver: x.ver });
    else if (map.delete(p)) removed = true;
  }));
  if (removed && rows.length >= max) return null;
  const all = [...map.values()];
  if (q.orderBy) {
    const [f, dir] = q.orderBy, val = d => d.data[f]?.__ts ?? d.data[f];
    all.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * (dir === "desc" ? -1 : 1));
  }
  return all.slice(0, max);
}
export function onSnapshot(r, ...args) {
  const [next, error] = args.filter(a => typeof a === "function");
  const one = isDoc(r);
  let busy = true, all = false, last, prev = new Map();
  const emit = rows => {
    const s = one ? snap(r.path, rows[0].data, rows[0].ver) : list(rows);
    const sig = JSON.stringify(rows.map(d => [d.path, d.ver]));
    if (sig === last || !listeners.has(l)) return false;
    last = sig;
    if (!one) {
      const now = new Map(s.docs.map((d, i) => [d.path, { d, i }])), changes = [];
      for (const [p, { d, i }] of prev) if (!now.has(p)) changes.push({ type: "removed", doc: d, oldIndex: i, newIndex: -1 });
      for (const [p, { d, i }] of now) {
        const o = prev.get(p);
        if (!o || o.d.ver !== d.ver) changes.push({ type: o ? "modified" : "added", doc: d, oldIndex: o ? o.i : -1, newIndex: i });
      }
      prev = now;
      s.docChanges = () => changes;
    }
    try { next(s); } catch (e) { console.error(e); }
    return true;
  };
  const l = { r, target: targetOf(r), at: null, seen: new Map(), pending: new Set(), raw: null, full: 0, async run(paths) {
    paths ? paths.forEach(p => l.pending.add(p)) : (all = true);
    if (busy) return;
    busy = true;
    let changed = [], whole = false;
    try {
      while (listeners.has(l) && (all || l.pending.size)) {
        changed = [...l.pending]; whole = all || !l.raw || !!r.after;
        l.pending.clear(); all = false;
        let rows = null;
        if (!whole && !one) rows = await delta(r, l.raw, changed);
        if (!rows) {
          const x = one ? await get(r.path) : await ask(r);
          rows = one ? [{ path: r.path, data: x.data, ver: x.ver }] : x.docs;
          l.at ??= x.at - 2000;
          l.full = Date.now();
          subscribe();
        }
        l.raw = rows;
        if (emit(rows) || whole) save(l);
      }
    } catch (e) {
      // fail hua to badlav mat bhoolo, thodi der me dobara
      if (e.code !== "permission-denied") {
        changed.forEach(p => l.pending.add(p)); all ||= whole;
        setTimeout(() => listeners.has(l) && l.run([]), 3000);
      }
      if (!l.raw || e.code === "permission-denied") error ? error(e) : console.warn(e);
    }
    busy = false;
  } };
  listeners.add(l);
  token().then(async () => {
    l.key = "l:" + (one ? r.path : qkey(r));
    const c = await cget(l.key);
    if (!listeners.has(l)) return;
    busy = false;
    if (c && !r.after) {
      l.raw = c.docs; l.full = c.full;
      emit(c.docs);
      // 3 din se purana ho to ek baar poora taaza karo
      if (Date.now() - c.full < 3 * 864e5) l.at = c.at; else all = true;
    } else all = true;
    if (all || l.pending.size) l.run([]);
    connect();
  }).catch(e => error?.(e));
  connect();
  return () => { save(l); listeners.delete(l); subscribe(); };
}
