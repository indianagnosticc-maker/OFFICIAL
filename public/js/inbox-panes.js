(function () {
  var track = document.getElementById('panesTrack'); if (!track) return;
  var body = document.querySelector('.inbox-scroll-body');
  var pd = document.getElementById('paneDirects'), pr = document.getElementById('paneRooms');
  if (!pd || !pr) return;
  var lastA = null, timer = 0;
  function sync() {
    var a = track.dataset.active === '1' ? 1 : 0;
    var on = a ? pr : pd, off = a ? pd : pr;
    on.classList.remove('pane-collapsed');
    clearTimeout(timer);
    var changed = lastA !== null && a !== lastA;
    if (changed && body) {
      var prev = body.style.scrollBehavior;
      body.style.scrollBehavior = 'auto';
      body.scrollTop = 0;
      body.style.scrollBehavior = prev;
    }
    var run = function () { if ((track.dataset.active === '1' ? 1 : 0) === a) off.classList.add('pane-collapsed'); };
    if (changed) timer = setTimeout(run, 380); else run();
    lastA = a;
  }
  new MutationObserver(sync).observe(track, { attributes: true, attributeFilter: ['data-active'] });
  sync();
})();
