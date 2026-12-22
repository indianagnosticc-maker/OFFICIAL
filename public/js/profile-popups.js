(function(){
  function sweep(){ document.querySelectorAll('.pc-pop').forEach(function(p){ var w=p.closest('.pc-wrap'); if(!w||w.classList.contains('out')||!w.isConnected||w.querySelector('.pc-sheet-wrap')||w.classList.contains('pc-flight')) p.remove(); }); }
  new MutationObserver(sweep).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();

setTimeout(function () {
  window.__yCatT = true;
  try {
    var c = document.getElementById('directsListContainer'), h = document.getElementById('homeEmptyState');
    if (c && h && !c.querySelector('.chat-card') && (window.__yRosterReady || !localStorage.getItem('yk_roster'))) { h.hidden = false; c.style.display = 'none'; }
  } catch (e) { console.warn(e); }
}, 1800);

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('#homeCatAdd, #homeCatShare');
  if (!t) return;
  if (t.id === 'homeCatAdd') {
    var b = document.getElementById('btnToggleSearch'); if (b) b.click();
    setTimeout(function () { var i = document.getElementById('searchInput'); if (i) i.focus(); }, 60);
  } else if (window.__yShareMyProfile) window.__yShareMyProfile();
});
