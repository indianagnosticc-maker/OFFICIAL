let initializeApp, getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence, sendEmailVerification, GoogleAuthProvider, signInWithPopup, signInWithCredential, signInAnonymously, getFirestore, doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, orderBy, limit, startAfter, onSnapshot, serverTimestamp, getDocs, increment, runTransaction, initializeFirestore, persistentLocalCache, persistentMultipleTabManager;
const LOCAL_MODE = location.protocol === 'file:';
const localUser = { uid: 'local_user', email: 'you@local.app', emailVerified: true, isAnonymous: false, getIdToken: async () => '' };
const emptySnap = { docs: [], empty: true, size: 0, forEach() {}, docChanges: () => [], exists: () => false, data: () => undefined };
const idle = async () => {};
const offlineFirebase = {
  initializeApp: () => ({}),
  getAuth: () => ({ currentUser: localUser }),
  createUserWithEmailAndPassword: idle,
  signInWithEmailAndPassword: idle,
  signOut: idle,
  onAuthStateChanged: (a, cb) => { setTimeout(() => cb(localUser), 0); return () => {}; },
  setPersistence: idle,
  browserLocalPersistence: {},
  sendEmailVerification: idle,
  GoogleAuthProvider: function () {},
  signInWithPopup: idle,
  signInWithCredential: idle,
  signInAnonymously: idle,
  getFirestore: () => ({}),
  doc: () => ({}),
  getDoc: async () => emptySnap,
  setDoc: idle,
  updateDoc: idle,
  addDoc: async () => ({ id: 'local' }),
  collection: () => ({}),
  query: () => ({}),
  where: () => ({}),
  orderBy: () => ({}),
  limit: () => ({}),
  startAfter: () => ({}),
  onSnapshot: (ref, next) => { setTimeout(() => next(emptySnap), 0); return () => {}; },
  serverTimestamp: () => undefined,
  getDocs: async () => emptySnap,
  increment: n => n,
  runTransaction: idle
};

try {
  if (LOCAL_MODE) {
    ({
    initializeApp, getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
    setPersistence, browserLocalPersistence, sendEmailVerification, GoogleAuthProvider, signInWithPopup, signInWithCredential,
    signInAnonymously, getFirestore, doc, getDoc, setDoc, updateDoc,
    addDoc, collection, query, where, orderBy, limit, startAfter,
    onSnapshot, serverTimestamp, getDocs, increment, runTransaction
    } = offlineFirebase);
  } else {
    const [__A, __Au, __F] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js")
    ]);
    ({ initializeApp } = __A);
    ({ getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence, sendEmailVerification, GoogleAuthProvider, signInWithPopup, signInWithCredential, signInAnonymously } = __Au);
    ({ getFirestore, doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, orderBy, limit, startAfter, onSnapshot, serverTimestamp, getDocs, increment, runTransaction, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } = __F);
  }
} catch (err) {
  window.__fbLoadError = (err && (err.name + ': ' + err.message)) || String(err);
  window.dispatchEvent(new CustomEvent('fbloadfail'));
  throw err;
}

const firebaseConfig = {
  apiKey: "AIzaSyDZWHHSGkbdN5NLRdBKwecHHf7m2yu5cAk",
  authDomain: "yuki-820b3.firebaseapp.com",
  projectId: "yuki-820b3",
  storageBucket: "yuki-820b3.firebasestorage.app",
  messagingSenderId: "1055284096143",
  appId: "1:1055284096143:web:f9463859371eb606db14fa"
};

const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
/* offline cache: data already on the phone is not billed again on a quick reload */
let db;
try {
  db = LOCAL_MODE ? getFirestore(fb) : initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) { console.warn('offline cache off', e); db = getFirestore(fb); }
setPersistence(auth, browserLocalPersistence).catch(()=>{});

const $ = id => document.getElementById(id);
const appShell = $('appShell');
const msgsBox = $('messagesContainer');
const YUKI_BOT_UID = '__yuki_ai__';
const COCO_BOT_UID = '__coco_ai__';
const COCO_DEFAULT_PFP = '/coco.svg';
const isCocoPhoto = v => typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v);
let cocoPfp = COCO_DEFAULT_PFP;
function setCocoPfp(value) {
  const next = isCocoPhoto(value) ? value : COCO_DEFAULT_PFP;
  if (next === cocoPfp) return;
  const old = cocoPfp;
  cocoPfp = next;
  document.querySelectorAll('img').forEach(im => { if (im.getAttribute('src') === old) im.src = next; });
  try { localStorage.setItem('yk_coco_pfp', next); } catch (e) {}
}
try { setCocoPfp(localStorage.getItem('yk_coco_pfp')); } catch (e) {}
const BOTS = {
  [YUKI_BOT_UID]: { name: 'BoBo', username: 'yuki_ai', api: () => YUKI_API_URL, pfp: () => window.YUKI_PFP || '', open: () => openYukiBotChat() },
  [COCO_BOT_UID]: { name: 'Coco', username: 'coco_ai', api: () => '/api/coco', pfp: () => cocoPfp, open: () => openCocoBotChat() }
};
const isBot = uid => Object.prototype.hasOwnProperty.call(BOTS, uid);
const UPDATES_UID = '__updates__';
const UPDATES_CHAT_ID = 'updates_channel';
const UPDATES_PFP = 'data:image/jpeg;base64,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';
const UPDATES_ADMIN_UIDS = ['i2mKbJUdnSSWTCVsIxIbg8Bg1q22'];
function isUpdatesAdmin() { return !!(currentUser && UPDATES_ADMIN_UIDS.includes(currentUser.uid)); }
function setChannelComposer(isChannel) {
  const ro = document.getElementById('channelReadOnly');
  const ci = document.querySelector('.composer-inner');
  const canPost = !isChannel || isUpdatesAdmin();
  if (ci) ci.style.display = canPost ? '' : 'none';
  if (ro) ro.style.display = (isChannel && !canPost) ? 'block' : 'none';
  const pb = document.getElementById('btnUpdatePhoto');
  if (pb) pb.hidden = !(isChannel && isUpdatesAdmin());
}

const AV_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
const getInitials = (n = '?') => String(n).replace(/^[@]/,'').slice(0, 2).toUpperCase();
const getAvColor = (n = '') => AV_COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0) % AV_COLORS.length];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const PRESET_PFPS = Array.isArray(window.PRESET_PFPS) && window.PRESET_PFPS.length ? window.PRESET_PFPS : [];
const pfpSrc = u => { const m = /^preset:(\d+)$/.exec(u || ''); return m ? (PRESET_PFPS[(+m[1]-1) % PRESET_PFPS.length] || PRESET_PFPS[0]) : u; };
window.pfpSrc = pfpSrc;
const pfpHash = s => { s = String(s || ''); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return Math.abs(h); };
const presetIdxFor = p => {
  const N = PRESET_PFPS.length;
  if (typeof p === 'string') return (pfpHash(p) % N) + 1;
  try {
    if (p && typeof currentProfile !== 'undefined' && p === currentProfile) {
      const k = 'yuki_own_preset_' + ((typeof currentUser !== 'undefined' && currentUser && currentUser.uid) || 'local');
      let v = +localStorage.getItem(k);
      if (!(v >= 1 && v <= N)) { v = (pfpHash((typeof currentUser !== 'undefined' && currentUser && currentUser.uid) || p.uid || p.username || p.display) % N) + 1; localStorage.setItem(k, v); }
      return v;
    }
  } catch (e) {}
  return (pfpHash(p && (p.uid || p.username || p.display)) % N) + 1;
};
const pfpFallback = p => PRESET_PFPS[presetIdxFor(p) - 1];
window.pfpFallback = pfpFallback;
const PFP_FORCE_FROM = Date.UTC(2026, 11, 12, 4, 0, 0);
const isNewProfile = p => {
  const c = p && p.createdAt;
  if (c === undefined) return false;
  if (c === null) return true;
  const t = c.toMillis ? c.toMillis() : (c.seconds ? c.seconds * 1000 : null);
  return t == null ? true : t >= PFP_FORCE_FROM;
};
const PFP_ERR = `onerror="this.onerror=null;var k=this.dataset.pfpKey||(this.closest&&((this.closest('[data-uid]')&&this.closest('[data-uid]').dataset.uid)||(this.closest('[data-by]')&&this.closest('[data-by]').dataset.by)||(this.closest('[data-fwd]')&&this.closest('[data-fwd]').dataset.fwd)||(this.closest('.pc-wrap')&&this.closest('.pc-wrap').dataset.uid)))||'';this.src=window.pfpFallback(k)"`;
const avatarInner = (p, fallbackName = '?') => {
  const key = (p && (p.uid || p.username || p.display)) || fallbackName || '';
  return (p && p.photoURL)
    ? `<img src="${esc(pfpSrc(p.photoURL))}" data-pfp-key="${esc(key)}" alt="" decoding="async" ${PFP_ERR}>`
    : `<img src="${pfpFallback(p && (p.uid || p.username || p.display) ? p : { username: fallbackName })}" alt="" decoding="async">`;
};

const profileCache = new Map();
function cacheProfile(uid, p) {
  const norm = (p && typeof p === 'object') ? (uid && !p.uid ? { ...p, uid } : p) : (uid ? { uid } : {});
  if (uid) profileCache.set(uid, norm);
  return norm;
}
const profileUnsubs = new Map();
const profileReady = new Map();
let rdRaf = 0;
const scheduleRenderDirects = () => {
  if (rdRaf) return;
  rdRaf = requestAnimationFrame(() => { rdRaf = 0; renderDirectsList(); });
};
/* resolves once the first profile arrives, so no separate getDoc is needed */
function watchProfile(uid) {
  if (!uid || isBot(uid)) return Promise.resolve();
  if (profileUnsubs.has(uid)) return profileReady.get(uid);
  let done;
  const ready = new Promise(res => { done = res; setTimeout(res, 4000); });
  profileReady.set(uid, ready);
  const unsub = onSnapshot(doc(db, 'users', uid), snap => {
    if (!snap.exists()) { if (!snap.metadata?.fromCache) done(); return; }
    const p = cacheProfile(uid, snap.data());
    done();
    conversationList.forEach(it => { if (it.otherUid === uid) it.profile = p; });
    if (activePeer && activePeer.uid === uid) applyPeerProfile(p);
    scheduleRenderDirects();
  }, () => done());
  profileUnsubs.set(uid, unsub);
  return ready;
}
function unwatchProfiles() {
  profileUnsubs.forEach(u => { try { u(); } catch (e) {} });
  profileUnsubs.clear();
  profileReady.clear();
  profileCache.clear();
}

function patchList(container, entries) {
  const existing = new Map();
  [...container.children].forEach(el => { if (el.dataset && el.dataset.uid) existing.set(el.dataset.uid, el); });
  const seen = new Set();
  const firstTops = new Map();
  const finalEls = new Map();
  try { existing.forEach((el, uid) => firstTops.set(uid, el.getBoundingClientRect().top)); } catch (e) {}
  let prev = null;
  entries.forEach(({ uid, html }) => {
    seen.add(uid);
    let el = existing.get(uid);
    if (!el || el.__html !== html) {
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      const fresh = tpl.content.firstElementChild;
      fresh.__html = html;
      if (el) el.replaceWith(fresh); else fresh.classList.add('card-enter');
      el = fresh;
    }
    const expected = prev ? prev.nextElementSibling : container.firstElementChild;
    if (expected !== el) container.insertBefore(el, expected);
    finalEls.set(uid, el);
    prev = el;
  });
  existing.forEach((el, uid) => { if (!seen.has(uid)) el.remove(); });

  try { finalEls.forEach((el, uid) => {
    const f = firstTops.get(uid);
    if (f === undefined || !el.animate) return;
    const d = f - el.getBoundingClientRect().top;
    if (Math.abs(d) > 1 && Math.abs(d) < 900) {
      el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }],
                 { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }); } catch (e) {}
}

let currentUser = null;
let currentProfile = null;
window.__yShareMyProfile = async () => {
  try {
    const u = currentProfile && currentProfile.username;
    if (!u) return showToast('Profile is still loading');
    const url = location.origin + '/u/' + encodeURIComponent(u);
    if (navigator.share) { await navigator.share({ title: currentProfile.display || u, url }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(url); showToast('Link copied'); } catch (e) { nyAsk('Copy link', 'Done', false, url); }
  } catch (e) { console.error(e); }
};
let activePeer = null;
let selectedCardUid = null;
let activeChatId = null;
let conversationList = [];
let unsubscribeMessages = null;
let unsubscribeChatMeta = null;
let unsubscribeUser = null;
let unsubscribeRoster = null;
let rosterRetryTimer = null;
let rosterRetryCount = 0;
let rosterSeq = 0;
let isSignUpMode = false;
let searchDebounce = null;
let typingTimeout = null;
let lastTypingTime = 0;
const botPending = new Set();
const botTimers = new Map();
/* Dots start a moment later, so your own message settles first */
function botStart(cId) {
  botStop(cId);
  botTimers.set(cId, setTimeout(() => { botPending.add(cId); applyTyping(); }, 600));
}
function botStop(cId) {
  clearTimeout(botTimers.get(cId));
  botTimers.delete(cId);
  if (botPending.delete(cId)) applyTyping();
}
let peerTypingChat = null;
let unsubscribeTyping = null;

/* Three-dot indicator: only personal and AI chats, never groups */
function applyTyping() {
  const el = $('typingIndicator');
  if (!el) return;
  const on = !activePeer?.isGroup && (botPending.has(activeChatId) || (!!activeChatId && peerTypingChat === activeChatId));
  if (el.classList.contains('active') === on) return;
  const box = $('messagesContainer');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  el.classList.toggle('active', on);
  if (on && nearBottom) window.__nyChatJump?.scrollToBottom(true, 'typing');
}

function watchPeerTyping(chatId) {
  unsubscribeTyping && unsubscribeTyping();
  unsubscribeTyping = null;
  peerTypingChat = null;
  clearTimeout(typingTimeout);
  const peer = activePeer;
  if (LOCAL_MODE || !peer || peer.isGroup || peer.isYuki || peer.isDemo || peer.isChannel) return;
  let last;
  unsubscribeTyping = onSnapshot(doc(db, 'chats', chatId), snap => {
    const v = (snap.data()?.typing || {})[peer.uid] || 0;
    const first = last === undefined;
    if (v === last) return;
    last = v;
    if (first && Date.now() - v > 5500) return;
    clearTimeout(typingTimeout);
    if (!v) { typingTimeout = setTimeout(() => { peerTypingChat = null; applyTyping(); }, 700); return; }
    peerTypingChat = chatId;
    if (v) typingTimeout = setTimeout(() => { peerTypingChat = null; applyTyping(); }, 6500);
    applyTyping();
  }, err => console.warn('typing sync', err));
}

function sendTyping(isTyping) {
  const peer = activePeer;
  if (LOCAL_MODE || !currentUser || !activeChatId || !peer || peer.isGroup || peer.isYuki || peer.isDemo || peer.isChannel) return;
  if ((currentProfile?.blockedUids || []).includes(peer.uid)) return;
  if (isTyping && Date.now() - lastTypingTime < 4000) return;
  if (!isTyping && !lastTypingTime) return;
  lastTypingTime = isTyping ? Date.now() : 0;
  updateDoc(doc(db, 'chats', activeChatId), { ['typing.' + currentUser.uid]: isTyping ? Date.now() : 0 }).catch(() => {});
}
const botHistory = {};
const YUKI_API_URL = window.YUKI_API_URL || '/api/yuki';
const LOCAL_REPLIES = [
  "Hey there! How's your day going?",
  "I'm good, thanks! Just hanging out in the cloud. How about you?",
  'Nice to hear! Anything fun on your mind today?',
  'Got it! Tell me more.'
];
let localReplyAt = 0;
const nextLocalReply = () => LOCAL_REPLIES[localReplyAt++ % LOCAL_REPLIES.length];

const THEME_STORAGE_KEY = 'yuki_app_theme';
let currentTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';

function setTheme(theme, instant) {
  currentTheme = theme;
  const root = document.documentElement;
  const apply = () => {
    root.setAttribute('data-theme', theme);
    $('switchTheme')?.classList.toggle('on', theme === 'dark');
    $('switchContextTheme')?.classList.toggle('on', theme === 'dark');
  };
  const done = () => root.classList.remove('no-theme-anim');
  const reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || root.getAttribute('data-p-rm') === '1';
  root.classList.add('no-theme-anim');
  let vtUsed = false;
  if (!instant && !reduce && document.startViewTransition) {
    try {
      vtUsed = true;
      const src = window.__themeSrc && Date.now() - window.__themeSrc.t < 1500 ? window.__themeSrc.el : null;
      const box = src && src.getBoundingClientRect();
      const x = box && box.width ? box.left + box.width / 2 : innerWidth - 80, y = box && box.width ? box.top + box.height / 2 : 40;
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        let vw = innerWidth, vh = innerHeight;
        try {
          const pr = document.createElement('div');
          pr.style.cssText = 'position:fixed;left:0;top:0;width:100lvw;height:100lvh;visibility:hidden;pointer-events:none';
          document.body.appendChild(pr);
          const q = pr.getBoundingClientRect(); pr.remove();
          vw = Math.max(vw, q.width, document.documentElement.clientWidth); vh = Math.max(vh, q.height, document.documentElement.clientHeight);
          if (window.visualViewport) { vw = Math.max(vw, visualViewport.width); vh = Math.max(vh, visualViewport.height); }
        } catch (e) {}
        const end = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 2;
        const d = Math.ceil(end * 2 / .7), soft = 'radial-gradient(circle closest-side, #000 70%, transparent 100%)';
        const at = (s, px, py) => ({ maskImage: soft, webkitMaskImage: soft, maskRepeat: 'no-repeat', webkitMaskRepeat: 'no-repeat', maskSize: s + 'px ' + s + 'px', webkitMaskSize: s + 'px ' + s + 'px', maskPosition: px + 'px ' + py + 'px', webkitMaskPosition: px + 'px ' + py + 'px' });
        root.animate([at(0, x, y), at(d, x - d / 2, y - d / 2)], { duration: 600, easing: 'ease-in-out', fill: 'both', pseudoElement: '::view-transition-new(root)' });
      }).catch(() => {});
      vt.finished.then(done, done);
    } catch(e) { apply(); done(); }
  } else {
    apply();
    requestAnimationFrame(() => requestAnimationFrame(done));
  }
  setTimeout(done, vtUsed ? 3000 : 700);
  setTimeout(() => { try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch (e) {} }, 0);
}
setTheme(currentTheme, true);
document.addEventListener('pointerdown', e => {
  const el = e.target && e.target.closest ? e.target.closest('#btnToggleTheme, #rowToggleTheme, #btnContextTheme') : null;
  window.__themeSrc = el ? { el, t: Date.now() } : null;
}, true);

$('rowToggleTheme')?.addEventListener('click', () => {
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(next);
});
$('btnContextTheme')?.addEventListener('click', () => {
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(next);
});

function showToast(msg) {
  const t = $('appToast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2400);
}

const toDate = ts => ts ? (ts.toDate ? ts.toDate() : new Date(ts)) : null;
const formatRelTime = ts => {
  const d = toDate(ts);
  if (!d) return '';
  const sec = Math.floor((Date.now() - d) / 1000);
  if (sec < 60) return 'now';
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};
const formatClock = ts => {
  const d = toDate(ts);
  return d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';
};
const getChatId = (a, b) => [a, b].sort().join('__');
const formatClock12 = ts => { const d = toDate(ts); return d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : ''; };
const FLAG_CODES = {"Afghanistan":"AF","Åland Islands":"AX","Albania":"AL","Algeria":"DZ","American Samoa":"AS","Andorra":"AD","Angola":"AO","Anguilla":"AI","Antarctica":"AQ","Antigua & Barbuda":"AG","Argentina":"AR","Armenia":"AM","Aruba":"AW","Australia":"AU","Austria":"AT","Azerbaijan":"AZ","Bahamas":"BS","Bahrain":"BH","Bangladesh":"BD","Barbados":"BB","Belarus":"BY","Belgium":"BE","Belize":"BZ","Benin":"BJ","Bermuda":"BM","Bhutan":"BT","Bolivia":"BO","Bosnia & Herzegovina":"BA","Botswana":"BW","Bouvet Island":"BV","Brazil":"BR","British Indian Ocean Territory":"IO","British Virgin Islands":"VG","Brunei":"BN","Bulgaria":"BG","Burkina Faso":"BF","Burundi":"BI","Cambodia":"KH","Cameroon":"CM","Canada":"CA","Cape Verde":"CV","Caribbean Netherlands":"BQ","Cayman Islands":"KY","Central African Republic":"CF","Chad":"TD","Chile":"CL","China":"CN","Christmas Island":"CX","Cocos (Keeling) Islands":"CC","Colombia":"CO","Comoros":"KM","Congo - Brazzaville":"CG","Congo - Kinshasa":"CD","Cook Islands":"CK","Costa Rica":"CR","Côte d’Ivoire":"CI","Croatia":"HR","Cuba":"CU","Curaçao":"CW","Cyprus":"CY","Czechia":"CZ","Denmark":"DK","Djibouti":"DJ","Dominica":"DM","Dominican Republic":"DO","Ecuador":"EC","Egypt":"EG","El Salvador":"SV","England":"GB-ENG","Equatorial Guinea":"GQ","Eritrea":"ER","Estonia":"EE","Eswatini":"SZ","Ethiopia":"ET","Falkland Islands":"FK","Faroe Islands":"FO","Fiji":"FJ","Finland":"FI","France":"FR","French Guiana":"GF","French Polynesia":"PF","French Southern Territories":"TF","Gabon":"GA","Gambia":"GM","Georgia":"GE","Germany":"DE","Ghana":"GH","Gibraltar":"GI","Greece":"GR","Greenland":"GL","Grenada":"GD","Guadeloupe":"GP","Guam":"GU","Guatemala":"GT","Guernsey":"GG","Guinea-Bissau":"GW","Guyana":"GY","Haiti":"HT","Heard & McDonald Islands":"HM","Honduras":"HN","Hong Kong":"HK","Hungary":"HU","Iceland":"IS","India":"IN","Indonesia":"ID","Iran":"IR","Iraq":"IQ","Ireland":"IE","Isle of Man":"IM","Israel":"IL","Italy":"IT","Jamaica":"JM","Japan":"JP","Jersey":"JE","Jordan":"JO","Kazakhstan":"KZ","Kenya":"KE","Kiribati":"KI","Kosovo":"XK","Kuwait":"KW","Kyrgyzstan":"KG","Laos":"LA","Latvia":"LV","Lebanon":"LB","Lesotho":"LS","Liberia":"LR","Libya":"LY","Liechtenstein":"LI","Lithuania":"LT","Luxembourg":"LU","Macao":"MO","Madagascar":"MG","Malawi":"MW","Malaysia":"MY","Maldives":"MV","Mali":"ML","Malta":"MT","Marshall Islands":"MH","Martinique":"MQ","Mauritania":"MR","Mauritius":"MU","Mayotte":"YT","Mexico":"MX","Micronesia":"FM","Moldova":"MD","Monaco":"MC","Mongolia":"MN","Montenegro":"ME","Montserrat":"MS","Morocco":"MA","Mozambique":"MZ","Myanmar":"MM","Namibia":"NA","Nauru":"NR","Nepal":"NP","Netherlands":"NL","New Caledonia":"NC","New Zealand":"NZ","Nicaragua":"NI","Niger":"NE","Nigeria":"NG","Niue":"NU","Norfolk Island":"NF","North Korea":"KP","North Macedonia":"MK","Northern Ireland":"GB-NIR","Northern Mariana Islands":"MP","Norway":"NO","Oman":"OM","Palau":"PW","Palestine":"PS","Panama":"PA","Papua New Guinea":"PG","Paraguay":"PY","Peru":"PE","Philippines":"PH","Pitcairn Islands":"PN","Poland":"PL","Portugal":"PT","Puerto Rico":"PR","Qatar":"QA","Réunion":"RE","Romania":"RO","Russia":"RU","Rwanda":"RW","Samoa":"WS","San Marino":"SM","São Tomé & Príncipe":"ST","Saudi Arabia":"SA","Scotland":"GB-SCT","Senegal":"SN","Serbia":"RS","Seychelles":"SC","Sierra Leone":"SL","Singapore":"SG","Sint Maarten":"SX","Slovakia":"SK","Slovenia":"SI","Solomon Islands":"SB","Somalia":"SO","South Africa":"ZA","South Georgia & South Sandwich Islands":"GS","South Korea":"KR","South Sudan":"SS","Spain":"ES","Sri Lanka":"LK","St. Barthélemy":"BL","St. Helena":"SH","St. Kitts & Nevis":"KN","St. Lucia":"LC","St. Martin":"MF","St. Pierre & Miquelon":"PM","St. Vincent & Grenadines":"VC","Sudan":"SD","Suriname":"SR","Svalbard & Jan Mayen":"SJ","Sweden":"SE","Switzerland":"CH","Syria":"SY","Taiwan":"TW","Tajikistan":"TJ","Tanzania":"TZ","Thailand":"TH","Timor-Leste":"TL","Togo":"TG","Tokelau":"TK","Tonga":"TO","Trinidad & Tobago":"TT","Tunisia":"TN","Türkiye":"TR","Turkmenistan":"TM","Turks & Caicos Islands":"TC","Tuvalu":"TV","U.S. Outlying Islands":"UM","U.S. Virgin Islands":"VI","Uganda":"UG","Ukraine":"UA","United Arab Emirates":"AE","United Kingdom":"GB","United States":"US","Uruguay":"UY","Uzbekistan":"UZ","Vanuatu":"VU","Vatican City":"VA","Venezuela":"VE","Vietnam":"VN","Wales":"GB-WLS","Wallis & Futuna":"WF","Western Sahara":"EH","Yemen":"YE","Zambia":"ZM","Zimbabwe":"ZW"};
const flagCode = c => Object.hasOwn(FLAG_CODES, c) ? FLAG_CODES[c] : '';
const flagImg = c => flagCode(c) ? `<img class="ny-flag${flagCode(c)==='NP' ? ' ny-flag-np' : ''}" src="/flags/${flagCode(c)}.svg" alt="">` : '';

const __yDelMap = u => {
  try { return (currentProfile && currentProfile.uid === u && currentProfile.deletedChats) || {}; } catch (e) { return {}; }
};
const getDeletedList = u => {
  let local = [];
  try { local = JSON.parse(localStorage.getItem('yuki_deleted_' + u) || '[]'); } catch (e) {}
  return [...new Set([...local, ...Object.keys(__yDelMap(u))])];
};
const __yProfSave = (u, patch) => {
  try { return setDoc(doc(db, 'users', u), patch, { merge: true }).catch(e => console.warn('profile save failed', e)); } catch (e) {}
};
const yukiClearedCutoff = chatId => {
  let v = 0;
  try { v = Number(((currentProfile && currentProfile.clearedChats) || {})[chatId]) || 0; } catch (e) {}
  try { v = Math.max(v, Number(localStorage.getItem('yukiCleared:' + chatId)) || 0); } catch (e) {}
  return v;
};
const yukiAfterCleared = (chatId, items) => {
  const cut = yukiClearedCutoff(chatId);
  if (!cut) return items;
  return items.filter(i => {
    const d = i && i.msg && i.msg.at ? toDate(i.msg.at) : null;
    return !d || d.getTime() > cut;
  });
};
const addDeletedChat = (u, o) => {
  const list = getDeletedList(u);
  if (!list.includes(o)) {
    list.push(o);
    try { localStorage.setItem('yuki_deleted_' + u, JSON.stringify(list)); } catch (e) {}
  }
  const chatId = getChatId(u, o);
  let cut = Date.now();
  try {
    const ent = conversationList.find(c => c.otherUid === o);
    const t = ent && ent.data && (ent.data.lastMsgAt || ent.data.touchAt);
    const tm = t && (t.toMillis ? t.toMillis() : +new Date(t));
    if (tm && tm > cut) cut = tm;
  } catch (e) {}
  try { localStorage.setItem('yukiCleared:' + chatId, String(cut)); } catch (e) {}
  if (currentProfile && currentProfile.uid === u) {
    currentProfile.deletedChats = { ...(currentProfile.deletedChats || {}), [o]: cut };
    currentProfile.clearedChats = { ...(currentProfile.clearedChats || {}), [chatId]: cut };
  }
  __yProfSave(u, { deletedChats: { [o]: cut }, clearedChats: { [chatId]: cut } });
};
const restoreChat = (u, o) => {
  const wasDeleted = getDeletedList(u).includes(o);
  try { localStorage.setItem('yuki_deleted_' + u, JSON.stringify(getDeletedList(u).filter(x => x !== o))); } catch (e) {}
  if (!wasDeleted) return;
  if (currentProfile && currentProfile.uid === u && currentProfile.deletedChats) {
    const m = { ...currentProfile.deletedChats }; delete m[o]; currentProfile.deletedChats = m;
  }
  import(FB_FS_URL).then(F => __yProfSave(u, { deletedChats: { [o]: F.deleteField() } })).catch(() => {});
};

async function __handleAuthState(user) {
  window.__chatBooted = true;
  document.getElementById('bootDiag')?.remove();
  if (!user) {
    localStorage.removeItem('ready');
    localStorage.removeItem('yuki_me_photo');
      location.replace('./login.html');
    document.documentElement.classList.add('yuki-locked');
    currentUser = null;
    currentProfile = null;
    activePeer = null;
    activeChatId = null;
    conversationList = [];
    stopAllListeners();
    unwatchProfiles();
    msgCache.clear();
    olderStore.clear();
    renderedChatId = null;
    appShell.classList.remove('in-chat');
    toggleDrawer(false);
    renderDirectsList();
    return;
  }

  if (user.isAnonymous) {
    let gSnap = null;
    try {
      gSnap = await Promise.race([
        getDoc(doc(db, 'users', user.uid)),
        new Promise((_, rej) => setTimeout(() => rej(new Error('Firestore timeout')), 8000))
      ]);
    } catch (e) { console.warn('Guest profile check failed:', e); }
    if (!gSnap || !gSnap.exists() || !gSnap.data().username) {
      localStorage.removeItem('ready');
      location.replace('./login.html');
      return;
    }
  }

  if (!user.emailVerified && !user.isAnonymous) {
    await signOut(auth);
    localStorage.removeItem('ready');
      location.replace('./login.html');
    return;
  }

  currentUser = user;
  document.documentElement.classList.remove('yuki-locked');
  try {
    const uSnap = await Promise.race([
      getDoc(doc(db, 'users', user.uid)),
      new Promise((_, rej) => setTimeout(() => rej(new Error('Firestore timeout')), 8000))
    ]);
    if (uSnap.exists()) {
      currentProfile = { ...uSnap.data(), uid: user.uid };
    } else {
      const h = (user.email ? user.email.split('@')[0] : 'operator').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
      currentProfile = {
        uid: user.uid,
        username: h,
        display: h.toUpperCase() + '_UNIT',
        email: user.email || '',
        createdAt: serverTimestamp(),
        lastSeen: serverTimestamp(),
        emailVerified: true
      };
      setDoc(doc(db, 'users', user.uid), currentProfile, { merge: true }).catch(()=>{});
      setDoc(doc(db, 'usernames', h), { uid: user.uid }, { merge: true }).catch(()=>{});
    }

    updateDoc(doc(db, 'users', user.uid), { lastSeen: serverTimestamp(), emailVerified: true }).catch(()=>{});
    syncDeviceInfo(user.uid);

    $('authScreen')?.classList.remove('active');
    updateProfileBadges();
    initRosterListener();
    renderDirectsList();
    ensureProfilePhoto();
  } catch(err) {
    console.error('Profile load error:', err);
    const h = (user.email ? user.email.split('@')[0] : 'operator').replace(/[^a-zA-Z0-9_]/g, '_');
    currentProfile = { uid: user.uid, username: h, display: h.toUpperCase(), email: user.email || '' };
    $('authScreen')?.classList.remove('active');
    updateProfileBadges();
    try { initRosterListener(); renderDirectsList(); } catch(e2) { console.error(e2); }
  }
}
onAuthStateChanged(auth, async user => {
  if (!user) { try { localStorage.removeItem('yk_roster'); } catch (e) {} }
  try { await __handleAuthState(user); }
  finally { window.__appReady && window.__appReady('auth'); }
});

let sharedBusy = false;
async function openSharedProfile() {
  let want = null;
  try { want = JSON.parse(localStorage.getItem('yk_open_profile')); } catch (e) {}
  if (!want || !want.u || sharedBusy) return;
  if (Date.now() - want.t > 30 * 60 * 1000) return localStorage.removeItem('yk_open_profile');
  sharedBusy = true;
  try {
    for (let i = 0; i < 100 && !(currentUser && currentProfile && window.__yProfile); i++) await new Promise(r => setTimeout(r, 200));
    if (!currentUser || !window.__yProfile) return;
    const u = String(want.u).trim().replace(/^@/, '');
    const cands = [...new Set([u.toLowerCase(), u, u.charAt(0).toUpperCase() + u.slice(1).toLowerCase(), u.toUpperCase()])];
    let uid = null;
    try { const h = await getDoc(doc(db, 'usernames', u.toLowerCase())); if (h.exists() && !h.data().group) uid = h.data().uid || null; } catch (e) { console.warn('usernames lookup failed', e); }
    for (let k = 0; k < cands.length && !uid; k++) {
      try { const q = await getDocs(query(collection(db, 'users'), where('username', '==', cands[k]), limit(1))); uid = q.docs[0]?.id || null; } catch (e) { console.warn('users lookup failed', e); }
    }
    if (!uid) {
      for (let k = 0; k < 2 && !uid; k++) {
        const base = cands[k === 0 ? 0 : 2];
        try {
          const q = await getDocs(query(collection(db, 'users'), where('username', '>=', base), where('username', '<=', base + '\uf8ff'), limit(10)));
          const hit = q.docs.find(d => String(d.data().username || '').toLowerCase() === u.toLowerCase());
          uid = hit?.id || null;
        } catch (e) { console.warn('prefix lookup failed', e); }
      }
    }
    localStorage.removeItem('yk_open_profile');
    if (!uid) { showToast('Profile not found'); return; }
    for (let i = 0; i < 40 && document.documentElement.classList.contains('app-booting'); i++) await new Promise(r => setTimeout(r, 150));
    await new Promise(r => setTimeout(r, 250));
    window.__yProfile(uid);
  } catch (e) { console.warn('shared profile link failed', e); showToast('Could not open profile'); }
  finally { sharedBusy = false; }
}
onAuthStateChanged(auth, user => { if (user) openSharedProfile(); });
addEventListener('yk-profile-link', openSharedProfile);

function updateProfileBadges() {
  if (!currentProfile) return;
  const initial = getInitials(currentProfile.display || currentProfile.username);
  const color = getAvColor(currentProfile.username);

  const avHtml = currentProfile.photoURL
    ? `<img src="${esc(pfpSrc(currentProfile.photoURL))}" alt="Avatar">`
    : `<img src="${pfpFallback(currentProfile)}" alt="Avatar">`;

  const _hSig = (currentProfile.photoURL || '') + '|default';
  const _hChanged = $('btnHeaderProfile') && $('btnHeaderProfile').__sig !== _hSig;
  if (_hChanged) $('btnHeaderProfile').__sig = _hSig;
  if (_hChanged) $('btnHeaderProfile').innerHTML = currentProfile.photoURL
    ? `<img id="headerProfileAvatar" src="${esc(pfpSrc(currentProfile.photoURL))}" alt="Avatar" decoding="async">`
    : `<img id="headerProfileAvatar" src="${pfpFallback(currentProfile)}" alt="Avatar" decoding="async">`;
  if ($('subviewProfileAvatar') && $('subviewProfileAvatar').__sig !== avHtml) {
    $('subviewProfileAvatar').__sig = avHtml;
    $('subviewProfileAvatar').innerHTML = avHtml;
  }
  try { localStorage.setItem('yuki_me_photo', currentProfile.photoURL ? pfpSrc(currentProfile.photoURL) : pfpFallback(currentProfile)); } catch (e) {}
  if ($('inputDisplayName')) $('inputDisplayName').value = currentProfile.display || '';
  if ($('inputUsername')) $('inputUsername').value = currentProfile.username || '';
  if ($('inputEmail')) $('inputEmail').value = currentUser?.email || currentProfile.email || (currentUser?.isAnonymous ? 'Guest account' : '');
  if ($('inputCountry')) $('inputCountry').value = currentProfile.country || '';
  if ($('menuProfileAvatar') && $('menuProfileAvatar').__sig !== avHtml) { $('menuProfileAvatar').__sig = avHtml; $('menuProfileAvatar').innerHTML = avHtml; }
  if ($('menuProfileName')) $('menuProfileName').textContent = currentProfile.display || currentProfile.username || 'Your profile';
  if ($('menuProfileUser')) $('menuProfileUser').textContent = currentProfile.username ? '@' + currentProfile.username : '';
}

function initRosterListener() {
  if (!currentUser) return;
  if (unsubscribeRoster) { try { unsubscribeRoster(); } catch (e) {} }
  unsubscribeRoster = null;
  if (rosterRetryTimer) { clearTimeout(rosterRetryTimer); rosterRetryTimer = null; }

  window.yukiActive = () => (appShell.classList.contains('in-chat') && !document.hidden) ? activeChatId : null;
  if (window.__yUpdUnsub) window.__yUpdUnsub();
  window.__yUpdUnsub = onSnapshot(doc(db, 'chats', UPDATES_CHAT_ID), snap => {
    const d = snap.data() || {};
    if (snap.exists() && !snap.metadata?.fromCache) setCocoPfp(d.cocoPhoto);
    const ms = d.lastMsgAt && d.lastMsgAt.toMillis ? d.lastMsgAt.toMillis() : 0;
    window.yukiPop && window.yukiPop.feed(d.lastMsgBy === currentUser?.uid, {
      chatId: UPDATES_CHAT_ID, name: 'Updates', photo: UPDATES_PFP, text: d.lastMsg || '', ms,
      open: () => openChatView(UPDATES_UID)
    });
  }, () => {});

  if (!conversationList.length) {
    try {
      const c = JSON.parse(localStorage.getItem('yk_roster') || 'null');
      if (c && c.uid === currentUser.uid && c.list.length) {
        const gone = getDeletedList(currentUser.uid);
        conversationList = c.list.filter(i => !gone.includes(i.otherUid)).map(i => {
          ['lastMsgAt', 'touchAt'].forEach(k => { if (i.data[k]) i.data[k] = new Date(i.data[k]); });
          return i;
        });
        renderDirectsList();
      }
    } catch (e) {}
  }

  window.yukiPfp = p => p.photoURL ? pfpSrc(p.photoURL) : pfpFallback(p);

  const processRoster = async snap => {
    const mySeq = ++rosterSeq;
    const list = [];
    const delList = getDeletedList(currentUser.uid);

    snap.docs.forEach(d => {
      const data = d.data({ serverTimestamps: 'estimate' }) || {};
      if (data.isGroup) return;
      const other = (Array.isArray(data.users) ? data.users : []).find(u => u !== currentUser.uid);
      if (!other || isBot(other)) return;
      if (delList.includes(other)) {
        const cut = Number((__yDelMap(currentUser.uid) || {})[other]) || 0;
        const t = data.lastMsgAt || data.touchAt;
        const tm = t && t.toMillis ? t.toMillis() : (t ? +new Date(t) : 0);
        const unreadMe = (data.unread && data.unread[currentUser.uid]) || 0;
        if (!(tm > cut && data.lastMsgBy && data.lastMsgBy !== currentUser.uid)) return;
        restoreChat(currentUser.uid, other);
        if (!unreadMe) data.unread = { ...(data.unread || {}), [currentUser.uid]: 1 };
      }
      list.push({ chatId: d.id, data, otherUid: other });
    });

    await Promise.all(list.map(async item => {
      const cached = profileCache.get(item.otherUid);
      if (cached) { item.profile = cached; return; }
      await watchProfile(item.otherUid);
      item.profile = profileCache.get(item.otherUid) || { uid: item.otherUid, username: 'operator', display: 'Operator' };
    }));

    if (mySeq !== rosterSeq) return;
    try { list.forEach(it => watchProfile(it.otherUid)); } catch(e) { console.error(e); }
    const getTimeMillis = it => {
      const t = it.data.lastMsgAt || it.data.touchAt;
      return t && t.toMillis ? t.toMillis() : 0;
    };
    list.sort((a, b) => getTimeMillis(b) - getTimeMillis(a));
    list.forEach(it => {
      if (currentUser && activeChatId && it.chatId === activeChatId && it.data.unread && it.data.unread[currentUser.uid] > 0) {
        it.data = { ...it.data, unread: { ...it.data.unread, [currentUser.uid]: 0 } };
        updateDoc(doc(db, 'chats', it.chatId), { [`unread.${currentUser.uid}`]: 0 }).catch(()=>{});
      }
    });
    window.yukiOpenDM = (uid, profile) => openChatView(uid, profile);
    try { window.yukiNotifyCheck && window.yukiNotifyCheck(list, currentUser.uid, activeChatId, (typeof getMutedList === 'function' ? getMutedList() : []), currentProfile?.blockedUids || []); } catch (e) {}
    if (snap.metadata?.fromCache && !list.length && conversationList.length) return;
    conversationList = list;
    window.__yRosterReady = true;
    try {
      const ms = t => t && t.toMillis ? t.toMillis() : (t ? +new Date(t) : 0);
      localStorage.setItem('yk_roster', JSON.stringify({ uid: currentUser.uid, list: list.map(i => ({
        chatId: i.chatId, otherUid: i.otherUid, profile: i.profile,
        data: { ...i.data, lastMsgAt: ms(i.data.lastMsgAt), touchAt: ms(i.data.touchAt) }
      })) }));
    } catch (e) {}
    rosterRetryCount = 0;
    renderDirectsList();
  };

  const retry = err => {
    console.error('Roster error:', err);
    if (!currentUser || rosterRetryCount >= 4) return;
    const delay = Math.min(5000, 700 * Math.pow(2, rosterRetryCount++));
    rosterRetryTimer = setTimeout(() => { rosterRetryTimer = null; initRosterListener(); }, delay);
  };

  try {
    unsubscribeRoster = onSnapshot(
      query(collection(db, 'chats'), where('users', 'array-contains', currentUser.uid)),
      processRoster,
      retry
    );
  } catch (e) {
    retry(e);
  }
}

function yukiLivePreview(c) {
  try {
    const ml = msgCache.get(c.chatId);
    if (ml && ml.length) {
      const ms = t => (t && (t.toMillis ? t.toMillis() : +new Date(t))) || 0;
      const lastAt = ms(ml[ml.length - 1] && ml[ml.length - 1].msg && ml[ml.length - 1].msg.at), docAt = ms(c.data.lastMsgAt || c.data.touchAt);
      if (activeChatId === c.chatId || lastAt >= docAt) {
        const hs = hiddenSet(c.chatId);
        for (let i = ml.length - 1; i >= 0; i--) {
          const it = ml[i]; if (!it || !it.msg || hs.has(it.id)) continue;
          const m = it.msg;
          if (m.deleted) return 'This message was deleted';
          const t = plainText(m.text || '').trim();
          if (t) return t;
          if (m.img) return '\ud83d\udcf7 Photo';
        }
        return '';
      }
    }
  } catch (e) {}
  return plainText(c.data.lastMsg || '').trim();
}

function renderDirectsList() {
  const container = $('directsListContainer');
  if (!container) return;

  const blocked = currentProfile?.blockedUids || [];
  let visible = conversationList.filter(c => !blocked.includes(c.otherUid));
  const _pinned = getPinnedList(), _muted = getMutedList();
  if (_pinned.length) visible = [..._pinned.map(u => visible.find(c => c.otherUid === u)).filter(Boolean), ...visible.filter(c => !_pinned.includes(c.otherUid))];

  const totalUnread = visible.reduce((acc, c) => _muted.includes(c.otherUid) ? acc : acc + ((c.data.unread && currentUser && c.data.unread[currentUser.uid]) || 0), 0);
  const badgeEl = $('directsUnreadBadge');
  if (badgeEl) {
    badgeEl.textContent = totalUnread > 9 ? '9+' : totalUnread;
    badgeEl.style.display = totalUnread > 0 ? 'inline-block' : 'none';
  }

  const entries = visible.map(c => {
    const prof = c.profile && c.profile.uid ? c.profile : { ...(c.profile || {}), uid: c.otherUid };
    const name = esc(prof.display || prof.username || 'Operator');
    const __lm = (() => { const t = c.data.lastMsgAt || c.data.touchAt; const tm = t && (t.toMillis ? t.toMillis() : +new Date(t)); const cut = yukiClearedCutoff(c.chatId || getChatId(currentUser.uid, c.otherUid)); return (cut && tm && tm <= cut) ? '' : yukiLivePreview(c); })();
    const preview = esc(__lm || 'No messages yet');
    const unread = (c.data.unread && currentUser && c.data.unread[currentUser.uid]) || 0;
    const initial = getInitials(name);
    const color = getAvColor(prof.username || name);
    const isSelected = false;
    const _isPin = _pinned.includes(c.otherUid), _isMute = _muted.includes(c.otherUid);

    const avHtml = prof.photoURL
      ? `<img src="${esc(pfpSrc(prof.photoURL))}" data-pfp-key="${esc(c.otherUid)}" alt="Avatar" ${PFP_ERR}>`
      : `<img src="${pfpFallback(prof)}" alt="Avatar">`;

    return { uid: c.otherUid, html: `
      <div class="chat-card ${isSelected ? 'highlighted-blue' : ''}${_isPin ? ' is-pinned' : ''}${_isMute ? ' is-muted' : ''}" data-uid="${esc(c.otherUid)}">
        <div class="chat-card-avatar" style="background:${color}">
          ${avHtml}
        </div>
        <div class="chat-card-body">
          <div class="chat-card-header">
            <span class="chat-card-name">${name}</span>
            <span class="chat-card-time">${_isMute ? miniIcon('mute') : ''}${nyMeta(__lm && c.data.lastMsgBy === currentUser?.uid, _isPin, c.data.lastMsgAt || c.data.touchAt, (()=>{ const sa=c.data.seenAt && c.data.seenAt[c.otherUid]; const sm=sa && sa.toMillis ? sa.toMillis() : (sa ? +new Date(sa) : 0); const lm=c.data.lastMsgAt && c.data.lastMsgAt.toMillis ? c.data.lastMsgAt.toMillis() : 0; return (sm && lm && sm>=lm) || (c.data.unread && c.data.unread[c.otherUid]===0); })(), unread > 0 ? `<span class="tab-badge${_isMute ? ' badge-muted' : ''}">${unread > 9 ? '9+' : unread}</span>` : '')}</span>
          </div>
          <div class="chat-card-preview">${preview}</div>
        </div>
      </div>` };
  });
  try {
    let prow = document.getElementById('pinnedRow');
    const pinChats = _pinned.map(u => visible.find(c => c.otherUid === u)).filter(Boolean);
    if (!prow) { prow = document.createElement('div'); prow.id = 'pinnedRow'; container.parentNode.insertBefore(prow, container); pinnedGlide(prow); }
    prow.style.display = pinChats.length ? 'flex' : 'none';
    prow.innerHTML = pinChats.map(c => {
      const prof = c.profile || {};
      const src = prof.photoURL ? pfpSrc(prof.photoURL) : pfpFallback(prof);
      return `<button type="button" class="pinned-avatar" data-uid="${esc(c.otherUid)}" aria-label="Pinned chat"><img src="${esc(src)}" alt="">${currentUser && c.data.unread?.[currentUser.uid] > 0 ? '<span class="pinned-badge unread"></span>' : '<span class="pinned-badge"><img class="pb-blur" src="' + esc(src) + '" alt=""><svg viewBox="0 0 24 24"><g transform="rotate(45 12 12)" fill="currentColor" stroke="none"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2z"/></g></svg></span>'}</button>`;
    }).join('');
    prow.querySelectorAll('.pinned-avatar').forEach(el => el.addEventListener('click', () => {
      const c = pinChats.find(x => x.otherUid === el.dataset.uid);
      if (c) openChatView(c.otherUid, c.profile);
    }));
  } catch (e) {}
  try { patchList(container, entries); }
  catch(e) { console.error(e); container.innerHTML = entries.map(x => x.html).join(''); }
  try {
    const _he = $('homeEmptyState'), _none = (!!window.__yRosterReady || (!!window.__yCatT && !localStorage.getItem('yk_roster'))) && entries.length === 0;
    if (_he) _he.hidden = !_none;
    container.style.display = _none ? 'none' : '';
  } catch (e) {}
  updateSeenIndicator();
}

$('searchInput')?.addEventListener('input', () => {
  const q = $('searchInput').value.trim().toLowerCase().replace(/^(@|u\/)/, '');
  $('searchBoxWrap')?.classList.toggle('has-value', q.length > 0);

  clearTimeout(searchDebounce);
  if (q.length < 2) {
    $('searchResultsView').classList.remove('active');
    $('searchResultsView').innerHTML = '';
    return;
  }

  $('searchResultsView').classList.add('active');
  $('searchResultsView').innerHTML = '<p style="text-align:center;padding:16px;color:var(--text-muted)">Searching...</p>';

  searchDebounce = setTimeout(() => executeSearch(q), 320);
});

$('searchClear')?.addEventListener('click', () => {
  $('searchInput').value = '';
  $('searchBoxWrap')?.classList.remove('has-value');
  $('searchResultsView').classList.remove('active');
  $('searchResultsView').innerHTML = '';
});

async function executeSearch(queryStr) {
  const results = new Map();
  const groupResults = new Map();
  try {
    const handleSnap = await getDoc(doc(db, 'usernames', queryStr));
    if (handleSnap.exists() && !handleSnap.data().group) {
      const uSnap = await getDoc(doc(db, 'users', handleSnap.data().uid));
      if (uSnap.exists()) results.set(uSnap.id, cacheProfile(uSnap.id, uSnap.data()));
    }
  } catch (e) {}

  try {
    const qSnap = await getDocs(query(
      collection(db, 'users'),
      where('username', '>=', queryStr),
      where('username', '<=', queryStr + '\uf8ff'),
      limit(10)
    ));
    qSnap.forEach(d => results.set(d.id, cacheProfile(d.id, d.data())));
  } catch (e) {}

  try {
    const gSnap = await getDocs(query(
      collection(db, 'groups'),
      where('username', '>=', queryStr),
      where('username', '<=', queryStr + '\uf8ff'),
      limit(10)
    ));
    gSnap.forEach(d => groupResults.set(d.id, { ...d.data(), id: d.id }));
  } catch (e) {}

  if (currentUser) results.delete(currentUser.uid);
  if ($('searchInput').value.trim().replace(/^(@|u\/)/, '').toLowerCase() !== queryStr) return;
  const container = $('searchResultsView');
  if (!results.size && !groupResults.size) {
    container.innerHTML = `<p style="text-align:center;padding:16px;color:var(--text-muted)">Nothing found for "${esc(queryStr)}"</p>`;
    return;
  }

  const peopleHtml = [...results.entries()].map(([uid, u]) => {
    const name = esc(u.display || u.username || 'User');
    const color = getAvColor(u.username);
    u = cacheProfile(uid, u);
    return `
      <div class="chat-card" data-uid="${esc(uid)}">
        <div class="chat-card-avatar" style="background:${color}">${avatarInner(u, name)}</div>
        <div class="chat-card-body">
          <div class="chat-card-header"><span class="chat-card-name">${name}</span></div>
          <div class="chat-card-preview">@${esc(u.username)}</div>
        </div>
        <button class="profile-pill-btn" style="font-size:12px;padding:6px 12px">Chat</button>
      </div>`;
  }).join('');

  const groupHtml = [...groupResults.values()].map(g => {
    const members = Array.isArray(g.members) ? g.members : [];
    const joined = !!(currentUser && members.includes(currentUser.uid));
    return `<div class="chat-card search-group-card">
      <div class="chat-card-avatar">${g.photo ? `<img src="${esc(g.photo)}" alt="">` : esc((g.name || 'G').slice(0,1).toUpperCase())}</div>
      <div class="chat-card-body">
        <div class="chat-card-header"><span class="chat-card-name">${esc(g.name || 'Group')}</span></div>
        <div class="chat-card-preview">@${esc(g.username || '')} · ${members.length || 1} members</div>
      </div>
      <button class="profile-pill-btn search-group-join" data-group-id="${esc(g.id)}" ${joined ? 'disabled' : ''} style="font-size:12px;padding:6px 12px">${joined ? 'Joined' : 'Join'}</button>
    </div>`;
  }).join('');

  container.innerHTML = (peopleHtml ? `<div class="settings-sec-label">People</div>${peopleHtml}` : '') +
    (groupHtml ? `<div class="settings-sec-label">Groups</div>${groupHtml}` : '');
}

$('searchResultsView')?.addEventListener('click', async e => {
  const btn = e.target.closest('.search-group-join');
  if (!btn || btn.disabled) return;
  if (!currentUser) { showToast('Sign in to join groups'); return; }
  const id = btn.dataset.groupId;
  btn.disabled = true;
  btn.textContent = 'Joining...';
  try {
    const { arrayUnion } = await import(FB_FS_URL);
    await updateDoc(doc(db, 'groups', id), { members: arrayUnion(currentUser.uid) });
    btn.textContent = 'Joined';
    showToast('Joined group');
  } catch (err) {
    console.warn('group join failed', err);
    btn.disabled = false;
    btn.textContent = 'Join';
    showToast('Could not join this group');
  }
});

function stopAllListeners() {
  unsubscribeMessages && unsubscribeMessages();
  unsubscribeChatMeta && unsubscribeChatMeta();
  unsubscribeUser && unsubscribeUser();
  unsubscribeRoster && unsubscribeRoster();
  unsubscribeMessages = null;
  unsubscribeChatMeta = null;
  unsubscribeUser = null;
  unsubscribeRoster = null;
  if (rosterRetryTimer) { clearTimeout(rosterRetryTimer); rosterRetryTimer = null; }
  rosterRetryCount = 0;
}

function stopChatListeners() {
  unsubscribeMessages && unsubscribeMessages();
  unsubscribeChatMeta && unsubscribeChatMeta();
  unsubscribeUser && unsubscribeUser();
  unsubscribeMessages = null;
  unsubscribeChatMeta = null;
  unsubscribeUser = null;
}

function clearSearchStateDeferred(immediate = false) {
  const hadSearch = $('searchResultsView')?.classList.contains('active') || $('appHeader')?.classList.contains('mode-search');
  const clearNow = () => {
    const inp = $('searchInput');
    if (inp) inp.value = '';
    $('searchBoxWrap')?.classList.remove('has-value', 'search-open');
    $('searchResultsView')?.classList.remove('active');
    const hdr = $('appHeader');
    if (hdr?.classList.contains('mode-search')) {
      hdr.classList.remove('mode-search');
      $('hdrSearchLayer')?.setAttribute('aria-hidden', 'true');
      $('btnToggleSearch')?.setAttribute('aria-expanded', 'false');
    }
  };
  if (immediate || !hadSearch || window.innerWidth >= 900) {
    clearNow();
  } else {
    $('searchInput')?.blur();
    clearTimeout(window.__nySearchClearT);
    window.__nySearchClearT = setTimeout(() => {
      if (appShell.classList.contains('in-chat')) clearNow();
    }, 270);
  }
}

function openChatView(peerUid, profile = null) {
  _seenMarkKey = '';
  window.__nyForceScrollAt = 0;
  window.__nyChatJump?.reset();
  setChannelComposer(false);
  cancelComposerMode();
  stopChatListeners();
  const _wasInChat = appShell.classList.contains('in-chat');
  chatSettleAt = _wasInChat ? 0 : Date.now() + 250;
  appShell.classList.add('in-chat');

  if (peerUid === UPDATES_UID) {
    activePeer = { uid: UPDATES_UID, username: 'updates', display: 'Updates', photoURL: UPDATES_PFP, isChannel: true };
    activeChatId = UPDATES_CHAT_ID;
    $('chatHeaderTitle').textContent = 'Updates';
    $('chatHeaderSubtitle').textContent = 'Official announcements';
    $('chatHeaderAvatar').innerHTML = `<img src="${UPDATES_PFP}" alt="Updates" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    $('chatHeaderAvatar').style.background = '#0d0d0d';
    clearSearchStateDeferred();
    setChannelComposer(true);
    subscribeToMessages(UPDATES_CHAT_ID);
    renderDirectsList();
    return;
  }

  if (peerUid === 'demo_leslie' || peerUid === 'demo_marvin' || peerUid === 'demo_jacob') {
    activePeer = {
      uid: peerUid,
      display: peerUid === 'demo_leslie' ? 'Leslie Alexander' : peerUid === 'demo_marvin' ? 'Marvin McKinney' : 'Jacob Jones',
      username: peerUid.replace('demo_', ''),
      isDemo: true
    };
    activeChatId = `demo_${peerUid}`;
    $('chatHeaderTitle').textContent = activePeer.display;
    $('chatHeaderSubtitle').textContent = 'Web Designer · Active now';
    $('chatHeaderAvatar').textContent = getInitials(activePeer.display);
    $('chatHeaderAvatar').style.background = getAvColor(activePeer.display);
    clearSearchStateDeferred();
    return;
  }

  if (currentUser) restoreChat(currentUser.uid, peerUid);

  const existingChannel = conversationList.find(c => c.otherUid === peerUid);
  profile = profile || (existingChannel && existingChannel.profile) || profileCache.get(peerUid) || {};

  activePeer = {
    uid: peerUid,
    username: profile.username || 'operator',
    display: profile.display || profile.username || 'Operator',
    photoURL: profile.photoURL || '',
    isYuki: isBot(peerUid)
  };

  activeChatId = getChatId(currentUser ? currentUser.uid : 'anon', peerUid);

  $('chatHeaderTitle').textContent = activePeer.display;
  $('chatHeaderSubtitle').textContent = activePeer.isYuki ? 'AI Companion' : `@${activePeer.username}`;

  if (activePeer.isYuki && BOTS[peerUid].pfp()) {
    $('chatHeaderAvatar').innerHTML = `<img class="yuki-pfp-img" src="${BOTS[peerUid].pfp()}" alt="${BOTS[peerUid].name}">`;
    $('chatHeaderAvatar').style.background = '#f6efe6';
  } else if (activePeer.photoURL) {
    $('chatHeaderAvatar').innerHTML = `<img src="${esc(pfpSrc(activePeer.photoURL))}" data-pfp-key="${esc(activePeer.uid)}" alt="Avatar" ${PFP_ERR}>`;
  } else {
    $('chatHeaderAvatar').innerHTML = `<img src="${pfpFallback(activePeer)}" alt="Avatar">`;
    $('chatHeaderAvatar').style.background = getAvColor(activePeer.username);
  }

  clearSearchStateDeferred();

  if (activePeer.isYuki && currentUser) {
    const _yid = activeChatId;
    seedYukiMessages(_yid);
    scaffoldMessages(_yid);
    const _yc = msgCache.get(_yid);
    if (_yc) renderMessages(_yid, _yc);
    setDoc(doc(db, 'chats', _yid), {
      users: [currentUser.uid, peerUid],
      [`participants.${currentUser.uid}`]: true,
      [`participants.${peerUid}`]: true,
      touchAt: serverTimestamp()
    }, { merge: true }).catch(e => console.warn('Yuki chat init:', e)).then(() => {
      if (activeChatId === _yid && !unsubscribeMessages) subscribeToMessages(_yid);
    });
    if (!unsubscribeMessages) subscribeToMessages(_yid);
  } else {
    subscribeToMessages(activeChatId);
  }
  if (!activePeer.isYuki) watchProfile(peerUid);

  if (currentUser && !activePeer.isYuki) {
    const _ex = conversationList.find(c => c.otherUid === peerUid);
    if (_ex && _ex.data && _ex.data.unread && _ex.data.unread[currentUser.uid] > 0) {
      _ex.data = { ..._ex.data, unread: { ..._ex.data.unread, [currentUser.uid]: 0 } };
    }
    updateDoc(doc(db, 'chats', activeChatId), {
      [`unread.${currentUser.uid}`]: 0
    }).catch(()=>{});

    setDoc(doc(db, 'chats', activeChatId), {
      users: [currentUser.uid, peerUid],
      [`participants.${currentUser.uid}`]: true,
      [`participants.${peerUid}`]: true,
      unread: { [currentUser.uid]: 0 },
      ...(_ex ? {} : { touchAt: serverTimestamp() })
    }, { merge: true }).catch(()=>{});
  }

  renderDirectsList();
}

function openYukiBotChat() {
  openChatView(YUKI_BOT_UID, {
    username: 'yuki_ai',
    display: 'BoBo',
    isYuki: true
  });
}

function openCocoBotChat() {
  openChatView(COCO_BOT_UID, {
    username: 'coco_ai',
    display: 'Coco',
    isYuki: true
  });
}

function applyPeerProfile(p) {
  if (!activePeer || activePeer.isYuki || activePeer.isDemo || !p) return;
  const oldPhoto = activePeer.photoURL || '';
  const oldName = activePeer.display;
  activePeer.username = p.username || activePeer.username;
  activePeer.display = p.display || p.username || activePeer.display;
  activePeer.photoURL = p.photoURL || '';

  $('chatHeaderTitle').textContent = activePeer.display;
  $('chatHeaderSubtitle').textContent = `@${activePeer.username}`;
  const ha = $('chatHeaderAvatar');
  if (activePeer.photoURL) {
    if (oldPhoto !== activePeer.photoURL || !ha.querySelector('img')) {
      ha.innerHTML = `<img src="${esc(pfpSrc(activePeer.photoURL))}" data-pfp-key="${esc(activePeer.uid)}" alt="Avatar" decoding="async" ${PFP_ERR}>`;
    }
  } else {
    if (!ha.querySelector('img[src^="data:"]')) ha.innerHTML = `<img src="${pfpFallback(activePeer)}" alt="Avatar">`;
    ha.style.background = getAvColor(activePeer.username);
  }

  if (oldPhoto !== activePeer.photoURL || oldName !== activePeer.display) {
    const bg = getAvColor(activePeer.username || 'Peer');
    $('messagesContainer').querySelectorAll('.chat-message-row:not(.is-mine)').forEach(row => {
      const av = row.querySelector('.msg-avatar');
      if (av) { av.innerHTML = avatarInner(activePeer, activePeer.display); av.style.background = bg; }
      const nm = row.querySelector('.msg-sender-name');
      if (nm) nm.textContent = activePeer.display;
    });
  }
}

const msgCache = new Map();
let renderedRows = new Map();
let renderedChatId = null;
let chatLoaded = false;
let chatSettleAt = 0;

function scaffoldMessages(chatId) {
  const box = $('messagesContainer');
  if (renderedChatId === chatId && $('typingIndicator') && box.contains($('typingIndicator'))) return false;
  renderedChatId = chatId;
  renderedRows = new Map();
  chatLoaded = false;
  box.classList.toggle('no-av', !(activePeer && (activePeer.isGroup || activePeer.isChannel)));
  box.innerHTML = `<div class="ny-loading" id="chatSkel"><span></span></div>
    <div class="typing-bar" id="typingIndicator">
      <div class="typing-dots"><span></span><span></span><span></span></div>
    </div>`;
  applyTyping();
  return true;
}
function chatSkelHtml() {
  const w = [[26, 70], [20, 52, 38], [32, 80], [22, 46], [28, 66, 44]];
  return '<div class="chat-skel" id="chatSkel" aria-hidden="true">' + w.map(r =>
    '<div class="sk-row"><span class="sk-av"></span><span class="sk-col"><i class="sk-l" style="width:' + r[0] + '%"></i>' +
    r.slice(1).map(x => '<i class="sk-l" style="width:' + x + '%"></i>').join('') + '</span></div>').join('') + '</div>';
}

function messageDayKey(ts) {
  const d = toDate(ts);
  if (!d) return 'unknown';
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
function formatMessageDate(ts) {
  const d = toDate(ts);
  if (!d) return '';
  const now = new Date();
  const todayKey = messageDayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = messageDayKey(yesterday);
  const key = messageDayKey(d);
  if (key === todayKey) return 'Today';
  if (key === yesterdayKey) return 'Yesterday';
  return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`;
}
function makeDateDivider(ts) {
  const el = document.createElement('div');
  el.className = 'date-divider message-date-divider';
  el.dataset.day = messageDayKey(ts);
  el.innerHTML = `<span class="date-pill">${esc(formatMessageDate(ts))}</span>`;
  return el;
}

function dcReplyHtml(msg) {
  if (!msg || !msg.replyTo || msg.deleted) return '';
  const by = msg.replyTo.by;
  const mine = !!(currentUser && by === currentUser.uid);
  const p = mine ? currentProfile : ((by && profileCache.get(by)) || (activePeer?.uid === by ? activePeer : { uid: by, username: senderLabel(by) }));
  const nm = mine ? ((currentProfile && (currentProfile.display || currentProfile.username)) || 'You') : ((p && (p.display || p.username)) || (activePeer && activePeer.display) || senderLabel(by));
  const y = !mine && !!(activePeer && activePeer.isYuki && BOTS[activePeer.uid].pfp());
  const av = y ? `<img class="yuki-pfp-img" src="${BOTS[activePeer.uid].pfp()}" alt="">` : avatarInner(p, nm);
  const bg = y ? '#f6efe6' : getAvColor((p && p.username) || nm);
  return `<span class="dc-conn" aria-hidden="true"></span><div class="msg-quote dc-reply" data-reply-id="${esc(msg.replyTo.id)}"><span class="dc-qav" style="background:${bg}">${av}</span><span class="dc-qcontent"><b class="dc-qn">${esc(nm)}</b> <span class="dc-qt">${esc(replyFullText(msg.replyTo))}</span></span></div>`;
}

function igReplyHtml(msg) {
  if (!msg || !msg.replyTo || msg.deleted) return '';
  const mineMsg = !!(currentUser && msg.by === currentUser.uid);
  const quotedMine = !!(currentUser && msg.replyTo.by === currentUser.uid);
  const peerName = (activePeer && activePeer.display) || senderLabel(msg.replyTo.by);
  let lbl;
  if (mineMsg) lbl = quotedMine ? 'You replied to yourself' : 'You replied to ' + peerName;
  else lbl = quotedMine ? 'Replied to you' : 'Replied to themselves';
  return `<div class="ig-reply"><div class="ig-lbl">${ICONS.reply}<span>${esc(lbl)}</span></div><div class="ig-qrow"><span class="ig-bar"></span><div class="ig-q ${quotedMine ? 'q-mine' : 'q-peer'}" data-reply-id="${esc(msg.replyTo.id)}">${esc(replyFullText(msg.replyTo))}</div></div></div>`;
}

const NAME_COLORS = [['#ef4444','#dc2626'], ['#3b82f6','#2563eb'], ['#ca8a04','#eab308'], ['#22c55e','#16a34a'], ['#a855f7','#9333ea'], ['#f97316','#ea580c'], ['#ec4899','#db2777'], ['#06b6d4','#0891b2']];
function nameColor(uid) {
  const idx = k => [...String(k || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % NAME_COLORS.length;
  const me = currentUser?.uid;
  let i = idx(uid);
  if (uid !== me && i === idx(me)) i = (i + 1) % NAME_COLORS.length;
  return NAME_COLORS[i];
}

function buildMessageRow(id, msg) {
  const isMine = msg.by === currentUser?.uid;
  const _gp = !isMine && activePeer && activePeer.isGroup ? (profileCache.get(msg.by) || { uid: msg.by, username: msg.byName || 'member' }) : null;
  const senderName = isMine ? (currentProfile?.display || 'You') : _gp ? (_gp.display || _gp.username || msg.byName || 'Member') : (activePeer?.display || 'Operator');
  const timeStr = formatClock(msg.at);

  const hdrPeer = isMine ? currentProfile : (_gp || activePeer || { uid: msg.by });
  const hdrYuki = !isMine && !!(activePeer && activePeer.isYuki && BOTS[activePeer.uid].pfp());
  const hdrAv = hdrYuki ? `<img class="yuki-pfp-img" src="${BOTS[activePeer.uid].pfp()}" alt="${BOTS[activePeer.uid].name}">` : avatarInner(hdrPeer, senderName);
  const hdrBg = hdrYuki ? '#f6efe6' : getAvColor((hdrPeer && hdrPeer.username) || senderName);

  const row = document.createElement('div');
  row.className = 'chat-message-row dc-row' + (isMine ? ' is-mine' : '');
  row.dataset.id = id;
  row.dataset.by = msg.by || '';
  const nc = nameColor(msg.by);
  row.style.setProperty('--nc-l', nc[0]);
  row.style.setProperty('--nc-d', nc[1]);
  row.innerHTML = `
    <div class="msg-bubble-wrap">
      ${dcReplyHtml(msg)}
      ${igReplyHtml(msg)}
      <div class="msg-avatar dc-av" style="background:${hdrBg}">${hdrAv}</div>
      <div class="dc-name"><span class="msg-sender-name dc-name-t">${esc(senderName)}</span><span class="dc-time"><span class="mt-t">${esc(formatClock12(msg.at))}</span>${MSG_TICK}</span></div>
      ${msgBubbleHtml(msg, timeStr)}
    </div>`;
  return row;
}

function renderMessages(chatId, items) {
  if (activeChatId !== chatId) return;
  const box = $('messagesContainer');
  let keep = null, keepTop = 0;
  if (renderedChatId === chatId && chatLoaded && Date.now() >= (window.__nyForceScrollAt || 0) && box.scrollHeight - box.scrollTop - box.clientHeight >= 140) {
    for (const el of box.children) {
      if (el.classList.contains('chat-message-row') && el.offsetTop + el.offsetHeight > box.scrollTop) { keep = el.dataset.id; keepTop = el.offsetTop - box.scrollTop; break; }
    }
  }
  renderMessagesNow(chatId, items);
  window.__rg_bubbleGroupJs?.();
  const row = keep && renderedRows.get(keep);
  if (row && row.isConnected) {
    const d = row.offsetTop - box.scrollTop - keepTop;
    if (Math.abs(d) >= 1) {
      const prev = box.style.scrollBehavior;
      box.style.scrollBehavior = 'auto';
      box.scrollTop += d;
      box.style.scrollBehavior = prev;
    }
  }
}

/* Many snapshots in one frame draw once */
let renderRaf = 0;
function scheduleRender(chatId) {
  if (renderRaf) return;
  renderRaf = requestAnimationFrame(() => {
    renderRaf = 0;
    const id = activeChatId;
    if (id && msgCache.has(id)) renderMessages(id, msgCache.get(id));
  });
}

const LIVE_LIMIT = 30;
const OLDER_PAGE = 50;
const olderStore = new Map();
// bot replies still being saved keep their place below the message they answer
const botSortAt = new Map();
const msgMs = i => { if (i.sortAt) return i.sortAt; const d = toDate(i.msg.at); return d ? d.getTime() : Date.now(); };
const toItem = d => ({ id: d.id, msg: d.data({ serverTimestamps: 'estimate' }), sortAt: d.metadata.hasPendingWrites ? botSortAt.get(d.id) : undefined });

function composeMessages(chatId) {
  const st = olderStore.get(chatId);
  if (!st) return;
  const live = st.live;
  const ids = new Set(live.map(i => i.id));
  const old = [...st.items.values()].filter(i => !ids.has(i.id)).sort((a, b) => msgMs(a) - msgMs(b));
  msgCache.set(chatId, yukiMergeLocal(chatId, yukiAfterCleared(chatId, old.concat(live))));
}

function patchOlder(chatId, id, patch) {
  const it = olderStore.get(chatId)?.items.get(id);
  if (!it) return;
  it.msg = { ...it.msg, ...patch };
  composeMessages(chatId);
  scheduleRender(chatId);
}

async function loadOlderMessages() {
  const chatId = activeChatId;
  const st = chatId && olderStore.get(chatId);
  if (!st || st.busy || st.done || !chatLoaded || !st.cursor) return;
  st.busy = true;
  try {
    const snap = await getDocs(query(collection(db, 'chats', chatId, 'messages'), orderBy('at', 'desc'), startAfter(st.cursor), limit(OLDER_PAGE)));
    if (olderStore.get(chatId) !== st) return;
    snap.docs.forEach(d => st.items.set(d.id, toItem(d)));
    if (snap.docs.length) st.cursor = snap.docs[snap.docs.length - 1];
    if (snap.docs.length < OLDER_PAGE && !snap.metadata?.fromCache) st.done = true;
    if (snap.docs.length) {
      st.paged = true;
      composeMessages(chatId);
      if (activeChatId === chatId) renderMessages(chatId, msgCache.get(chatId));
    }
  } catch (e) {
    console.warn('Older messages load failed', e);
  } finally {
    st.busy = false;
  }
}
$('messagesContainer')?.addEventListener('scroll', () => {
  if ($('messagesContainer').scrollTop < 400) loadOlderMessages();
}, { passive: true });
function renderMessagesNow(chatId, items) {
  if (activeChatId !== chatId) return;
  $('messagesContainer').classList.toggle('no-av', !(activePeer && (activePeer.isGroup || activePeer.isChannel)));
  { const _hid = hiddenSet(chatId); if (_hid.size) items = items.filter(i => !_hid.has(i.id)); }
  items = items.filter(i => !(i.msg && i.msg.deleted));
  const box = $('messagesContainer');
  scaffoldMessages(chatId);
  const typing = $('typingIndicator');
  const initial = !chatLoaded;
  chatLoaded = true;
  { const _sk = document.getElementById('chatSkel'); if (_sk) _sk.remove(); }

  let hint = $('emptyMsgHint');
  if (!items.length) {
    renderedRows.forEach(r => r.remove());
    renderedRows.clear();
    box.querySelectorAll('.message-date-divider').forEach(d => d.remove());
    if (!hint && !activePeer?.isDemo) {
      hint = document.createElement('p');
      hint.id = 'emptyMsgHint';
      hint.style.cssText = 'text-align:center;color:var(--text-muted);padding:30px 10px;font-size:13.5px';
      hint.textContent = activePeer?.isChannel ? 'No updates yet.' : activePeer?.isYuki ? `Say hello to ${activePeer.display}.` : 'No messages yet. Send the first message below.';
      typing.before(hint);
    }
    return;
  }
  if (hint) hint.remove();
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  const ids = new Set(items.map(i => i.id));
  const sigFor = m => (m.text || '') + '|' + (m.edited ? 1 : 0) + (m.deleted ? 1 : 0) + (m.forwarded ? 1 : 0) + (m.replyTo ? m.replyTo.id : '');
  const unclaimed = items.filter(i => i.msg.by === currentUser?.uid && !renderedRows.has(i.id)).map(i => sigFor(i.msg));
  renderedRows.forEach((el, id) => {
    if (ids.has(id)) return;
    if (String(id).startsWith('local_pending_')) {
      const k = unclaimed.indexOf(el.__sig);
      if (k !== -1) { unclaimed.splice(k, 1); return; }
    }
    el.remove(); renderedRows.delete(id);
  });
  const oldDividers = new Map();
  box.querySelectorAll('.message-date-divider').forEach(d => oldDividers.set(d.dataset.day, d));

  const frag = initial ? document.createDocumentFragment() : null;
  let anchor = null;
  let addedNew = false;
  let addedPeerCount = 0;
  let addedMine = false;
  let firstPeerRow = null;
  let lastDay = null;

  items.forEach(({ id, msg }) => {
    const day = messageDayKey(msg.at);
    if (day !== lastDay) {
      let divider = oldDividers.get(day);
      if (divider) {
        oldDividers.delete(day);
        const pill = divider.querySelector('.date-pill');
        const label = formatMessageDate(msg.at);
        if (pill && pill.textContent !== label) pill.textContent = label;
        if (initial) frag.appendChild(divider);
        else {
          const expected = anchor ? anchor.nextElementSibling : box.firstElementChild;
          if (expected !== divider) { anchor ? anchor.after(divider) : box.insertBefore(divider, box.firstElementChild); }
        }
      } else {
        divider = makeDateDivider(msg.at);
        if (initial) frag.appendChild(divider); else (anchor ? anchor.after(divider) : box.insertBefore(divider, box.firstElementChild));
      }
      anchor = divider;
      lastDay = day;
    }

    const timeStr = formatClock(msg.at);
    const sig = sigFor(msg);
    let row = renderedRows.get(id);
    const isOld = !!olderStore.get(chatId)?.items.has(id);
    if (!row && msg.by === currentUser?.uid) {
      for (const [_pid, _pel] of renderedRows) {
        if (String(_pid).startsWith('local_pending_') && _pel.__sig === sig) {
          renderedRows.delete(_pid);
          _pel.dataset.id = id;
          renderedRows.set(id, _pel);
          row = _pel;
          break;
        }
      }
    }
    if (!row) {
      row = buildMessageRow(id, msg);
      row.__sig = sig; row.__time = timeStr;
      renderedRows.set(id, row);
      if (!isOld) {
        addedNew = true;
        if (row.classList.contains('is-mine')) addedMine = true;
        else {
          addedPeerCount++; firstPeerRow = firstPeerRow || row;
        }
      }
      if (initial) frag.appendChild(row); else anchor.after(row);
    } else {
      if (row.__sig === sig && row.__time !== timeStr) {
        row.__time = timeStr;
        const dt = row.querySelector('.dc-time .mt-t'); if (dt) dt.textContent = timeStr;
        const mt = row.querySelector('.msg-time .mt-t'); if (mt) mt.textContent = timeStr;
      }
      if (row.__sig !== sig) {
        const nr = buildMessageRow(id, msg);
        nr.__sig = sig; nr.__time = timeStr;
        row.replaceWith(nr);
        renderedRows.set(id, nr);
        row = nr;
      }
      if (!initial && (!row.isConnected || anchor.nextElementSibling !== row)) anchor.after(row);
    }
    anchor = row;
  });
  if (initial) typing.before(frag);
  oldDividers.forEach(d => d.remove());
  try { window.__rg_bubbleGroupJs && window.__rg_bubbleGroupJs(); window.__rg_dcGroupJs && window.__rg_dcGroupJs(); } catch (e) {}

  if (!initial && addedPeerCount > 0) {
    clearTimeout(botTimers.get(chatId));
    botPending.delete(chatId);
    if (peerTypingChat === chatId) peerTypingChat = null;
    typing.classList.remove('active');
  }

  const forceSend = addedMine || (Date.now() < (window.__nyForceScrollAt || 0) && addedPeerCount === 0);
  if (initial) {
    window.__nyChatJump?.scrollToBottom(false);
    requestAnimationFrame(() => window.__nyChatJump?.scrollToBottom(false));
    window.__nyChatJump?.setUnreadCount(0);
  } else if (addedNew) {
    // sent messages slide up; incoming ones just show, with no animation at all
    window.__nyChatJump?.setUnreadCount(0);
    if (!addedMine) $('messagesContainer').getAnimations({ subtree: true }).forEach(a => { if (a.id === 'ny-slide') a.cancel(); });
    if (addedMine || nearBottom) window.__nyChatJump?.scrollToBottom(addedMine);
  }
  updateSeenIndicator();
}

let _seenMarkKey = '';
function markChatSeen() {
  return;
  try {
    if (!currentUser || !activePeer || activePeer.isYuki || activePeer.isDemo || activePeer.isChannel || !activeChatId) return;
    if (document.hidden || !appShell.classList.contains('in-chat')) return;
    const items = msgCache.get(activeChatId) || [];
    if (!items.length) return;
    let lastPeer = null;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.msg.by !== currentUser.uid && !String(it.id).startsWith('local_')) { lastPeer = it; break; }
    }
    const key = activeChatId + '|' + (lastPeer ? lastPeer.id : '');
    if (_seenMarkKey === key) return;
    _seenMarkKey = key;
    const cId = activeChatId, me = currentUser.uid;
    updateDoc(doc(db, 'chats', cId), { ['seenAt.' + me]: serverTimestamp() }).catch(() => {
      setDoc(doc(db, 'chats', cId), { seenAt: { [me]: serverTimestamp() } }, { merge: true }).catch(() => {});
    });
    items.filter(it => it.msg.by !== me && it.msg.seen === false && !String(it.id).startsWith('local_')).slice(-50).forEach(it => {
      updateDoc(doc(db, 'chats', cId, 'messages', it.id), { seen: true }).catch(() => {});
    });
  } catch (e) { console.warn('markChatSeen', e); }
}
function updateSeenIndicator() {
  requestAnimationFrame(paintTicks);
}
function paintTicks() {
  try {
    const box = $('messagesContainer');
    if (!box || !currentUser || !activeChatId) return;
    const items = new Map((msgCache.get(activeChatId) || []).map(i => [String(i.id), i.msg]));
    const peer = activePeer && activePeer.uid;
    const conv = conversationList.find(c => c.chatId === activeChatId || c.otherUid === peer);
    const peerSeen = conv?.data?.seenAt ? toDate(conv.data.seenAt[peer]) : null;
    let unread = conv?.data?.unread?.[peer];
    const rows = [...box.querySelectorAll('.chat-message-row')];
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i]; if (!r.classList.contains('is-mine')) continue;
      const id = String(r.dataset.id), m = items.get(id);
      let seen = false;
      if (m && !id.startsWith('local_pending_')) {
        const at = toDate(m.at);
        seen = m.seen === true || !!(peerSeen && at && peerSeen >= at);
        if (!seen && typeof unread === 'number') { if (unread > 0) unread--; else seen = true; }
      }
      r.classList.toggle('seen', seen);
    }
    let last = false;
    for (let i = rows.length - 1, end = true; i >= 0; i--) {
      const r = rows[i];
      if (end) { last = r.classList.contains('seen'); end = false; }
      if (r.classList.contains('grp-start')) { r.classList.toggle('gseen', last); end = true; }
    }
  } catch (e) { console.warn('paintTicks', e); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { _seenMarkKey = ''; markChatSeen(); } });

function subscribeToMessages(chatId) {
  if (!chatId || window.__msgSubOk === chatId && unsubscribeMessages) return;
  const box = $('messagesContainer');

  window.__nyChatOpenedAt = Date.now();
  const fresh = scaffoldMessages(chatId);
  watchPeerTyping(chatId);
  applyTyping();
  let cached = msgCache.get(chatId);
  if (cached && cached.length > LIVE_LIMIT) { cached = cached.slice(-LIVE_LIMIT); msgCache.set(chatId, cached); }
  const store = { items: new Map(), live: [], cursor: null, paged: false, busy: false, done: false };
  olderStore.set(chatId, store);
  if (cached) renderMessages(chatId, cached);
  else if (!fresh) box.scrollTop = box.scrollHeight;

  unsubscribeMessages = onSnapshot(query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('at', 'desc'),
    limit(LIVE_LIMIT)
  ), snap => {
    if (activeChatId !== chatId) return;
    window.__msgSubOk = chatId; window.__msgSubRetry = 0;
    const live = snap.docs.slice().reverse().map(toItem).sort((a, b) => msgMs(a) - msgMs(b));
    /* messages pushed out of the live window stay on screen once history was opened */
    if ((store.paged || store.busy) && live.length >= LIVE_LIMIT) {
      const ids = new Set(live.map(i => i.id)), first = msgMs(live[0]);
      store.live.forEach(i => { if (!ids.has(i.id) && msgMs(i) <= first) store.items.set(i.id, i); });
    }
    store.live = live;
    if (!store.paged && !store.busy) {
      store.cursor = snap.docs.length >= LIVE_LIMIT ? snap.docs[snap.docs.length - 1] : null;
    }
    composeMessages(chatId);

    const lastMsgDoc = snap.docs[0];
    if (lastMsgDoc && activePeer && !activePeer.isYuki) {
      const lastData = lastMsgDoc.data({ serverTimestamps: 'estimate' });
      const localEntry = conversationList.find(c => c.otherUid === activePeer.uid);
      if (localEntry && lastData) {
        localEntry.data = { ...localEntry.data, lastMsg: plainText(lastData.deleted ? 'This message was deleted' : (lastData.text || '')).slice(0, 80), lastMsgAt: lastData.at || new Date(), touchAt: lastData.at || new Date(), lastMsgBy: lastData.by || localEntry.data.lastMsgBy };
        scheduleRenderDirects();
      }
    }

    const run = () => { if (activeChatId === chatId) scheduleRender(chatId); };
    const wait = chatSettleAt - Date.now();
    if (wait > 0 && !chatLoaded) setTimeout(run, wait); else run();
    markChatSeen();

    const last = snap.docs[0];
    if (last && currentUser && !activePeer?.isYuki && !activePeer?.isDemo && last.data().by !== currentUser.uid) {
      const it = conversationList.find(c => c.chatId === chatId);
      if (it && it.data.unread && it.data.unread[currentUser.uid] > 0) {
        it.data = { ...it.data, unread: { ...it.data.unread, [currentUser.uid]: 0 } };
        renderDirectsList();
        updateDoc(doc(db, 'chats', chatId), { [`unread.${currentUser.uid}`]: 0 }).catch(()=>{});
      }
    }
  }, err => {
    console.error('Messages sync error:', err);
    window.__msgSubOk = null;
    if (activeChatId === chatId) document.getElementById('chatSkel')?.remove();
    if (activePeer && activePeer.isGroup && activeChatId === chatId) { msgCache.set(chatId, yukiMergeLocal(chatId, [])); renderMessages(chatId, msgCache.get(chatId)); }
    if (activeChatId === chatId && (window.__msgSubRetry || 0) < 4) {
      window.__msgSubRetry = (window.__msgSubRetry || 0) + 1;
      setTimeout(() => {
        if (activeChatId === chatId && window.__msgSubOk !== chatId) {
          unsubscribeMessages && unsubscribeMessages();
          unsubscribeMessages = null;
          subscribeToMessages(chatId);
        }
      }, 1500 * window.__msgSubRetry);
    }
  });
}

function yukiLocalKey(chatId) { return 'yukiLocalMsgs:' + chatId; }
function yukiLocalLoad(chatId) { try { return JSON.parse(localStorage.getItem(yukiLocalKey(chatId)) || '[]'); } catch (e) { return []; } }
function yukiLocalAdd(chatId, text, by = YUKI_BOT_UID, extra = {}) {
  const arr = yukiLocalLoad(chatId).slice(-50);
  arr.push({ id: 'local_' + Date.now(), text, by, at: Date.now(), seen: true, ...extra });
  try { localStorage.setItem(yukiLocalKey(chatId), JSON.stringify(arr)); } catch (e) {}
}
function grpLocalLoad(chatId) { try { return JSON.parse(localStorage.getItem('grpLocalMsgs:' + chatId) || '[]'); } catch (e) { return []; } }
function grpLocalAdd(chatId, m) {
  const arr = grpLocalLoad(chatId).slice(-80);
  arr.push({ id: 'local_' + Date.now() + Math.random().toString(36).slice(2, 5), ...m, at: Date.now(), seen: true });
  try { localStorage.setItem('grpLocalMsgs:' + chatId, JSON.stringify(arr)); } catch (e) {}
}
function yukiMergeLocal(chatId, items) {
  if (activePeer && activePeer.isGroup) {
    const loc = grpLocalLoad(chatId); if (!loc.length) return items;
    const ms = i => { const d = toDate(i.msg.at); return d ? d.getTime() : Date.now(); };
    return items.concat(loc.map(l => ({ id: l.id, msg: l }))).sort((a, b) => ms(a) - ms(b));
  }
  if (!activePeer || !activePeer.isYuki) return items;
  const local = yukiLocalLoad(chatId);
  if (!local.length) return items;
  const have = new Set(items.filter(i => i.msg && i.msg.by === activePeer.uid).map(i => i.msg.text));
  const ids = new Set(items.map(i => i.id));
  const extra = local.filter(l => l.docId ? !ids.has(l.docId) : !have.has(l.text)).map(l => ({ id: l.id, msg: { ...l, seen: true } }));
  if (!extra.length) return items;
  return items.concat(extra).sort((a, b) => msgMs(a) - msgMs(b));
}

const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;
const ICONS = {
  reply: '<svg viewBox="0 0 24 24"><path d="M9.5 6.5 4 12l5.5 5.5"/><path d="M4 12h9.5a6.5 6.5 0 0 1 6.5 6.5V19"/></svg>',
  forward: '<svg viewBox="0 0 24 24"><path d="m14.5 6.5 5.5 5.5-5.5 5.5"/><path d="M20 12h-9.5A6.5 6.5 0 0 0 4 18.5V19"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h3.6L19 8.6a2.1 2.1 0 0 0 0-3L18.4 5a2.1 2.1 0 0 0-3 0L4 16.4z"/><path d="m13.5 6.9 3.6 3.6"/></svg>',
  del: '<svg viewBox="0 0 24 24"><path d="M4.5 7h15"/><path d="M9.5 7V4.8c0-.4.3-.8.8-.8h3.4c.5 0 .8.4.8.8V7"/><path d="M6.5 7l.8 11.6c.1 1 .9 1.9 1.9 1.9h5.6c1 0 1.8-.9 1.9-1.9L17.5 7"/><path d="M10 11v6M14 11v6"/></svg>'
};
ICONS.delall = ICONS.del;
ICONS.copy = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/></svg>';
const ICON_FWD = '<svg viewBox="0 0 24 24"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>';

let replyTarget = null;
let editTarget = null;
let menuMsgId = null;
let menuOpenedAt = 0;
let fwdMsg = null;
const fwdSel = new Set();

const MSG_COLORS = ['red', 'orange', 'green', 'blue', 'purple'];
const plainText = t => String(t || '').replace(/\[\/?(?:red|orange|green|blue|purple)\]|\*\*|__(?=\S)|(?<=\S)__/g, '').replace(/^#{1,3} /gm, '');
function fmtMsg(text) {
  const links = [];
  const src = String(text || '').replace(/[\u0001\u0002]/g, '').replace(/(?:[\s\u00AD\u034F\u200B-\u200F\u2060-\u2064\u2800\u3164\uFEFF]|\n#{1,3}(?=\s|$))+$/, '').replace(/(?:https?:\/\/|www\.)[^\s<>\[\]]+/gi, m => {
    const tail = (/(?:\*\*|__|[.,!?;:)'"])+$/.exec(m) || [''])[0], url = m.slice(0, m.length - tail.length);
    links.push(url); return '\u0001' + (links.length - 1) + '\u0002' + tail;
  });
  const inline = line => {
    let h = esc(line).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<i>$1</i>');
    MSG_COLORS.forEach(c => { h = h.replace(new RegExp('\\[' + c + '\\](.+?)\\[/' + c + '\\]', 'g'), '<span class="fc-' + c + '">$1</span>'); });
    return h;
  };
  let out = '';
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    const hd = /^#{1,3} (.*)$/.exec(line);
    if (hd) out += '<span class="msg-h">' + inline(hd[1]) + '</span>' + (i < lines.length - 1 ? '<span class="msg-br">\n</span>' : '');
    else out += inline(line) + (i < lines.length - 1 ? '\n' : '');
  });
  return out.replace(/\u0001(\d+)\u0002/g, (m, n) => {
    const u = links[+n], href = /^www\./i.test(u) ? 'https://' + u : u;
    return '<a class="msg-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + '</a>';
  });
}
const snippet = t => plainText(t).replace(/\s+/g, ' ').trim().slice(0, 120);
const fullText = t => String(t || '').trim().slice(0, 2000);
function replyFullText(r) {
  try {
    const it = (msgCache.get(activeChatId) || []).find(i => i.id === r.id);
    if (it && !it.msg.deleted && it.msg.text) return replyCap(it.msg.text);
  } catch (e) {}
  return replyCap(r.text);
}
function replyCap(t) {
  t = plainText(t);
  return t.length > 500 ? t.slice(0, 500).trimEnd() + '…' : t;
}
const canEdit = msg => {
  if (!msg || msg.deleted || !currentUser || msg.by !== currentUser.uid) return false;
  const d = toDate(msg.at);
  return !!d && (Date.now() - d.getTime()) < EDIT_WINDOW_MS;
};
function senderLabel(by) {
  if (currentUser && by === currentUser.uid) return 'You';
  if (isBot(by)) return BOTS[by].name;
  if (activePeer && activePeer.isGroup) { const p = profileCache.get(by); return (p && (p.display || p.username)) || 'Member'; }
  return (activePeer && activePeer.display) || 'Operator';
}
const MSG_TICK = '<svg class="mt-tick" viewBox="0 0 26 18" aria-hidden="true"><path d="M2 9.5l5 5L18 3.5"/><path class="t2" d="M11.8 13.2l1.3 1.3L24 3.5"/></svg>';
const isEmojiOnly = t => { const v = String(t || '').trim(); return /[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(v) && !/[\u00a9\u00ae\u2122]/.test(v) && /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\u200d\ufe0f\u{e0020}-\u{e007f}]|\s)+$/u.test(v); };
function msgBubbleHtml(msg, timeStr) {
  if (msg.deleted) {
    return `<div class="msg-bubble is-deleted"><span class="msg-text">This message was deleted</span><span class="msg-time">${esc(timeStr)}</span></div>`;
  }
  const emo = !msg.forwarded && !msg.replyTo && !msg.img && isEmojiOnly(msg.text);
  let h = `<div class="msg-bubble${emo ? ' emo' : ''}${msg.img && !String(msg.text || '').trim() ? ' ph' : ''}">`;
  if (msg.forwarded) h += `<div class="msg-fwd">${ICON_FWD}<span>Forwarded</span></div>`;
  if (msg.replyTo) h += `<div class="msg-quote" data-reply-id="${esc(msg.replyTo.id)}"><span class="msg-quote-content"><b>${esc(senderLabel(msg.replyTo.by))}</b> <span>${esc(replyFullText(msg.replyTo))}</span></span></div>`;
  if (msg.img && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(msg.img)) h += `<img class="msg-photo" src="${msg.img}" alt="Photo">`;
  h += `<span class="msg-text">${fmtMsg(msg.text)}</span><span class="msg-time">${msg.edited ? '<span class="msg-ed">edited \u00b7 </span>' : ''}<span class="mt-t">${esc(timeStr)}</span>${MSG_TICK}</span></div>`;
  return h;
}

const hiddenKey = c => 'yukiHidden:' + c;
function hiddenSet(c) {
  const out = new Set();
  try { JSON.parse(localStorage.getItem(hiddenKey(c)) || '[]').forEach(x => out.add(x)); } catch (e) {}
  try { (((currentProfile && currentProfile.hiddenMsgs) || {})[c] || []).forEach(x => out.add(x)); } catch (e) {}
  return out;
}
function saveHidden(c, set) {
  const arr = [...set].slice(-500);
  try { localStorage.setItem(hiddenKey(c), JSON.stringify(arr)); } catch (e) {}
  try {
    if (currentUser && currentProfile) {
      currentProfile.hiddenMsgs = { ...(currentProfile.hiddenMsgs || {}), [c]: arr };
      __yProfSave(currentUser.uid, { hiddenMsgs: { [c]: arr } });
    }
  } catch (e) {}
}

function seedYukiMessages(chatId) {
  if (!currentUser || activePeer?.uid === COCO_BOT_UID) return;
  const flag = 'yukiSeeded:' + chatId;
  try { if (localStorage.getItem(flag)) return; } catch (e) { return; }
  const now = Date.now();
  const arr = yukiLocalLoad(chatId);
  arr.push({ id: 'local_seed_1', text: 'hello', by: YUKI_BOT_UID, at: now - 120000, seen: true });
  arr.push({ id: 'local_seed_2', text: 'how are you', by: currentUser.uid, at: now - 60000, seen: true });
  try { localStorage.setItem(yukiLocalKey(chatId), JSON.stringify(arr)); localStorage.setItem(flag, '1'); } catch (e) {}
}
function yukiLocalPatch(chatId, id, patch) {
  const arr = yukiLocalLoad(chatId);
  const i = arr.findIndex(x => x.id === id);
  if (i < 0) return false;
  arr[i] = { ...arr[i], ...patch };
  try { localStorage.setItem(yukiLocalKey(chatId), JSON.stringify(arr)); } catch (e) {}
  return true;
}
function refreshYukiLocal(chatId) {
  const base = (msgCache.get(chatId) || []).filter(i => !String(i.id).startsWith('local_'));
  msgCache.set(chatId, yukiMergeLocal(chatId, base));
  if (activeChatId === chatId) renderMessages(chatId, msgCache.get(chatId));
}

function showComposerBar(label, text) {
  $('replyBarLabel').textContent = label;
  $('replyBarText').textContent = text;
  $('replyBar').classList.add('show');
}
function clearComposerMode() {
  replyTarget = null;
  editTarget = null;
  $('replyBar')?.classList.remove('show');
}
function cancelComposerMode() {
  if (editTarget) {
    const i = $('chatInputText');
    if (i) { i.value = ''; i.style.height = '36px'; }
    $('btnSendMessage')?.classList.remove('can-send');
  }
  clearComposerMode();
}
$('replyBarClose')?.addEventListener('click', cancelComposerMode);

function startReply(id, msg) {
  if (activePeer?.isChannel && !isUpdatesAdmin()) return;
  cancelComposerMode();
  replyTarget = { id, by: msg.by, text: fullText(msg.text) };
  showComposerBar('Replying to ' + senderLabel(msg.by), replyTarget.text);
  $('chatInputText')?.focus();
}
function startEdit(id, msg) {
  cancelComposerMode();
  editTarget = { id };
  showComposerBar('Edit message', snippet(msg.text));
  const i = $('chatInputText');
  i.value = msg.text || '';
  i.style.height = '36px';
  i.style.height = Math.min(i.scrollHeight, 120) + 'px';
  $('btnSendMessage')?.classList.add('can-send');
  i.focus();
  try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {}
}

function syncLastMsg(cId, id, text) {
  const list = msgCache.get(cId) || [];
  const last = list[list.length - 1];
  if (!last || last.id !== id || String(id).startsWith('local_')) return;
  const t = plainText(text).slice(0, 80);
  setDoc(doc(db, 'chats', cId), { lastMsg: t }, { merge: true }).catch(() => {});
  const le = conversationList.find(c => c.chatId === cId);
  if (le) { le.data = { ...le.data, lastMsg: t }; renderDirectsList(); }
}

async function submitEdit(text) {
  const t = editTarget;
  const cId = activeChatId;
  if (!t || !cId) return;
  const cur = (msgCache.get(cId) || []).find(i => i.id === t.id);
  if (!cur || cur.msg.deleted) { cancelComposerMode(); showToast('Message is no longer available'); return; }
  if (!canEdit(cur.msg)) { cancelComposerMode(); showToast('Edit time (24 hours) is over'); return; }
  if (text === cur.msg.text) { cancelComposerMode(); return; }
  cancelComposerMode();
  try {
    if (String(t.id).startsWith('local_')) {
      yukiLocalPatch(cId, t.id, { text, edited: true });
      refreshYukiLocal(cId);
    } else {
      await updateDoc(doc(db, 'chats', cId, 'messages', t.id), { text, edited: true, editedAt: serverTimestamp() });
      patchOlder(cId, t.id, { text, edited: true });
      syncLastMsg(cId, t.id, text);
    }
    showToast('Message edited');
  } catch (e) {
    console.error('Edit error:', e);
    showToast('Could not edit message');
  }
}

function deleteForMe(id) {
  const cId = activeChatId;
  if (!cId) return;
  const set = hiddenSet(cId);
  set.add(id);
  saveHidden(cId, set);
  renderMessages(cId, msgCache.get(cId) || []);
  try { renderDirectsList(); } catch (e) {}
  showToast('Deleted for you');
}
async function deleteForEveryone(id) {
  const cId = activeChatId;
  if (!cId) return;
  const patch = { deleted: true, text: '', replyTo: null, forwarded: false, edited: false };
  try {
    if (String(id).startsWith('local_')) {
      yukiLocalPatch(cId, id, patch);
      refreshYukiLocal(cId);
    } else {
      await updateDoc(doc(db, 'chats', cId, 'messages', id), patch);
      patchOlder(cId, id, patch);
      syncLastMsg(cId, id, 'This message was deleted');
    }
    showToast('Message deleted');
  } catch (e) {
    console.error('Delete error:', e);
    showToast('Could not delete message');
  }
}

function updateFwdBtn() {
  const b = $('btnFwdSend');
  if (!b) return;
  b.disabled = !fwdSel.size;
  b.textContent = fwdSel.size ? 'Send (' + fwdSel.size + ')' : 'Send';
}
function openForward(msg) {
  fwdMsg = { text: msg.text };
  fwdSel.clear();
  const blocked = (currentProfile && currentProfile.blockedUids) || [];
  const list = conversationList.filter(c => !blocked.includes(c.otherUid));
  $('fwdList').innerHTML = list.length ? list.map(c => {
    const p = c.profile && c.profile.uid ? c.profile : { ...(c.profile || {}), uid: c.otherUid };
    const name = p.display || p.username || 'Operator';
    return `<button class="fwd-item" data-fwd="${esc(c.otherUid)}"><div class="chat-card-avatar" style="background:${getAvColor(p.username || name)}">${avatarInner(p, name)}</div><span class="fwd-name">${esc(name)}</span><span class="fwd-check"></span></button>`;
  }).join('') : '<p style="text-align:center;color:var(--text-muted);padding:24px 10px;font-size:13.5px">No contacts yet. Start a chat first.</p>';
  updateFwdBtn();
  const m = $('forwardModal');
  m.classList.remove('active');
  void m.offsetWidth;
  requestAnimationFrame(() => m.classList.add('active'));
  $('masterScrim')?.classList.add('active');
}
function closeForward() {
  $('forwardModal')?.classList.remove('active');
  $('masterScrim')?.classList.remove('active');
}
async function sendForward() {
  if (!fwdMsg || !fwdSel.size || !currentUser) return;
  const text = fwdMsg.text;
  const uids = [...fwdSel];
  closeForward();
  let ok = 0;
  for (const uid of uids) {
    const cId = getChatId(currentUser.uid, uid);
    try {
      await addDoc(collection(db, 'chats', cId, 'messages'), {
        text, by: currentUser.uid, at: serverTimestamp(), seen: false, forwarded: true
      });
      await setDoc(doc(db, 'chats', cId), {
        users: [currentUser.uid, uid],
        [`participants.${currentUser.uid}`]: true,
        [`participants.${uid}`]: true,
        lastMsg: plainText(text).slice(0, 80),
        lastMsgAt: serverTimestamp(),
        lastMsgBy: currentUser.uid,
        touchAt: serverTimestamp(),
        unread: { [uid]: increment(1), [currentUser.uid]: 0 }
      }, { merge: true });
      ok++;
    } catch (e) { console.error('Forward error:', e); }
  }
  showToast(ok ? 'Forwarded to ' + ok + ' chat' + (ok > 1 ? 's' : '') : 'Could not forward');
}
$('fwdList')?.addEventListener('click', e => {
  const b = e.target.closest('.fwd-item');
  if (!b) return;
  const uid = b.dataset.fwd;
  if (fwdSel.has(uid)) { fwdSel.delete(uid); b.classList.remove('sel'); }
  else { fwdSel.add(uid); b.classList.add('sel'); }
  updateFwdBtn();
});
$('btnFwdCancel')?.addEventListener('click', closeForward);
$('btnFwdSend')?.addEventListener('click', sendForward);
$('masterScrim')?.addEventListener('click', () => $('forwardModal')?.classList.remove('active'));

const msgMenuEl = $('msgMenu');
const msgMenuScrim = $('msgMenuScrim');
function closeMsgMenu() {
  msgMenuEl?.classList.remove('open');
  msgMenuScrim?.classList.remove('open');
  msgsBox.querySelectorAll('.chat-message-row.menu-active').forEach(r => r.classList.remove('menu-active'));
  msgsBox.classList.remove('menu-open');
  menuMsgId = null;
}
function copyText(t) {
  const fb = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(fb); else fb();
  showToast('Copied');
}
function openMsgMenu(row, pt) {
  if (!row || !activePeer || activePeer.isDemo || !currentUser || !msgMenuEl) return;
  const id = row.dataset.id;
  const item = (msgCache.get(activeChatId) || []).find(i => i.id === id);
  if (!item) return;
  const msg = item.msg;
  const mine = msg.by === currentUser.uid;
  const acts = [];
  if (!msg.deleted) {
    if (!(activePeer.isChannel && !isUpdatesAdmin())) acts.push(['reply', ICONS.reply, 'Reply']);
    acts.push(['forward', ICONS.forward, 'Forward']);
    if (msg.text) acts.push(['copy', ICONS.copy, 'Copy']);
    if (!activePeer.isChannel || isUpdatesAdmin()) if (mine && canEdit(msg)) acts.push(['edit', ICONS.edit, 'Edit']);
  }
  acts.push(['delme', ICONS.del, 'Delete for me', 1]);
  if (!msg.deleted && mine) acts.push(['delall', ICONS.delall, 'Delete for everyone', 1]);

  msgsBox.querySelectorAll('.chat-message-row.menu-active').forEach(r => r.classList.remove('menu-active'));
  const _d = toDate(msg.at);
  const _hdr = _d ? `<div class="msg-menu-time">${esc(formatMessageDate(msg.at).toUpperCase() + ' ' + formatClock(msg.at))}</div>` : '';
  msgMenuEl.innerHTML = _hdr + acts.map(a => `<button class="msg-menu-row${a[3] ? ' danger' : ''}" data-act="${a[0]}" data-uid="${esc(a[4] || '')}">${a[1]}<span>${a[2]}</span></button>`).join('');
  menuMsgId = id;
  row.classList.add('menu-active');

  const shell = appShell.getBoundingClientRect();
  const br = row.querySelector('.msg-bubble').getBoundingClientRect();
  const W = msgMenuEl.offsetWidth || 252, H = msgMenuEl.offsetHeight || (acts.length * 48 + 52);
  let left = mine ? br.right - shell.left - W : br.left - shell.left;
  left = Math.max(10, Math.min(left, shell.width - W - 10));
  let top = br.bottom - shell.top + 8, below = true;
  if (top + H > shell.height - 8) { top = br.top - shell.top - H - 8; below = false; }
  top = Math.max(8, Math.min(top, shell.height - H - 8));
  if (pt) {
    const x = pt.x - shell.left, y = pt.y - shell.top;
    left = mine ? x - W : x;
    if (left < 10) left = x; else if (left + W > shell.width - 10) left = x - W;
    left = Math.max(10, Math.min(left, shell.width - W - 10));
    below = y + 8 + H <= shell.height - 8;
    top = Math.max(8, Math.min(below ? y + 8 : y - H - 8, shell.height - H - 8));
  }
  msgMenuEl.style.transformOrigin = (below ? 'top ' : 'bottom ') + (mine ? 'right' : 'left');
  msgsBox.classList.add('menu-open');
  msgMenuEl.style.left = left + 'px';
  msgMenuEl.style.top = top + 'px';
  msgMenuScrim.classList.add('open');
  void msgMenuEl.offsetWidth;
  msgMenuEl.classList.add('open');
  menuOpenedAt = Date.now();
  try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
}
msgMenuEl?.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const id = menuMsgId;
  const act = b.dataset.act;
  const item = (msgCache.get(activeChatId) || []).find(i => i.id === id);
  closeMsgMenu();
  if (!item) return;
  if (act === 'reply') startReply(id, item.msg);
  else if (act === 'forward') openForward(item.msg);
  else if (act === 'copy') copyText(item.msg.text || '');
  else if (act === 'edit') startEdit(id, item.msg);
  else if (act === 'delme') deleteForMe(id);
  else if (act === 'delall') deleteForEveryone(id);
});
(function () {
  const editable = n => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return !!(el && el.closest && el.closest('input,textarea,[contenteditable="true"],[contenteditable=""]')); };
  ['copy', 'cut'].forEach(ev => document.addEventListener(ev, e => { if (!editable(e.target)) e.preventDefault(); }, true));
  document.addEventListener('selectstart', e => { if (!editable(e.target)) e.preventDefault(); }, true);
  document.addEventListener('contextmenu', e => { if (!editable(e.target)) e.preventDefault(); }, true);
  if (!(window.Highlight && window.CSS && CSS.highlights) || !msgsBox) return;
  const hl = new Highlight(); CSS.highlights.set('yk-sel', hl);
  let range = null, textEl = null, bar = null, lastT = 0, lastX = 0, lastY = 0, hideT = 0;
  const caretAt = (x, y) => {
    try {
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) return { n: r.startContainer, o: r.startOffset }; }
      if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) return { n: p.offsetNode, o: p.offset }; }
    } catch (e) {}
    return null;
  };
  const wordRange = (el, x, y) => {
    const r = document.createRange(), c = caretAt(x, y);
    if (c && c.n && c.n.nodeType === 3 && el.contains(c.n)) {
      const d = c.n.data, W = /[\p{L}\p{N}_'\u2019]/u; let a = Math.min(c.o, d.length), b = a;
      while (a > 0 && W.test(d[a - 1])) a--; while (b < d.length && W.test(d[b])) b++;
      if (b > a) { r.setStart(c.n, a); r.setEnd(c.n, b); return r; }
    }
    r.selectNodeContents(el); return r;
  };
  const getBar = () => {
    if (bar) return bar;
    bar = document.createElement('div'); bar.className = 'yk-selbar';
    bar.addEventListener('pointerdown', e => e.preventDefault());
    bar.addEventListener('mousedown', e => e.preventDefault());
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b || !range) return;
      const k = b.dataset.k, el = textEl;
      if (k === 'copy') { copyText(range.toString()); clear(); }
      else if (k === 'all') { range = document.createRange(); range.selectNodeContents(el); hl.clear(); hl.add(range); place(); }
      else if (k === 'reply') {
        const row = el.closest('.chat-message-row'), id = row && row.dataset.id;
        const item = (msgCache.get(activeChatId) || []).find(i => i.id === id);
        clear(); if (item) startReply(id, item.msg);
      }
    });
    document.body.appendChild(bar); return bar;
  };
  const place = () => {
    if (!range || !bar) return;
    const rc = range.getBoundingClientRect(), bw = bar.offsetWidth, bh = bar.offsetHeight;
    let top = rc.top - bh - 10; if (top < 8) top = rc.bottom + 10;
    const left = Math.max(8, Math.min(innerWidth - bw - 8, rc.left + rc.width / 2 - bw / 2));
    bar.style.left = left + 'px'; bar.style.top = top + 'px';
  };
  const clear = () => {
    hl.clear(); range = null; textEl = null;
    if (bar) { bar.classList.remove('on'); clearTimeout(hideT); }
  };
  const select = (el, x, y) => {
    const b = getBar(), canReply = !(activePeer && activePeer.isChannel && !isUpdatesAdmin());
    range = wordRange(el, x, y); textEl = el;
    b.innerHTML = '<button type="button" data-k="copy">Copy</button><button type="button" data-k="all">Select all</button>' + (canReply ? '<button type="button" data-k="reply">Reply</button>' : '');
    hl.clear(); hl.add(range); place();
    requestAnimationFrame(() => { place(); b.classList.add('on'); });
  };
  msgsBox.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' && e.button) return;
    const t = e.target.closest && e.target.closest('.msg-text');
    if (!t || !t.closest('.msg-bubble') || t.closest('.is-deleted')) { lastT = 0; return; }
    const now = Date.now();
    if (now - lastT < 320 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 28) { lastT = 0; select(t, e.clientX, e.clientY); }
    else { lastT = now; lastX = e.clientX; lastY = e.clientY; }
  }, true);
  document.addEventListener('pointerdown', e => { if (range && !(bar && bar.contains(e.target))) clear(); }, true);
  msgsBox.addEventListener('scroll', () => { if (range) clear(); }, { passive: true });
  window.addEventListener('resize', () => { if (range) clear(); });
  new MutationObserver(() => { if (range && !range.startContainer.isConnected) clear(); }).observe(msgsBox, { childList: true, subtree: true });
})();
msgMenuScrim?.addEventListener('click', () => { if (Date.now() - menuOpenedAt > 350) closeMsgMenu(); });
msgMenuScrim?.addEventListener('contextmenu', e => e.preventDefault());
msgsBox.addEventListener('scroll', () => { if (menuMsgId) closeMsgMenu(); }, { passive: true });

let lpTimer = 0, lpX = 0, lpY = 0, lpFiredAt = 0;
let lpRow = null;
const lpCancel = () => { clearTimeout(lpTimer); lpTimer = 0; if (lpRow) { lpRow.classList.remove('lp-hold'); lpRow = null; } };
msgsBox.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const bubble = e.target.closest('.msg-bubble');
  if (!bubble) return;
  const row = bubble.closest('.chat-message-row');
  if (!row) return;
  lpX = e.clientX; lpY = e.clientY;
  lpCancel();
  lpRow = row; row.classList.add('lp-hold');
  lpTimer = setTimeout(() => { lpTimer = 0; lpFiredAt = Date.now(); if (lpRow) lpRow.classList.remove('lp-hold'); openMsgMenu(row, { x: lpX, y: lpY }); }, 420);
});
msgsBox.addEventListener('pointermove', e => {
  if (lpTimer && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 10) lpCancel();
}, { passive: true });
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => msgsBox.addEventListener(t, lpCancel));
msgsBox.addEventListener('contextmenu', e => {
  const bubble = e.target.closest('.msg-bubble');
  if (!bubble) return;
  e.preventDefault();
  lpCancel();
  if (Date.now() - lpFiredAt > 600) { lpFiredAt = Date.now(); openMsgMenu(bubble.closest('.chat-message-row'), { x: e.clientX, y: e.clientY }); }
});

msgsBox.addEventListener('click', e => {
  const q = e.target.closest('.msg-quote, .ig-q');
  if (!q || Date.now() - lpFiredAt < 600) return;
  const tgt = [...msgsBox.querySelectorAll('.chat-message-row')].find(r => r.dataset.id === q.dataset.replyId);
  if (!tgt) { showToast('Original message not found'); return; }
  tgt.scrollIntoView({ block: 'center', behavior: 'smooth' });
  tgt.classList.remove('flash');
  void tgt.offsetWidth;
  tgt.classList.add('flash');
  setTimeout(() => tgt.classList.remove('flash'), 2400);
});

(function () {
  const box = $('messagesContainer');
  if (!box) return;
  let row = null, wrap = null, ic = null, sx = 0, sy = 0, dx = 0, mode = 0, pid = null, fired = false, raf = 0, want = 0;
  const TRIG = 58, MAXPULL = 96;
  const rubber = x => MAXPULL * (1 - Math.exp(-x / (MAXPULL * 0.9)));
  const paint = () => {
    raf = 0;
    if (!wrap) return;
    wrap.style.transform = 'translate3d(' + want + 'px,0,0)';
    if (ic) {
      const a = Math.abs(want), k = Math.min(1, a / TRIG);
      ic.style.opacity = String(k);
    }
  };
  const reset = (animate) => {
    cancelAnimationFrame(raf); raf = 0;
    const w = wrap, r = row, i = ic;
    if (w) {
      w.style.transition = animate ? 'transform 0.42s cubic-bezier(0.22, 1.25, 0.36, 1)' : 'none';
      w.style.transform = 'translate3d(0,0,0)';
      setTimeout(() => { w.style.transition = ''; w.style.transform = ''; w.style.willChange = ''; }, animate ? 440 : 0);
    }
    if (i) { i.style.transition = 'opacity .2s ease'; i.style.opacity = '0'; }
    if (r) setTimeout(() => { r.classList.remove('swiping'); if (i) i.remove(); }, animate ? 260 : 0);
    row = wrap = ic = null; mode = 0; dx = 0; pid = null; fired = false; want = 0;
  };
  box.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!activePeer || activePeer.isDemo || !currentUser) return;
    const r = e.target.closest('.chat-message-row');
    if (!r || r.querySelector('.msg-bubble.is-deleted')) return;
    if (row) reset(false);
    row = r; wrap = r.querySelector('.msg-bubble-wrap');
    sx = e.clientX; sy = e.clientY; dx = 0; mode = 0; pid = e.pointerId; fired = false;
  }, { passive: true });
  box.addEventListener('pointermove', e => {
    if (!row || e.pointerId !== pid) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (mode === 0) {
      if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { reset(false); return; }
      const mineR = row.classList.contains('is-mine');
      if (Math.abs(mx) > 12 && ((mineR && mx > 0) || (!mineR && mx < 0))) { reset(false); return; }
      if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my) * 1.4) {
        mode = 1;
        row.classList.add('swiping');
        wrap.style.willChange = 'transform';
        wrap.style.transition = 'none';
        ic = document.createElement('div');
        ic.className = 'swipe-reply-ic';
        ic.style.transform = 'translateY(-50%)';
        ic.innerHTML = ICONS.reply;
        ic.style[row.classList.contains('is-mine') ? 'right' : 'left'] = '14px';
        row.appendChild(ic);
        sx = e.clientX - Math.sign(mx) * 4;
      } else return;
    }
    const mine = row.classList.contains('is-mine');
    const raw = Math.abs(e.clientX - sx);
    dx = (mine ? -1 : 1) * rubber(raw);
    if ((mine && e.clientX - sx > 0) || (!mine && e.clientX - sx < 0)) dx = 0;
    want = dx;
    if (!raf) raf = requestAnimationFrame(paint);
    const ready = Math.abs(dx) >= TRIG;
    if (ic && ic.classList.contains('ready') !== ready) ic.classList.toggle('ready', ready);
    if (!fired && ready) { fired = true; try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {} }
    else if (fired && !ready) fired = false;
  }, { passive: true });
  const finish = (e) => {
    if (!row || (e && e.pointerId !== pid)) return;
    const id = row.dataset.id, ok = mode === 1 && Math.abs(dx) >= TRIG;
    if (mode === 1) lpFiredAt = Date.now();
    reset(true);
    if (ok) {
      const item = (msgCache.get(activeChatId) || []).find(i => i.id === id);
      if (item && !item.msg.deleted) startReply(id, item.msg);
    }
  };
  box.addEventListener('pointerup', finish);
  box.addEventListener('pointercancel', () => reset(true));
})();

const within = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

/* A copy stays on this phone until the server confirms the write */
function saveBotMessage(cId, msg, by = msg.by) {
  const ref = doc(collection(db, 'chats', cId, 'messages'));
  const localId = 'local_bk_' + ref.id;
  // phone clock can lag the server: a reply must never sort above the message it answers
  const at = Math.max(Date.now(), ...(msgCache.get(cId) || []).map(i => msgMs(i) + 1));
  botSortAt.set(ref.id, at);
  yukiLocalAdd(cId, msg.text, by, { ...msg, id: localId, docId: ref.id, at });
  setDoc(ref, { ...msg, by, at: serverTimestamp() }).then(() => {
    try { localStorage.setItem(yukiLocalKey(cId), JSON.stringify(yukiLocalLoad(cId).filter(x => x.id !== localId))); } catch (e) {}
  }).catch(e => {
    console.warn('Bot message save failed, keeping local copy', e);
    refreshYukiLocal(cId);
  });
  if (window.__msgSubOk !== cId) refreshYukiLocal(cId);
}

function askBot(cId, peer, text) {
  setTimeout(async () => {
        let reply = '...';
        try {
          if (!(botHistory[peer.uid] || []).length) {
            try {
              const __snap = await within(getDocs(query(collection(db, 'chats', cId, 'messages'), orderBy('at', 'desc'), limit(41))), 4000);
              botHistory[peer.uid] = __snap.docs.reverse()
                .map(d => d.data())
                .filter(m => m && typeof m.text === 'string' && m.text)
                .map(m => ({ role: isBot(m.by) ? 'assistant' : 'user', content: m.text }));
              const __last = botHistory[peer.uid][botHistory[peer.uid].length - 1];
              if (__last && __last.role === 'user' && __last.content === text) botHistory[peer.uid].pop();
              botHistory[peer.uid] = botHistory[peer.uid].slice(-40);
            } catch (e) { console.warn('Bot history load failed', e); }
          }
          let __tk = ''; try { __tk = await within(auth.currentUser.getIdToken(), 5000); } catch (e) {}
          const ctrl = new AbortController();
          setTimeout(() => ctrl.abort(), 30000);
          const res = await fetch(BOTS[peer.uid].api(), {
            signal: ctrl.signal,
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, __tk ? { Authorization: 'Bearer ' + __tk } : {}),
            body: JSON.stringify({ message: text, history: botHistory[peer.uid] || [] })
          });
          if (res.ok) {
            const data = await res.json();
            reply = data.reply || data.response || data.message || data.text || data.answer || data.output ||
              (data.choices && data.choices[0] && ((data.choices[0].message && data.choices[0].message.content) || data.choices[0].text)) ||
              (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text) ||
              '...';
            if (typeof reply !== 'string') reply = JSON.stringify(reply);
          } else {
            console.warn('Yuki API HTTP', res.status);
            reply = "Could not connect to " + BOTS[peer.uid].name + " (server error " + res.status + "). Please try again later.";
          }
        } catch(e) {
          console.warn('Yuki API call failed:', e);
          reply = "Could not connect to " + BOTS[peer.uid].name + ". Check your internet connection or API URL and try again.";
        }

        botHistory[peer.uid] = [...(botHistory[peer.uid] || []), { role: 'user', content: text }, { role: 'assistant', content: reply }].slice(-40);

        window.yukiPop && window.yukiPop.push({
          chatId: cId, name: BOTS[peer.uid].name, photo: BOTS[peer.uid].pfp(), text: reply, open: BOTS[peer.uid].open
        });

        saveBotMessage(cId, { text: reply, seen: true }, peer.uid);
        setTimeout(() => { if (botPending.has(cId)) botStop(cId); }, 300);
        setDoc(doc(db, 'chats', cId), {
          lastMsg: reply.slice(0, 80),
          lastMsgAt: serverTimestamp(),
          lastMsgBy: peer.uid,
          touchAt: serverTimestamp()
        }, { merge: true }).catch(e => console.warn('Bot chat meta save failed', e));
  }, 650);
}

async function handleSendMessage() {
  const input = $('chatInputText');
  const text = input.value.replace(/^(?:[ \t]*\n)+|\s+$/g, '');
  if (!text) return;
  if (plainText(text).length > 1000) { showToast('Max 1000 characters allowed'); return; }
  if (editTarget) { await submitEdit(text); return; }
  // My own send always jumps to the latest message (incoming ones don't).
  if (currentUser && activeChatId && activePeer) {
    window.__nyForceScrollAt = Date.now() + 2600;
    window.__nyChatJump?.setUnreadCount(0);
    window.__nyChatJump?.scrollToBottom(false);
  }
  const replyRef = replyTarget ? { id: replyTarget.id, by: replyTarget.by, text: replyTarget.text } : null;
  clearComposerMode();

  if (activePeer?.isDemo) {
    const container = $('messagesContainer');
    const newRow = document.createElement('div');
    newRow.className = 'chat-message-row is-mine';
    newRow.innerHTML = `
      <div class="msg-bubble-wrap">
        <div class="msg-bubble">${esc(text)}<span class="msg-time">Just now</span></div>
      </div>`;
    container.appendChild(newRow);
    input.value = '';
    input.style.height = '36px';
    $('btnSendMessage')?.classList.remove('can-send');
    window.__nyForceScrollAt = Date.now() + 2600;
    window.__nyChatJump?.setUnreadCount(0);
    window.__nyChatJump?.scrollToBottom(true);

    setTimeout(() => {
      const near = (container.scrollHeight - container.scrollTop - container.clientHeight) < 140;
      const replyRow = document.createElement('div');
      replyRow.className = 'chat-message-row';
      replyRow.innerHTML = `
        <div class="msg-bubble-wrap">
          <div class="msg-bubble">Thanks for reaching out! I've noted this in our project review file.<span class="msg-time">Just now</span></div>
        </div>`;
      container.appendChild(replyRow);
      if (near) window.__nyChatJump?.scrollToBottom(true);
      else window.__nyChatJump?.addUnread(1);
    }, 900);
    return;
  }

  if (!currentUser && activePeer && activePeer.isYuki) {
    const box = $('messagesContainer');
    const add = (id, msg) => {
      $('emptyMsgHint')?.remove();
      $('chatSkel')?.remove();
      box.appendChild(buildMessageRow(id, msg));
      window.__nyChatJump?.scrollToBottom(true);
    };
    input.value = '';
    input.style.height = '36px';
    $('btnSendMessage')?.classList.remove('can-send');
    add('local-' + Date.now(), { text, at: new Date() });
    setTimeout(() => {
      if (currentUser) return;
      const text = "Hey there! Please sign in to chat with me. Once you're signed in, we can talk all you like.";
      window.yukiActive = () => (appShell.classList.contains('in-chat') && !document.hidden) ? activeChatId : null;
      if (activePeer?.isYuki && appShell.classList.contains('in-chat')) add('bobo-' + Date.now(), { by: activePeer.uid, text, at: new Date() });
      if (!(activePeer?.isYuki && appShell.classList.contains('in-chat'))) window.yukiPop && window.yukiPop.push({ chatId: activeChatId || 'bobo', name: activePeer?.display || 'BoBo', photo: BOTS[activePeer?.uid]?.pfp() || '', text, open: BOTS[activePeer?.uid]?.open || openYukiBotChat });
    }, 700);
    return;
  }

  if (!currentUser || !activeChatId || !activePeer) {
    showToast('Please sign in to send messages');
    return;
  }

  if (activePeer.isChannel) {
    if (!isUpdatesAdmin()) { showToast('Only admin can post here'); return; }
    input.value = '';
    input.style.height = '36px';
    $('btnSendMessage')?.classList.remove('can-send');
    window.__nyForceScrollAt = Date.now() + 2600;
    window.__nyChatJump?.setUnreadCount(0);
    window.__nyChatJump?.scrollToBottom(true);
    try {
      await addDoc(collection(db, 'chats', UPDATES_CHAT_ID, 'messages'), {
        text, by: currentUser.uid, at: serverTimestamp(), seen: false,
        ...(replyRef ? { replyTo: replyRef } : {})
      });
      await setDoc(doc(db, 'chats', UPDATES_CHAT_ID), {
        lastMsg: plainText(text).slice(0, 80), lastMsgAt: serverTimestamp(), lastMsgBy: currentUser.uid, touchAt: serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.warn('Updates post failed:', e);
      showToast('Post failed. Please check the Firestore rules.');
    }
    return;
  }

  if (activePeer.isGroup) {
    input.value = '';
    input.style.height = '36px';
    $('btnSendMessage')?.classList.remove('can-send');
    input.focus();
    window.__nyForceScrollAt = Date.now() + 2600;
    window.__nyChatJump?.setUnreadCount(0);
    window.__nyChatJump?.scrollToBottom(true);
    const gId = activeChatId, gr = activePeer.grp, me = currentUser.uid;
    const meName = currentProfile?.display || currentProfile?.username || 'You';
    const parts = {}; (gr.members || [me]).forEach(u => { parts['participants.' + u] = true; });
    try {
      const metaWrite = setDoc(doc(db, 'chats', gId), {
        grp: true, ...parts,
        lastMsg: plainText(text).slice(0, 80), lastMsgAt: serverTimestamp(), lastMsgBy: me, lastMsgByName: meName, touchAt: serverTimestamp()
      }, { merge: true });
      const msgWrite = addDoc(collection(db, 'chats', gId, 'messages'), {
        text, by: me, byName: meName, at: serverTimestamp(), seen: false,
        ...(replyRef ? { replyTo: replyRef } : {})
      });
      await Promise.all([metaWrite, msgWrite]);
    } catch (e) {
      console.warn('Group send failed, saved on this device:', e);
      grpLocalAdd(gId, { text, by: me, byName: meName, ...(replyRef ? { replyTo: replyRef } : {}) });
      if (activeChatId === gId) {
        msgCache.set(gId, yukiMergeLocal(gId, (msgCache.get(gId) || []).filter(i => !String(i.id).startsWith('local_'))));
        renderMessages(gId, msgCache.get(gId));
      }
    }
    window.__ygSetLast && window.__ygSetLast(gr.id, { uid: me, name: meName, text: plainText(text).slice(0, 80), t: Date.now() });
    return;
  }

  if (!isBot(activePeer.uid) && (currentProfile?.blockedUids || []).includes(activePeer.uid)) {
    showToast('Unblock this user before sending messages');
    return;
  }

  window.__nyCancelResizeAnim?.();
  input.value = '';
  input.style.height = '36px';
  $('btnSendMessage')?.classList.remove('can-send');
  input.focus();
  window.__nyForceScrollAt = Date.now() + 2600;
  window.__nyChatJump?.setUnreadCount(0);

  const cId = activeChatId;
  const peer = activePeer;

  if (!LOCAL_MODE) {
    const _pid = 'local_pending_' + Date.now();
    const _items = [...(msgCache.get(cId) || []), { id: _pid, msg: { text, by: currentUser.uid, at: new Date(), seen: false, ...(replyRef ? { replyTo: replyRef } : {}) } }];
    msgCache.set(cId, _items);
    renderMessages(cId, _items);
  }

  if (LOCAL_MODE && peer.isYuki) {
    yukiLocalAdd(cId, text, currentUser.uid, replyRef ? { replyTo: replyRef } : {});
    refreshYukiLocal(cId);
    botStart(cId);
    setTimeout(() => {
      botStop(cId);
      yukiLocalAdd(cId, nextLocalReply(), peer.uid);
      refreshYukiLocal(cId);
    }, 650);
    return;
  }

  lastTypingTime = 0;
  if (peer.isYuki) botStart(cId);

  if (peer.isYuki) {
    saveBotMessage(cId, { text, by: currentUser.uid, seen: false, ...(replyRef ? { replyTo: replyRef } : {}) });
    setDoc(doc(db, 'chats', cId), {
      users: [currentUser.uid, peer.uid],
      [`participants.${currentUser.uid}`]: true,
      [`participants.${peer.uid}`]: true,
      lastMsg: plainText(text).slice(0, 80),
      lastMsgAt: serverTimestamp(),
      lastMsgBy: currentUser.uid,
      touchAt: serverTimestamp()
    }, { merge: true }).catch(e => console.warn('Bot chat meta save failed', e));
    const entry = conversationList.find(c => c.otherUid === peer.uid);
    if (entry) {
      const now = new Date();
      entry.data = { ...entry.data, lastMsg: plainText(text).slice(0, 80), lastMsgAt: now, touchAt: now, lastMsgBy: currentUser.uid };
      renderDirectsList();
    }
    askBot(cId, peer, text);
    return;
  }

  try {
    await addDoc(collection(db, 'chats', cId, 'messages'), {
      text,
      by: currentUser.uid,
      at: serverTimestamp(),
      seen: false,
      ...(replyRef ? { replyTo: replyRef } : {})
    });

    await setDoc(doc(db, 'chats', cId), {
      users: [currentUser.uid, peer.uid],
      [`participants.${currentUser.uid}`]: true,
      [`participants.${peer.uid}`]: true,
      lastMsg: plainText(text).slice(0, 80),
      lastMsgAt: serverTimestamp(),
      lastMsgBy: currentUser.uid,
      touchAt: serverTimestamp(),
      unread: peer.isYuki ? {} : { [peer.uid]: increment(1), [currentUser.uid]: 0 },
      typing: { [currentUser.uid]: false }
    }, { merge: true });

    const localEntry = conversationList.find(c => c.otherUid === peer.uid);
    const localNow = new Date();
    if (localEntry) {
      localEntry.data = { ...localEntry.data, lastMsg: plainText(text).slice(0, 80), lastMsgAt: localNow, touchAt: localNow, lastMsgBy: currentUser.uid };
    } else if (!peer.isYuki) {
      conversationList.push({ chatId: cId, data: { users: [currentUser.uid, peer.uid], lastMsg: plainText(text).slice(0, 80), lastMsgAt: localNow, touchAt: localNow, lastMsgBy: currentUser.uid, unread: { [currentUser.uid]: 0, [peer.uid]: 0 } }, otherUid: peer.uid, profile: { username: peer.username, display: peer.display, photoURL: peer.photoURL || '' } });
    }
    renderDirectsList();
  } catch(err) {
    botStop(cId);
    console.error('Send error:', err);
    showToast('Failed to send message' + (err && err.code ? ' (' + err.code + ')' : ''));
  }
}

$('btnSendMessage')?.addEventListener('click', handleSendMessage);
$('chatInputText')?.addEventListener('input', e => sendTyping(!!e.target.value.trim()));
$('chatInputText')?.addEventListener('blur', () => sendTyping(false));
const TOUCH_KB = !(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
if (!TOUCH_KB) $('chatInputText')?.setAttribute('enterkeyhint', 'send');
$('chatInputText')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !TOUCH_KB) {
    e.preventDefault();
    handleSendMessage();
  }
});

$('chatInputText')?.addEventListener('input', () => {
  const input = $('chatInputText');
  const hold = input.closest('.composer-dock');
  if (hold) hold.style.height = hold.offsetHeight + 'px';
  input.style.height = '36px';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  if (hold) hold.style.height = '';
  const hasText = !!input.value.trim();
  $('btnSendMessage')?.classList.toggle('can-send', hasText);

  const match = input.value.match(/(?:^|\s)u\/([\w]*)$/);
  const mentionsBox = $('mentionsBox');
  if (match) {
    const term = match[1].toLowerCase();
    const matches = conversationList
      .map(c => c.profile)
      .filter(p => p && p.username && p.username.toLowerCase().includes(term));

    if (matches.length > 0) {
      mentionsBox.innerHTML = matches.slice(0, 5).map(p => `
        <button class="mention-item" data-username="${esc(p.username)}">
          <div class="chat-card-avatar" style="width:26px;height:26px;font-size:11px;background:${getAvColor(p.username)}">${avatarInner(p)}</div>
          <span>u/${esc(p.username)}</span>
        </button>`).join('');
      mentionsBox.classList.add('open');
    } else {
      mentionsBox.classList.remove('open');
    }
  } else {
    mentionsBox?.classList.remove('open');
  }
});

function toggleDrawer(open, isChatContext = false) {
  const drawer = $('settingsDrawer');
  const scrim = $('masterScrim');
  const chatActions = $('chatContextActions');
  const main = $('drawerMainView');
  if (open) {
    const chatMode = !!isChatContext;
    drawer?.classList.remove('dp-ctx');
    showDrawerSubView('main');
    drawer?.classList.toggle('chat-context', chatMode);
    drawer?.classList.toggle('menu-context', !chatMode);
    if (chatActions) chatActions.style.display = chatMode ? 'block' : 'none';
    if (main) main.dataset.context = chatMode ? 'chat' : 'menu';
    $('drawerTitle').textContent = chatMode ? 'Chat Settings' : 'Settings';
    drawer?.classList.add('active');
    scrim?.classList.add('active');
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => updateProfileBadges());
  } else {
    drawer?.classList.remove('active');
    scrim?.classList.remove('active');
    document.documentElement.style.overflow = '';
  }
}

function showDrawerSubView(view) {
  const main = $('drawerMainView');
  if (view !== 'more') delete main.dataset.page;
  const prof = $('drawerProfileView');
  const blk = $('drawerBlockView');
  const backBtn = $('btnDrawerBack');
  const title = $('drawerTitle');

  if (view === 'profile') {
    main.classList.add('hidden');
    prof.classList.add('active');
    blk.classList.remove('active');
    backBtn.style.display = 'grid';
    title.textContent = 'Edit Profile';
    updateProfileBadges();
  } else if (view === 'block') {
    main.classList.add('hidden');
    prof.classList.remove('active');
    blk.classList.add('active');
    backBtn.style.display = 'grid';
    title.textContent = 'Blocked Accounts';
    renderBlockedAccounts();
  } else if (view === 'more') {
    main.classList.remove('hidden');
    main.dataset.page = 'more';
    prof.classList.remove('active');
    blk.classList.remove('active');
    backBtn.style.display = 'grid';
    title.textContent = 'More settings';
  } else {
    main.classList.remove('hidden');
    prof.classList.remove('active');
    blk.classList.remove('active');
    backBtn.style.display = 'none';
    title.textContent = 'Settings';
  }
}

$('btnDrawerBack')?.addEventListener('click', () => {
  if ($('settingsDrawer')?.classList.contains('dp-ctx')) toggleDrawer(false);
  else showDrawerSubView('main');
});
if (!$('btnOpenSettings')?.dataset.yukiSettingsBound) {
  $('btnOpenSettings')?.addEventListener('click', () => toggleDrawer(true, false));
}
if (!$('btnNavSettings')?.dataset.yukiSettingsBound) {
  $('btnNavSettings')?.addEventListener('click', () => toggleDrawer(true, false));
}
$('btnChatSettingsGear')?.addEventListener('click', () => toggleDrawer(true, true));
if (!$('btnDrawerClose')?.dataset.yukiSettingsBound) {
  $('btnDrawerClose')?.addEventListener('click', () => toggleDrawer(false));
}
$('masterScrim')?.addEventListener('click', () => {
  toggleDrawer(false);
  document.documentElement.style.overflow = '';
});

$('rowOpenProfile')?.addEventListener('click', () => showDrawerSubView('profile'));
$('rowOpenBlockList')?.addEventListener('click', () => showDrawerSubView('block'));
$('rowOpenMore')?.addEventListener('click', () => showDrawerSubView('more'));

$('btnSaveDisplayName')?.addEventListener('click', async () => {
  const name = $('inputDisplayName').value.trim();
  if (!name) return showToast('Please enter a valid name');
  if (!currentUser) return showToast('Please sign in first');

  try {
    await updateDoc(doc(db, 'users', currentUser.uid), { display: name });
    currentProfile.display = name;
    updateProfileBadges();
    renderDirectsList();
    showToast('Display name saved');
  } catch(e) {
    showToast('Could not update display name');
  }
});

$('btnSaveUsername')?.addEventListener('click', async () => {
  const handle = $('inputUsername').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!handle || handle.length < 3) return showToast('Username must be 3-20 characters');
  if (handle === currentProfile?.username?.toLowerCase()) return showToast('This is already your username');
  if (!currentUser) return showToast('Please sign in first');

  const oldHandle = currentProfile.username ? currentProfile.username.toLowerCase() : '';

  try { const gq = await getDocs(query(collection(db, 'groups'), where('username', '==', handle), limit(1))); if (!gq.empty) return showToast(`@${handle} is already taken!`); } catch (e) {}

  try {
    await runTransaction(db, async txn => {
      const newRef = doc(db, 'usernames', handle);
      const snap = await txn.get(newRef);
      if (snap.exists()) {
        throw new Error('TAKEN');
      }
      txn.set(newRef, { uid: currentUser.uid, at: serverTimestamp() });
      txn.update(doc(db, 'users', currentUser.uid), { username: handle });
      if (oldHandle) {
        txn.delete(doc(db, 'usernames', oldHandle));
      }
    });

    currentProfile.username = handle;
    updateProfileBadges();
    renderDirectsList();
    showToast(`Username updated to @${handle}`);
  } catch(err) {
    if (err.message === 'TAKEN') {
      showToast(`@${handle} is already taken!`);
    } else {
      showToast('Could not update username');
    }
  }
});

$('tipUsernameCopy')?.addEventListener('click', async () => {
  const u = currentProfile?.username;
  if (!u) return;
  try {
    await navigator.clipboard.writeText(u);
    showToast(`Copied ID: @${u}`);
  } catch(e) {
    showToast(`ID: @${u}`);
  }
});

async function processUploadPhoto(file, storageDir, maxChars = 880000) {
  if (currentUser && firebaseConfig && firebaseConfig.storageBucket) {
    try {
      const __S = await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-storage.js');
      const st = __S.getStorage(fb);
      st.maxUploadRetryTime = 2500;
      st.maxOperationRetryTime = 2500;
      const ext = ((file.name || '').split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '') || (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg');
      const path = `${storageDir}/${currentUser.uid}_${Date.now()}.${ext}`;
      const r = __S.ref(st, path);
      const upTask = __S.uploadBytes(r, file, { contentType: file.type || 'image/jpeg', cacheControl: 'public,max-age=31536000' })
        .then(snap => __S.getDownloadURL(snap.ref));
      const url = await Promise.race([
        upTask,
        new Promise((_, rej) => setTimeout(() => rej(new Error('storage-timeout')), 5000))
      ]);
      if (url && typeof url === 'string') return url;
    } catch (e) {
      console.warn('Storage upload skipped, using high-quality local fallback:', e && (e.code || e.message || e));
    }
  }
  if (file.size <= 650 * 1024) {
    try {
      const rawUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => reject(new Error('Read failed'));
        fr.readAsDataURL(file);
      });
      if (typeof rawUrl === 'string' && rawUrl.length <= maxChars) return rawUrl;
    } catch (_) {}
  }
  return await encodePhotoCrisp(file, maxChars);
}
function encodePhotoCrisp(file, maxChars = 880000) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const nw = img.naturalWidth || img.width || 1, nh = img.naturalHeight || img.height || 1;
        const drawCrisp = (maxDim) => {
          const scale = Math.min(1, maxDim / Math.max(nw, nh));
          const tw = Math.max(1, Math.round(nw * scale));
          const th = Math.max(1, Math.round(nh * scale));
          let curW = nw, curH = nh;
          let src = img;
          while (curW * 0.5 > tw * 1.15 && curH * 0.5 > th * 1.15) {
            const nw2 = Math.max(tw, Math.round(curW * 0.5));
            const nh2 = Math.max(th, Math.round(curH * 0.5));
            const stepC = document.createElement('canvas');
            stepC.width = nw2; stepC.height = nh2;
            const sctx = stepC.getContext('2d');
            sctx.imageSmoothingEnabled = true;
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(src, 0, 0, curW, curH, 0, 0, nw2, nh2);
            src = stepC;
            curW = nw2; curH = nh2;
          }
          const outC = document.createElement('canvas');
          outC.width = tw; outC.height = th;
          const octx = outC.getContext('2d');
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'high';
          octx.drawImage(src, 0, 0, curW, curH, 0, 0, tw, th);
          return outC;
        };
        const encodeBest = (canvas, q) => {
          const webp = canvas.toDataURL('image/webp', q);
          if (webp && webp.startsWith('data:image/webp')) {
            const jpg = canvas.toDataURL('image/jpeg', q);
            return webp.length <= jpg.length ? webp : jpg;
          }
          return canvas.toDataURL('image/jpeg', q);
        };
        const tries = [
          [2048, 0.94],
          [2048, 0.88],
          [1600, 0.90],
          [1360, 0.88],
          [1120, 0.86],
          [920, 0.84],
          [720, 0.82]
        ];
        let out = '';
        for (const [dim, q] of tries) {
          const c = drawCrisp(dim);
          out = encodeBest(c, q);
          if (out.length <= maxChars) break;
        }
        URL.revokeObjectURL(url);
        resolve(out);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Invalid image')); };
    img.src = url;
  });
}

function openPfpPicker(required, onPick) {
  if (!currentUser && auth.currentUser) currentUser = auth.currentUser;
  const req = required === true;
  document.getElementById('pfpPicker')?.remove();
  const ov = document.createElement('div');
  ov.id = 'pfpPicker';
  const cur = (currentProfile && currentProfile.photoURL) || '';
  const tiles = PRESET_PFPS.map((u, i) => ['preset:' + (i + 1), u]);
  ov.innerHTML = '<div class="pfp-sheet"><div class="pfp-title">' + (req ? 'Choose your profile picture to continue' : 'Choose your avatar') + '</div>' +
    '<button type="button" class="pfp-gallery" data-gallery>Choose from gallery</button><input type="file" accept="image/*" data-pfp-file hidden>' +
    '<div class="pfp-grid">' + tiles.map(([v, u]) => '<button type="button" class="pfp-tile' + (v === cur ? ' sel' : '') + '" data-v="' + v + '"><img src="' + u + '" alt="" decoding="async"></button>').join('') + '</div>' + (req ? '<button type="button" data-logout style="display:block;width:100%;margin-top:14px;padding:8px;font-size:13px;color:var(--text-muted)">Log out</button>' : '') + '</div>';
  document.body.appendChild(ov);
  ov.classList.add('open');
  const close = () => ov.remove();
  const refreshSheet = () => document.querySelectorAll('.pc-sh-av span').forEach(el => { el.innerHTML = avatarInner(currentProfile, currentProfile.display || '?'); });
  const save = async (v, srcFile) => {
    if (!currentUser) {
      currentProfile = currentProfile || { uid: 'me' };
      currentProfile.photoURL = v;
      updateProfileBadges(); refreshSheet();
      showToast('Sirf preview. Save karne ke liye login karo');
      return true;
    }
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), { photoURL: v });
      currentProfile.photoURL = v;
      updateProfileBadges(); renderDirectsList(); refreshSheet();

      showToast('Profile photo updated!');
      return true;
    } catch (err) {
      if (srcFile && typeof v === 'string' && v.length > 600000) {
        try {
          const compact = await encodePhotoCrisp(srcFile, 560000);
          await updateDoc(doc(db, 'users', currentUser.uid), { photoURL: compact });
          currentProfile.photoURL = compact;
          updateProfileBadges(); renderDirectsList(); refreshSheet();

          showToast('Profile photo updated!');
          return true;
        } catch (err2) { console.error(err2); }
      }
      console.error(err); showToast('Failed to update photo'); return false;
    }
  };
  ov.addEventListener('click', async e => {
    if (e.target.closest('[data-logout]')) { close(); $('btnLogout')?.click(); return; }
    if (e.target.closest('[data-gallery]')) { ov.querySelector('[data-pfp-file]').click(); return; }
    const t = e.target.closest('.pfp-tile');
    if (!t) { if (!req && !e.target.closest('.pfp-sheet')) close(); return; }
    const v = t.dataset.v;
    if (req) { if (await save(v)) close(); return; }
    close(); if (onPick) return onPick(v, () => save(v));
    await save(v);
  });
  ov.querySelector('[data-pfp-file]').addEventListener('change', async e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Please choose an image'); e.target.value = ''; return; }
    if (file.size > 5 * 1024 * 1024) { showToast('Photo must be 5 MB or smaller'); e.target.value = ''; return; }
    try {
      showToast('Updating photo...');
      const data = await processUploadPhoto(file, 'pfps', 880000);
      e.target.value = '';
      if (req) { if (await save(data, file)) close(); } else { close(); if (onPick) onPick(data, () => save(data, file)); else await save(data, file); }
    } catch (err) { e.target.value = ''; console.error(err); showToast('Could not process this photo'); }
  });
}
$('btnTriggerPhotoUpload')?.addEventListener('click', () => openPfpPicker());
async function ensureProfilePhoto() {
  const p = currentProfile;
  if (!p || !currentUser || p.photoURL) return;
  if (isNewProfile(p)) { openPfpPicker(true); return; }
  const v = 'preset:' + presetIdxFor(p);
  p.photoURL = v;
  try { await updateDoc(doc(db, 'users', currentUser.uid), { photoURL: v }); } catch (e) {}
  try { updateProfileBadges(); renderDirectsList();  } catch (e) {}
}

$('btnLogout')?.addEventListener('click', async () => {
  toggleDrawer(false);
  if (currentUser) {
    updateDoc(doc(db, 'users', currentUser.uid), { lastSeen: serverTimestamp() }).catch(()=>{});
  }
  const gu = auth.currentUser;
  if (gu && gu.isAnonymous) {
    try {
      const { deleteDoc } = await import(FB_FS_URL);
      const { deleteUser } = await import(FB_AUTH_URL);
      const gh = (currentProfile?.username || '').toLowerCase();
      stopAllListeners();
      unwatchProfiles();
      try { if (gh) await deleteDoc(doc(db, 'usernames', gh)); } catch (e) {}
      try { await deleteDoc(doc(db, 'users', gu.uid)); } catch (e) {}
      await deleteUser(gu);
      showToast('Guest session ended');
      return;
    } catch (e) { console.warn('Guest cleanup failed, signing out:', e); }
  }
  await signOut(auth);
  showToast('Logged out');
});

function renderBlockedAccounts() {
  const container = $('blockedUsersContainer');
  const blockedIds = currentProfile?.blockedUids || [];

  if (!blockedIds.length) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:30px 10px;font-size:13.5px">No blocked accounts.</p>';
    return;
  }

  container.innerHTML = blockedIds.map(uid => {
    const ch = conversationList.find(c => c.otherUid === uid);
    const prof = ch?.profile || profileCache.get(uid) || { uid };
    const name = esc(prof.display || prof.username || 'Blocked User');
    return `
      <div class="settings-row">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="chat-card-avatar" style="width:34px;height:34px;font-size:12px;background:${getAvColor(prof.username || name)}">
            ${avatarInner(prof, name)}
          </div>
          <div>
            <b style="font-size:13.5px;display:block">${name}</b>
            <span style="font-size:12px;color:var(--text-muted)">@${esc(prof.username || 'operator')}</span>
          </div>
        </div>
        <button class="profile-pill-btn outline" data-unblock="${esc(uid)}" style="font-size:12px;padding:4px 12px">Unblock</button>
      </div>`;
  }).join('');
}

async function toggleBlockUser(targetUid, shouldBlock) {
  if (!targetUid || !currentUser || isBot(targetUid)) return;
  const setIds = new Set(currentProfile?.blockedUids || []);
  shouldBlock ? setIds.add(targetUid) : setIds.delete(targetUid);
  const blockedUids = [...setIds];

  try {
    await updateDoc(doc(db, 'users', currentUser.uid), { blockedUids });
    currentProfile.blockedUids = blockedUids;
    renderDirectsList();
    renderBlockedAccounts();
    showToast(shouldBlock ? 'User blocked' : 'User unblocked');
  } catch(e) {
    showToast('Could not update block list');
  }
}

document.addEventListener('click', e => {
  const unblockBtn = e.target.closest('[data-unblock]');
  if (unblockBtn) {
    toggleBlockUser(unblockBtn.dataset.unblock, false);
    return;
  }

  const mentionBtn = e.target.closest('.mention-item');
  if (mentionBtn) {
    const input = $('chatInputText');
    input.value = input.value.replace(/u\/[\w]*$/, 'u/' + mentionBtn.dataset.username + ' ');
    input.focus();
    $('mentionsBox')?.classList.remove('open');
    return;
  }

  const chatRow = e.target.closest('.chat-card');
  if (chatRow && chatRow.dataset.uid) {
    if (chatRow.__opening) return;
    const _uid = chatRow.dataset.uid;
    if (chatRow.closest('#searchResultsView')) {
      $('searchInput')?.blur();
      openChatView(_uid);
      return;
    }
    chatRow.__opening = true;
    setTimeout(() => { chatRow.__opening = false; openChatView(_uid); }, 60);
    return;
  }

  const navTab = e.target.closest('.inbox-tab');
  if (navTab) {
    const tabIdx = +navTab.dataset.tab;
    document.querySelectorAll('.inbox-tab').forEach((t, i) => t.classList.toggle('active', i === tabIdx));
    $('panesTrack').dataset.active = tabIdx;
    $('panesTrack').style.transform = `translateX(${-50 * tabIdx}%)`;
    $('tabIndicator').style.transform = `translateX(${100 * tabIdx}%)`;
    return;
  }

});

$('btnChatBack')?.addEventListener('click', () => {
  _seenMarkKey = '';
  window.__nyForceScrollAt = 0;
  window.__nyChatJump?.reset();
  clearSearchStateDeferred(true);
  appShell.classList.remove('in-chat');
  activePeer = null;
  activeChatId = null;
  stopChatListeners();
  renderDirectsList();
});

$('btnOpenYukiRoom')?.addEventListener('click', openYukiBotChat);
$('btnOpenCocoRoom')?.addEventListener('click', openCocoBotChat);

(function(){
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = 'image/*';
  file.id = 'fileCocoPhoto';
  file.hidden = true;
  document.body.appendChild(file);

  const squarePhoto = f => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const side = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
      x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', .85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });

  $('chatHeaderAvatar')?.addEventListener('click', () => {
    if (activePeer?.uid === COCO_BOT_UID && isUpdatesAdmin()) file.click();
  });

  file.onchange = async () => {
    const f = file.files[0]; file.value = '';
    if (!f || !isUpdatesAdmin()) return;
    try {
      showToast('Uploading photo...');
      const data = await squarePhoto(f);
      await setDoc(doc(db, 'chats', UPDATES_CHAT_ID), { cocoPhoto: data }, { merge: true });
      setCocoPfp(data);
      showToast('Coco photo updated');
    } catch (e) { console.warn('Coco photo update failed:', e); showToast('Photo upload failed'); }
  };
})();
$('btnOpenUpdatesRoom')?.addEventListener('click', () => openChatView(UPDATES_UID));

window.__nyChatJump = (function(){
  const box = $('messagesContainer');
  const btn = $('btnChatJumpBottom');
  const dot = btn?.querySelector('.chat-jump-dot');
  let unreadCount = 0;
  let followRaf = 0;
  let restoreBehavior = '';
  function renderDot(){
    if (!dot) return;
    dot.textContent = unreadCount > 4 ? '4+' : (unreadCount > 0 ? String(unreadCount) : '');
  }
  function setUnreadCount(n){
    unreadCount = Math.max(0, n | 0);
    renderDot();
    if (!btn) return;
    btn.classList.toggle('has-unread', unreadCount > 0);
    if (unreadCount > 0) btn.classList.add('visible');
    else syncJumpBtn();
  }
  function addUnread(n = 1){
    setUnreadCount(unreadCount + Math.max(1, n | 0));
  }
  function setUnreadDot(on){
    if (on) addUnread(1);
    else setUnreadCount(0);
  }
  function syncJumpBtn(){
    if (!box || !btn) return;
    const dist = box.scrollHeight - box.scrollTop - box.clientHeight;
    if (dist < 110) {
      unreadCount = 0;
      renderDot();
      btn.classList.remove('visible', 'has-unread');
    } else if (unreadCount > 0 || dist > 260) {
      btn.classList.add('visible');
      btn.classList.toggle('has-unread', unreadCount > 0);
    } else {
      btn.classList.remove('visible');
    }
  }
  function stopFollow(){
    if (!followRaf) return;
    cancelAnimationFrame(followRaf);
    followRaf = 0;
    box.style.scrollBehavior = restoreBehavior;
  }
  // Remember where rows sit on screen, so a slide only covers real movement
  let seen = new WeakMap();
  function remember(){
    seen = new WeakMap();
    for (const el of box.children) if (el.offsetHeight) seen.set(el, el.offsetTop - box.scrollTop);
  }
  function followBottom(mode){
    const prev = box.style.scrollBehavior;
    box.style.scrollBehavior = 'auto';
    box.scrollTop = box.scrollHeight;
    box.style.scrollBehavior = prev;
    let d = 0;
    for (let i = box.children.length - 1; i >= 0; i--) {
      const el = box.children[i];
      if (el.id !== 'typingIndicator' && el.offsetHeight && seen.has(el)) { d = seen.get(el) - (el.offsetTop - box.scrollTop); break; }
    }
    const known = seen;
    remember();
    d = Math.min(d, box.clientHeight);
    d = Math.max(d, 0);
    // a row added while a slide is running must join it, or the sliding rows overlap it
    const sliding = [...box.children].some(el => el.getAnimations().some(a => a.id === 'ny-slide' && a.playState === 'running'));
    // restarting a running slide midway jerks the screen: only restart if there is movement or a row to join
    const joining = sliding && [...box.children].slice(-30).some(el => el.id !== 'typingIndicator' && el.offsetHeight && !known.has(el));
    if ((d < 1 && !joining) || document.documentElement.getAttribute('data-p-rm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const view = box.getBoundingClientRect();
    const els = [...box.children].slice(-30).filter(el => el.id !== 'typingIndicator').filter(el => { const r = el.getBoundingClientRect(); return r.height && r.bottom > view.top - d && r.top < view.bottom + d; });
    let carry = 0;
    // each sliding row continues from its own offset; only a freshly added row borrows the largest one
    const own = new Map();
    els.forEach(el => {
      if (!el.getAnimations().some(a => a.id === 'ny-slide')) return;
      const t = getComputedStyle(el).translate;
      const y = (t && t !== 'none' && parseFloat(t.split(' ')[1])) || 0;
      own.set(el, y);
      if (y > carry) carry = y;
    });
    els.forEach(el => {
      el.getAnimations().forEach(a => { if (a.id === 'ny-slide') a.cancel(); });
      const at = d + (own.has(el) ? own.get(el) : carry);
      const from = at;
      const anim = el.animate([{ translate: '0 ' + from + 'px' }, { translate: '0 0' }],
        { duration: 260, easing: 'cubic-bezier(.33,0,.2,1)', fill: 'backwards' });
      anim.id = 'ny-slide';
    });
    // the dots fade in once the rows above have made room
    if (mode === 'typing') $('typingIndicator')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 180, fill: 'backwards' });
  }
  function scrollToBottom(smooth = true, mode){
    if (!box) return;
    window.__nyCancelResizeAnim?.();
    stopFollow();
    if (!smooth) {
      const prev = box.style.scrollBehavior;
      box.style.scrollBehavior = 'auto';
      box.scrollTop = box.scrollHeight;
      box.style.scrollBehavior = prev;
      remember();
    } else {
      followBottom(mode);
    }
    setUnreadCount(0);
  }
  function reset(){
    unreadCount = 0;
    renderDot();
    stopFollow();
    btn?.classList.remove('visible', 'has-unread');
  }
  const clearForce = () => { window.__nyForceScrollAt = 0; };
  box?.addEventListener('touchstart', stopFollow, { passive: true });
  box?.addEventListener('wheel', stopFollow, { passive: true });
  box?.addEventListener('mousedown', stopFollow, { passive: true });
  box?.addEventListener('touchstart', clearForce, { passive: true });
  box?.addEventListener('wheel', clearForce, { passive: true });
  box?.addEventListener('mousedown', clearForce, { passive: true });
  box?.addEventListener('scroll', syncJumpBtn, { passive: true });
  box?.addEventListener('scroll', remember, { passive: true });
  if (box && window.ResizeObserver) new ResizeObserver(remember).observe(box);
  btn?.addEventListener('click', () => {
    window.__nyForceScrollAt = Date.now() + 800;
    scrollToBottom(true);
  });
  return { scrollToBottom, setUnreadCount, addUnread, setUnreadDot, syncJumpBtn, reset };
})();

(function(){
  const box = $('messagesContainer');
  if (!box || !window.ResizeObserver) return;
  const OMEGA = 24;
  let prevH = box.clientHeight, lastTop = box.scrollTop, stuck = true;
  let anim = false, raf = 0, last = 0, cur = 0, tgt = 0, vel = 0, basePad = 0, extra = 0;
  const dock = document.querySelector('.composer-dock');
  let kbShift = false;
  let marginOn = false, ignoreH = -1;
  let cx = 0, cvel = 0;
  const isStuck = () => (box.scrollHeight - extra - box.scrollTop - box.clientHeight) < 90;

  function endAnim(toTarget){
    if (raf) cancelAnimationFrame(raf);
    raf = 0; last = 0; vel = 0; cx = 0; cvel = 0;
    if (dock) dock.style.transform = '';
    const hadMargin = marginOn;
    if (kbShift) { box.style.transform = ''; kbShift = false; }
    if (marginOn) { box.style.marginTop = ''; marginOn = false; ignoreH = -1; }
    const keep = (toTarget || hadMargin) ? tgt : box.scrollTop;
    anim = false; extra = 0;
    box.style.paddingBottom = '';
    box.scrollTop = keep;
    lastTop = box.scrollTop;
    stuck = isStuck();
  }
  window.__nyCancelResizeAnim = () => {
    if (anim) { anim = false; if (raf) cancelAnimationFrame(raf); raf = 0; extra = 0; box.style.paddingBottom = ''; if (dock) dock.style.transform = ''; }
    stuck = true;
  };
  function step(now){
    raf = 0;
    let dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    if (!(dt > 0)) dt = 0.016;
    last = now;
    const W = kbShift ? (window.__kbOmega || 22) : OMEGA;
    const x = cur - tgt, B = vel + W * x, e = Math.exp(-W * dt);
    const nx = (x + B * dt) * e;
    vel = (vel - W * B * dt) * e;
    cur = tgt + nx;
    const cB = cvel + W * cx;
    cx = (cx + cB * dt) * e;
    cvel = (cvel - OMEGA * cB * dt) * e;
    if (Math.abs(nx) < 0.4 && Math.abs(vel) < 10 && Math.abs(cx) < 0.4 && Math.abs(cvel) < 10) { endAnim(true); return; }
    if (!kbShift) box.scrollTop = cur;
    if (dock) dock.style.transform = 'translate3d(0,' + cx.toFixed(2) + 'px,0)';
    if (kbShift) box.style.transform = 'translate3d(0,' + cx.toFixed(2) + 'px,0)';
    raf = requestAnimationFrame(step);
  }

  box.addEventListener('scroll', () => {
    if (anim) return;
    lastTop = box.scrollTop;
    stuck = isStuck();
  }, { passive: true });
  box.addEventListener('touchstart', () => { window.__nyForceScrollAt = 0; if (anim) endAnim(false); }, { passive: true });
  box.addEventListener('wheel', () => { window.__nyForceScrollAt = 0; if (anim) endAnim(false); }, { passive: true });

  new ResizeObserver(() => {
    if (window.__kbDriving) { prevH = box.clientHeight; return; }
    let h = box.clientHeight;
    if (h === ignoreH) { ignoreH = -1; return; }
    if (marginOn) {
      box.style.marginTop = ''; marginOn = false;
      box.scrollTop = tgt;
      h = box.clientHeight;
    }
    const old = prevH;
    prevH = h;
    if (!old || !h || old === h) return;
    if (Date.now() < (window.__nyForceScrollAt || 0)) {
      if (anim) endAnim(false);
      box.scrollTop = box.scrollHeight;
      lastTop = box.scrollTop;
      stuck = true;
      return;
    }
    const d = old - h;
    const kb = Math.abs(d) > 100;
    if (kb) {
      const wasStuck = stuck;
      const base = anim ? tgt : lastTop;
      if (anim) endAnim(false);
      const max = Math.max(0, box.scrollHeight - h);
      const prevBehavior = box.style.scrollBehavior;
      box.style.scrollBehavior = 'auto';
      box.scrollTop = wasStuck ? max : Math.max(0, Math.min(max, base + d));
      box.style.scrollBehavior = prevBehavior;
      lastTop = box.scrollTop;
      stuck = isStuck();
      return;
    }
    const start = anim ? cur : lastTop;
    const max = Math.max(0, box.scrollHeight - extra - h);
    tgt = stuck ? max : Math.max(0, Math.min(max, start + d));
    if (!anim) basePad = parseFloat(getComputedStyle(box).paddingBottom) || 0;
    extra = Math.max(0, start - max);
    box.style.paddingBottom = (basePad + extra) + 'px';
    box.scrollTop = start;
    cur = box.scrollTop;
    if (Math.abs(cur - tgt) < 1) { cur = tgt; vel = 0; }
    anim = true;
    if (!raf) { last = 0; raf = requestAnimationFrame(step); }
  }).observe(box);
})();

(function(){
  const online = p => (p.lastSeen?.toMillis?.() || 0) > Date.now() - 5 * 60000;
  window.__yProfile = async uid => {
    if (!uid || uid === UPDATES_UID || isBot(uid)) return;
    if (uid === currentUser?.uid) { try { return myPage(); } catch (e) { console.error(e); showToast('Could not open profile'); return; } }
    let p = profileCache.get(uid) || {};
    if (!p.display && !p.username) { try { const x = await getDoc(doc(db, 'users', uid)); if (x.exists()) { p = cacheProfile(uid, x.data()); } } catch (e) { console.error(e); } }
    const self = false;
    const name = p.display || p.username || 'Member', on = self || online(p);
    const pg = document.createElement('div'); pg.className = 'yg-pg yu-pg';
    pg.innerHTML = `<div class="gx-hero"><button class="gx-back" aria-label="Back">←</button>
      <div class="yu-av" data-role="${window.__yRole ? window.__yRole(uid) : 0}"><div class="yg-pfp" style="background:${getAvColor(p.username || name)}">${avatarInner(p, name)}</div></div>
      <div class="gi-name">${esc(name)}</div><div class="gx-sub">${p.username ? '@' + esc(p.username) : ''}</div></div>
      <div class="gx-sheet"><button class="yu-msg">Message</button>
      <div class="gi-card"><div class="gi-row"><span class="gi-t">Country<small>${esc(p.country || 'Not shared')}</small></span></div>
      <div class="gi-row"><span class="gi-t">Status<small>${on ? 'Online' : 'Offline'}</small></span></div></div></div>`;
    pg.style.setProperty('--gcol', activePeer?.group?.heroColor || '#2b2b2b');
    pg.querySelector('.gx-back').onclick = () => pg.remove();
    const m = pg.querySelector('.yu-msg');
    if (m) m.onclick = () => { document.querySelectorAll('.yg-pg,.yg-pop,.yg-ov').forEach(e => e.remove()); openChatView(uid, p); };
    appShell.appendChild(pg);
  };
  window.__yDpCard = () => {
    if (document.getElementById('dpCard')) return;
    const p = currentProfile || {}, name = p.display || p.username || 'You', bio = String(p.bio || '').trim();
    const wrap = document.createElement('div'); wrap.id = 'dpCard';
    wrap.innerHTML = `<div class="dp-box" role="dialog" aria-label="Profile"><div class="dp-pic"><img alt="" src="${p.photoURL ? esc(pfpSrc(p.photoURL)) : esc($('btnHeaderProfile').querySelector('img')?.src || pfpFallback(p))}"></div>
      <div class="dp-info"><b>${esc(name)}</b>${p.username ? `<span>@${esc(p.username)}</span>` : ''}${bio ? `<p>${esc(bio)}</p>` : ''}</div></div>`;
    ['click', 'touchstart', 'touchmove', 'touchend', 'pointerdown'].forEach(t => wrap.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    const box = wrap.firstElementChild;
    const still = document.documentElement.getAttribute('data-p-rm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = { transform: 'scale(.1)', opacity: 0 }, full = { transform: 'scale(1)', opacity: 1 };
    const tm = (ms, easing) => ({ duration: still ? 1 : ms, easing, fill: 'both' });
    const shade = document.createElement('div'); shade.className = 'dp-shade'; wrap.prepend(shade);
    let closing = false;
    const close = () => {
      if (closing) return; closing = true;
      const cs = getComputedStyle(box), now = { transform: cs.transform, opacity: cs.opacity }, so = getComputedStyle(shade).opacity;
      box.getAnimations().concat(shade.getAnimations()).forEach(x => x.cancel());
      const t = tm(300, 'cubic-bezier(.4,0,.2,1)');
      shade.animate([{ opacity: so }, { opacity: 0 }], t);
      box.animate([now, { opacity: 1, offset: .6 }, small], t).onfinish = () => wrap.remove();
    };
    wrap.addEventListener('click', e => { if (!e.target.closest('.dp-box') || e.target.closest('.dp-pic')) close(); });
    document.body.appendChild(wrap);
    const a = $('btnHeaderProfile').getBoundingClientRect();
    box.style.transformOrigin = (a.left + a.width / 2 - box.offsetLeft) + 'px ' + (a.top + a.height / 2 - box.offsetTop) + 'px';
    const img = box.querySelector('img');
    box.style.opacity = shade.style.opacity = '0';
    Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 120))]).then(() => requestAnimationFrame(() => {
      if (closing || !wrap.isConnected) return;
      const t = tm(380, 'cubic-bezier(.25,.8,.25,1)');
      shade.animate([{ opacity: 0 }, { opacity: 1 }], t);
      box.animate([small, { opacity: 1, offset: .3 }, full], t);
    }));
  };
  window.__yMyPage = () => myPage();
  function myPage(){
    document.querySelector('.yu-me')?.remove();
    const pg = document.createElement('div'); pg.className = 'yg-pg yu-pg yu-me';
    let editing = false, timer = 0;
    const I = d => `<svg class="gi-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const IC = { edit: I('<path d="M4 20l1-5L16 4l4 4L9 19z"/>'), photo: I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'), out: I('<path d="M10 4H4v16h6M9 12h12M17 8l4 4-4 4"/>') };
    const act = (a, ic, t, main) => `<button class="gx-act${main ? ' main' : ''}" data-a="${a}"><span>${ic}</span>${t}</button>`;
    const kv = (k, v) => `<div class="gi-row gx-info"><span class="gi-t"><span class="gx-k">${k}</span><span class="gx-v">${v}</span></span></div>`;
    const field = (k, id, v, max) => `<label class="gi-row gx-info"><span class="gi-t"><span class="gx-k">${k}</span><input class="gi-edit no-af-field" data-d="${id}" maxlength="${max}" value="${esc(v)}" autocomplete="off" spellcheck="false"></span></label>`;
    function draw(){
      const p = currentProfile || {}, name = p.display || p.username || 'You';
      pg.innerHTML = `<div class="gx-hero"><button class="gx-back" data-a="back" aria-label="Back">←</button>
        <div class="yu-av"><div class="yg-pfp" style="background:${getAvColor(p.username || name)}">${avatarInner(p, name)}</div></div>
        <div class="gi-name">${esc(name)}</div><div class="gx-sub">${p.username ? '@' + esc(p.username) : ''}</div>
        <div class="gx-chips"><span>Online</span>${p.country ? `<span>${esc(p.country)}</span>` : ''}</div></div>
        <div class="gx-sheet"><div class="gx-acts">${act('edit', IC.edit, 'Edit', true)}${act('photo', IC.photo, 'Photo')}${act('logout', IC.out, 'Logout')}</div>
        <div class="gx-sec">Info</div><div class="gi-card">${editing ? field('Name', 'name', p.display || '', 40) + field('Username', 'user', p.username || '', 30) : kv('Name', esc(name)) + kv('Username', p.username ? '@' + esc(p.username) : 'Not set')}
        ${currentUser?.email ? kv('Email', esc(currentUser.email)) : ''}${kv('Country', esc(p.country || 'Not shared'))}${kv('Status', 'Online')}</div>
        ${editing ? '<div class="gx-btns"><button class="gx-btn ghost" data-a="cancel">Cancel</button><button class="gx-btn" data-a="save">Save</button></div>' : '<button class="yu-del" data-a="delete">Delete Account</button>'}</div>`;
    }
    function save(){
      const n = pg.querySelector('[data-d=name]').value.trim(), u = pg.querySelector('[data-d=user]').value.trim().replace(/^@/, '').toLowerCase();
      if (!n) return showToast('Name cannot be empty');
      if (n !== currentProfile?.display) { $('inputDisplayName').value = n; $('btnSaveDisplayName').click(); }
      if (u && u !== currentProfile?.username) { $('inputUsername').value = u; $('btnSaveUsername').click(); }
      clearInterval(timer); let tries = 0;
      timer = setInterval(() => {
        const ok = currentProfile?.display === n && (!u || currentProfile?.username === u);
        if (ok || ++tries > 25 || !pg.isConnected) { clearInterval(timer); if (ok && pg.isConnected) { editing = false; draw(); } }
      }, 200);
    }
    pg.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'back') pg.remove();
      if (a === 'edit') { editing = true; draw(); }
      if (a === 'cancel') { editing = false; draw(); }
      if (a === 'save') save();
      if (a === 'photo') openPfpPicker();
      if (a === 'logout') nyAsk('Log out?', 'Log out', true).then(y => { if (y) { pg.remove(); $('btnLogout').click(); } });
      if (a === 'delete') { pg.remove(); openDeleteAccount(); }
    });
    new MutationObserver((m, o) => { if (!pg.isConnected) return o.disconnect(); if (!editing) draw(); }).observe($('btnHeaderProfile'), { childList: true, subtree: true });
    draw(); appShell.appendChild(pg);
  }
  document.addEventListener('click', e => {
    if (activePeer && activePeer.isGroup && e.target.closest?.('#chatHeaderAvatar, #btnOpenContactDetails')) {
      e.preventDefault(); e.stopImmediatePropagation(); window.__ygInfo && window.__ygInfo(activePeer.grp.id); return;
    }
    const t = e.target.closest?.('[data-pf], #messagesContainer .msg-avatar, #chatHeaderAvatar, .chat-card[data-uid] .chat-card-avatar');
    if (!t) return;
    const uid = t.dataset.pf || (t.matches('.msg-avatar') ? t.closest('.chat-message-row')?.dataset.by
      : t.id === 'chatHeaderAvatar' ? (activePeer ? activePeer.uid : '') : t.closest('.chat-card').dataset.uid);
    if (!uid || uid === UPDATES_UID || isBot(uid)) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.__yProfile(uid);
  }, true);
})();

(function(){
  const host = $('screenInbox'); if (!host) return;
  const ic = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const nav = document.createElement('nav'); nav.id = 'botNav';
  nav.innerHTML = [['home', 'Home', ic('<path d="M3.8 10.6 12 3.9l8.2 6.7V19a1.6 1.6 0 0 1-1.6 1.6h-4.4v-5.6H9.8v5.6H5.4A1.6 1.6 0 0 1 3.8 19z"/>')],
    ['search', 'Search', ic('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.7 15.7 4.4 4.4"/>')],
    ['groups', 'Groups', ic('<circle cx="9" cy="8.6" r="3.2"/><path d="M3.2 19.4c.6-3.3 2.9-5 5.8-5s5.2 1.7 5.8 5"/><path d="M15.6 5.6a3 3 0 0 1 0 6"/><path d="M17.6 14.6c1.7.5 3 1.9 3.4 4.2"/>')],
    ['square', 'Rooms', ic('<rect x="4.2" y="4.2" width="7" height="7" rx="2.5"/><rect x="12.8" y="4.2" width="7" height="7" rx="2.5"/><rect x="4.2" y="12.8" width="7" height="7" rx="2.5"/><rect x="12.8" y="12.8" width="7" height="7" rx="2.5"/>')],
    ['me', 'Profile', '<span class="bn-av"></span>']].map(([k, l, i]) => `<button data-n="${k}" aria-label="${l}">${i}</button>`).join('');
  host.appendChild(nav);
  const mark = k => nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.n === k));
  const tab = n => document.querySelector(`.inbox-tab[data-tab="${n}"]`)?.click();
  let quiet = false;
  const closeSearch = () => {
    if (document.querySelector('.app-header.mode-search')) { quiet = true; try { $('btnSearchToSlide')?.click(); } finally { quiet = false; } }
    const rv = $('searchResultsView');
    if (rv && rv.classList.contains('active')) {
      const inp = $('searchInput'); if (inp) inp.value = '';
      $('searchBoxWrap')?.classList.remove('has-value');
      rv.classList.remove('active'); rv.innerHTML = '';
    }
  };
  const gv = $('groupsView'), sb = document.querySelector('.inbox-scroll-body'), pw = sb && sb.querySelector('.panes-wrapper'), track = $('panesTrack');
  const ORD = { home: 0, groups: 1, square: 2 }, EASE = 'cubic-bezier(0.3, 0.7, 0.2, 1)', DUR = 340;
  let curK = 'home', finish = null;
  const lockPanes = () => {
    if (!track) return;
    track.classList.add('y-ni');
    requestAnimationFrame(() => requestAnimationFrame(() => track.classList.remove('y-ni')));
  };
  const instantTab = n => {
    if (!track) return tab(n);
    lockPanes();
    track.style.setProperty('transition', 'none', 'important');
    tab(n); void track.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => track.style.removeProperty('transition')));
  };
  const closeJoin = () => { try { document.getElementById('roomGroups')?._gjClose?.(); } catch (e) {} };
  if (!document.getElementById('yMbSvg')) document.body.insertAdjacentHTML('beforeend', '<svg id="yMbSvg" width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><filter id="yMb" x="-6%" y="0" width="112%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter></svg>');
  const mbNode = document.querySelector('#yMb feGaussianBlur');
  let mbStop = null;
  const noMo = () => document.documentElement.getAttribute('data-p-rm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motionBlur(targets, probe) {
    if (mbStop) mbStop();
    return;
    if (!mbNode || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    targets.forEach(t => { t.style.filter = 'url(#yMb)'; });
    let last = probe(), lt = performance.now(), t0 = lt, moved = false, still = 0, sm = 0, raf = 0;
    const end = () => {
      cancelAnimationFrame(raf); mbStop = null;
      mbNode.setAttribute('stdDeviation', '0 0');
      targets.forEach(t => { t.style.filter = ''; });
    };
    const loop = now => {
      const x = probe(), v = Math.abs(x - last) / Math.max(1, now - lt);
      last = x; lt = now;
      if (v > 0.03) { moved = true; still = 0; } else if (moved) still++;
      sm = sm * 0.4 + Math.min(16, v * 5) * 0.6;
      mbNode.setAttribute('stdDeviation', sm.toFixed(2) + ' 0');
      if (now - t0 > 900 || (moved && still >= 3) || (!moved && now - t0 > 250)) return end();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    mbStop = end;
  }
  function go(k, hard) {
    if (!gv || !sb || !pw) return;
    const prev = curK; if (k === prev) return;
    if (finish) finish();
    curK = k;
    const entering = k === 'groups', leaving = prev === 'groups', dir = ORD[k] > ORD[prev] ? 1 : -1;
    if (leaving) closeJoin();
    sb.classList.toggle('gv-on', entering);
    if (!entering && !leaving) {

      return;
    }
    const inc = entering ? gv : pw, out = entering ? pw : gv;
    if (hard || !inc.animate) { gv.hidden = !entering; pw.style.display = entering ? 'none' : ''; return; }
    sb.style.position = 'relative'; sb.scrollTop = 0; pw.style.overflowX = 'clip';
    const top = out.offsetTop, left = out.offsetLeft, w = out.offsetWidth, dist = sb.clientWidth;
    if (entering) gv.hidden = false; else pw.style.display = '';
    out.style.cssText += ';position:absolute;top:' + top + 'px;left:' + left + 'px;width:' + w + 'px;pointer-events:none;z-index:1;';
    inc.style.willChange = out.style.willChange = 'transform';
    const o = { duration: DUR, easing: EASE, fill: 'both' };
    const bi = '', b0 = '';
    const a1 = inc.animate([{ transform: 'translate3d(' + dir * dist + 'px,0,0)', filter: bi || 'none' }, { transform: 'translate3d(0,0,0)', filter: b0 || 'none' }], o);
    const a2 = out.animate([{ transform: 'translate3d(0,0,0)', filter: b0 || 'none' }, { transform: 'translate3d(' + -dir * dist + 'px,0,0)', filter: bi || 'none' }], o);
    const done = () => {
      finish = null; a1.cancel(); a2.cancel(); if (mbStop) mbStop();
      out.style.position = out.style.top = out.style.left = out.style.width = out.style.pointerEvents = out.style.zIndex = '';
      inc.style.willChange = out.style.willChange = '';
      if (entering) pw.style.display = 'none'; else gv.hidden = true;
      sb.style.position = ''; pw.style.overflowX = '';
    };
    finish = done; a2.onfinish = () => { if (finish === done) done(); };
  }
  nav.addEventListener('click', e => {
    e.stopPropagation();
    const k = e.target.closest('button')?.dataset.n; if (!k) return;
    if (k === 'me') { try { window.__yProfileNavOrigin = true; window.__yMyPage(); } catch (err) { window.__yProfileNavOrigin = false; console.error(err); showToast('Could not open profile'); } return; }
    if (k === 'groups') { closeSearch(); mark('groups'); return go('groups'); }
    mark(k);
    if (k === 'search') { go('home', true); $('btnToggleSearch').click(); $('searchInput').focus(); return; }
    closeSearch();
    const idx = k === 'square' ? 1 : 0;
    if (curK === 'groups') instantTab(idx); else tab(idx);
    go(k === 'square' ? 'square' : 'home');
  });
  document.addEventListener('click', e => {
    if (quiet) return;
    const t = e.target.closest?.('.inbox-tab'), sbtn = e.target.closest?.('#btnToggleSearch');
    if (!t && !sbtn) return;
    if (sbtn) { go('home', true); return; }
    const k = t.dataset.tab === '1' ? 'square' : 'home';
    if (curK === 'groups' && track) { lockPanes(); track.style.setProperty('transition', 'none', 'important'); requestAnimationFrame(() => requestAnimationFrame(() => track.style.removeProperty('transition'))); }
    mark(k); go(k);
  }, true);
  mark('home');
  const src = $('btnHeaderProfile'), dst = nav.querySelector('.bn-av');
  const copy = () => { const img = src.querySelector('img'); dst.innerHTML = img ? `<img src="${esc(img.getAttribute('src'))}" alt="">` : src.textContent.trim(); dst.style.background = img ? 'transparent' : '#8884'; };
  new MutationObserver(copy).observe(src, { childList: true, subtree: true, attributes: true }); copy();
})();

(function(){
  const CODES = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW HK'.split(' ');
  let COUNTRIES = [];
  try { const dn = new Intl.DisplayNames(['en'], { type: 'region' }); COUNTRIES = CODES.map(c => dn.of(c)).filter(Boolean).sort(); } catch (e) {}
  const I = d => `<svg class="pc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>'),
    cal: I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17"/>'),
    send: I('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'),
    dots: '<svg class="pc-i" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="5.2" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="12" cy="18.8" r="1.65"/></svg>',
    x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: I('<path d="M15 18.5 8.5 12 15 5.5"/>'),
    link: I('<path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1.3 1.3M14 10.5a4.5 4.5 0 0 0-6.4 0L5 13.1a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3"/>'),
    up: I('<path d="M7 17 17 7M8.5 7H17v8.5"/>'),
    user: I('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 19.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>'),
    at: I('<circle cx="12" cy="12" r="3.8"/><path d="M15.8 8.5v4.5a2.8 2.8 0 0 0 5.6 0V12a9.4 9.4 0 1 0-3.8 7.5"/>'),
    mail: I('<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4 7.5 8 5.8 8-5.8"/>'),
    pen: I('<path d="M4 20h3.6L19 8.6a2.1 2.1 0 0 0 0-3L18.4 5a2.1 2.1 0 0 0-3 0L4 16.4z"/><path d="m13.5 6.9 3.6 3.6"/>'),
    text: I('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    chev: I('<path d="m6 9.5 6 6 6-6"/>'),
    share: I('<path d="M12 4v11M8 8l4-4 4 4M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>'),
    out: I('<path d="M10 4.5H5.5A1.5 1.5 0 0 0 4 6v12a1.5 1.5 0 0 0 1.5 1.5H10M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>'),
    trash: I('<path d="M4 7h16M9.5 7V4.8c0-.4.3-.8.8-.8h3.4c.5 0 .8.4.8.8V7M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12M10 11v6M14 11v6"/>')
  };
  const PLAT = {
    github: ['GitHub', '#000000', '<path fill="#fff" transform="translate(3 3) scale(1.125)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>'],
    youtube: ['YouTube', '#ffffff', '<path fill="#FF0000" transform="translate(.6 .6) scale(.95)" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><path fill="#fff" transform="translate(.6 .6) scale(.95)" d="M9.545 15.568V8.432L15.818 12z"/>'],
    discord: ['Discord', '#5865F2', '<path fill="#fff" transform="translate(2.4 2.4) scale(.8)" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>'],
    instagram: ['Instagram', 'radial-gradient(circle at 28% 102%, #feda75 0%, #fa7e1e 28%, #d62976 58%, #962fbf 82%, #4f5bd5 100%)', '<rect x="4.6" y="4.6" width="14.8" height="14.8" rx="4.4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.45" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16.35" cy="7.65" r="1.15" fill="#fff"/>'],
    x: ['X', '#000000', '<path fill="#fff" transform="translate(4.2 4.2) scale(.65)" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>'],
    reddit: ['Reddit', '#ffffff', ''],
    website: ['Website', '#0ea5e9', '<g fill="none" stroke="#fff" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><path d="M4.8 12h14.4M12 4.5a11.5 11.5 0 0 1 0 15M12 4.5a11.5 11.5 0 0 0 0 15"/></g>']
  };
  const badge = k => `<span class="pc-b" data-plat="${k}" style="background:${PLAT[k][1]}"><svg viewBox="0 0 24 24">${PLAT[k][2]}</svg></span>`;
  const urlOf = (k, v) => {
    v = (v || '').trim(); if (!v) return '';
    if (!/^https?:\/\//i.test(v)) {
      v = v.replace(/^\/+/, '');
      v = k === 'website' ? 'https://' + v : k === 'github' ? 'https://github.com/' + v.replace(/^@/, '')
        : k === 'youtube' ? 'https://youtube.com/' + (v.startsWith('@') ? v : '@' + v) : k === 'discord' ? 'https://discord.gg/' + v
        : k === 'reddit' ? 'https://reddit.com/user/' + v.replace(/^(@|u\/)/i, '')
        : k === 'instagram' ? 'https://instagram.com/' + v.replace(/^@/, '') : 'https://x.com/' + v.replace(/^@/, '');
    }
    return /^https?:\/\/[^\s<>"']+$/i.test(v) ? v : '';
  };
  const joined = p => { const d = p.createdAt?.toDate?.() || (p.createdAt?.seconds ? new Date(p.createdAt.seconds * 1000) : null); return d ? 'Joined ' + d.toLocaleDateString('en', { month: 'short', year: 'numeric' }) : ''; };
  const online = p => (p.lastSeen?.toMillis?.() || 0) > Date.now() - 5 * 60000;
  const shareLink = p => location.origin + '/u/' + encodeURIComponent(p.username || '');
  const copy = async t => { try { await navigator.clipboard.writeText(t); showToast('Link copied'); } catch (e) { nyAsk('Copy link', 'Done', false, t); } };

  function open(uid, own, grp){
    const viewState = {
      screens: [...document.querySelectorAll('.screen')].map(el => [el, el.classList.contains('active')]),
      tabs: [...document.querySelectorAll('.inbox-tab')].map(el => [el, el.classList.contains('active')]),
      track: $('panesTrack'),
      activePane: $('panesTrack')?.dataset.active,
      trackTransform: $('panesTrack')?.style.transform,
      indicator: $('tabIndicator'),
      indicatorTransform: $('tabIndicator')?.style.transform,
      shellClasses: appShell ? [...appShell.classList] : []
    };
    const restoreView = () => {
      viewState.screens.forEach(([el, active]) => el.classList.toggle('active', active));
      viewState.tabs.forEach(([el, active]) => el.classList.toggle('active', active));
      if (viewState.track) {
        if (viewState.activePane == null) delete viewState.track.dataset.active;
        else viewState.track.dataset.active = viewState.activePane;
        viewState.track.style.transform = viewState.trackTransform || '';
      }
      if (viewState.indicator) viewState.indicator.style.transform = viewState.indicatorTransform || '';
      if (appShell) {
        [...appShell.classList].forEach(c => { if (!viewState.shellClasses.includes(c)) appShell.classList.remove(c); });
        viewState.shellClasses.forEach(c => appShell.classList.add(c));
      }
    };
    document.querySelector('.pc-wrap')?.remove();
    const wrap = document.createElement('div'); wrap.className = 'pc-wrap';
    const navOrigin = !!window.__yProfileNavOrigin; window.__yProfileNavOrigin = false;
    if (navOrigin) { wrap.classList.add('nav-origin'); document.getElementById('botNav')?.classList.add('profile-dock-open'); }
    else if (grp) { wrap.classList.add('nav-origin'); }
    wrap.dataset.uid = uid || '';
    const G = grp ? window.__ygApi : null;
    const gp = () => { const g = G && G.get(grp.id); return g ? { uid: 'group_' + g.id, display: g.name, username: g.username, bio: g.desc || '', photoURL: g.photo, isGroup: true, members: (g.members || []).length || 1, createdMs: g.createdMs, links: g.links || {}, own: G.isOwner(g) } : null; };
    let p = grp ? (gp() || { uid })
      : own
      ? (currentProfile || { uid })
      : (profileCache.get(uid) || (conversationList.find(c => c.otherUid === uid)?.profile) || (activePeer && activePeer.uid === uid ? activePeer : null) || { uid });
    let full = false, timer = 0;
    const get = () => own ? (currentProfile || { uid }) : grp ? (gp() || p) : p;
    function draw(){
      p = get();
      wrap.dataset.g = grp ? (p.own ? 'o' : 'n') : '';
      const name = p.display || p.username || (own ? 'You' : 'Member'), photo = grp ? (p.photoURL || '') : (p.photoURL ? pfpSrc(p.photoURL) : pfpFallback(p));
      const pKey = (p && (p.uid || p.username || p.display)) || uid || '';
      const links = Object.entries(p.links || {}).filter(([k, v]) => PLAT[k] && v);
      const chipsHTML = '';
      const bioT = String(p.bio || '').trim(), metaText = grp ? true : !!(p.country || joined(p)), lean = !bioT;
      const xh = metaText ? 41 : 0, xt = (metaText || chipsHTML) ? 14 + (metaText ? 27 : 0) + (chipsHTML ? 40 : 0) : 0;
      const eCls = (bioT || metaText) ? '' : (chipsHTML ? ' pc-e1' : ' pc-e0');
      wrap.innerHTML = `<div class="pc-scrim"></div><div class="pc-card${lean ? ' pc-lean' : ''}" style="--pc-xh:${xh}px;--pc-xt:${xt}px">
        <div class="pc-bg">${photo ? `<img class="pc-fg" src="${esc(photo)}" ${grp ? '' : `data-pfp-key="${esc(pKey)}"`} alt="" ${grp ? '' : PFP_ERR}>` : '<div class="pc-ph"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="74" r="36"/><path d="M26 200c4-52 36-76 74-76s70 24 74 76z"/></svg></div>'}</div>
        <div class="pc-grab"></div><button class="pc-x" data-a="close" aria-label="Back">${IC.back}</button>
        <div class="pc-body"><div class="pc-sp"></div><div class="pc-head"><span class="pc-av">${photo ? `<img src="${esc(photo)}" ${grp ? '' : `data-pfp-key="${esc(pKey)}"`} alt="" ${grp ? '' : PFP_ERR}>` : ''}</span><div class="pc-id"><div class="pc-name">${esc(name)}</div>
          ${p.username ? `<div class="pc-user">@${esc(p.username)}</div>` : ''}</div></div>
          <div class="pc-scroll${eCls}">${bioT ? `<div class="pc-bio">${esc(bioT.slice(0, 200))}</div>` : ''}
          ${navOrigin ? '' : chipsHTML}
          <div class="pc-meta">${grp ? `<span${p.own ? ' class="pc-memb" data-a="gmem" role="button" tabindex="0" aria-label="View members"' : ''}>${IC.user}${p.members} Member${p.members > 1 ? 's' : ''}</span><b></b><span>${IC.cal}Created ${esc(new Date(p.createdMs || Date.now()).toLocaleDateString('en', { month: 'short', year: 'numeric' }))}</span>` : ''}${p.country ? `<span>${flagImg(p.country) || IC.globe}${esc(p.country)}</span>` : ''}${p.country && joined(p) ? '<b></b>' : ''}${joined(p) ? `<span>${IC.cal}${esc(joined(p))}</span>` : ''}</div>
          ${navOrigin ? chipsHTML : ''}
          </div>
          <div class="pc-btns">${grp ? (p.own ? `<button class="pc-main" data-a="gedit" aria-label="Edit group">${IC.pen}<span>Edit</span></button>` : `<button class="pc-main" data-a="gshare" aria-label="Share group">${IC.share}<span>Share</span></button>`) : own ? `<button class="pc-main" data-a="share" aria-label="Share profile">${IC.share}<span>Share profile</span></button>` : `<button class="pc-main" data-a="msg" aria-label="Message">${IC.share}<span>Message</span></button>`}${grp ? `<button class="pc-dots pc-glink" data-a="glinks" aria-label="Links">${IC.link}</button>` : `<button class="pc-dots" data-a="dots" aria-label="More">${IC.dots}</button>`}</div>
          ${own ? `<div class="pc-btns pc-linkbtn"><button class="pc-main" data-a="links" aria-label="My links">${IC.link}</button></div>` : ''}
        </div></div>`;
      wrap.classList.toggle('tall', full || matchMedia('(min-width:900px)').matches);
      wrap._links = links;
      requestAnimationFrame(markOv);
    }
    function markOv(){ wrap.querySelectorAll('.pc-scroll').forEach(el => el.classList.toggle('ov', el.scrollHeight > el.clientHeight + 1)); }
    function close(){ wrap.querySelectorAll('.pc-pop').forEach(x => x.remove()); window.__pcCircle?.(wrap); wrap.classList.remove('pc-done'); void wrap.offsetWidth; wrap.classList.remove('in'); wrap.classList.add('out'); clearInterval(timer); setTimeout(() => { wrap.remove(); if (navOrigin) document.getElementById('botNav')?.classList.remove('profile-dock-open'); }, 560); }
    function expand(card){
    }
    let avatarHomeRect = null, photoFlight = null;
    function setFull(next){
      if (full === next) return;
      photoFlight?.cancel?.();
      const card = wrap.querySelector('.pc-card');
      const cardBeforeFlight = card?.getBoundingClientRect();
      const bg = wrap.querySelector('.pc-card .pc-bg');
      const avatar = wrap.querySelector('.pc-card .pc-av > img');
      const cover = wrap.querySelector('.pc-card .pc-bg > img');
      const from = next ? avatar?.getBoundingClientRect() : bg?.getBoundingClientRect();
      if (next && from && from.width > 0 && from.height > 0) avatarHomeRect = { left:from.left, top:from.top, width:from.width, height:from.height };
      full = next;
      wrap.querySelector('.pc-pop')?.remove();
      wrap.classList.add('pc-flight');
      wrap.classList.toggle('tall', next);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const to = next ? bg?.getBoundingClientRect() : avatarHomeRect;
        const source = next ? avatar : cover;
        if (!from || !to || !source || !from.width || !from.height || !to.width || !to.height || !source.src || !source.animate) {
          wrap.classList.remove('pc-flight'); requestAnimationFrame(markOv); return;
        }
        const dx = to.left - from.left, dy = to.top - from.top;
        const sx = to.width / from.width, sy = to.height / from.height;
        const fromCardRect = cardBeforeFlight;
        const toCardRect = card?.getBoundingClientRect();
        const remainingPanelTravel = next && fromCardRect && toCardRect ? Math.max(0, fromCardRect.top - toCardRect.top) : 0;
        const halfwayImageY = dy + remainingPanelTravel * .5;
        const ghost = new Image();
        ghost.src = source.currentSrc || source.src;
        Object.assign(ghost.style, {
          position:'fixed', left:from.left+'px', top:from.top+'px', width:from.width+'px', height:from.height+'px',
          margin:'0', padding:'0', display:'block', objectFit:'cover', objectPosition: next ? 'center' : '50% 30%',
          borderRadius:next ? '50%' : '24px', zIndex:'2147483000', pointerEvents:'none',
          transformOrigin:'top left', transform:'translate3d(0,0,0) scale(1)',
          willChange:'transform,border-radius', backfaceVisibility:'hidden',
          boxShadow:'0 4px 18px rgba(0,0,0,.14)'
        });
        document.body.appendChild(ghost);
        if (bg) bg.style.setProperty('opacity','0','important');
        if (avatar) avatar.style.setProperty('opacity','0','important');
        const animation = ghost.animate(next ? [
          { transform:'translate3d(0,0,0) scale(1)', borderRadius:'50%', offset:0, easing:'cubic-bezier(.16,1,.3,1)' },
          { transform:`translate3d(${dx}px,${halfwayImageY}px,0) scale(${sx},${sy})`, borderRadius:'24px', offset:.5, easing:'linear' },
          { transform:`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})`, borderRadius:'24px', offset:1 }
        ] : [
          { transform:'translate3d(0,0,0) scale(1)', borderRadius:'24px', offset:0, easing:'cubic-bezier(.16,1,.3,1)' },
          { transform:`translate3d(${dx}px,${halfwayImageY}px,0) scale(${sx},${sy})`, borderRadius:'50%', offset:.5, easing:'cubic-bezier(.22,1,.36,1)' },
          { transform:`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})`, borderRadius:'50%', offset:1 }
        ], { duration:620, easing:'linear', fill:'forwards' });
        photoFlight = animation;
        const cleanup = () => {
          ghost.remove();
          if (bg) bg.style.removeProperty('opacity');
          if (avatar) avatar.style.removeProperty('opacity');
          if (photoFlight === animation) { photoFlight = null; wrap.classList.remove('pc-flight'); }
        };
        animation.onfinish = cleanup;
        animation.oncancel = cleanup;
        requestAnimationFrame(markOv);
      }));
    }
    function linksPop(){
      wrap.querySelector('.pc-pop')?.remove();
      const links = wrap._links, pop = document.createElement('div'); pop.className = 'pc-pop';
      pop.innerHTML = `<div class="pc-pop-h">${IC.link}<b>Links</b></div>` +
        (links.length ? links.map(([k, v]) => `<a class="pc-lrow" data-a="go" data-u="${esc(v)}">${badge(k)}<span>${PLAT[k][0]}</span>${IC.up}</a>`).join('') : '<div class="pc-none">No links added</div>') +
        (grp ? '' : `<div class="pc-sep"></div><button class="pc-lrow" data-a="copy">${IC.link}<span>Copy Profile Link</span></button>`);
      wrap.appendChild(pop);
      { const wr = wrap.getBoundingClientRect(), br = wrap.querySelector(own ? '.pc-linkbtn' : '.pc-dots').getBoundingClientRect();
        pop.style.right = own ? 'auto' : Math.max(10, wr.right - br.right) + 'px';
        if (own) pop.style.left = Math.max(10, br.left - wr.left) + 'px';
        const above = br.top - wr.top - 20, below = wr.bottom - br.bottom - 20, h = pop.scrollHeight;
        const up = h <= above || (h > below && above > below);
        pop.style.top = up ? 'auto' : (br.bottom - wr.top + 10) + 'px';
        pop.style.bottom = up ? (wr.bottom - br.top + 10) + 'px' : 'auto';
        pop.style.maxHeight = Math.max(0, up ? above : below) + 'px';
        pop.style.overflowY = 'auto'; }
      requestAnimationFrame(() => pop.classList.add('on'));
    }
    function edit(){
      wrap.querySelectorAll('.pc-pop').forEach(x => x.remove());
      const pr = get(), sh = document.createElement('div'); sh.className = 'pc-sheet-wrap';
      const L = pr.links || {};
      const f = (ic, k, inner) => `<label class="pc-f">${ic}<span><em>${k}</em>${inner}</span></label>`;
      sh.innerHTML = `<div class="pc-sheet-scrim"></div><div class="pc-sheet"><div class="pc-handle"></div><button class="pc-sx" data-a="sx" aria-label="Close">${IC.x}</button><button class="pc-smore" type="button" data-a="smenu" aria-label="More options" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg></button><div class="pc-smenu" role="menu"><button type="button" role="menuitem" data-a="logout">${IC.out}<span>Logout</span></button><button type="button" role="menuitem" data-a="del" class="red">${IC.trash}<span>Delete account</span></button></div>
        <div class="pc-sh-top"><button class="pc-sh-av" type="button" aria-label="Profile photo"><span>${avatarInner(pr, pr.display || '?')}</span><i data-a="photo" role="button" aria-label="Change photo">${IC.pen}</i></button><div><h3>Edit Profile</h3><p>Update your profile details</p></div></div>
        <div class="pc-grid">
          <div class="pc-g">${f(IC.user, 'Name', `<input data-k="name" maxlength="40" value="${esc(pr.display || '')}" autocomplete="off">`)}
          ${f(IC.at, 'Username', `<input data-k="user" maxlength="20" value="${esc(pr.username || '')}" autocomplete="off" autocapitalize="off" spellcheck="false">`)}</div>
          ${f(IC.text, 'Description', `<textarea data-k="bio" maxlength="200" rows="3" placeholder="Add description">${esc(String(pr.bio || '').slice(0, 200))}</textarea>`).replace('class="pc-f"', 'class="pc-f wide"')}
          <div class="pc-g">${f(IC.mail, 'Email', `<input value="${esc(currentUser?.email || pr.email || 'Not added')}" disabled>`)}
          ${f(flagImg(pr.country) || IC.globe, 'Country', `<select data-k="country"><option value="">Not shared</option>${pr.country ? `<option selected>${esc(pr.country)}</option>` : ''}</select>${IC.chev}`)}</div>
          <button class="pc-f wide pc-lk" data-a="lk">${IC.link}<span><em>Links</em><b class="pc-lc">${Object.values(L).filter(Boolean).length ? Object.values(L).filter(Boolean).length + ' added' : 'Add links'}</b></span>${IC.chev}</button>
          <div class="pc-lbox wide">${Object.keys(PLAT).map(k => `<label class="pc-l">${badge(k)}<textarea class="no-af-field" data-l="${k}" name="yk-link-${k}" rows="1" wrap="off" enterkeyhint="done" placeholder="${PLAT[k][0]} link or username" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${esc(L[k] || '')}</textarea></label>`).join('')}</div>
        </div>
        <button class="pc-save" data-a="save">Save Changes</button></div>`;
      wrap.appendChild(sh);
      sh.querySelector('.pc-sh-av img')?.setAttribute('decoding', 'async');
      requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
      setTimeout(() => {
        const sel = sh.querySelector('[data-k=country]'), cur = sel.value;
        const all = cur && !['India', 'Nepal', 'Bangladesh', 'Bhutan', 'Sri Lanka'].includes(cur) ? ['India', 'Nepal', 'Bangladesh', 'Bhutan', 'Sri Lanka', cur] : ['India', 'Nepal', 'Bangladesh', 'Bhutan', 'Sri Lanka'];
        sel.replaceChildren(new Option('Not shared', ''), ...all.map(c => new Option(c)));
        sel.value = cur;
      }, 420);
      sh.querySelectorAll('.pc-l').forEach(row => row.addEventListener('mousedown', e => { if (e.target.closest('textarea')) return; e.preventDefault(); row.querySelector('textarea').focus({ preventScroll: true }); }));
      { const ta = sh.querySelector('[data-k=bio]'), em = ta && ta.closest('label').querySelector('em'); if (ta && em) { const cnt = () => { em.textContent = 'Description \u00b7 ' + ta.value.length + '/200'; }; ta.addEventListener('input', cnt); cnt(); } }
      const shut = () => { sh.classList.remove('on'); setTimeout(() => sh.remove(), 580); };
      const glide = (el, to, dur = 650) => {
        cancelAnimationFrame(el._gl); const from = el.scrollTop, d = to - from; if (Math.abs(d) < 2) return;
        const t0 = performance.now();
        el.style.setProperty('scroll-behavior', 'auto', 'important');
        const tick = now => { const t = Math.min(1, (now - t0) / dur); el.scrollTop = from + d * (1 - Math.pow(1 - t, 4)); if (t < 1) el._gl = requestAnimationFrame(tick); else el.style.removeProperty('scroll-behavior'); };
        el._gl = requestAnimationFrame(tick);
      };
      { const pane = sh.querySelector('.pc-sheet'); pane.addEventListener('touchstart', () => cancelAnimationFrame(pane._gl), { passive: true }); }
      const PICK = ['India', 'Nepal', 'Bangladesh', 'Bhutan', 'Sri Lanka'];
      const openCountry = () => {
        if (sh.querySelector('.pc-cp')) return;
        const sel = sh.querySelector('[data-k=country]'); try { document.activeElement && document.activeElement.blur(); } catch (e) {}
        const cur = sel.value, cp = document.createElement('div'); cp.className = 'pc-cp';
        const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
        cp.innerHTML = '<div class="pc-cp-scrim"></div><div class="pc-cp-sheet"><h4>Country</h4><div class="pc-cp-list">' +
          Object.keys(FLAG_CODES).map(c => { const code = FLAG_CODES[c]; return `<button type="button" class="pc-cp-o${c === cur ? ' on' : ''}" data-c="${esc(c)}">${code ? `<img class="pc-cp-flag${code==='NP' ? ' pc-cp-flag-np' : ''}" src="/flags/${code}.svg" alt="" loading="lazy">` : '<span class="pc-cp-flag"></span>'}<span>${c ? esc(c) : 'Not shared'}</span>${tick}</button>`; }).join('') + '</div></div>';
        sh.appendChild(cp);
        requestAnimationFrame(() => requestAnimationFrame(() => cp.classList.add('on')));
        const close = () => { cp.classList.remove('on'); setTimeout(() => cp.remove(), 200); };
        cp.addEventListener('click', ev => {
          if (ev.target.classList.contains('pc-cp-scrim')) return close();
          const b = ev.target.closest('[data-c]'); if (!b) return;
          const v = b.dataset.c; if (![...sel.options].some(o => o.value === v)) sel.add(new Option(v, v));
          sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); close();
        });
      };
      let pendingPhoto = null;
      const fail = (k, msg) => {
        const input = sh.querySelector(`[data-k=${k}]`), box = input.closest('.pc-f');
        box.classList.add('pc-err', 'pc-flash'); clearTimeout(box._fl); box._fl = setTimeout(() => box.classList.remove('pc-flash'), 1600);
        let m = box.querySelector('.pc-msg');
        if (!m) { m = document.createElement('small'); m.className = 'pc-msg'; input.after(m); }
        m.textContent = msg;
        box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      sh.addEventListener('input', e => { e.target.classList.remove('bad'); const box = e.target.closest('.pc-err'); if (box) { clearTimeout(box._fl); box.classList.remove('pc-err', 'pc-flash'); box.querySelector('.pc-msg')?.remove(); } });
      sh.addEventListener('click', async e => {
        if (e.target.classList.contains('pc-sheet-scrim')) return shut();
        { const cf = e.target.closest('.pc-f'); if (cf && cf.querySelector('[data-k=country]')) { e.preventDefault(); return openCountry(); } }
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        if (a === 'sx') shut();
        if (a === 'photo') openPfpPicker(false, (v, commit) => {
          pendingPhoto = commit;
          sh.querySelector('.pc-sh-av span').innerHTML = avatarInner(Object.assign({}, pr, { photoURL: v }), pr.display || '?');
          showToast('Press Save Changes to update');
        });
        if (a === 'lk') {
          const box = sh.querySelector('.pc-lbox'), lkb = sh.querySelector('.pc-lk'), pane = sh.querySelector('.pc-sheet');
          box.style.setProperty('--lh', box.scrollHeight + 'px');
          const opening = !box.classList.contains('open');
          box.classList.toggle('open', opening); lkb.classList.toggle('open', opening);
          if (opening) {
            setTimeout(() => {
              const add = Math.max(0, box.scrollHeight - box.offsetHeight);
              glide(pane, Math.max(pane.scrollTop, pane.scrollHeight + add - pane.clientHeight), 800);
            }, 60);
          }
        }
        if (a === 'logout') nyAsk('Log out?', 'Log out', true).then(y => { if (y) { wrap.remove(); if (navOrigin) document.getElementById('botNav')?.classList.remove('profile-dock-open'); $('btnLogout').click(); } });
        if (a === 'del') { wrap.remove(); if (navOrigin) document.getElementById('botNav')?.classList.remove('profile-dock-open'); openDeleteAccount(); }
        if (a === 'save') {
          const btn = e.target.closest('.pc-save'); if (btn.disabled) return;
          const v = k => sh.querySelector(`[data-k=${k}]`).value.trim();
          const name = v('name'), user = v('user').replace(/^@/, '').toLowerCase().replace(/[^a-z0-9_]/g, '');
          if (!name) fail('name', 'Please fill in your name');
          if (!user) fail('user', 'Please fill in a username');
          else if (user.length < 3) fail('user', 'Please enter at least 3 characters');
          if (!name || user.length < 3) return showToast('Please fill in the red fields');
          const links = {}; sh.querySelectorAll('[data-l]').forEach(i => { const u = urlOf(i.dataset.l, i.value); if (u) links[i.dataset.l] = u; else if (i.value.trim()) i.classList.add('bad'); });
          if (sh.querySelector('.bad')) { sh.querySelector('.pc-lbox').classList.add('open'); return showToast('Check the highlighted link'); }
          btn.disabled = true; btn.textContent = 'Saving...';
          try {
            if (pendingPhoto) { if (!(await pendingPhoto())) { btn.disabled = false; btn.textContent = 'Save Changes'; return; } pendingPhoto = null; }
            const extra = { bio: v('bio').slice(0, 200), country: v('country'), links };
            currentProfile = currentProfile || {}; Object.assign(currentProfile, extra);
            if (currentUser) await updateDoc(doc(db, 'users', currentUser.uid), extra);
            if (name !== currentProfile.display) { $('inputDisplayName').value = name; $('btnSaveDisplayName').click(); }
            if (user && user !== currentProfile.username) { $('inputUsername').value = user; $('btnSaveUsername').click(); }
            let tries = 0;
            await new Promise(res => { const t = setInterval(() => { if ((currentProfile.display === name && (!user || currentProfile.username === user)) || !currentUser || ++tries > 25) { clearInterval(t); res(); } }, 200); });
            if (!currentUser) { currentProfile.display = name; if (user) currentProfile.username = user; }
            const ok = currentProfile.display === name && (!user || currentProfile.username === user);
            btn.disabled = false; btn.textContent = 'Save Changes';
            if (ok) { document.getElementById('pfpPicker')?.remove(); sh.classList.remove('on'); close(); showToast('Profile updated'); }
            else if (user && currentProfile.username !== user) fail('user', 'Could not save this username. Please try another one');
            else fail('name', 'Could not save your name. Please try again');
          } catch (err) { console.error(err); btn.disabled = false; btn.textContent = 'Save Changes'; showToast('Could not save'); }
        }
      });
    }
    async function gdel(){
      if ((G.get(grp.id) || {}).public) return;
      if (!await nyAsk('Delete this group?', 'Delete', true)) return;
      wrap.querySelectorAll('.pc-sheet-wrap').forEach(x => x.remove());
      close(); G.remove(grp.id);
    }
    async function gLeave(){
      const g = G && G.get(grp.id); if (!g) return;
      const msg = G.isOwner(g) && !g.public && (g.members || []).length > 1
        ? 'Leave this group? Ownership will pass to another member.'
        : G.isOwner(g) && !g.public ? 'You are the only member. Leaving will delete this group. Continue?'
        : 'Leave this group?';
      if (!await nyAsk(msg, 'Leave', true)) return;
      wrap.querySelectorAll('.pc-pop').forEach(x => x.remove());
      close(); G.leave(grp.id);
    }
    function gMenu(){
      wrap.querySelectorAll('.pc-pop').forEach(x => x.remove());
      const pop = document.createElement('div'); pop.className = 'pc-pop';
      pop.innerHTML = G && G.isOwner(G.get(grp.id)) && !(G.get(grp.id) || {}).public
        ? `<button class="pc-lrow" data-a="gdel" style="color:#ef4444">${IC.trash}<span>Delete group</span></button>`
        : `<button class="pc-lrow" data-a="gleave" style="color:#ef4444">${IC.logout || IC.trash}<span>Leave group</span></button>`;
      wrap.appendChild(pop);
      const wr = wrap.getBoundingClientRect(), br = wrap.querySelector('.pc-dots').getBoundingClientRect();
      pop.style.right = Math.max(10, wr.right - br.right) + 'px';
      const above = br.top - wr.top - 20, below = wr.bottom - br.bottom - 20, h = pop.scrollHeight;
      const up = h <= above || (h > below && above > below);
      pop.style.top = up ? 'auto' : (br.bottom - wr.top + 10) + 'px';
      pop.style.bottom = up ? (wr.bottom - br.top + 10) + 'px' : 'auto';
      pop.style.maxHeight = Math.max(0, up ? above : below) + 'px'; pop.style.overflowY = 'auto';
      requestAnimationFrame(() => pop.classList.add('on'));
    }
    function openMembers(host){
      if (!G || wrap.querySelector('.gx-mp')) return;
      const g = G.get(grp.id); if (!g || !G.isOwner(g)) return;
      try { document.activeElement && document.activeElement.blur(); } catch (e) {}
      const ids = [...new Set([g.ownerUid, ...(g.members || [])].filter(Boolean))];
      const prof = u => (currentProfile && currentProfile.uid === u) ? currentProfile : (profileCache.get(u) || { uid: u });
      const chev = '<svg class="gx-ch" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
      const row = u => {
        const pr = prof(u), nm = pr.display || pr.username || (u === g.ownerUid && g.ownerName) || 'Member';
        const src = pr.photoURL ? pfpSrc(pr.photoURL) : pfpFallback(pr);
        const sub = [pr.username ? '@' + pr.username : '', pr.country || ''].filter(Boolean).join(' · ');
        return `<div class="gx-mr" data-u="${esc(u)}"><img alt="" src="${esc(src || '')}"><div class="gx-mt"><b>${esc(nm)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>${u === g.ownerUid ? '<small>Owner</small>' : ''}${chev}</div>`;
      };
      const pg = document.createElement('div'); pg.className = 'gx-mp';
      pg.innerHTML = `<div class="gx-mph"><button type="button" class="gx-mpb" data-mb aria-label="Back">${IC.back}</button><h3>Members</h3></div><div class="gx-mpl"></div>`;
      const list = pg.querySelector('.gx-mpl'), paint = () => { list.innerHTML = ids.map(row).join(''); };
      paint();
      ids.forEach(u => { if (u === currentUser?.uid || profileCache.get(u)) return; try { getDoc(doc(db, 'users', u)).then(x => { if (x.exists()) { cacheProfile(u, x.data()); if (pg.isConnected) paint(); } }).catch(() => {}); } catch (e) {} });
      const back = () => { if (pg.classList.contains('out')) return; pg.classList.remove('on'); pg.classList.add('out'); setTimeout(() => pg.remove(), 460); };
      pg.addEventListener('click', e => {
        if (e.target.closest('[data-mb]')) return back();
        const r = e.target.closest('.gx-mr'); if (!r) return;
        const u = r.dataset.u; if (!u) return;
        window.__yProfile && window.__yProfile(u);
      });
      wrap.appendChild(pg);
      requestAnimationFrame(() => requestAnimationFrame(() => pg.classList.add('on')));
    }
    function gEdit(){
      wrap.querySelectorAll('.pc-pop').forEach(x => x.remove());
      const g = G.get(grp.id); if (!g || !G.isOwner(g)) return;
      let photo = g.photo; const GL = g.links || {};
      const sh = document.createElement('div'); sh.className = 'pc-sheet-wrap';
      const f = (ic, k, inner) => `<label class="pc-f">${ic}<span><em>${k}</em>${inner}</span></label>`;
      sh.innerHTML = `<div class="pc-sheet-scrim"></div><div class="pc-sheet"><div class="pc-handle"></div><button class="pc-sx" data-a="sx" aria-label="Close">${IC.x}</button><button class="pc-smore" type="button" data-a="smenu" aria-label="More options" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg></button><div class="pc-smenu" role="menu"><button type="button" role="menuitem" data-a="gdel" class="red">${IC.trash}<span>Delete group</span></button></div>
        <div class="pc-sh-top"><button class="pc-sh-av" type="button" aria-label="Group photo"><span><img alt="" src="${esc(g.photo)}" style="width:100%;height:100%;object-fit:cover"></span><i data-a="photo" role="button" aria-label="Change photo">${IC.pen}</i></button><div><h3>Edit Group</h3><p>Update your group details</p></div></div>
        <div class="pc-grid">
          <div class="pc-g">${f(IC.user, 'Name', `<input data-k="name" maxlength="30" value="${esc(g.name)}" autocomplete="off">`)}
          ${f(IC.at, 'Username', `<input value="${esc(g.username)}" disabled>`)}</div>
          ${f(IC.text, 'Description', `<textarea data-k="bio" maxlength="100" rows="3" placeholder="Add description">${esc(g.desc || '')}</textarea>`).replace('class="pc-f"', 'class="pc-f wide"')}
          <button class="pc-f wide pc-lk" type="button" data-a="lk">${IC.link}<span><em>Links</em><b class="pc-lc">${Object.values(GL).filter(Boolean).length ? Object.values(GL).filter(Boolean).length + ' added' : 'Add links'}</b></span>${IC.chev}</button>
          <div class="pc-lbox wide">${Object.keys(PLAT).map(k => `<label class="pc-l">${badge(k)}<textarea class="no-af-field" data-l="${k}" name="yk-glink-${k}" rows="1" wrap="off" enterkeyhint="done" placeholder="${PLAT[k][0]} link or username" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${esc(GL[k] || '')}</textarea></label>`).join('')}</div>
          <button class="pc-f wide pc-lk" type="button" data-a="gmem">${IC.user}<span><em>Members</em><b class="pc-lc">${((g.members || []).length || 1)} ${((g.members || []).length || 1) > 1 ? 'members' : 'member'}</b></span>${IC.chev}</button>
        </div>
        <button class="pc-save" data-a="save">Save Changes</button></div>`;
      wrap.appendChild(sh);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        sh.classList.add('on');
        const pane = sh.querySelector('.pc-sheet'), lb = sh.querySelector('.pc-lbox');
        if (pane && lb) { pane.style.setProperty('height', Math.min(pane.scrollHeight, sh.clientHeight - 20) + 'px', 'important'); }
      }));
      const shut = () => { sh.classList.remove('on'); setTimeout(() => sh.remove(), 580); };
      const glide = (el, to, dur = 650) => {
        cancelAnimationFrame(el._gl); const from = el.scrollTop, d = to - from; if (Math.abs(d) < 2) return;
        const t0 = performance.now();
        el.style.setProperty('scroll-behavior', 'auto', 'important');
        const tick = now => { const t = Math.min(1, (now - t0) / dur); el.scrollTop = from + d * (1 - Math.pow(1 - t, 4)); if (t < 1) el._gl = requestAnimationFrame(tick); else el.style.removeProperty('scroll-behavior'); };
        el._gl = requestAnimationFrame(tick);
      };
      { const pane = sh.querySelector('.pc-sheet'); pane.addEventListener('touchstart', () => cancelAnimationFrame(pane._gl), { passive: true }); }
      sh.querySelectorAll('.pc-l').forEach(row => row.addEventListener('mousedown', e => { if (e.target.closest('textarea')) return; e.preventDefault(); row.querySelector('textarea').focus({ preventScroll: true }); }));
      sh.addEventListener('input', e => { e.target.classList.remove('bad'); });
      sh.addEventListener('click', e => {
        if (e.target.classList.contains('pc-sheet-scrim')) return shut();
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        if (a === 'sx') { sh.classList.remove('on'); close(); return; }
        if (a === 'gmem') return openMembers(sh);
        if (a === 'lk') {
          const box = sh.querySelector('.pc-lbox'), lkb = sh.querySelector('.pc-lk[data-a=lk]'), pane = sh.querySelector('.pc-sheet');
          box.style.setProperty('--lh', box.scrollHeight + 'px');
          const opening = !box.classList.contains('open');
          box.classList.toggle('open', opening); lkb.classList.toggle('open', opening);
          if (opening) {
            setTimeout(() => {
              const add = Math.max(0, box.scrollHeight - box.offsetHeight);
              glide(pane, Math.max(pane.scrollTop, pane.scrollHeight + add - pane.clientHeight), 800);
            }, 60);
          }
          return;
        }
        if (a === 'photo') G.pickPhoto(v => { photo = v; sh.querySelector('.pc-sh-av img').src = v; showToast('Press Save Changes to update'); });
        if (a === 'gdel') gdel();
        if (a === 'save') {
          const nm = sh.querySelector('[data-k=name]').value.replace(/\s+/g, ' ').trim(), ds = sh.querySelector('[data-k=bio]').value.replace(/\s+/g, ' ').trim();
          if (nm.length < 2) return showToast('Enter a group name (2+ characters)');
          if (!ds) return showToast('Add a short description');
          const links = {}; sh.querySelectorAll('[data-l]').forEach(i => { const u = urlOf(i.dataset.l, i.value); if (u) links[i.dataset.l] = u; else if (i.value.trim()) i.classList.add('bad'); });
          if (sh.querySelector('.bad')) { sh.querySelector('.pc-lbox').classList.add('open'); return showToast('Check the highlighted link'); }
          G.update(grp.id, { name: nm, desc: ds, photo, links });
          sh.classList.remove('on'); close(); showToast('Group updated');
        }
      });
    }
    let sy = 0, dy = 0, drag = false, moved = false, dragRaf = 0, curOffset = 0, smallH = 0, lockMax = 0;
    let xDown = false;
    wrap.addEventListener('pointerdown', e => {
      xDown = !!e.target.closest('.pc-x');
      if (xDown) return;
      if (wrap.classList.contains('hx')) return;
      if (!e.target.closest('.pc-card') || e.target.closest('.pc-sheet-wrap, .pc-pop, .pc-btns, .pc-chip, .pc-scroll, .pc-cp, .gx-mp')) return;
      sy = e.clientY; dy = 0; curOffset = 0; drag = true; moved = false;
      if (!full) wrap.querySelector('.pc-card .pc-bg').style.maxHeight = '';
      const h = wrap.querySelector('.pc-card').offsetHeight;
      lockMax = full ? Math.max(0, h - (smallH || h * 0.5)) : Infinity;
    });
    const paintDrag = () => {
      dragRaf = 0;
      if (!drag || !moved) return;
      const c = wrap.querySelector('.pc-card'), sc = wrap.querySelector('.pc-scrim');
      if (!c) return;
      c.classList.add('pc-drag');
      c.style.transition = 'none';
      if (full) {
        curOffset = Math.max(0, Math.min(dy * 0.72, lockMax));
        const sp = c.querySelector('.pc-sp'), bg = c.querySelector('.pc-bg');
        if (sp) {
          if (!sp.dataset.h) { sp.dataset.h = sp.offsetHeight; bg.dataset.h = bg.offsetHeight; }
          sp.style.setProperty('transition', 'none', 'important');
          sp.style.height = Math.max(0, sp.dataset.h - curOffset) + 'px';
          bg.style.maxHeight = Math.max(0, bg.dataset.h - curOffset) + 'px';
        }
      } else if (dy > 0) {
        curOffset = Math.min(dy * 0.72, lockMax);
        c.style.transform = `translate3d(0, ${curOffset.toFixed(1)}px, 0)`;
        if (sc && !full) { sc.style.transition = 'none'; sc.style.opacity = String(Math.max(0.08, 1 - curOffset / 320)); }
      } else {
        curOffset = 0;
        c.style.transform = '';
      }
    };
    wrap.addEventListener('pointermove', e => {
      if (!drag) return;
      dy = e.clientY - sy;
      if (!moved && Math.abs(dy) > 6) moved = true;
      if (moved && !dragRaf) dragRaf = requestAnimationFrame(paintDrag);
    }, { passive: true });
    const unshrink = keepBg => {
      const sp = wrap.querySelector('.pc-sp'), bg = wrap.querySelector('.pc-card .pc-bg');
      if (!sp || !sp.dataset.h) return;
      sp.style.removeProperty('transition'); void sp.offsetHeight;
      sp.style.height = ''; delete sp.dataset.h; delete bg.dataset.h;
      if (keepBg) setTimeout(() => { if (!wrap.classList.contains('tall')) bg.style.maxHeight = ''; }, 420); else bg.style.maxHeight = '';
    };
    const endDrag = () => {
      if (!drag) return;
      drag = false;
      if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
      const c = wrap.querySelector('.pc-card'), sc = wrap.querySelector('.pc-scrim');
      if (c) c.classList.remove('pc-drag');
      if (sc) { sc.style.transition = ''; sc.style.opacity = ''; }
      if (!moved) {
        if (c) { c.style.transition = ''; c.style.transform = ''; }
        return;
      }
      wrap._drag = Date.now();
      if (dy < -40 && !full) {
        if (c) { c.style.transition = ''; c.style.transform = ''; }
        if (c) smallH = c.offsetHeight;
        setFull(true); requestAnimationFrame(markOv);
      } else if (dy > 30) {
        if (full) {
          setFull(false);
          unshrink(true);
          if (c) { c.style.transition = ''; c.style.transform = ''; }
        } else if (grp) {
          if (c) { c.style.transition = ''; c.style.transform = ''; }
          unshrink();
        } else {
          if (c && curOffset > 0) {
            c.style.transform = `translate3d(0, ${curOffset.toFixed(1)}px, 0)`;
            c.style.transition = '';
            void c.offsetWidth;
          }
          close();
          if (c) c.style.transform = '';
        }
      } else {
        unshrink();
        if (c) { c.style.transition = ''; c.style.transform = ''; }
      }
    };
    wrap.addEventListener('pointerup', e => {
      if (xDown && e.target.closest && e.target.closest('.pc-x')) { xDown = false; drag = false; wrap._drag = Date.now(); if (full) { setFull(false); } else close(); return; }
      xDown = false; endDrag();
    });
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('click', e => {
      if (Date.now() - (wrap._drag || 0) < 350) return;
      const t = e.target, a = t.closest('[data-a]')?.dataset.a, card = wrap.querySelector('.pc-card');
      if (t.classList.contains('pc-scrim')) return close();
      if (!t.closest('.pc-pop') && !a) wrap.querySelector('.pc-pop')?.remove();
      if (a === 'close') return full ? setFull(false) : close();
      if (grp) {
        if (a === 'gedit') return gEdit();
        if (a === 'gshare') { const g = G.get(grp.id); if (!g) return; const txt = g.name + ' (@' + g.username + ')'; return navigator.share ? navigator.share({ title: g.name, text: txt }).catch(() => {}) : copy(txt); }
        if (a === 'dots') { const op = wrap.querySelector('.pc-pop'); if (op && !op.dataset.closing) { op.dataset.closing = '1'; op.classList.remove('on'); setTimeout(() => op.remove(), 220); return; } return gMenu(); }
        if (a === 'gdel' && !t.closest('.pc-sheet-wrap')) return gdel();
        if (a === 'gleave' && !t.closest('.pc-sheet-wrap')) return gLeave();
        if (a === 'glinks') { const op = wrap.querySelector('.pc-pop'); if (op && !op.dataset.closing) { op.dataset.closing = '1'; op.classList.remove('on'); setTimeout(() => op.remove(), 220); return; } return linksPop(); }
        if (a === 'gmem' && !t.closest('.pc-sheet-wrap')) return openMembers(wrap);
      }
      if (a === 'msg') { close(); document.querySelectorAll('.yg-pg,.yg-pop,.yg-ov').forEach(x => x.remove()); return openChatView(uid, p); }
      if (a === 'share') return navigator.share ? navigator.share({ title: p.display, url: shareLink(p) }).catch(() => {}) : copy(shareLink(p));
      if (a === 'dots') {
        if (own) { wrap.querySelectorAll('.pc-pop').forEach(x => x.remove()); return edit(); }
        const op = wrap.querySelector('.pc-pop');
        if (op && !op.dataset.closing) { op.dataset.closing = '1'; op.classList.remove('on'); setTimeout(() => op.remove(), 220); return; }
        return linksPop();
      }
      if (a === 'links') {
        const op = wrap.querySelector('.pc-pop');
        return op ? op.remove() : linksPop();
      }
      if (a === 'popx') return wrap.querySelector('.pc-pop')?.remove();
      if (a === 'copy') return copy(shareLink(p));
      if (a === 'go') return void window.open(t.closest('[data-u]').dataset.u, '_blank', 'noopener');
      if (!a && card.contains(t) && !t.closest('.pc-pop')) expand(card);
    });
    wrap.addEventListener('pointerdown', e => {
      if (!e.target.closest('.pc-pop, .pc-linkbtn') && !(!own && e.target.closest('.pc-dots'))) wrap.querySelectorAll('.pc-pop').forEach(x => x.remove());
    }, true);
    wrap._close = close;
    draw(); appShell.appendChild(wrap);
    window.__pcCircle?.(wrap);
    const fitBg = () => {
      if (wrap.querySelector('.pc-sheet-wrap')) return;
      wrap.style.setProperty('--pc-h', wrap.clientHeight + 'px');
      const fg = wrap.querySelector('.pc-fg'); let ih = 0;
      if (fg && fg.naturalWidth) ih = Math.min(wrap.clientWidth * fg.naturalHeight / fg.naturalWidth, wrap.clientHeight);
      wrap.style.setProperty('--pc-img-h', ih + 'px');
      markOv();
    };
    wrap.addEventListener('transitionend', markOv);
    fitBg(); wrap.addEventListener('load', fitBg, true);
    if (window.ResizeObserver) new ResizeObserver(fitBg).observe(wrap);
    restoreView();
    requestAnimationFrame(() => { restoreView(); requestAnimationFrame(() => { restoreView(); wrap.classList.add('in'); setTimeout(() => { if (wrap.classList.contains('in')) { wrap.classList.add('pc-done'); window.__pcAvatar?.(wrap); } }, 520); }); });
    wrap.addEventListener('pointerdown', () => window.__pcAvatar?.(wrap), true);
    if (own) { const src = $('btnHeaderProfile'); const mo = new MutationObserver(() => { if (!wrap.isConnected) return mo.disconnect(); if (!wrap.querySelector('.pc-sheet-wrap')) draw(); }); mo.observe(src, { childList: true, subtree: true, attributes: true }); }
    else if (!p.display && !p.username) getDoc(doc(db, 'users', uid)).then(x => { if (x.exists()) { p = cacheProfile(uid, x.data()); if (wrap.isConnected) draw(); } }).catch(() => {});
  }
  window.__yMyPage = () => open(currentUser?.uid || 'me', true);
  window.__yGroup = id => open('group_' + id, false, { id });
  window.__yProfile = async uid => {
    if (!uid || uid === UPDATES_UID || isBot(uid)) return;
    if (uid === currentUser?.uid) return open(uid, true);
    open(uid, false);
  };
})();

(function(){
  const anchor = $('groupsView');
  if (!anchor) return;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text || ''; return e; };
  const lockCss = document.createElement('style');
  lockCss.textContent = '.groups-lock-notice{display:block;margin:10px 0;padding:11px 13px;border:1px solid rgba(239,68,68,.24);border-radius:10px;background:rgba(239,68,68,.09);color:#ef4444;font-size:13px;line-height:1.5;font-weight:500}';
  document.head.appendChild(lockCss);
  const root = el('div'); root.id = 'roomGroups';
  const note = el('div', 'rg-note');
  const createLockedText = 'Group could not be created. Groups are not working right now and this feature is locked.';
  const joinLockedText = 'Could not join the group. Groups are not working right now and this feature is locked.';
  function showGroupsLocked(text){
    const same = note.classList.contains('groups-lock-notice') && note.textContent === text;
    note.classList.toggle('groups-lock-notice', !same);
    note.textContent = same ? '' : text;
  }
  const bar = el('div', 'rg-bar'), tabs = el('div', 'rg-layer on');
  const openCreate = el('button', 'rg-create-btn', '+ Create group');
  openCreate.onclick = () => { note.classList.remove('groups-lock-notice'); note.textContent = ''; window.__ygCreate ? window.__ygCreate() : showGroupsLocked(createLockedText); };
  tabs.append(openCreate);
  bar.append(tabs); root.append(bar, note); anchor.appendChild(root);
  setInterval(() => { if (currentUser && !document.hidden) updateDoc(doc(db, 'users', currentUser.uid), { lastSeen: serverTimestamp() }).catch(()=>{}); }, 120000);
})();

(function(){
  const root = document.getElementById('roomGroups'); if (!root) return;
  const grid = document.createElement('div'); grid.className = 'gx-grid'; root.appendChild(grid);
  let uid = 'preview', groups = [], unsub = null, lastHtml = '', freshId = '', foxUnsub = null;
  const paintFox = src => { try { const im = document.querySelector('#btnOpenFoxRoom img'); if (im && src && im.getAttribute('src') !== src) im.src = src; } catch (e) {} };
  const KEY = u => 'yk_groups_' + u;
  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const loadLocal = u => { try { const a = JSON.parse(localStorage.getItem(KEY(u)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const persist = () => { if (uid) try { localStorage.setItem(KEY(uid), JSON.stringify(groups)); } catch (e) {} };
  const hhmm = ms => new Date(ms || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  function owner(g) {
    const mine = currentProfile && currentProfile.uid === g.ownerUid ? currentProfile : profileCache.get(g.ownerUid);
    const p = mine || { uid: g.ownerUid, username: g.ownerName || 'user' };
    return { name: (mine && (mine.display || mine.username)) || g.ownerName || 'Owner', src: (p.photoURL ? pfpSrc(p.photoURL) : pfpFallback(p)) || '' };
  }
  function gPins() { try { const a = JSON.parse(localStorage.getItem('yk_gpinned_' + uid) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function gSavePins(a) { try { localStorage.setItem('yk_gpinned_' + uid, JSON.stringify(a)); } catch (e) {} }
  function gIcons(id) { try { return (getMutedList().includes('group_' + id) ? miniIcon('mute') : '') + (gPins().includes(id) ? miniIcon('pin') : ''); } catch (e) { return ''; } }
  function render() {
    let html = '';
    groups = groups.filter((g, i, a) => a.findIndex(x => x.id === g.id) === i);
    const _gp = gPins();
    if (uid) html = groups.length ? groups.slice().sort((x, y) => ((_gp.includes(y.id) ? 1 : 0) - (_gp.includes(x.id) ? 1 : 0)) || ((y.members || []).length || 1) - ((x.members || []).length || 1) || (y.createdMs || 0) - (x.createdMs || 0)).map(g => {
      const o = owner(g), n = (g.members || []).length || 1;
      const lm = glast(g.id), by = lm ? (lm.uid === uid ? meInfo().name : lm.name) : o.name, tm = lm ? lm.t : g.createdMs, tx = lm ? lm.text : g.desc;
      return '<div class="gx-row' + (g.id === freshId ? ' gx-new' : '') + '" data-id="' + esc(g.id) + '"><img class="gx-rp" alt="" src="' + esc(g.photo) + '"><div class="gx-rm"><b class="gx-rn">' + esc(g.name) + '</b><span class="gx-rs">' + esc(by) + ': ' + esc(tx) + '</span></div><div class="gx-re"><time>' + (getMutedList().includes('group_' + g.id) ? miniIcon('mute') : '') + nyMeta(lm && lm.uid === uid, _gp.includes(g.id), tm) + '</time></div></div>';
    }).join('') : '<div class="gx-empty"><img class="gx-empty-art" src="data:image/png;base64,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" alt="" draggable="false"><p class="gx-empty-text"><b>No groups yet</b><span>Search a username to join a group, or create your own</span></p><div class="gx-empty-btns"><button type="button" class="gx-empty-create"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Create group</span></button></div></div>';
    if (html !== lastHtml) { lastHtml = html; grid.innerHTML = html; }
    try { const _fg = groups.find(x => x.id === 'fox_public'); if (_fg && _fg.photo) paintFox(_fg.photo); } catch (e) {}
    try { watchLast(); } catch (e) {}
  }
  grid.addEventListener('click', e => {
    if (!e.target.closest('.gx-empty-create')) return;
    if (window.__ygCreate) window.__ygCreate();
  });
  const toSquare = f => new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej(new Error('read'));
    r.onload = () => {
      const im = new Image(); im.onerror = () => rej(new Error('img'));
      im.onload = () => { try {
        const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512;
        x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
        x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 512, 512);
        res(c.toDataURL('image/jpeg', .82));
      } catch (e) { rej(e); } };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  });
  async function create(d) {
    const taken = { error: 'This username is already taken.' };
    if (groups.some(g => g.username === d.username)) return taken;
    if (uid !== 'preview') try { const q = await getDocs(query(collection(db, 'groups'), where('username', '==', d.username), limit(1))); if (!q.empty) return taken; } catch (e) {}
    if (uid !== 'preview') {
      try { const hs = await getDoc(doc(db, 'usernames', d.username)); if (hs.exists()) return taken; } catch (e) {}
      try { const uq = await getDocs(query(collection(db, 'users'), where('username', '==', d.username), limit(1))); if (!uq.empty) return taken; } catch (e) {}
    }
    const id = uid === 'preview' ? 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) : doc(collection(db, 'groups')).id;
    const g = { id, name: d.name, desc: d.desc, username: d.username, photo: d.photo, ownerUid: uid, ownerName: (currentProfile && (currentProfile.display || currentProfile.username)) || '', members: [uid], createdMs: Date.now() };
    let synced = true;
    if (uid === 'preview') { synced = false; g.local = true; } else try { await Promise.race([setDoc(doc(db, 'groups', id), g), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000))]); }
    catch (e) { synced = false; g.local = true; console.warn('group save failed', e); }
    if (synced && uid !== 'preview') { try { setDoc(doc(db, 'usernames', d.username), { uid, group: true, gid: id }).catch(() => {}); } catch (e) {} }
    groups = groups.filter(x => x.id !== id); groups.unshift(g); freshId = id; setTimeout(() => { freshId = ''; }, 900); persist(); render();
    return { ok: true, synced };
  }
  function openCreate() {
    if (!uid) return showToast('Still loading your account');
    if (document.querySelector('.gx-ov')) return;
    const ov = document.createElement('div'); ov.className = 'gx-ov';
    const at = ' autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other"';
    ov.innerHTML = '<div class="gx-pop" role="dialog" aria-modal="true" aria-label="Create group">' +
      '<div class="gx-hd"><h3>New group</h3><button type="button" class="gx-x" aria-label="Close">' + svg('<path d="M18 6 6 18M6 6l12 12"/>') + '</button></div>' +
      '<div class="gx-row"><button type="button" class="gx-photo" aria-label="Add group photo"><img alt=""><span class="gx-ph">' + svg('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.3-2h6.4l1.3 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/>') + '<small>Photo</small></span></button>' +
      '<div class="gx-col"><label class="gx-f"><input class="gx-in-n" maxlength="30" placeholder="Group name" enterkeyhint="next"' + at + '></label>' +
      '<label class="gx-f"><span class="gx-at">@</span><input class="gx-in-u" maxlength="20" placeholder="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next"' + at + '></label></div></div>' +
      '<label class="gx-f gx-ta"><textarea class="gx-in-d" rows="2" maxlength="100" placeholder="Description"' + at + '></textarea></label>' +
      '<div class="gx-err" aria-live="polite"></div><button type="button" class="gx-go dim" aria-disabled="true">Create group</button><input type="file" accept="image/*" hidden></div>';
    const $q = s => ov.querySelector(s);
    const nI = $q('.gx-in-n'), uI = $q('.gx-in-u'), dI = $q('.gx-in-d'), go = $q('.gx-go'), err = $q('.gx-err'), fI = $q('input[type=file]'), pb = $q('.gx-photo');
    let photo = '', busy = false;
    const miss = () => !photo ? ['Add a group photo.', pb]
      : nI.value.trim().length < 2 ? ['Enter a group name (2+ characters).', nI]
      : !/^[a-z0-9_]{3,20}$/.test(uI.value) ? ['Username needs 3 to 20 letters, numbers or _', uI]
      : !dI.value.trim() ? ['Add a short description.', dI] : null;
    const sync = () => { const off = !!miss() || busy; go.classList.toggle('dim', off); go.setAttribute('aria-disabled', off); };
    uI.addEventListener('input', () => { const v = uI.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); if (v !== uI.value) uI.value = v; });
    ov.addEventListener('input', () => { err.textContent = ''; sync(); });
    pb.onclick = () => fI.click();
    fI.onchange = async () => {
      const f = fI.files && fI.files[0]; fI.value = ''; if (!f) return;
      try { if (!/^image\//.test(f.type)) throw 0; photo = await toSquare(f); $q('.gx-photo img').src = photo; pb.classList.add('has'); err.textContent = ''; }
      catch (e) { err.textContent = 'Could not use this image.'; }
      sync();
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    const close = () => { if (ov.classList.contains('off')) return; ov.classList.replace('on', 'off'); document.removeEventListener('keydown', onKey); setTimeout(() => ov.remove(), 230); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.gx-x')) close(); });
    go.onclick = async () => {
      if (busy) return;
      const m = miss(); if (m) { err.textContent = m[0]; if (m[1].focus) m[1].focus(); return; }
      busy = true; go.textContent = 'Creating...'; sync();
      const r = await create({ name: nI.value.trim(), desc: dI.value.replace(/\s+/g, ' ').trim(), username: uI.value, photo });
      busy = false;
      if (r.error) { go.textContent = 'Create group'; err.textContent = r.error; sync(); return; }
      close(); showToast(r.synced ? 'Group created' : 'Group created on this device');
    };
    appShell.appendChild(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
  }
  function openCreateFlow() {
    ensureUid();
    if (!uid) return showToast('Still loading your account');
    if (document.querySelector('.gx-ov, #pfpPicker, .pc-wrap[data-create]')) return;
    const I = d => '<svg class="pc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    const ICx = {
      x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
      pen: I('<path d="M4 20h3.6L19 8.6a2.1 2.1 0 0 0 0-3L18.4 5a2.1 2.1 0 0 0-3 0L4 16.4z"/><path d="m13.5 6.9 3.6 3.6"/>'),
      user: I('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 19.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>'),
      at: I('<circle cx="12" cy="12" r="3.8"/><path d="M15.8 8.5v4.5a2.8 2.8 0 0 0 5.6 0V12a9.4 9.4 0 1 0-3.8 7.5"/>'),
      text: I('<path d="M4 7h16M4 12h16M4 17h10"/>')
    };
    const pick = cb => {
      openPfpPicker(false, v => cb(pfpSrc(v)));
      const t = document.querySelector('#pfpPicker .pfp-title'); if (t) t.textContent = 'Choose group avatar';
    };
    pick(form);
    function form(photoInit) {
      let photo = photoInit, busy = false;
      const wr = document.createElement('div'); wr.className = 'pc-wrap'; wr.dataset.create = '1';
      const sh = document.createElement('div'); sh.className = 'pc-sheet-wrap';
      const f = (ic, k, inner) => '<label class="pc-f">' + ic + '<span><em>' + k + '</em>' + inner + '</span></label>';
      const at = ' autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other"';
      sh.innerHTML = '<div class="pc-sheet-scrim"></div><div class="pc-sheet"><div class="pc-handle"></div><button class="pc-sx" data-a="sx" aria-label="Close">' + ICx.x + '</button>' +
        '<div class="pc-sh-top"><button class="pc-sh-av" type="button" aria-label="Group photo"><span><img alt="" src="' + esc(photo) + '" style="width:100%;height:100%;object-fit:cover"></span><i data-a="photo" role="button" aria-label="Change photo">' + ICx.pen + '</i></button><div><h3>New Group</h3><p>Add your group details</p></div></div>' +
        '<div class="pc-grid"><div class="pc-g">' +
        f(ICx.user, 'Name', '<input data-k="name" maxlength="30" placeholder="Group name" enterkeyhint="next"' + at + '>') +
        f(ICx.at, 'Username', '<input data-k="user" maxlength="20" placeholder="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next"' + at + '>') + '</div>' +
        f(ICx.text, 'Description', '<textarea data-k="bio" maxlength="100" rows="3" placeholder="Add description"' + at + '></textarea>').replace('class="pc-f"', 'class="pc-f wide"') +
        '</div><button class="pc-save" data-a="save">Create group</button></div>';
      const shInner = sh.querySelector('.pc-sheet'); if (shInner) shInner.dataset.hx = '1';
      wr.appendChild(sh); appShell.appendChild(wr);
      requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
      const shut = () => { sh.classList.remove('on'); setTimeout(() => wr.remove(), 580); };
      const fail = (el, msg) => {
        const box = el.closest('.pc-f'); box.classList.add('pc-err', 'pc-flash'); clearTimeout(box._fl); box._fl = setTimeout(() => box.classList.remove('pc-flash'), 1600);
        let m = box.querySelector('.pc-msg'); if (!m) { m = document.createElement('small'); m.className = 'pc-msg'; el.after(m); }
        m.textContent = msg;
      };
      const uI = sh.querySelector('[data-k=user]');
      sh.addEventListener('input', e => {
        if (e.target === uI) { const v = uI.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); if (v !== uI.value) uI.value = v; }
        const box = e.target.closest('.pc-err'); if (box) { clearTimeout(box._fl); box.classList.remove('pc-err', 'pc-flash'); box.querySelector('.pc-msg')?.remove(); }
      });
      sh.addEventListener('click', async e => {
        if (e.target.classList.contains('pc-sheet-scrim')) return shut();
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        if (a === 'sx') return shut();
        if (a === 'photo') return pick(v => { photo = v; sh.querySelector('.pc-sh-av img').src = v; });
        if (a === 'save') {
          if (busy) return;
          const nI = sh.querySelector('[data-k=name]'), dI = sh.querySelector('[data-k=bio]'), btn = e.target.closest('.pc-save');
          const nm = nI.value.replace(/\s+/g, ' ').trim(), un = uI.value, ds = dI.value.replace(/\s+/g, ' ').trim();
          let bad = false;
          if (nm.length < 2) { fail(nI, 'Enter a group name (2+ characters)'); bad = true; }
          if (!/^[a-z0-9_]{3,20}$/.test(un)) { fail(uI, 'Username needs 3 to 20 letters, numbers or _'); bad = true; }
          if (!ds) { fail(dI, 'Add a short description'); bad = true; }
          if (bad) return;
          busy = true; btn.disabled = true; btn.textContent = 'Creating...';
          const r = await create({ name: nm, desc: ds, username: un, photo });
          busy = false; btn.disabled = false; btn.textContent = 'Create group';
          if (r.error) return fail(uI, r.error);
          shut(); showToast(r.synced ? 'Group created' : 'Group created on this device');
        }
      });
    }
  }
  window.__ygCreate = openCreateFlow;

  function openJoin() {
    if (!uid || uid === 'preview') return showToast('Sign in to join groups');
    if (document.querySelector('.gx-ov')) return;
    const ov = document.createElement('div'); ov.className = 'gx-ov';
    ov.innerHTML = '<div class="gx-pop" role="dialog" aria-modal="true" aria-label="Join group"><div class="gx-hd"><h3>Join group</h3><button type="button" class="gx-x" aria-label="Close">' + svg('<path d="M18 6 6 18M6 6l12 12"/>') + '</button></div>' +
      '<label class="gx-f"><span class="gx-at" style="display:grid;place-items:center">' + svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>').replace('<svg ', '<svg style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round" ') + '</span><input class="gx-in-s" maxlength="30" placeholder="Search group name or @username" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other"></label>' +
      '<div class="gx-list"><div class="gx-hint">Type a group name or @username to search</div></div></div>';
    const inp = ov.querySelector('.gx-in-s'), list = ov.querySelector('.gx-list');
    let seq = 0, timer = 0;
    const hint = t => { list.innerHTML = '<div class="gx-hint">' + esc(t) + '</div>'; };
    const rowHtml = g => {
      const n = (g.members || []).length || 1, mine = (g.members || []).includes(uid) || groups.some(x => x.id === g.id);
      return '<div class="gx-mr" data-id="' + esc(g.id) + '"><img alt="" src="' + esc(g.photo || '') + '"><div class="gx-mt"><b>' + esc(g.name) + '</b><span>@' + esc(g.username) + ' · ' + n + ' member' + (n > 1 ? 's' : '') + '</span></div><button type="button"' + (mine ? ' disabled' : '') + '>' + (mine ? 'Joined' : 'Join') + '</button></div>';
    };
    let found = new Map();
    async function run() {
      const raw = inp.value.trim().replace(/^@/, '');
      if (raw.length < 2) { found = new Map(); return hint('Type a group name or @username to search'); }
      const my = ++seq; hint('Searching...');
      const low = raw.toLowerCase(), cap = raw.charAt(0).toUpperCase() + raw.slice(1);
      const mk = (f, v) => query(collection(db, 'groups'), where(f, '>=', v), where(f, '<=', v + '\uf8ff'), limit(12));
      const qs = [mk('username', low), mk('name', raw)]; if (cap !== raw) qs.push(mk('name', cap));
      const res = await Promise.all(qs.map(q => getDocs(q).catch(() => null)));
      if (my !== seq) return;
      if (res.every(r => !r)) return hint('Search is not available right now');
      found = new Map();
      res.forEach(r => r && r.docs.forEach(d => { if (!found.has(d.id)) found.set(d.id, { ...d.data(), id: d.id }); }));
      list.innerHTML = found.size ? [...found.values()].map(rowHtml).join('') : '<div class="gx-hint">No groups found</div>';
    }
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 300); });
    list.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      const rowEl = b.closest('.gx-mr'), g = found.get(rowEl.dataset.id); if (!g) return;
      b.disabled = true; b.textContent = 'Joining...';
      try {
        const { arrayUnion } = await import(FB_FS_URL);
        await updateDoc(doc(db, 'groups', g.id), { members: arrayUnion(uid) });
        b.textContent = 'Joined';
        if (!groups.some(x => x.id === g.id)) { groups.unshift({ ...g, members: [...(g.members || []), uid] }); persist(); lastHtml = ''; render(); }
        showToast('Joined ' + g.name);
      } catch (err) { console.warn('join failed', err); b.disabled = false; b.textContent = 'Join'; showToast('Could not join this group'); }
    });
    const onKey = e => { if (e.key === 'Escape') close(); };
    const close = () => { if (ov.classList.contains('off')) return; ov.classList.replace('on', 'off'); document.removeEventListener('keydown', onKey); setTimeout(() => ov.remove(), 230); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.gx-x')) close(); });
    appShell.appendChild(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
    setTimeout(() => inp.focus(), 250);
  }

  let gjInit = false, gjFound = new Map(), gjSeq = 0, gjTimer = 0, gjHide = 0;
  function ensureUid() {
    if (!uid || uid === 'preview') { const u = (auth && auth.currentUser) || (typeof currentUser !== 'undefined' && currentUser); if (u && u.uid) start(u); }
    return !!uid && uid !== 'preview';
  }
  const demoPhoto = (t, c) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="' + c + '"/><text x="32" y="42" font-size="30" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">' + t + '</text></svg>');
  const DEMO_GROUPS = () => [
    ['Study Squad', 'studysquad', '#2563eb', 14], ['Gaming Zone', 'gamingzone', '#16a34a', 42],
    ['Music Lovers', 'musiclovers', '#db2777', 27], ['Movie Night', 'movienight', '#ea580c', 9],
    ['Coders Club', 'coders', '#7c3aed', 33], ['Yuki Friends', 'yukifriends', '#0891b2', 5]
  ].map(([name, username, c, n]) => ({
    id: 'demo_' + username, name, username, photo: demoPhoto(name[0], c), desc: 'Demo group for testing',
    ownerUid: 'demo_owner', ownerName: 'Demo', createdMs: Date.now() - 864e5 * n,
    members: Array.from({ length: n }, (_, i) => 'demo_u' + i), demo: true
  }));
  function openJoinInline() {
    ensureUid();
    if (!uid) uid = 'preview';
    if (root.classList.contains('gj-on')) return;
    const pane = root.parentElement, nav = document.getElementById('botNav'), barWrap = root.querySelector('.rg-bar');
    if (!pane || !barWrap) return;
    let gb = barWrap.querySelector('.gj-bar'), res = root.querySelector('.gj-res');
    const inp = () => gb.querySelector('.gj-in');
    const hint = t => { res.innerHTML = '<div class="gx-hint">' + esc(t) + '</div>'; };
    const rowHtml = g => {
      const n = (g.members || []).length || 1, mine = (g.members || []).includes(uid) || groups.some(x => x.id === g.id);
      return '<div class="gx-mr" data-id="' + esc(g.id) + '"><img alt="" src="' + esc(g.photo || '') + '"><div class="gx-mt"><b>' + esc(g.name) + '</b><span>@' + esc(g.username) + ' · ' + n + ' member' + (n > 1 ? 's' : '') + '</span></div><button type="button"' + (mine ? ' disabled' : '') + '>' + (mine ? 'Joined' : 'Join') + '</button></div>';
    };
    async function run() {
      const raw = inp().value.trim().replace(/^@/, '');
      if (raw.length < 2) { gjFound = new Map(); return hint('Search groups by name or @username'); }
      const my = ++gjSeq; hint('Searching...');
      const low = raw.toLowerCase(), cap = raw.charAt(0).toUpperCase() + raw.slice(1);
      if (uid === 'preview') {
        gjFound = new Map();
        DEMO_GROUPS().concat(groups).forEach(g => { if ((g.name || '').toLowerCase().includes(low) || (g.username || '').toLowerCase().includes(low)) gjFound.set(g.id, g); });
        res.innerHTML = gjFound.size ? [...gjFound.values()].map(rowHtml).join('') : '<div class="gx-hint">No groups found</div>';
        return;
      }
      const mk = (f, v) => query(collection(db, 'groups'), where(f, '>=', v), where(f, '<=', v + '\uf8ff'), limit(12));
      const qs = [mk('username', low), mk('name', raw)]; if (cap !== raw) qs.push(mk('name', cap));
      const rs = await Promise.all(qs.map(q => getDocs(q).catch(() => null)));
      if (my !== gjSeq) return;
      if (rs.every(r => !r)) return hint('Search is not available right now');
      gjFound = new Map();
      rs.forEach(r => r && r.docs.forEach(d => { if (!gjFound.has(d.id)) gjFound.set(d.id, { ...d.data(), id: d.id }); }));
      res.innerHTML = gjFound.size ? [...gjFound.values()].map(rowHtml).join('') : '<div class="gx-hint">No groups found</div>';
    }
    function close() {
      clearTimeout(gjHide); clearTimeout(gjTimer); gjSeq++;
      try { inp().blur(); } catch (e) {}
      root.classList.remove('gj-hide'); void root.offsetWidth;
      root.classList.remove('gj-on'); pane.classList.remove('gj-on');
      nav && nav.classList.remove('gj-open');
      root.style.transform = '';
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { if (!root.classList.contains('gj-on')) { inp().value = ''; hint('Search groups by name or @username'); } }, 400);
    }
    const onKey = e => { if (e.key === 'Escape') close(); };
    if (!gjInit) {
      gjInit = true;
      gb = document.createElement('div'); gb.className = 'gj-bar';
      gb.innerHTML = '<label class="gj-f"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg><input class="gj-in" maxlength="30" placeholder="Search groups" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other"></label><button type="button" class="gj-cancel">Cancel</button>';
      barWrap.appendChild(gb);
      res = document.createElement('div'); res.className = 'gj-res gx-list'; barWrap.after(res);
      pane.classList.add('gj-pane');
      gb.querySelector('.gj-in').addEventListener('input', () => { clearTimeout(gjTimer); gjTimer = setTimeout(run, 300); });
      res.addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        const g = gjFound.get(b.closest('.gx-mr').dataset.id); if (!g) return;
        b.disabled = true; b.textContent = 'Joining...';
        if (uid === 'preview') {
          b.textContent = 'Joined';
          if (!groups.some(x => x.id === g.id)) { groups.unshift({ ...g, local: true, members: [...(g.members || []), uid] }); persist(); lastHtml = ''; render(); }
          showToast('Joined ' + g.name + ' (test mode)');
          return;
        }
        try {
          const { arrayUnion } = await import(FB_FS_URL);
          await updateDoc(doc(db, 'groups', g.id), { members: arrayUnion(uid) });
          b.textContent = 'Joined';
          if (!groups.some(x => x.id === g.id)) { groups.unshift({ ...g, members: [...(g.members || []), uid] }); persist(); lastHtml = ''; render(); }
          showToast('Joined ' + g.name);
        } catch (err) { console.warn('join failed', err); b.disabled = false; b.textContent = 'Join'; showToast('Could not join this group'); }
      });
      root._gjClose = close;
    } else { gb = barWrap.querySelector('.gj-bar'); res = root.querySelector('.gj-res'); }
    gb.querySelector('.gj-cancel').onclick = close;
    hint('Search groups by name or @username');
    root.style.transform = '';
    root.classList.add('gj-on'); pane.classList.add('gj-on');
    nav && nav.classList.add('gj-open');
    gjHide = setTimeout(() => root.classList.add('gj-hide'), 340);
    document.addEventListener('keydown', onKey);
    setTimeout(() => { try { inp().focus({ preventScroll: true }); } catch (e) {} }, 380);
  }
  window.__ygJoin = openJoinInline;

  const MK = id => 'yk_gmsg_' + id;
  const glast = id => { try { return JSON.parse(localStorage.getItem('yk_glast_' + id) || 'null'); } catch (e) { return null; } };
  const setGlast = (id, o) => { try { localStorage.setItem('yk_glast_' + id, JSON.stringify(o)); } catch (e) {} };
  function meInfo() { const p = currentProfile || {}; return { uid, name: p.display || p.username || 'You', src: (p.photoURL ? pfpSrc(p.photoURL) : pfpFallback(p)) || '' }; }
  function srcOf(u, g) {
    const p = currentProfile && currentProfile.uid === u ? currentProfile : profileCache.get(u);
    if (!p) return owner(g).src;
    return (p.photoURL ? pfpSrc(p.photoURL) : pfpFallback(p)) || '';
  }
  const isLive = g => !g.local && uid !== 'preview';
  const isOwner = g => uid === 'preview' || g.ownerUid === uid;
  const remote = (g, patch) => { if (isLive(g)) try { updateDoc(doc(db, 'groups', g.id), patch).catch(e => console.warn('group update failed', e)); } catch (e) {} };

  const watched = new Map();
  function watchLast() {
    groups.forEach(g => {
      if (!isLive(g) || watched.has(g.id)) return;
      try {
        watched.set(g.id, onSnapshot(doc(db, 'chats', 'grp_' + g.id), snap => {
          const d = snap.data() || {};
          const gms = d.lastMsgAt && d.lastMsgAt.toMillis ? d.lastMsgAt.toMillis() : 0;
          window.yukiPop && window.yukiPop.feed(d.lastMsgBy === uid, {
            chatId: 'grp_' + g.id, name: g.name, photo: g.photo || '', ms: gms,
            text: d.lastMsg ? (d.lastMsgByName || 'Member') + ': ' + d.lastMsg : '',
            open: () => openGroup(g.id)
          });
          if (!d.lastMsg) return;
          const at = d.lastMsgAt && d.lastMsgAt.toMillis ? d.lastMsgAt.toMillis() : Date.now();
          setGlast(g.id, { uid: d.lastMsgBy, name: d.lastMsgByName || 'Member', text: d.lastMsg, t: at });
          render();
        }, () => {}));
      } catch (e) {}
    });
  }

  function grpHeader(g) {
    const n = (g.members || []).length || 1;
    $('chatHeaderTitle').textContent = g.name;
    $('chatHeaderSubtitle').textContent = n + ' Member' + (n > 1 ? 's' : '');
    $('chatHeaderAvatar').innerHTML = '<img src="' + esc(g.photo) + '" alt="Group">';
    $('chatHeaderAvatar').style.background = '';
  }
  function openGroup(id) {
    const g = groups.find(x => x.id === id); if (!g) return;
    document.querySelectorAll('.gc-pg,.yu-grp').forEach(x => x.remove());
    _seenMarkKey = '';
    window.__nyForceScrollAt = 0;
    window.__nyChatJump?.reset();
    setChannelComposer(false);
    cancelComposerMode();
    stopChatListeners();
    const was = appShell.classList.contains('in-chat');
    chatSettleAt = was ? 0 : Date.now() + 250;
    appShell.classList.add('in-chat');
    activePeer = { uid: 'group_' + g.id, username: g.username, display: g.name, photoURL: '', isGroup: true, grp: g };
    activeChatId = 'grp_' + g.id;
    grpHeader(g);
    clearSearchStateDeferred();
    (g.members || []).forEach(u => {
      if (u === uid || profileCache.get(u)) return;
      try { getDoc(doc(db, 'users', u)).then(x => { if (x.exists()) cacheProfile(u, x.data()); }).catch(() => {}); } catch (e) {}
    });
    subscribeToMessages(activeChatId);
    renderDirectsList();
  }
  const FOX_ID = 'fox_public', FOX_OWNER_USERNAME = 'yuki', FOX_USERNAME = 'foxchat';
  const FOX_PHOTO = 'data:image/jpeg;base64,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';
  let foxBusy = false;
  async function openFox() {
    if (foxBusy) return;
    try { ensureUid(); } catch (e) {}
    if (!uid) return showToast('Still loading your account');
    if (groups.some(x => x.id === FOX_ID)) return openGroup(FOX_ID);
    foxBusy = true;
    try {
      const ref = doc(db, 'groups', FOX_ID);
      const snap = await getDoc(ref);
      let g;
      if (snap.exists()) {
        const { arrayUnion } = await import(FB_FS_URL);
        await updateDoc(ref, { members: arrayUnion(uid) });
        const d = snap.data();
        g = { ...d, id: FOX_ID, photo: d.photo || FOX_PHOTO, members: [...new Set([...(d.members || []), uid])] };
        if (d.ownerUid === uid && !d.photo) { try { updateDoc(ref, { photo: FOX_PHOTO }).catch(() => {}); } catch (e) {} }
      } else {
        const isOwnerUser = !!(currentProfile && String(currentProfile.username || '').toLowerCase() === FOX_OWNER_USERNAME);
        if (!isOwnerUser) { showToast('Fox is not available yet'); return; }
        g = { id: FOX_ID, name: 'Fox', desc: 'Public group - everyone can chat', username: FOX_USERNAME, photo: FOX_PHOTO, ownerUid: uid, ownerName: (currentProfile && (currentProfile.display || currentProfile.username)) || '', members: [uid], createdMs: Date.now(), public: true };
        await setDoc(ref, g);
        try { setDoc(doc(db, 'usernames', FOX_USERNAME), { uid, group: true, gid: FOX_ID }).catch(() => {}); } catch (e) {}
      }
      groups = groups.filter(x => x.id !== FOX_ID); groups.unshift(g); persist(); lastHtml = ''; render();
      openGroup(FOX_ID);
    } catch (e) { console.warn('fox open failed', e); showToast('Could not open Fox'); }
    finally { foxBusy = false; }
  }
  $('btnOpenFoxRoom')?.addEventListener('click', openFox);
  window.__ygInfo = id => window.__yGroup && window.__yGroup(id);
  window.__ygSetLast = (gid, o) => { setGlast(gid, o); render(); };

  const freeName = async g => { try { if (!g || !g.username || !isLive(g)) return; const { deleteDoc } = await import(FB_FS_URL); deleteDoc(doc(db, 'usernames', g.username)).catch(() => {}); } catch (e) {} };
  window.__ygApi = {
    get: id => groups.find(x => x.id === id),
    isOwner: g => isOwner(g),
    update(id, patch) {
      const g = groups.find(x => x.id === id); if (!g) return;
      Object.assign(g, patch); persist(); render(); remote(g, patch);
      if (activePeer && activePeer.isGroup && activePeer.grp.id === id) { activePeer.grp = g; activePeer.display = g.name; grpHeader(g); }
    },
    async remove(id) {
      const g = groups.find(x => x.id === id); if (!g) return;
      if (g.public) { showToast('This public group cannot be deleted'); return; }
      groups = groups.filter(x => x.id !== id); persist(); lastHtml = ''; render();
      try { localStorage.removeItem('yk_glast_' + id); localStorage.removeItem('grpLocalMsgs:grp_' + id); } catch (e) {}
      if (isLive(g)) try { const { deleteDoc } = await import(FB_FS_URL); deleteDoc(doc(db, 'groups', id)).catch(e => console.warn('group delete failed', e)); } catch (e) {}
      if (activePeer && activePeer.isGroup && activePeer.grp.id === id) $('btnChatBack')?.click();
      freeName(g);
      showToast('Group deleted');
    },
    async leave(id) {
      const g = groups.find(x => x.id === id); if (!g) return;
      const rest = (g.members || []).filter(u => u !== uid);
      groups = groups.filter(x => x.id !== id); persist(); lastHtml = ''; render();
      try { localStorage.removeItem('yk_glast_' + id); } catch (e) {}
      if (isLive(g)) try {
        if (g.public) { updateDoc(doc(db, 'groups', id), { members: rest }).catch(e => console.warn('group leave failed', e)); }
        else if (!rest.length) { const { deleteDoc } = await import(FB_FS_URL); deleteDoc(doc(db, 'groups', id)).catch(e => console.warn('group delete failed', e)); freeName(g); }
        else {
          const patch = { members: rest };
          if (g.ownerUid === uid) { const np = profileCache.get(rest[0]); patch.ownerUid = rest[0]; patch.ownerName = (np && (np.display || np.username)) || ''; }
          updateDoc(doc(db, 'groups', id), patch).catch(e => console.warn('group leave failed', e));
        }
      } catch (e) {}
      if (activePeer && activePeer.isGroup && activePeer.grp.id === id) $('btnChatBack')?.click();
      showToast('You left the group');
    },
    pickPhoto(cb) {
      const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*';
      fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; try { if (!/^image\//.test(f.type)) throw 0; cb(await toSquare(f)); } catch (e) { showToast('Could not use this image'); } };
      fi.click();
    }
  };
  let gMenuId = '';
  function openGroupMenu(row, px) {
    const id = row && row.dataset.id, g = id && groups.find(x => x.id === id);
    if (!g || !msgMenuEl) return;
    const pinned = gPins().includes(id), muted = getMutedList().includes('group_' + id);
    const ic = d => '<svg viewBox="0 0 24 24">' + d + '</svg>';
    const acts = [
      ['leave', ic('<path d="M9 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H9"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9.5"/>'), 'Leave group', 1],
      ['share', ic('<path d="M12 15.5V3.8"/><path d="m7.6 8 4.4-4.4L16.4 8"/><path d="M6 11.2H5.6A1.6 1.6 0 0 0 4 12.8v6.1a1.6 1.6 0 0 0 1.6 1.6h12.8a1.6 1.6 0 0 0 1.6-1.6v-6.1a1.6 1.6 0 0 0-1.6-1.6H18"/>'), 'Share'],
      ['mute', cardIcon(muted ? 'unmute' : 'mute'), muted ? 'Unmute' : 'Mute'],
      ['pin', cardIcon(pinned ? 'unpin' : 'pin'), pinned ? 'Unpin' : 'Pin']
    ];
    msgMenuEl.innerHTML = acts.map(a => '<button class="msg-menu-row' + (a[3] ? ' danger' : '') + '" data-gact="' + a[0] + '">' + a[1] + '<span>' + a[2] + '</span></button>').join('');
    gMenuId = id; cardMenuUid = 'group_' + id; menuMsgId = null;
    document.querySelectorAll('.gx-row.menu-active,.chat-card.menu-active').forEach(c => c.classList.remove('menu-active'));
    row.classList.add('menu-active');
    const shell = appShell.getBoundingClientRect(), cr = row.getBoundingClientRect();
    const W = msgMenuEl.offsetWidth || 200, H = msgMenuEl.offsetHeight || (acts.length * 38 + 12);
    let left = (px || cr.left + cr.width / 2) - shell.left - W / 2;
    left = Math.max(10, Math.min(left, shell.width - W - 10));
    let top = cr.bottom - shell.top + 4, below = true;
    if (top + H > shell.height - 8) { top = cr.top - shell.top - H - 4; below = false; }
    top = Math.max(8, Math.min(top, shell.height - H - 8));
    msgMenuEl.style.transformOrigin = (below ? 'top ' : 'bottom ') + 'center';
    msgMenuEl.style.left = left + 'px';
    msgMenuEl.style.top = top + 'px';
    msgMenuScrim.classList.add('open');
    void msgMenuEl.offsetWidth;
    msgMenuEl.classList.add('open');
    menuOpenedAt = Date.now();
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
  }
  msgMenuEl?.addEventListener('click', e => {
    const b = e.target.closest('[data-gact]'); if (!b) return;
    const id = gMenuId, act = b.dataset.gact; gMenuId = '';
    closeCardMenu();
    const g = id && groups.find(x => x.id === id); if (!g) return;
    if (act === 'pin') {
      const l = gPins(), was = l.includes(id);
      gSavePins(was ? l.filter(x => x !== id) : [id, ...l]); lastHtml = ''; render(); showToast(was ? 'Unpinned' : 'Pinned');
    } else if (act === 'mute') {
      const l = getMutedList(), k = 'group_' + id, was = l.includes(k);
      saveCardList('muted', was ? l.filter(x => x !== k) : [...l, k]); lastHtml = ''; render(); showToast(was ? 'Group unmuted' : 'Group muted');
    } else if (act === 'share') {
      const txt = g.name + ' (@' + g.username + ')';
      if (navigator.share) navigator.share({ title: g.name, text: txt }).catch(() => {}); else copyText(txt);
    } else if (act === 'leave') {
      const msg = isOwner(g) && !g.public && (g.members || []).length > 1 ? 'Leave this group? Ownership will pass to another member.' : isOwner(g) && !g.public ? 'You are the only member. Leaving will delete this group. Continue?' : 'Leave this group?';
      nyAsk(msg, 'Leave', true).then(y => { if (y) window.__ygApi.leave(id); });
    }
  });
  let groupLpTimer = 0, groupLpX = 0, groupLpY = 0, groupLpFiredAt = 0, groupLpCard = null;
  const groupLpCancel = () => { clearTimeout(groupLpTimer); groupLpTimer = 0; groupLpCard = null; };
  grid.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const card = e.target.closest('.gx-row[data-id]');
    if (!card) return;
    groupLpX = e.clientX; groupLpY = e.clientY; groupLpCancel(); groupLpCard = card;
    groupLpTimer = setTimeout(() => {
      groupLpTimer = 0; groupLpFiredAt = Date.now();
      const c = groupLpCard; groupLpCard = null;
      if (c && c.isConnected) openGroupMenu(c, groupLpX);
    }, 420);
  });
  grid.addEventListener('pointermove', e => {
    if (groupLpTimer && Math.hypot(e.clientX - groupLpX, e.clientY - groupLpY) > 10) groupLpCancel();
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => grid.addEventListener(t, groupLpCancel));
  grid.addEventListener('contextmenu', e => {
    const card = e.target.closest('.gx-row[data-id]');
    if (!card) return;
    e.preventDefault(); groupLpCancel();
    if (Date.now() - groupLpFiredAt > 600) {
      groupLpFiredAt = Date.now();
      openGroupMenu(card, e.clientX);
    }
  });
  grid.addEventListener('click', e => {
    if (Date.now() - groupLpFiredAt < 700) { e.preventDefault(); e.stopPropagation(); return; }
    const c = e.target.closest('.gx-row');
    if (c && c.dataset.id) openGroup(c.dataset.id);
  }, true);
  (function () {
    const dr = $('settingsDrawer'), leaveRow = $('btnContextLeaveGroup'); if (!dr || !leaveRow) return;
    const solo = ['btnContextBlock', 'btnContextClearChat', 'btnContextDeleteChat'];
    const sync = () => {
      const isG = !!(activePeer && activePeer.isGroup);
      if (isG) leaveRow.style.removeProperty('display'); else leaveRow.style.setProperty('display', 'none', 'important');
      solo.forEach(id => { const r = $(id); if (!r) return; if (isG) r.style.setProperty('display', 'none', 'important'); else r.style.removeProperty('display'); });
    };
    new MutationObserver(sync).observe(dr, { attributes: true, attributeFilter: ['class'] });
    $('btnChatSettingsGear')?.addEventListener('click', sync);
    leaveRow.addEventListener('click', async () => {
      if (!activePeer || !activePeer.isGroup) return;
      const g = groups.find(x => x.id === activePeer.grp.id); if (!g) return;
      const msg = isOwner(g) && !g.public && (g.members || []).length > 1 ? 'Leave this group? Ownership will pass to another member.' : isOwner(g) && !g.public ? 'You are the only member. Leaving will delete this group. Continue?' : 'Leave this group?';
      if (!await nyAsk(msg, 'Leave', true)) return;
      toggleDrawer(false);
      window.__ygApi.leave(g.id);
    });
  })();
  function start(u) {
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    uid = u.uid; groups = loadLocal(uid); render();
    try {
      unsub = onSnapshot(query(collection(db, 'groups'), where('members', 'array-contains', uid)), snap => {
        const srv = snap.docs.map(d => ({ ...d.data(), id: d.id })), ids = new Set(srv.map(g => g.id));
        groups = [...srv, ...groups.filter(g => g.local && !ids.has(g.id))].sort((a, b) => (b.createdMs || 0) - (a.createdMs || 0));
        persist(); render();
      }, e => console.warn('groups listener', e));
    } catch (e) {}
    try {
      if (foxUnsub) { try { foxUnsub(); } catch (e) {} foxUnsub = null; }
      foxUnsub = onSnapshot(doc(db, 'groups', 'fox_public'), s => {
        const d = s.data(); if (!d || !d.photo) return;
        paintFox(d.photo);
        const g = groups.find(x => x.id === 'fox_public');
        if (g && g.photo !== d.photo) { g.photo = d.photo; persist(); lastHtml = ''; render(); }
      }, () => {});
    } catch (e) {}
  }
  onAuthStateChanged(auth, u => {
    if (u) return start(u);
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    uid = 'preview'; groups = loadLocal(uid); render();
  });
  const hp = $('btnHeaderProfile'); if (hp) new MutationObserver(() => render()).observe(hp, { childList: true, subtree: true, attributes: true });
  groups = loadLocal(uid); render();
  setTimeout(render, 1500);
})();

setInterval(() => { if (currentUser) scheduleRenderDirects(); }, 30000);

function detectDevice() {
  const ua = navigator.userAgent || '';
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  return (/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua) || iPadOS) ? 'Mobile' : 'Desktop';
}
async function detectCountry() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const r = await fetch('https://ipapi.co/json/', { signal: ctrl.signal });
    clearTimeout(t);
    if (r.ok) { const d = await r.json(); if (d && d.country_name) return d.country_name; }
  } catch (e) {}
  try {
    const reg = (navigator.language || '').split('-')[1];
    if (reg) return new Intl.DisplayNames(['en'], { type: 'region' }).of(reg.toUpperCase()) || '';
  } catch (e) {}
  return '';
}
async function syncDeviceInfo(uid) {
  try {
    const device = detectDevice();
    const data = { device };
    if (!currentProfile?.country) {
      const country = await detectCountry();
      if (country) {
        const ref = doc(db, 'users', uid);
        const saved = await runTransaction(db, async tx => {
          const snap = await tx.get(ref);
          if (!snap.exists()) return '';
          if (snap.data().country) return snap.data().country;
          tx.update(ref, { country });
          return country;
        });
        if (saved && currentProfile && !currentProfile.country) currentProfile.country = saved;
      }
    }
    await updateDoc(doc(db, 'users', uid), data);
    if (currentProfile) currentProfile.device = device;
  } catch (e) {}
}

const FB_AUTH_URL = 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
const FB_FS_URL = 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

$('btnContextClearChat')?.addEventListener('click', async () => {
  if (!activePeer) return;
  if (!await nyAsk('Clear all messages in this chat? The contact will stay in your list.', 'Clear', true)) return;
  toggleDrawer(false);
  if (activePeer.isDemo) {
    $('messagesContainer').querySelectorAll('.chat-message-row').forEach(r => r.remove());
    showToast('Chat cleared');
    return;
  }
  if (!currentUser || !activeChatId) return;
  const cId = activeChatId;
  const peer = activePeer;
  try {
    const { writeBatch } = await import(FB_FS_URL);
    while (true) {
      const snap = await getDocs(query(collection(db, 'chats', cId, 'messages'), limit(400)));
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach(d => batch.delete(d.ref));
      await batch.commit();
      if (snap.size < 400) break;
    }
    { const st = olderStore.get(cId); if (st) { st.items.clear(); st.live = []; st.cursor = null; st.paged = false; } }
    const meta = { lastMsg: '' };
    if (!peer.isYuki) meta.unread = { [currentUser.uid]: 0, [peer.uid]: 0 };
    await setDoc(doc(db, 'chats', cId), meta, { merge: true });
    try { localStorage.removeItem(hiddenKey(cId)); } catch (e2) {}
    if (peer.isYuki) {
      botHistory[peer.uid] = [];
      try { localStorage.removeItem(yukiLocalKey(cId)); localStorage.removeItem('yukiSeeded:' + cId); } catch (e2) {}
      seedYukiMessages(cId);
      msgCache.set(cId, yukiMergeLocal(cId, []));
      renderMessages(cId, msgCache.get(cId));
    }
    const _le = conversationList.find(c => c.chatId === cId);
    if (_le) {
      _le.data = { ..._le.data, lastMsg: '', unread: { ...(_le.data.unread || {}), [currentUser.uid]: 0 } };
      renderDirectsList();
    }
    showToast('Chat cleared');
  } catch(e) {
    console.error('Clear chat error:', e);
    showToast('Could not clear chat');
  }
});

const deleteModal = $('deleteAccountModal');
function openDeleteAccount() {
  toggleDrawer(false);
  $('inputDeletePassword').value = '';
  $('deleteAccountError').textContent = '';
  const _isGuest = !!auth.currentUser?.isAnonymous;
  $('inputDeletePassword').style.display = _isGuest ? 'none' : '';
  if (deleteModal) {
    deleteModal.classList.remove('active');
    void deleteModal.offsetWidth;
    requestAnimationFrame(() => deleteModal.classList.add('active'));
  }
  $('masterScrim')?.classList.add('active');
}
function closeDeleteAccount() {
  deleteModal?.classList.remove('active');
  $('masterScrim')?.classList.remove('active');
}
$('rowDeleteAccount')?.addEventListener('click', openDeleteAccount);
$('btnDeleteCancel')?.addEventListener('click', closeDeleteAccount);
$('masterScrim')?.addEventListener('click', () => deleteModal?.classList.remove('active'));
$('btnDeleteConfirm')?.addEventListener('click', async () => {
  const errEl = $('deleteAccountError');
  const pw = $('inputDeletePassword').value;
  const user = auth.currentUser;
  if (!user) return;
  if (!pw && !user.isAnonymous) { errEl.textContent = 'Enter your password to continue.'; return; }
  const btn = $('btnDeleteConfirm');
  btn.disabled = true;
  errEl.textContent = '';
  try {
    const { reauthenticateWithCredential, EmailAuthProvider, deleteUser } = await import(FB_AUTH_URL);
    const { deleteDoc } = await import(FB_FS_URL);
    if (!user.isAnonymous) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, pw));
    const uid = user.uid;
    const handle = (currentProfile?.username || '').toLowerCase();
    stopAllListeners();
    unsubscribeRoster && unsubscribeRoster();
    unwatchProfiles();
    try { if (handle) await deleteDoc(doc(db, 'usernames', handle)); } catch (e) {}
    try { await deleteDoc(doc(db, 'users', uid)); } catch (e) {}
    await deleteUser(user);
    closeDeleteAccount();
    showToast('Account deleted');
  } catch(err) {
    console.error('Delete account error:', err);
    const code = err.code || '';
    errEl.textContent = /wrong-password|invalid-credential/.test(code) ? 'Incorrect password.'
      : code === 'auth/too-many-requests' ? 'Too many attempts. Try again later.'
      : 'Could not delete account. Please try again.';
  } finally {
    btn.disabled = false;
  }
});

$('btnContextBlock')?.addEventListener('click', () => {
  if (activePeer && !activePeer.isYuki && !activePeer.isChannel) {
    const isBlocked = (currentProfile?.blockedUids || []).includes(activePeer.uid);
    toggleBlockUser(activePeer.uid, !isBlocked);
    toggleDrawer(false);
  }
});

$('btnContextDeleteChat')?.addEventListener('click', () => {
  if (activePeer && currentUser) {
    addDeletedChat(currentUser.uid, activePeer.uid);
    conversationList = conversationList.filter(c => c.otherUid !== activePeer.uid);
    toggleDrawer(false);
    appShell.classList.remove('in-chat');
    renderDirectsList();
    showToast('Conversation hidden');
  }
});

function pinnedGlide(row) {
  let id = null, sx = 0, lx = 0, lt = 0, v = 0, raf = 0, moved = false, block = false;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  row.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { block = false; return; }
    block = !!raf; stop();
    id = e.pointerId; sx = lx = e.clientX; lt = e.timeStamp; v = 0; moved = false;
  });
  row.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    if (!moved && Math.abs(e.clientX - sx) < 6) return;
    if (!moved) { moved = block = true; row.setPointerCapture(id); }
    const dx = lx - e.clientX, dt = Math.max(1, e.timeStamp - lt);
    row.scrollLeft += dx;
    v = .7 * (dx / dt) + .3 * v;
    lx = e.clientX; lt = e.timeStamp;
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!moved || e.type === 'pointercancel' || e.timeStamp - lt > 80) return;
    let prev = performance.now(), pos = row.scrollLeft;
    const step = now => {
      const dt = Math.min(32, Math.max(0, now - prev)); prev = now;
      pos += v * dt; v *= Math.pow(.96, dt / 16.7);
      const max = row.scrollWidth - row.clientWidth;
      row.scrollLeft = pos;
      raf = Math.abs(v) > .02 && pos > 0 && pos < max ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  row.addEventListener('click', e => { if (block) { e.stopPropagation(); e.preventDefault(); block = false; } }, true);
}
function getPinnedList() { try { return currentUser ? JSON.parse(localStorage.getItem('yuki_pinned_' + currentUser.uid) || '[]') : []; } catch (e) { return []; } }
function getMutedList() { try { return currentUser ? JSON.parse(localStorage.getItem('yuki_muted_' + currentUser.uid) || '[]') : []; } catch (e) { return []; } }
function saveCardList(kind, list) { try { if (currentUser) localStorage.setItem('yuki_' + kind + '_' + currentUser.uid, JSON.stringify(list)); } catch (e) {} }
function cardIcon(kind) {
  const m = {
    block: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    mute: '<path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><path d="M1 1l22 22"/>',
    unmute: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    pin: '<g transform="rotate(45 12 12)" fill="currentColor" stroke="none"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2z"/></g>',
    unpin: '<g transform="rotate(45 12 12)" fill="currentColor" stroke="none"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2z"/></g><path d="M4 4l16 16"/>',
    exp: '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>'
  };
  return '<svg viewBox="0 0 24 24">' + (m[kind] || '') + '</svg>';
}
function nyMeta(mine, pinned, t, seen, badge) {
  const d = t && (t.toDate ? t.toDate() : new Date(t));
  const time = d && !isNaN(d) ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '';
  const tick = mine ? `<svg class="ny-tick" viewBox="0 0 26 18" aria-label="Sent"><path d="M2 9.5l5 5L18 3.5"/>${seen ? '<path d="M11.8 13.2l1.3 1.3L24 3.5"/>' : ''}</svg>` : '<span class="ny-tick-slot"></span>';
  const pin = pinned ? miniIcon('pin') : '';
  return (badge || tick) + (pin || time ? '<span class="ny-pill">' + pin + time + '</span>' : '');
}
function miniIcon(kind) { return cardIcon(kind).replace('<svg ', '<svg class="cc-mini" '); }

let cardMenuUid = null, cardLpTimer = 0, cardLpX = 0, cardLpY = 0, cardLpFiredAt = 0, cardLpCard = null;
const cardList = $('directsListContainer');

function closeCardMenu() {
  cardMenuUid = null;
  closeMsgMenu();
  cardList?.querySelectorAll('.chat-card.menu-active').forEach(c => c.classList.remove('menu-active'));
  document.querySelectorAll('.gx-row.menu-active').forEach(c => c.classList.remove('menu-active'));
}
function openCardMenu(card, px) {
  const uid = card && card.dataset.uid;
  if (!uid || !currentUser || !msgMenuEl) return;
  const pinned = getPinnedList().includes(uid), muted = getMutedList().includes(uid);
  const acts = [
    ['block', cardIcon('block'), 'Block', 1],
    ['delete', ICONS.del, 'Delete', 1],
    ['mute', cardIcon(muted ? 'unmute' : 'mute'), muted ? 'Unmute' : 'Mute'],
    ['pin', cardIcon(pinned ? 'unpin' : 'pin'), pinned ? 'Unpin' : 'Pin']
  ];
  msgMenuEl.innerHTML = acts.map(a => `<button class="msg-menu-row${a[3] ? ' danger' : ''}" data-cact="${a[0]}">${a[1]}<span>${a[2]}</span></button>`).join('');
  cardMenuUid = uid; menuMsgId = null;
  cardList.querySelectorAll('.chat-card.menu-active').forEach(c => c.classList.remove('menu-active'));
  card.classList.add('menu-active');
  const shell = appShell.getBoundingClientRect(), cr = card.getBoundingClientRect();
  const W = msgMenuEl.offsetWidth || 200, H = msgMenuEl.offsetHeight || (acts.length * 38 + 12);
  let left = (px || cr.left + cr.width / 2) - shell.left - W / 2;
  left = Math.max(10, Math.min(left, shell.width - W - 10));
  let top = cr.bottom - shell.top + 4, below = true;
  if (top + H > shell.height - 8) { top = cr.top - shell.top - H - 4; below = false; }
  top = Math.max(8, Math.min(top, shell.height - H - 8));
  msgMenuEl.style.transformOrigin = (below ? 'top ' : 'bottom ') + 'center';
  msgMenuEl.style.left = left + 'px';
  msgMenuEl.style.top = top + 'px';
  msgMenuScrim.classList.add('open');
  void msgMenuEl.offsetWidth;
  msgMenuEl.classList.add('open');
  menuOpenedAt = Date.now();
  try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
}
function togglePinned(uid) {
  const l = getPinnedList(), was = l.includes(uid);
  saveCardList('pinned', was ? l.filter(x => x !== uid) : [uid, ...l]);
  if (!was) try { navigator.vibrate?.(35); } catch (e) {}
  renderDirectsList(); showToast(was ? 'Unpinned' : 'Pinned');
}
function toggleMuted(uid) {
  const l = getMutedList(), was = l.includes(uid);
  saveCardList('muted', was ? l.filter(x => x !== uid) : [...l, uid]);
  renderDirectsList(); showToast(was ? 'Chat unmuted' : 'Chat muted');
}

msgMenuEl?.addEventListener('click', e => {
  const b = e.target.closest('[data-cact]');
  if (!b) return;
  const uid = cardMenuUid, act = b.dataset.cact;
  closeCardMenu();
  if (!uid || !currentUser) return;
  if (act === 'block') toggleBlockUser(uid, true);
  else if (act === 'delete') {
    addDeletedChat(currentUser.uid, uid);
    saveCardList('pinned', getPinnedList().filter(x => x !== uid));
    conversationList = conversationList.filter(c => c.otherUid !== uid);
    renderDirectsList();
    showToast('Conversation hidden');
  }
  else if (act === 'mute') toggleMuted(uid);
  else if (act === 'pin') togglePinned(uid);
  else if (act === 'export') exportChatPdf(conversationList.find(c => c.otherUid === uid));
});
msgMenuScrim?.addEventListener('click', () => { if (cardMenuUid && Date.now() - menuOpenedAt > 350) closeCardMenu(); });
document.querySelector('.inbox-scroll-body')?.addEventListener('scroll', () => { if (cardMenuUid) closeCardMenu(); }, { passive: true });

const cardLpCancel = () => { clearTimeout(cardLpTimer); cardLpTimer = 0; cardLpCard = null; };
cardList?.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const card = e.target.closest('.chat-card[data-uid]');
  if (!card || e.target.closest('button')) return;
  cardLpX = e.clientX; cardLpY = e.clientY; cardLpCancel(); cardLpCard = card;
  cardLpTimer = setTimeout(() => {
    cardLpTimer = 0; cardLpFiredAt = Date.now();
    const c = cardLpCard; cardLpCard = null;
    if (c && c.isConnected) openCardMenu(c, cardLpX);
  }, 420);
});
cardList?.addEventListener('pointermove', e => { if (cardLpTimer && Math.hypot(e.clientX - cardLpX, e.clientY - cardLpY) > 10) cardLpCancel(); }, { passive: true });
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cardList?.addEventListener(t, cardLpCancel));
cardList?.addEventListener('contextmenu', e => {
  const card = e.target.closest('.chat-card[data-uid]');
  if (!card) return;
  e.preventDefault(); cardLpCancel();
  if (Date.now() - cardLpFiredAt > 600) { cardLpFiredAt = Date.now(); openCardMenu(card, e.clientX); }
});
cardList?.addEventListener('click', e => { if (Date.now() - cardLpFiredAt < 700) { e.stopPropagation(); e.preventDefault(); } }, true);

async function exportChatPdf(entry) {
  if (!entry || !currentUser) return;
  const peer = entry.profile || {};
  const peerName = peer.display || peer.username || 'Operator';
  const meName = (currentProfile && (currentProfile.display || currentProfile.username)) || 'You';
  showToast('Preparing PDF...');
  let items = [];
  try {
    const { startAfter } = await import(FB_FS_URL);
    let cursor = null;
    while (true) {
      const parts = [collection(db, 'chats', entry.chatId, 'messages'), orderBy('at', 'asc')];
      if (cursor) parts.push(startAfter(cursor));
      parts.push(limit(500));
      const snap = await getDocs(query(...parts));
      snap.docs.forEach(d => items.push({ id: d.id, msg: d.data({ serverTimestamps: 'estimate' }) }));
      if (snap.size < 500) break;
      cursor = snap.docs[snap.docs.length - 1];
    }
  } catch (e) { console.error(e); showToast('Could not load the chat'); return; }
  const hid = hiddenSet(entry.chatId);
  items = yukiAfterCleared(entry.chatId, items);
  items = items.filter(i => i.msg && !i.msg.deleted && !hid.has(i.id) && String(i.msg.text || '').trim() !== '');
  if (!items.length) { showToast('No messages to export'); return; }
  try {
    const blob = await buildChatPdf(items, { peerName, peerUser: peer.username || '', meName, myUid: currentUser.uid });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = ('Chat with ' + peerName).replace(/[\\/:*?"<>|]+/g, '').trim() + '.pdf';
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 5000);
    showToast('PDF downloaded');
  } catch (e) { console.error(e); showToast('Could not create the PDF'); }
}

async function buildChatPdf(items, info) {
  const PW = 595, PH = 842, K = 2.4, M = 36, BOT = 44, CW = PW - 2 * M;
  const FF = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const BLUE = '#0d0d0d';
  const BF = `400 10.5px ${FF}`, TF = `400 7.5px ${FF}`, QF = `400 8.5px ${FF}`, QN = `600 8.5px ${FF}`, FWF = `italic 400 8px ${FF}`;
  const LH = 14, PADX = 9, PADY = 6, R = 10, MAXB = CW * 0.66, TH = 11;
  const mctx = document.createElement('canvas').getContext('2d');
  const mw = (t, f) => { mctx.font = f; return mctx.measureText(t).width; };
  const tick = () => new Promise(r => setTimeout(r, 0));
  function wrap(text, f, maxW) {
    const out = [];
    String(text).replace(/\r/g, '').split('\n').forEach(par => {
      if (par === '') { out.push(''); return; }
      let line = '';
      par.split(' ').forEach(word => {
        const test = line ? line + ' ' + word : word;
        if (mw(test, f) <= maxW) { line = test; return; }
        if (line) { out.push(line); line = ''; }
        if (mw(word, f) <= maxW) { line = word; return; }
        let chunk = '';
        for (const ch of Array.from(word)) {
          if (chunk && mw(chunk + ch, f) > maxW) { out.push(chunk); chunk = ch; } else chunk += ch;
        }
        line = chunk;
      });
      out.push(line);
    });
    return out;
  }
  function cut(t, f, maxW) {
    t = String(t).replace(/\s+/g, ' ');
    if (mw(t, f) <= maxW) return t;
    const ch = Array.from(t);
    while (ch.length > 1 && mw(ch.join('') + '...', f) > maxW) ch.pop();
    return ch.join('') + '...';
  }
  const rr = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };

  const pages = [[]];
  let page = pages[0], y = 0;
  const newPage = () => { page = []; pages.push(page); y = 56; };
  const add = fn => page.push(fn);
  const dstr = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const first = toDate(items[0].msg.at), last = toDate(items[items.length - 1].msg.at);
  const fmtD = d => d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const initial = (Array.from(info.peerName)[0] || '?').toUpperCase();
  const sub = (info.peerUser ? '@' + info.peerUser + '  ·  ' : '') + items.length + ' messages' + (first ? '  ·  ' + fmtD(first) + (fmtD(last) !== fmtD(first) ? ' - ' + fmtD(last) : '') : '');
  add(c => {
    c.fillStyle = BLUE; c.beginPath(); c.arc(M + 18, 54, 18, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = `600 16px ${FF}`; c.textAlign = 'center'; c.fillText(initial, M + 18, 59.5);
    c.textAlign = 'left'; c.fillStyle = '#111827'; c.font = `700 18px ${FF}`; c.fillText(cut('Chat with ' + info.peerName, `700 18px ${FF}`, CW - 50), M + 46, 51);
    c.fillStyle = '#6b7280'; c.font = `400 9.5px ${FF}`; c.fillText(cut(sub, `400 9.5px ${FF}`, CW - 50), M + 46, 66);
    c.fillText('Exported by ' + info.meName + ' on ' + dstr, M + 46, 79);
    c.strokeStyle = '#e5e7eb'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(M, 92); c.lineTo(PW - M, 92); c.stroke();
  });
  y = 108;

  let lastBy = null, lastDay = null;
  for (let n = 0; n < items.length; n++) {
    if (n % 150 === 149) await tick();
    const msg = items[n].msg, mine = msg.by === info.myUid, d = toDate(msg.at);
    const day = d ? d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate() : 'x';
    if (day !== lastDay) {
      if (y + 30 > PH - BOT) newPage();
      const label = d ? d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'Unknown date';
      const yy = y + (lastDay === null ? 0 : 4);
      add(c => {
        c.font = `600 8.5px ${FF}`; const w = c.measureText(label).width + 22;
        c.fillStyle = '#eef1f5'; rr(c, (PW - w) / 2, yy, w, 17, 8.5); c.fill();
        c.fillStyle = '#6b7280'; c.textAlign = 'center'; c.fillText(label, PW / 2, yy + 11.5);
      });
      y = yy + 17 + 8; lastDay = day; lastBy = null;
    } else y += lastBy === msg.by ? 4 : 10;
    lastBy = msg.by;

    const timeStr = (d ? formatClock(msg.at) : '') + (msg.edited ? '  · edited' : '');
    const innerMax = MAXB - 2 * PADX;
    const lines = wrap(String(msg.text), BF, innerMax);
    let qName = '', qText = '';
    if (msg.replyTo) {
      const src = items.find(i => i.id === msg.replyTo.id);
      qName = msg.replyTo.by === info.myUid ? info.meName : info.peerName;
      qText = cut((src && src.msg.text) || msg.replyTo.text || '', QF, innerMax - 12);
    }
    let w = mw(timeStr, TF);
    lines.forEach(l => { w = Math.max(w, mw(l, BF)); });
    if (msg.forwarded) w = Math.max(w, mw('Forwarded', FWF));
    if (qText) w = Math.max(w, Math.min(innerMax, mw(qName + '  ' + qText, QF) + 12));
    const bw = Math.min(MAXB, Math.max(w, 36) + 2 * PADX);
    const bx = mine ? PW - M - bw : M;
    const fillC = mine ? BLUE : '#eef1f5', textC = mine ? '#ffffff' : '#111827', subC = mine ? 'rgba(255,255,255,.75)' : '#6b7280';
    let li = 0, firstSeg = true;
    while (firstSeg || li < lines.length) {
      const extra = firstSeg ? (msg.forwarded ? 11 : 0) + (qText ? 22 : 0) : 0;
      const remaining = lines.length - li;
      const needAll = extra + remaining * LH + TH + 2 * PADY;
      let cnt, isLast;
      if (y + needAll <= PH - BOT) { cnt = remaining; isLast = true; }
      else {
        const fit = Math.floor((PH - BOT - y - 2 * PADY - extra) / LH);
        if (fit < 1) { newPage(); continue; }
        cnt = Math.min(fit, remaining); isLast = false;
      }
      const seg = lines.slice(li, li + cnt), hh = extra + cnt * LH + (isLast ? TH : 0) + 2 * PADY, y0 = y, fs = firstSeg;
      add(c => {
        c.fillStyle = fillC; rr(c, bx, y0, bw, hh, R); c.fill();
        let ty = y0 + PADY;
        c.textAlign = 'left';
        if (fs && msg.forwarded) { c.fillStyle = subC; c.font = FWF; c.fillText('Forwarded', bx + PADX, ty + 8); ty += 11; }
        if (fs && qText) {
          c.fillStyle = mine ? 'rgba(255,255,255,.22)' : 'rgba(100,116,139,.18)'; rr(c, bx + PADX - 2, ty, bw - 2 * PADX + 4, 19, 4); c.fill();
          c.fillStyle = mine ? '#fff' : BLUE; c.fillRect(bx + PADX - 2, ty, 2, 19);
          c.fillStyle = textC; c.font = QN; c.fillText(qName, bx + PADX + 4, ty + 8);
          c.fillStyle = subC; c.font = QF; c.fillText(qText, bx + PADX + 4, ty + 16);
          ty += 22;
        }
        c.fillStyle = textC; c.font = BF;
        seg.forEach((l, k) => c.fillText(l, bx + PADX, ty + k * LH + 10));
        if (isLast && timeStr) { c.fillStyle = subC; c.font = TF; c.textAlign = 'right'; c.fillText(timeStr, bx + bw - PADX, ty + cnt * LH + 7); }
      });
      y += hh; li += cnt; firstSeg = false;
      if (!isLast) newPage();
    }
  }

  const total = pages.length, PXW = Math.round(PW * K), PXH = Math.round(PH * K), jpgs = [];
  for (let p = 0; p < total; p++) {
    const cv = document.createElement('canvas'); cv.width = PXW; cv.height = PXH;
    const c = cv.getContext('2d'); c.scale(K, K);
    c.fillStyle = '#fff'; c.fillRect(0, 0, PW, PH); c.textBaseline = 'alphabetic';
    if (p > 0) {
      c.fillStyle = '#6b7280'; c.font = `600 9px ${FF}`; c.textAlign = 'left'; c.fillText(cut('Chat with ' + info.peerName, `600 9px ${FF}`, CW - 120), M, 30);
      c.textAlign = 'right'; c.fillText('Exported on ' + dstr, PW - M, 30);
      c.strokeStyle = '#e5e7eb'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(M, 38); c.lineTo(PW - M, 38); c.stroke();
    }
    c.fillStyle = '#9ca3af'; c.font = `400 8.5px ${FF}`; c.textAlign = 'center'; c.fillText('Page ' + (p + 1) + ' of ' + total, PW / 2, PH - 22);
    pages[p].forEach(fn => fn(c));
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9));
    jpgs.push(new Uint8Array(await blob.arrayBuffer()));
    cv.width = cv.height = 0;
    await tick();
  }
  return makePdfBlob(jpgs, PW, PH, PXW, PXH);
}

function makePdfBlob(jpgs, pw, ph, pxw, pxh) {
  const enc = new TextEncoder(), parts = [], offs = [];
  let pos = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); pos += b.length; };
  const n = jpgs.length, total = 3 + n * 3;
  add('%PDF-1.4\n');
  offs[1] = pos; add('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offs[2] = pos; add(`2 0 obj\n<< /Type /Pages /Kids [${jpgs.map((_, i) => (3 + i * 3) + ' 0 R').join(' ')}] /Count ${n} >>\nendobj\n`);
  jpgs.forEach((jb, i) => {
    const pg = 3 + i * 3, ct = pg + 1, im = pg + 2, cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    offs[pg] = pos; add(`${pg} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>\nendobj\n`);
    offs[ct] = pos; add(`${ct} 0 obj\n<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
    offs[im] = pos; add(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pxw} /Height ${pxh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jb.length} >>\nstream\n`);
    add(jb); add('\nendstream\nendobj\n');
  });
  const xp = pos;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  add(x); add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xp}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

(function(){
  const input = document.getElementById('chatInputText'), row = input && input.closest('.composer-inner');
  const icon = document.getElementById('btnFmt');
  if (!row || !icon) return;
  const root = document.documentElement;
  const native = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  const raw = () => native.get.call(input);
  let prev = raw(), sty = Array.from({ length: prev.length }, () => ({})), pend = null;
  const mirror = document.createElement('div'); mirror.id = 'fmtMirror'; mirror.setAttribute('aria-hidden', 'true');
  input.parentNode.insertBefore(mirror, input.nextSibling);

  const sync = () => {
    const now = raw(); if (now === prev) return;
    const caret = input.selectionEnd;
    let e = 0; const maxE = Math.min(prev.length, now.length, now.length - caret);
    while (e < maxE && prev[prev.length - 1 - e] === now[now.length - 1 - e]) e++;
    let s = 0; const maxS = Math.min(prev.length, now.length) - e;
    while (s < maxS && prev[s] === now[s]) s++;
    const left = sty[s - 1] || {};
    const head = s && now[s - 1] !== '\n' ? left.h : false;
    const col = pend ? pend.c : left.c;
    const added = Array.from({ length: now.length - e - s }, () => ({ c: col, h: head }));
    sty.splice(s, prev.length - e - s, ...added);
    prev = now;
  };
  const runs = (line, at) => {
    const out = [];
    for (let i = 0; i < line.length; i++) {
      const c = (sty[at + i] || {}).c || '';
      if (out.length && out[out.length - 1].c === c) out[out.length - 1].t += line[i];
      else out.push({ c, t: line[i] });
    }
    return out;
  };
  const lines = fn => { let at = 0; return prev.split('\n').map(l => { const h = l.split('').some((x, i) => (sty[at + i] || {}).h); const r = fn(runs(l, at), h); at += l.length + 1; return r; }); };
  const encode = () => lines((r, h) => (h ? '# ' : '') + r.map(x => x.c && x.t.trim() ? '[' + x.c + ']' + x.t + '[/' + x.c + ']' : x.t).join('')).join('\n');
  const decode = text => {
    let out = ''; const st = [];
    String(text).split('\n').forEach((line, n) => {
      if (n) { out += '\n'; st.push({}); }
      const hd = /^#{1,3} /.exec(line); if (hd) line = line.slice(hd[0].length);
      let c = '';
      line.split(/(\[\/?(?:red|orange|green|blue|purple)\])/).forEach(p => {
        const m = /^\[(\/?)(\w+)\]$/.exec(p);
        if (m && MSG_COLORS.includes(m[2])) { c = m[1] ? '' : m[2]; return; }
        for (let i = 0; i < p.length; i++) st.push({ c, h: !!hd });
        out += p;
      });
    });
    return { out, st };
  };
  const paint = () => {
    sync();
    if (sty.length !== prev.length) { if (sty.length > prev.length) sty.length = prev.length; else while (sty.length < prev.length) sty.push({}); }
    const on = sty.some(x => x.c || x.h);
    input.classList.toggle('fx', on); mirror.hidden = !on;
    if (!on) return;
    mirror.innerHTML = lines((r, h) => { const t = r.map(x => x.c ? '<span class="fc-' + x.c + '">' + esc(x.t) + '</span>' : esc(x.t)).join(''); return h ? '<span class="fm-h">' + t + '</span>' : t; }).join('\n') + '\u200b';
    const cs = getComputedStyle(input);
    Object.assign(mirror.style, { left: input.offsetLeft + 'px', top: input.offsetTop + 'px', width: input.clientWidth + 'px', height: input.offsetHeight + 'px',
      fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
      paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, textAlign: cs.textAlign });
    mirror.scrollTop = input.scrollTop;
  };
  Object.defineProperty(input, 'value', {
    configurable: true,
    get: () => { sync(); return encode(); },
    set: v => { const d = decode(v == null ? '' : v); native.set.call(input, d.out); prev = raw(); sty = d.st; pend = null; requestAnimationFrame(paint); }
  });
  input.addEventListener('input', paint);
  const later = () => { paint(); requestAnimationFrame(paint); setTimeout(paint, 60); setTimeout(paint, 250); };
  ['cut', 'paste', 'copy', 'change', 'compositionend', 'keyup', 'focus', 'blur', 'select'].forEach(ev => input.addEventListener(ev, later));
  const ULC = { red: '#ef4444', orange: '#f59e0b', green: '#22c55e', blue: '#3b9cff', purple: '#a970ff' };
  const setUl = () => {
    const a = input.selectionStart, z = input.selectionEnd; let c;
    if (pend) c = pend.c; else c = ((z > a ? sty[a] : sty[a - 1]) || {}).c;
    const p = icon.querySelector('path:last-child'); if (p) p.style.stroke = ULC[c] || '#2f6bff';
  };
  document.addEventListener('selectionchange', () => { if (document.activeElement === input) { paint(); setUl(); } });
  setInterval(() => { if (raw() !== prev || (!mirror.hidden && mirror.scrollTop !== input.scrollTop)) paint(); setUl(); }, 150);
  input.addEventListener('scroll', () => { mirror.scrollTop = input.scrollTop; });
  if (window.ResizeObserver) new ResizeObserver(paint).observe(input);
  input.addEventListener('pointerup', () => { pend = null; });

  const bar = document.createElement('div'); bar.id = 'fmtBar'; bar.hidden = true; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Text format');
  bar.innerHTML = '<button type="button" data-h aria-label="Heading">H</button>'
    + MSG_COLORS.map(c => '<button type="button" data-c="' + c + '" aria-label="' + c + '"><span class="fmt-dot fc-bg-' + c + '"></span></button>').join('');
  document.body.appendChild(bar);
  const bubbleOn = () => root.getAttribute('data-p-bub') === '1';
  const place = () => {
    const r = row.getBoundingClientRect();
    bar.style.right = Math.max(8, innerWidth - r.right) + 'px';
    bar.style.bottom = Math.max(8, innerHeight - r.top + 8) + 'px';
  };
  const isOpen = () => !bar.hidden;
  const close = () => { bar.hidden = true; icon.setAttribute('aria-expanded', 'false'); icon.classList.remove('on'); };
  const open = () => {
    if (bubbleOn()) return;
    place(); bar.hidden = false; icon.setAttribute('aria-expanded', 'true'); icon.classList.add('on');
  };
  [icon, bar].forEach(el => { el.addEventListener('pointerdown', e => e.preventDefault()); el.addEventListener('mousedown', e => e.preventDefault()); });
  icon.addEventListener('click', () => { if (isOpen()) close(); else open(); });
  document.addEventListener('pointerdown', e => { if (isOpen() && !bar.contains(e.target) && !icon.contains(e.target)) close(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) close(); });
  const re = () => { if (isOpen()) place(); };
  addEventListener('resize', re);
  if (window.visualViewport) visualViewport.addEventListener('resize', re);
  input.addEventListener('input', re);
  new MutationObserver(() => { if (bubbleOn() && isOpen()) close(); }).observe(root, { attributes: true, attributeFilter: ['data-p-bub'] });
  const chat = document.getElementById('screenChat');
  if (chat) new MutationObserver(() => { if (isOpen() && chat.getBoundingClientRect().width === 0) close(); }).observe(chat, { attributes: true, attributeFilter: ['class', 'style'] });
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || bubbleOn()) return;
    sync();
    let a = input.selectionStart, z = input.selectionEnd;
    const sa = a, sz = z, c = b.dataset.c;
    if (b.hasAttribute('data-h')) {
      a = a ? prev.lastIndexOf('\n', a - 1) + 1 : 0;
      const end = prev.indexOf('\n', z > a ? z - 1 : z); z = end < 0 ? prev.length : end;
      if (z <= a) { if (typeof showToast === 'function') showToast('Type some text first'); return; }
      const on = !sty.slice(a, z).some(x => x.h);
      for (let i = a; i < z; i++) sty[i] = { ...sty[i], h: on && prev[i] !== '\n' };
    } else if (z > a) {
      const same = sty.slice(a, z).every((x, i) => x.c === c || !prev[a + i].trim());
      for (let i = a; i < z; i++) sty[i] = { ...sty[i], c: same ? '' : c };
    } else {
      const cur = pend ? pend.c : (sty[a - 1] || {}).c;
      pend = { c: cur === c ? '' : c };
      if (typeof showToast === 'function') showToast(pend.c ? 'Type now in ' + c : 'Colour off');
    }
    if (document.activeElement !== input) input.focus({ preventScroll: true });
    input.setSelectionRange(sa, sz);
    paint(); setUl();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
})();

(function(){
  const btn = document.getElementById('btnUpdatePhoto'), file = document.getElementById('fileUpdatePhoto');
  if (!btn || !file) return;
  const shrink = f => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      let side = 1280, q = .82, out;
      do {
        const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q); side *= .8; q -= .06;
      } while (out.length > 700000 && side > 300);
      URL.revokeObjectURL(url); res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
  btn.onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0]; file.value = '';
    if (!f || !activePeer?.isChannel || !isUpdatesAdmin()) return;
    const input = document.getElementById('chatInputText');
    const caption = input.value.replace(/^(?:[ \t]*\n)+|\s+$/g, '');
    try {
      btn.disabled = true; showToast('Uploading photo...');
      const data = await shrink(f);
      await addDoc(collection(db, 'chats', UPDATES_CHAT_ID, 'messages'), { text: caption, img: data, by: currentUser.uid, at: serverTimestamp(), seen: false });
      await setDoc(doc(db, 'chats', UPDATES_CHAT_ID), { lastMsg: plainText(caption).slice(0, 80) || '\ud83d\udcf7 Photo', lastMsgAt: serverTimestamp(), lastMsgBy: currentUser.uid, touchAt: serverTimestamp() }, { merge: true });
      input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) { console.warn('Photo post failed:', e); showToast('Photo upload failed'); }
    finally { btn.disabled = false; }
  };
  document.getElementById('messagesContainer')?.addEventListener('click', e => {
    const p = e.target.closest('.msg-photo'); if (!p) return;
    e.stopPropagation();
    const ov = document.createElement('div'); ov.id = 'photoView';
    const big = new Image(); big.src = p.src; ov.append(big); ov.onclick = () => ov.remove();
    document.body.append(ov);
  }, true);
})();

(function(){
  let tap = null;
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pc-wrap')) tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  window.__pcCircle = wrap => {
    const card = wrap.querySelector('.pc-card'); if (!card) return;
    const w = card.offsetWidth, h = card.offsetHeight, r = card.getBoundingClientRect();
    if (!wrap.dataset.ox) {
      const t = tap && Date.now() - tap.t < 1500 ? tap : null;
      wrap.dataset.ox = t ? Math.max(0, Math.min(w, t.x - r.left)) / w : .5;
      wrap.dataset.oy = t ? Math.max(0, Math.min(h, t.y - r.top)) / h : .5;
    }
    const x = wrap.dataset.ox * w, y = wrap.dataset.oy * h;
    wrap.style.setProperty('--ox', x + 'px');
    wrap.style.setProperty('--oy', y + 'px');
    wrap.style.setProperty('--or', Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + 'px');
  };
  window.__pcAvatar = wrap => {
    if (wrap.classList.contains('tall')) return;
    const card = wrap.querySelector('.pc-card'), img = wrap.querySelector('.pc-av > img'); if (!card || !img) return;
    const c = card.getBoundingClientRect(), a = img.getBoundingClientRect();
    wrap.style.setProperty('--ax', (a.left + a.width / 2 - c.left) + 'px');
    wrap.style.setProperty('--ay', (a.top + a.height / 2 - c.top) + 'px');
  };
  const R = ':root:root:root:root:root:root:root:root';
  const st = document.createElement('style'); st.id = 'pcCircle';
  st.textContent = `@media (max-width:899px){
${R} #appShell .pc-wrap .pc-card{transform-origin:50% 100%;clip-path:none}
${R} #appShell .pc-wrap.in .pc-card{animation:yRise .85s cubic-bezier(.16,1,.3,1) both}
${R} #appShell .pc-wrap.out .pc-card{animation:yDrop .52s cubic-bezier(.4,0,.2,1) both}
}
@keyframes yRise{from{transform:translateY(100%)}to{transform:none}}
@keyframes yDrop{from{transform:none}to{transform:translateY(104%)}}
${R} #appShell .pc-wrap .pc-card .pc-bg{transform:none!important;filter:none!important;opacity:0!important;clip-path:circle(32px at var(--ax,48px) var(--ay,72px));transition:clip-path .7s cubic-bezier(.32,.72,0,1),opacity .2s ease .4s!important}
${R} #appShell .pc-wrap.tall .pc-card .pc-bg{opacity:1!important;clip-path:circle(100% at 50% 50%);transition:clip-path .7s cubic-bezier(.32,.72,0,1),opacity .15s ease!important}
${R} #appShell .pc-wrap .pc-card .pc-av>img{filter:none!important;transition:opacity .2s ease .25s!important}
${R} #appShell .pc-wrap.tall .pc-card .pc-av>img{opacity:0;transition-delay:0s!important}
:root[data-p-rm="1"]:root:root:root:root:root:root:root #appShell .pc-wrap :is(.pc-card,.pc-bg){transition:none!important}`;
  document.head.appendChild(st);
})();

(function(){
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const css = (el, o) => { if (el) for (const k in o) el.style.setProperty(k, o[k], 'important'); };
  const reduced = () => document.documentElement.dataset.pRm === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAV = 62, D = 88, MID = 176;

  function morph(o, p, w, ch, stretch, dy){
    const a = clamp(p, 0, 1), b = clamp(p - 1, 0, 1);
    const size = lerp(D, 18, b), bx = (o.band || 0) * (1 - a);
    const cw = lerp(lerp(w, D, a), size, b), h = lerp(lerp(ch + stretch, D, a), size, b);
    css(o.cover, { position: 'absolute', left: ((w - cw) / 2) + 'px', right: 'auto', bottom: 'auto', margin: '0', padding: '0',
      top: (dy + lerp(lerp(0, 24, a), 0, b) - bx) + 'px', width: cw + 'px', height: (h + bx) + 'px', 'min-height': '0', 'max-height': 'none', 'aspect-ratio': 'auto',
      'border-radius': (Math.min(cw, h) / 2 * Math.min(1, a * 1.6)) + 'px', overflow: 'hidden', opacity: String(1 - clamp(b * 1.4 - .3, 0, 1)),
      filter: 'none', transform: 'none', 'clip-path': 'none', transition: 'none', visibility: 'visible', 'mask-image': 'none', '-webkit-mask-image': 'none' });
    if (o.shade) o.shade.style.opacity = String(1 - a);
    if (o.title) {
      css(o.title, { display: 'flex', 'flex-direction': 'column', 'align-items': a > .5 ? 'center' : 'flex-start', 'min-width': '0', padding: '0', width: 'max-content' });
      const tw = o.title.offsetWidth || 120, th = o.title.offsetHeight || 40;
      const x = lerp(18, (w - tw) / 2, a), y = lerp(lerp(ch + stretch - th - 14, 24 + D + 10, a), (NAV - th) / 2 + 4, b);
      css(o.title, { position: 'absolute', left: '0', top: dy + 'px', margin: '0', 'max-width': (w - 100) + 'px', width: 'max-content',
        transform: 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)', 'text-align': a > .5 ? 'center' : 'left', 'z-index': '4',
        'text-shadow': a < .5 ? '0 1px 8px rgba(0,0,0,.55)' : 'none', transition: 'none', 'pointer-events': 'none' });
    }
  }
  const shadeFor = cover => { let s = cover.querySelector(':scope > .hx-shade'); if (!s) { s = document.createElement('span'); s.className = 'hx-shade';
    s.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;background:linear-gradient(transparent 52%,rgba(0,0,0,.72))'; cover.appendChild(s); } css(s, { width: '100%', height: '100%', 'border-radius': '0' }); return s; };
  const fill = el => css(el, { position: 'absolute', inset: '0', width: '100%', height: '100%', 'max-width': 'none', 'max-height': 'none', 'object-fit': 'cover',
    'border-radius': '0', transform: 'none', filter: 'none', opacity: '1', transition: 'none', 'mask-image': 'none', '-webkit-mask-image': 'none' });

  document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.closest('.pc-wrap')) i.style.setProperty('visibility', 'hidden', 'important'); }, true);

  const buzz = () => { try { navigator.vibrate?.(10); } catch (e) {} };

  function spring(state, key, to, draw){
    cancelAnimationFrame(state.raf);
    if (reduced()) { state[key] = to; draw(); return; }
    let v = 0, last = performance.now();
    const step = now => {
      const dt = Math.min(.032, Math.max(0, (now - last) / 1000)); last = now;
      v += (-260 * (state[key] - to) - 31 * v) * dt; state[key] += v * dt;
      if (Math.abs(state[key] - to) < .002 && Math.abs(v) < .02) state[key] = to;
      draw(); if (state[key] !== to) state.raf = requestAnimationFrame(step);
    };
    state.raf = requestAnimationFrame(step);
  }

  function card(wrap){
    const st = { p: 0, pull: 0, raf: 0 };
    let els = null;
    const setup = () => {
      const c = wrap.querySelector('.pc-card'); if (!c || c.dataset.hx) return;
      const cover = c.querySelector('.pc-bg'), title = c.querySelector('.pc-id'), scroll = c.querySelector('.pc-scroll'), btns = c.querySelector('.pc-btns');
      if (!cover || !title || !scroll || !btns) return;
      c.dataset.hx = '1';
      c.appendChild(title);
      const dock = document.createElement('div'); dock.className = 'pc-dock';
      scroll.querySelectorAll(':scope > .pc-meta, :scope > .pc-chips').forEach(x => x.classList.contains('pc-meta') ? dock.prepend(x) : dock.append(x));
      c.appendChild(dock);
      c.querySelectorAll('.pc-head, .pc-sp').forEach(x => css(x, { display: 'none' }));
      cover.querySelectorAll('img, .pc-ph').forEach(fill);
      els = { c, cover, title, scroll, btns, dock, shade: shadeFor(cover) };
      els.shade.style.transition = 'none';
      if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(c);
      draw();
    };
    const measure = w => {
      const { c, cover, title, scroll, btns } = els;
      const key = w + '|' + scroll.textContent.length + '|' + title.textContent.length + '|' + scroll.children.length;
      if (els.m && els.mKey === key) return els.m;
      const bio = scroll.querySelector('.pc-bio'), usr = title.querySelector('.pc-user'), nameEl = title.querySelector('.pc-name');
      css(c, { overflow: 'hidden', 'min-height': '0', 'touch-action': 'none', contain: 'layout paint', 'will-change': 'clip-path', transition: 'transform .45s cubic-bezier(.22,1,.36,1)' });
      const rad = parseFloat(getComputedStyle(c).borderBottomLeftRadius) || 28;
      css(cover, { position: 'absolute', right: 'auto', bottom: 'auto', margin: '0', padding: '0', 'min-height': '0', 'max-height': 'none', 'aspect-ratio': 'auto', overflow: 'hidden',
        opacity: '1', visibility: 'visible', cursor: 'pointer', transform: 'none', filter: 'none', transition: 'none', 'clip-path': 'none', 'mask-image': 'none', '-webkit-mask-image': 'none', 'will-change': 'transform,clip-path', 'transform-origin': '0 0' });
      css(title, { display: 'flex', 'flex-direction': 'column', 'align-items': 'flex-start', 'text-align': 'left', position: 'absolute', left: '0', top: '0', margin: '0', padding: '0',
        width: 'max-content', 'max-width': (w - 36) + 'px', 'z-index': '4', 'pointer-events': 'none', transition: 'none', 'will-change': 'transform' });
      css(c.querySelector('.pc-body'), { position: 'static', padding: '0', height: 'auto' });
      css(btns, { position: 'absolute', left: 'auto', right: '14px', top: '14px', bottom: 'auto', margin: '0', 'z-index': '7' });
      css(scroll, { position: 'absolute', left: '0', right: '0', padding: '0 16px', margin: '0', 'max-height': 'none', overflow: 'hidden auto', transition: 'none', 'touch-action': 'none', 'z-index': '3' });
      if (nameEl && !els.nB) { nameEl.style.removeProperty('font-size'); els.nB = parseFloat(getComputedStyle(nameEl).fontSize) || 19; }
      const full = el => el && css(el, { height: 'auto', opacity: '1', overflow: 'hidden', 'white-space': 'nowrap' });
      const hide = el => el && css(el, { height: '0px', width: '0px', opacity: '0', overflow: 'hidden', 'white-space': 'nowrap' });
      const cont = () => { let n = 0; for (const k of scroll.children) if (k.offsetHeight) n = Math.max(n, k.offsetTop - (k.offsetParent === scroll ? 0 : scroll.offsetTop) + k.offsetHeight); return n; };
      if (bio) css(bio, { 'white-space': 'pre-wrap' });
      if (nameEl) css(nameEl, { 'font-size': '17px' });
      hide(usr); if (bio) css(bio, { height: '0px', opacity: '0', overflow: 'hidden' });
      const th17 = title.offsetHeight || 22, tw17 = title.offsetWidth || 120, n0 = cont();
      if (bio) css(bio, { height: 'auto', opacity: '1' });
      const n1 = cont();
      if (nameEl) css(nameEl, { 'font-size': els.nB + 'px' });
      if (usr) { css(usr, { width: 'auto', height: 'auto', opacity: '1' }); }
      const thB = title.offsetHeight || 44, userNat = usr ? usr.offsetHeight : 0;
      els.m = { th17, tw17, thBn: thB - userNat, userNat, n0, bioNat: Math.max(0, n1 - n0), nameEl, usr, bio, dh: els.dock.offsetHeight, rad };
      if (usr) css(usr, { position: 'absolute', left: '0', top: '100%', 'white-space': 'nowrap' });
      if (bio) css(bio, { height: 'auto' });
      els.m.nameH = nameEl ? nameEl.offsetHeight : 24;
      css(title, { 'transform-origin': '0 0' }); els.mKey = key;
      return els.m;
    };
    const draw = () => {
      if (!els || !els.c.isConnected) return;
      const { c, cover, title, scroll, btns, shade } = els, vh = wrap.clientHeight || innerHeight, w = c.clientWidth;
      if (!w) return;
      const m = measure(w);
      const ch = Math.round(Math.min(w, vh * .52)), p = clamp(st.p, 0, 1), q = clamp(p / .7, 0, 1), g = q * q * (3 - 2 * q), A = 94, T = 49;
      const rev = clamp((p - .25) / .75, 0, 1), tail = m.dh ? m.dh + 30 : 0;
      const ty0 = T + A + 14, sTop = ty0 + m.nameH + 4;
      const mid = Math.min(vh - 40, ch + tail);
      const big = Math.min(vh - 40, m.bioNat ? Math.max(mid, ch + 6 + m.bioNat + tail) : mid);
      const small = Math.min(mid, sTop + (tail || 24));
      const a = (mid - small) / .7, b = (big - mid) / .3, slope = a > 0 && b > 0 ? 2 * a * b / (a + b) : 0;
      const t = p < .7 ? q : (p - .7) / .3, y0 = p < .7 ? small : mid, y1 = p < .7 ? mid : big;
      const m0 = p < .7 ? 0 : slope * .3, m1 = p < .7 ? slope * .7 : 0, t2 = t * t, t3 = t2 * t;
      c.dataset.p = p;
      const H = (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1, off = big - H;
      const k = w + '|' + big + '|' + ch;
      if (els.k !== k || els.km !== m) {
        els.k = k; els.km = m;
        css(c, { height: big + 'px', 'max-height': big + 'px' });
        css(cover, { left: '0', top: '0', width: '100%', height: ch + 'px', 'border-radius': '0' });
        css(scroll, { top: (ch + 6) + 'px', bottom: (m.dh + 24) + 'px' });
        if (m.nameEl) css(m.nameEl, { 'font-size': els.nB + 'px' });
      }
      if (st.pull) css(c, { translate: '0 ' + st.pull + 'px' }); else c.style.removeProperty('translate');
      css(c, { 'clip-path': 'inset(' + off + 'px 0 0 0 round ' + m.rad + 'px)' });
      const sc = lerp(A / ch, 1, g), cy = lerp(T + A / 2, ch / 2, g);
      const rt = lerp(ch / 2, m.rad, g) + 'px ', rb = lerp(ch / 2, 0, g) + 'px';
      css(cover, { transform: 'translate3d(' + (w - w * sc) / 2 + 'px,' + (off + cy - ch * sc / 2) + 'px,0) scale(' + sc + ')',
        'clip-path': 'inset(0 ' + lerp((w - ch) / 2, 0, g) + 'px round ' + rt + rt + rb + ' ' + rb + ')' });
      shade.style.opacity = String(g); c.style.setProperty('--pcq', g.toFixed(3));
      const ns = lerp(17 / els.nB, 1, g), tw = m.tw17;
      css(title, { transform: 'translate3d(' + lerp((w - tw) / 2, 18, g) + 'px,' + (off + lerp(ty0, ch - m.nameH - m.userNat - 14, g)) + 'px,0) scale(' + ns + ')' });
      if (m.usr) css(m.usr, { opacity: String(rev) });
      if (m.bio) css(m.bio, { opacity: String(rev) });
      const d = lerp(sTop - ch - 6, 0, g);
      css(scroll, { transform: 'translate3d(0,' + (off + d) + 'px,0)', 'clip-path': 'inset(0 0 ' + Math.max(0, off + d) + 'px 0)' });
      [btns, c.querySelector('.pc-grab'), c.querySelector('.pc-x')].forEach(el => css(el, { translate: '0 ' + off + 'px', transition: 'none' }));
    };
    const ease = (() => { const x1 = .32, y1 = .72, x2 = 0, y2 = 1, cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
      return x => { let t = x; for (let k = 0; k < 8; k++) { const e = sx(t) - x; if (Math.abs(e) < 1e-5) break; const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; } return sy(clamp(t, 0, 1)); }; })();
    const go = to => {
      cancelAnimationFrame(st.raf);
      if (reduced()) { st.p = to; draw(); return; }
      const from = st.p, t0 = performance.now(), dur = 420 + 380 * Math.abs(to - from);
      const step = now => {
        const t = clamp((now - t0) / dur, 0, 1);
        st.p = from + (to - from) * (1 - Math.pow(1 - t, 3)); draw();
        if (t < 1) st.raf = requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step);
    };

    let y0 = 0, p0 = 0, s0 = 0, on = false, moved = false, until = 0, lastY = 0, lastT = 0, vel = 0, scrolling = false, fired = false;
    const start = (y, target) => {
      if (!els || target.closest('.pc-sheet-wrap, .pc-pop, .pc-x, .pc-btns, .pc-chip') || !target.closest('.pc-card')) return false;
      cancelAnimationFrame(st.raf); css(els.c, { transition: 'transform .45s cubic-bezier(.22,1,.36,1)' }); on = true; moved = scrolling = fired = false; y0 = lastY = y; p0 = st.p; s0 = els.scroll.scrollTop; lastT = performance.now(); vel = 0; return true;
    };
    const move = y => {
      const d = y - y0, now = performance.now(); vel = (y - lastY) / Math.max(1, now - lastT); lastY = y; lastT = now;
      if (!moved && Math.abs(d) < 6) return; moved = true; if (fired) return; st.pull = 0;
      const sc = els.scroll;
      if (p0 > .9 && sc.scrollHeight > sc.clientHeight + 1 && (d < 0 || s0 > 0)) { scrolling = true; sc.scrollTop = s0 - d; return; }
      if (p0 < .01 && d > 0) { st.p = 0; st.pull = d; draw(); return; }
      if (d < -22 && p0 < .5) { fired = true; buzz(); go(1); return; }
      if (d > 22 && p0 > .5) { fired = true; buzz(); go(0); return; }
      st.p = clamp(p0 - d / 300, 0, 1); draw();
    };
    const end = () => {
      if (!on) return; on = false;
      if (!moved) return;
      until = performance.now() + 350;
      if (scrolling || fired) return;
      if (st.pull) {
        if (st.pull > 70 || vel > .6) { wrap._close?.(); return; }
        st.pull = 0; css(els.c, { transition: 'translate .45s cubic-bezier(.22,1,.36,1), transform .45s cubic-bezier(.22,1,.36,1)' }); draw();
        setTimeout(() => { if (els) css(els.c, { transition: 'transform .45s cubic-bezier(.22,1,.36,1)' }); }, 460);
      }
      go(vel < -.35 ? 1 : vel > .35 ? 0 : st.p > .5 ? 1 : 0);
    };
    wrap.addEventListener('touchstart', e => start(e.touches[0].clientY, e.target), { passive: true });
    wrap.addEventListener('touchmove', e => { if (!on) return; e.preventDefault(); move(e.touches[0].clientY); }, { passive: false });
    wrap.addEventListener('touchend', end); wrap.addEventListener('touchcancel', end);
    wrap.addEventListener('mousedown', e => {
      if (e.button || !start(e.clientY, e.target)) return;
      const mm = ev => move(ev.clientY), up = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', up); end(); };
      addEventListener('mousemove', mm); addEventListener('mouseup', up);
    });
    wrap.addEventListener('click', e => {
      const onPfp = e.target.closest('.pc-bg');
      if (performance.now() < until || onPfp) { e.stopPropagation(); e.preventDefault(); }
      if (onPfp && performance.now() >= until) { buzz(); go(st.p > .5 ? 0 : 1); }
    }, true);
    wrap.addEventListener('dragstart', e => e.preventDefault());
    wrap.addEventListener('wheel', e => {
      if (!els || e.target.closest('.pc-sheet-wrap, .pc-pop')) return;
      e.preventDefault();
      if (e.deltaY > 0) { if (st.p < .5) go(1); else els.scroll.scrollTop += e.deltaY; }
      else if (els.scroll.scrollTop > 0) els.scroll.scrollTop += e.deltaY;
      else if (st.p > .5) go(0);
    }, { passive: false });

    wrap.classList.add('hx');
    setup();
    new MutationObserver(() => { setup(); draw(); const s = wrap.querySelector('.pc-sheet'); if (s) sheet(s); }).observe(wrap, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(draw).observe(wrap);
  }

  function sheet(sh){
    if (sh.dataset.hx) return;
    const top = sh.querySelector('.pc-sh-top'), cover = sh.querySelector('.pc-sh-av'); if (!top || !cover) return;
    sh.dataset.hx = '1';
    const title = top.querySelector('div'), pen = cover.querySelector(':scope > i');
    const st = { p: 1, raf: 0 };
    css(top, { 'margin-top': '0px' });
    const gap = top.offsetTop;
    let band = null;
    let lockW = 0, lockH = 0;
    const shade = shadeFor(cover);
    const draw = () => {
      if (!sh.isConnected) return;
      const cs = getComputedStyle(sh), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0;
      const w = sh.clientWidth, ch = w === lockW ? lockH : (lockW = w, lockH = Math.round(Math.min(w * .78, innerHeight * .4)));
      const e = st.p, p = st.p, hh = p <= 1 ? lerp(ch, MID, p) : lerp(MID, NAV, p - 1);
      css(top, { 'touch-action': 'none', display: 'block', position: 'relative', top: '0px', height: hh + 'px', 'min-height': hh + 'px',
        margin: -gap + 'px ' + -pr + 'px 14px ' + -pl + 'px', padding: '0', 'z-index': '6', overflow: 'visible', background: cs.backgroundColor, flex: '0 0 auto' });
      if (band == null && sh.scrollTop === 0) { const d = top.getBoundingClientRect().top - sh.getBoundingClientRect().top - sh.clientTop; band = (d > .5 && d < 80) ? d : 0; }
      morph({ cover, title, shade, band: band || 0 }, e, w, ch, 0, 0);
      css(cover, { filter: 'none' });
      const onPhoto = e < .5;
      title?.querySelectorAll('h3, p').forEach(t => { if (onPhoto) css(t, { color: '#fff' }); else t.style.removeProperty('color'); });
      cover.querySelectorAll(':scope > span:not(.hx-shade)').forEach(x => { fill(x); css(x, { display: 'grid', 'place-items': 'center' }); x.querySelectorAll('img').forEach(fill); });
      if (pen) css(pen, { right: '10px', bottom: '10px', left: 'auto', top: 'auto', 'z-index': '3', opacity: String(1 - clamp(p - 1, 0, 1)), 'pointer-events': (1 - clamp(p - 1, 0, 1)) > .3 ? 'auto' : 'none', transform: 'scale(' + lerp(1, .75, clamp(p, 0, 1)) + ')' });
    };
    let step = 1, y0 = null, fired = false;
    const go = to => {
      cancelAnimationFrame(st.raf); step = to;
      if (reduced()) { st.p = to; draw(); return; }
      const from = st.p, t0 = performance.now();
      const tick = now => {
        const t = clamp((now - t0) / 460, 0, 1);
        st.p = from + (to - from) * (1 - Math.pow(1 - t, 5)); draw();
        if (t < 1) st.raf = requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    };
    const release = () => { y0 = null; };
    sh.addEventListener('touchstart', e => {
      fired = false; y0 = e.target.closest('.pc-sh-top, .pc-handle, .pc-sx') ? e.touches[0].clientY : null;
    }, { passive: true });
    sh.addEventListener('touchmove', e => {
      if (y0 == null) return;
      const d = e.touches[0].clientY - y0;
      e.preventDefault(); e.stopPropagation();
      if (fired || Math.abs(d) < 6) return;
      const to = d < 0 ? step + 1 : step - 1;
      if (Math.abs(d) >= 80 && to >= 0 && to <= 2) { fired = true; css(cover, { transform: 'none' }); buzz(); go(to); return; }
    }, { passive: false });
    sh.addEventListener('touchend', release); sh.addEventListener('touchcancel', release);
    sh.addEventListener('wheel', e => {
      if (!e.target.closest('.pc-sh-top, .pc-handle, .pc-sx')) return;
      e.preventDefault();
      if (step < 2 && e.deltaY > 0) go(step + 1);
      else if (e.deltaY < 0 && step > 0) go(step - 1);
    }, { passive: false });
    sh._hxGo = go;
    { let ty = 0, tt = 0, tv = 0, raf = 0;
      const stop = () => { cancelAnimationFrame(raf); sh.style.removeProperty('scroll-behavior'); };
      let skip = false;
      sh.addEventListener('touchstart', e => { stop(); skip = !!e.target.closest('.pc-sh-top, .pc-handle, .pc-sx'); ty = e.touches[0].clientY; tt = performance.now(); tv = 0; }, { passive: true });
      sh.addEventListener('touchmove', e => { const y = e.touches[0].clientY, n = performance.now(); const v = (y - ty) / Math.max(1, n - tt); tv = tv * .6 + v * .4; ty = y; tt = n; }, { passive: true });
      sh.addEventListener('touchend', () => {
        const v = tv, started = performance.now() - tt; if (skip || reduced() || Math.abs(v) < .25 || started > 90) return;
        const a0 = sh.scrollTop;
        setTimeout(() => {
          const a1 = sh.scrollTop;
          setTimeout(() => {
            if (Math.abs(sh.scrollTop - a1) > .5) return;
            const dist = clamp(-v * 150, -150, 150), from = sh.scrollTop, max = sh.scrollHeight - sh.clientHeight, to = clamp(from + dist, 0, max);
            if (Math.abs(to - from) < 4) return;
            const t0 = performance.now(), dur = 650;
            sh.style.setProperty('scroll-behavior', 'auto', 'important');
            const tick = now => { const t = Math.min(1, (now - t0) / dur); sh.scrollTop = from + (to - from) * (1 - Math.pow(1 - t, 3)); if (t < 1) raf = requestAnimationFrame(tick); else sh.style.removeProperty('scroll-behavior'); };
            raf = requestAnimationFrame(tick);
          }, 50);
        }, 40);
      }, { passive: true });
    }
    sh.addEventListener('focusin', e => { if (e.target.matches('textarea, input')) sh.style.scrollPaddingTop = '64px'; });
    const handle = sh.querySelector('.pc-handle');
    if (handle) css(handle, { position: 'relative', 'z-index': '9' });
    new MutationObserver(() => draw()).observe(cover, { childList: true, subtree: true });
    if ('IntersectionObserver' in window && !reduced()) {
      const items = [...sh.querySelectorAll('.pc-grid > *, .pc-save, .pc-foot')];
      items.forEach(el => el.classList.add('rv'));
      const io = new IntersectionObserver(es => {
        let i = 0;
        es.forEach(en => { if (!en.isIntersecting) return; const el = en.target; io.unobserve(el);
          el.style.animationDelay = (i++ * 70) + 'ms'; el.classList.add('rv-in');
          setTimeout(() => { el.style.animationDelay = ''; }, 900); });
      }, { root: sh, threshold: .06 });
      items.forEach(el => io.observe(el));
    }
    draw(); requestAnimationFrame(draw);
  }

  const shell = document.getElementById('appShell') || document.body;
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n.classList?.contains('pc-wrap')) card(n); }))).observe(shell, { childList: true });
})();

(function(){ const b = document.getElementById('btnHeaderProfile'); b?.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); window.__yDpCard?.(); }, true); })();
