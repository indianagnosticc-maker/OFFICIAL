// Ek hi baar: Firestore se profiles, usernames aur groups D1 me laao. Messages nahi.
const BASE = "https://firestore.googleapis.com/v1/projects/yuki-820b3/databases/(default)/documents/";
const MARK = "appSettings/imported";
let done = false;

const value = v => "mapValue" in v ? fields(v.mapValue.fields)
  : "arrayValue" in v ? (v.arrayValue.values || []).map(value)
  : "timestampValue" in v ? { __ts: Date.parse(v.timestampValue) }
  : "integerValue" in v ? Number(v.integerValue)
  : "nullValue" in v ? null : Object.values(v)[0];
const fields = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, value(v)]));

async function readAll(col, token) {
  const out = [];
  let page = "";
  do {
    const res = await fetch(`${BASE}${col}?pageSize=300&pageToken=${page}`, { headers: { Authorization: "Bearer " + token } });
    if (!res.ok) throw new Error(`import failed: ${col} ${res.status}`);
    const body = await res.json();
    for (const d of body.documents || []) out.push({ id: d.name.split("/").pop(), data: fields(d.fields) });
    page = body.nextPageToken || "";
  } while (page);
  return out;
}

// Friends list = chats. Har user ke apne chats (bina purane messages) ek baar laao.
const seen = new Set();
async function friends(env, token) {
  const uid = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;
  if (seen.has(uid)) return;
  if (await env.DB.prepare("SELECT 1 FROM docs WHERE path=?").bind("_mig/" + uid).first()) return void seen.add(uid);
  const res = await fetch(BASE.slice(0, -1) + ":runQuery", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "chats" }], where: { fieldFilter: { field: { fieldPath: "users" }, op: "ARRAY_CONTAINS", value: { stringValue: uid } } } } })
  });
  if (!res.ok) throw new Error(`import failed: chats ${res.status}`);
  const rows = (await res.json()).filter(r => r.document).map(r => {
    const { lastMsg, lastMsgBy, unread, typing, ...keep } = fields(r.document.fields);
    return ["chats/" + r.document.name.split("/").pop(), "chats", JSON.stringify(keep)];
  });
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO docs SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), ? FROM json_each(?) WHERE true").bind(Date.now() * 1000, JSON.stringify(rows)),
    env.DB.prepare("INSERT OR IGNORE INTO docs VALUES(?,?,?,?)").bind("_mig/" + uid, "_mig", "{}", 1)
  ]);
  seen.add(uid);
}

export async function migrate(env, token) {
  try { await profiles(env, token); } catch (e) { console.error("migrate profiles", e); }
  try { await friends(env, token); } catch (e) { console.error("migrate friends", e); }
}

async function profiles(env, token) {
  if (done) return;
  if (await env.DB.prepare("SELECT 1 FROM docs WHERE path=?").bind(MARK).first()) return void (done = true);
  const users = await readAll("users", token), groups = await readAll("groups", token);
  const rows = [], names = [];
  const add = (parent, id, data) => rows.push([parent + "/" + id, parent, JSON.stringify(data)]);
  for (const u of users) {
    add("users", u.id, u.data);
    if (u.data.username) {
      add("usernames", u.data.username, { uid: u.id });
      names.push([u.id, "usernames/" + u.data.username]);
    }
  }
  for (const g of groups) {
    add("groups", g.id, g.data);
    if (g.data.username) add("usernames", g.data.username, { uid: g.data.ownerUid, group: true, gid: g.id });
  }
  const stmts = [];
  // naye system me galti se bane "_UNIT" wale usernames hatao
  for (let i = 0; i < names.length; i += 500) {
    stmts.push(env.DB.prepare("DELETE FROM docs WHERE parent='usernames' AND EXISTS(SELECT 1 FROM json_each(?) n WHERE json_extract(n.value,'$[0]')=json_extract(docs.data,'$.uid') AND json_extract(n.value,'$[1]')!=docs.path) AND json_extract(data,'$.group') IS NULL").bind(JSON.stringify(names.slice(i, i + 500))));
  }
  for (let i = 0; i < rows.length; i += 200) {
    stmts.push(env.DB.prepare("INSERT OR REPLACE INTO docs SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), ? FROM json_each(?)").bind(Date.now() * 1000, JSON.stringify(rows.slice(i, i + 200))));
  }
  stmts.push(env.DB.prepare("INSERT OR REPLACE INTO docs VALUES(?,?,?,?)").bind(MARK, "appSettings", JSON.stringify({ users: users.length, groups: groups.length }), 1));
  await env.DB.batch(stmts);
  done = true;
}

const got = new Set();
// Chat pehli baar khulne par uske purane messages ek baar Firestore se laao.
export async function oldMessages(env, token, parent) {
  const m = /^chats\/([^/]+)\/messages$/.exec(parent || "");
  if (!m) return;
  const mark = "_mig/m_" + m[1];
  if (got.has(mark)) return;
  if (await env.DB.prepare("SELECT 1 FROM docs WHERE path=?").bind(mark).first()) return void got.add(mark);
  // pehle mark lagao, taaki ek saath aayi requests dobara import na karein
  const lock = await env.DB.prepare("INSERT OR IGNORE INTO docs VALUES(?,?,?,?)").bind(mark, "_mig", "{}", 1).run();
  if (!lock.meta.changes) return;
  try {
    const rows = [];
    let page = "", last;
    for (let i = 0; i < 30; i++) {
      const res = await fetch(`${BASE}${parent}?pageSize=300&pageToken=${page}`, { headers: { Authorization: "Bearer " + token } });
      if (!res.ok) throw new Error(`import failed: messages ${res.status}`);
      const body = await res.json();
      for (const d of body.documents || []) {
        const data = fields(d.fields);
        if (data.at?.__ts > (last?.at.__ts || 0)) last = data;
        rows.push([parent + "/" + d.name.split("/").pop(), parent, JSON.stringify(data)]);
      }
      page = body.nextPageToken || "";
      if (!page) break;
    }
    const stmts = [];
    for (let i = 0; i < rows.length; i += 500) {
      stmts.push(env.DB.prepare("INSERT OR IGNORE INTO docs SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), ? FROM json_each(?) WHERE true").bind(Date.now() * 1000, JSON.stringify(rows.slice(i, i + 500))));
    }
    // list me "No messages yet" ki jagah aakhri message
    if (last) stmts.push(env.DB.prepare("UPDATE docs SET data=json_set(data,'$.lastMsg',?,'$.lastMsgBy',?), ver=ver+1 WHERE path=? AND json_extract(data,'$.lastMsg') IS NULL").bind(String(last.text || "").slice(0, 80), last.by || "", "chats/" + m[1]));
    if (stmts.length) await env.DB.batch(stmts);
    return rows.length > 0;
  } catch (e) {
    await env.DB.prepare("DELETE FROM docs WHERE path=?").bind(mark).run();
    throw e;
  }
}
