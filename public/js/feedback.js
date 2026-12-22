import { getApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore, doc, getDoc, onSnapshot, addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

async function waitApp(){
  for (let i = 0; i < 100; i++) { try { return getApp(); } catch(e) { await new Promise(r => setTimeout(r, 100)); } }
  return null;
}
const fbApp = await waitApp();
if (fbApp) {
  const auth = getAuth(fbApp), db = getFirestore(fbApp);
  const $ = id => document.getElementById(id);
  const ov = $('yukiFbOverlay');
  let user = null, version = 0, enabled = false, rating = 0, stopSettings = null, open = false;
  let minAge = 2 * 60 * 60 * 1000, ageTimer = null;
  const accountAge = () => { const t = user && user.metadata ? Date.parse(user.metadata.creationTime) : NaN; return isNaN(t) ? -1 : Date.now() - t; };
  const seenKey = () => 'yuki_fb_seen_' + (user ? user.uid : '');
  const getSeen = () => { try { return Number(localStorage.getItem(seenKey())) || 0; } catch(e) { return 0; } };
  const setSeen = () => { try { localStorage.setItem(seenKey(), String(version)); } catch(e) { console.warn(e); } };

  const faces = () => document.querySelectorAll('#yukiFbFaces button');
  function paint(n){ faces().forEach(b => b.classList.toggle('sel', Number(b.dataset.r) === n)); }
  function show(){
    if (open) return; open = true;
    rating = 0; paint(0); $('yukiFbText').value = ''; $('yukiFbErr').textContent = '';
    document.querySelector('input[name=yukiFbFollow][value=yes]').checked = true;
    $('yukiFbForm').style.display = ''; $('yukiFbThanks').style.display = 'none'; $('yukiFbSend').disabled = false;
    ov.classList.add('show'); requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('in')));
  }
  function hide(){
    open = false; ov.classList.remove('in');
    setTimeout(() => { if (!open) ov.classList.remove('show'); }, 240);
  }
  function check(){
    clearTimeout(ageTimer);
    if (!user || !enabled) { if (open) hide(); return; }
    if (getSeen() >= version) return;
    const age = accountAge();
    if (age < 0) return;
    if (age < minAge) {
      if (open) hide();
      ageTimer = setTimeout(check, Math.min(minAge - age + 1000, 2147000000));
      return;
    }
    show();
  }
  const dismiss = () => { setSeen(); hide(); };

  $('yukiFbClose').addEventListener('click', dismiss);
  $('yukiFbCancel').addEventListener('click', dismiss);
  faces().forEach(b => b.addEventListener('click', () => { rating = Number(b.dataset.r); paint(rating); $('yukiFbErr').textContent = ''; }));
  $('yukiFbSend').addEventListener('click', async () => {
    if (!rating) { $('yukiFbErr').textContent = 'Please pick a face first.'; return; }
    const btn = $('yukiFbSend'); btn.disabled = true; $('yukiFbErr').textContent = '';
    try {
      let prof = {};
      try { const s = await getDoc(doc(db, 'users', user.uid)); if (s.exists()) prof = s.data(); } catch(e) { console.warn(e); }
      let pfp = '';
      try {
        pfp = (prof.photoURL && window.pfpSrc) ? window.pfpSrc(prof.photoURL) : (prof.photoURL || '');
        if (!pfp && window.pfpFallback) pfp = window.pfpFallback({ ...prof, uid: user.uid });
        if (pfp && !/^(data:|https?:)/i.test(pfp)) pfp = new URL(pfp, location.href).href;
        if (pfp.length > 300000) pfp = '';
      } catch(e) { pfp = ''; }
      await addDoc(collection(db, 'feedback'), {
        uid: user.uid,
        photoURL: pfp,
        username: prof.username || '',
        displayName: prof.display || prof.username || '',
        email: user.email || prof.email || '',
        rating,
        comment: $('yukiFbText').value.trim(),
        followUp: document.querySelector('input[name=yukiFbFollow]:checked').value === 'yes',
        popupVersion: version,
        createdAt: serverTimestamp()
      });
      setSeen();
      $('yukiFbForm').style.display = 'none'; $('yukiFbThanks').style.display = 'block';
      setTimeout(hide, 1300);
    } catch(err) {
      console.error('feedback failed', err);
      $('yukiFbErr').textContent = 'Could not send. Check your internet and try again.';
      btn.disabled = false;
    }
  });

  onAuthStateChanged(auth, u => {
    user = u; stopSettings && stopSettings(); stopSettings = null;
    if (!u) { enabled = false; if (open) hide(); return; }
    stopSettings = onSnapshot(doc(db, 'appSettings', 'feedback'), snap => {
      const d = snap.exists() ? snap.data() : {};
      enabled = d.popupEnabled === true;
      minAge = Number(d.minAccountAgeMs) >= 0 && d.minAccountAgeMs != null ? Number(d.minAccountAgeMs) : 2 * 60 * 60 * 1000;
      version = Number(d.popupVersion) || (d.updatedAt && d.updatedAt.toMillis ? d.updatedAt.toMillis() : 1);
      check();
    }, err => console.warn('feedback setting not readable', err));
  });
}
