/* Shrink-wrap chat bubbles to their longest text line (bubble mode only). */
(function () {
  var box = document.getElementById('messagesContainer');
  if (!box) return;
  var root = document.documentElement, raf = 0;

  function lines(el) {
    var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), n;
    while ((n = w.nextNode())) {
      r.selectNodeContents(n);
      Array.prototype.forEach.call(r.getClientRects(), function (c) {
        if (!c.width) return;
        var l = out[out.length - 1];
        if (l && c.top < l.bottom - c.height / 2) {
          l.left = Math.min(l.left, c.left); l.right = Math.max(l.right, c.right); l.bottom = Math.max(l.bottom, c.bottom);
        } else out.push({ left: c.left, right: c.right, top: c.top, bottom: c.bottom });
      });
    }
    return out;
  }

  function fit() {
    raf = 0;
    var top = box.scrollTop, atBottom = box.scrollHeight - top - box.clientHeight < 2;
    measure();
    var want = atBottom ? box.scrollHeight - box.clientHeight : top;
    if (Math.abs(box.scrollTop - want) >= 1) {
      var prev = box.style.scrollBehavior;
      box.style.scrollBehavior = 'auto';
      box.scrollTop = want;
      box.style.scrollBehavior = prev;
    }
  }

  function measure() {
    var all = box.querySelectorAll('.msg-bubble:not(.emo):not(.ph)');
    all.forEach(function (b) { b.style.removeProperty('width'); b.classList.remove('tm-below'); });
    if (root.dataset.pBub !== '1') return;
    var jobs = [];
    all.forEach(function (b) {
      var text = b.querySelector(':scope > .msg-text'), time = b.querySelector(':scope > .msg-time');
      if (!text || !b.offsetWidth || b.querySelector(':scope > .msg-photo')) return;
      var scale = b.getBoundingClientRect().width / b.offsetWidth || 1;
      var ls = lines(text);
      if (!ls.length) return;
      // single line with time beside it is already tight
      if (ls.length === 1 && time && time.getBoundingClientRect().top < ls[0].bottom) return;
      var widest = Math.max.apply(null, ls.map(function (l) { return l.right - l.left; })) / scale;
      var need = widest, below = false;
      if (time && time.offsetWidth) {
        var cs = getComputedStyle(time), last = ls[ls.length - 1];
        var tw = time.getBoundingClientRect().width / scale + parseFloat(cs.marginLeft || 0);
        var tr = time.getBoundingClientRect();
        below = tr.top + tr.height / 2 > last.bottom;
        need = Math.max(widest, below ? time.offsetWidth : (last.right - last.left) / scale + tw);
      }
      var s = getComputedStyle(b);
      var w = Math.ceil(need + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) + 1;
      jobs.push([b, Math.min(w, Math.ceil(b.getBoundingClientRect().width / scale)), below]);
    });
    jobs.forEach(function (j) {
      if (j[2]) j[0].classList.add('tm-below');
      j[0].style.setProperty('width', j[1] + 'px', 'important');
    });
  }
  window.__nyFit = measure;
  function sched() { if (!raf) raf = requestAnimationFrame(fit); }

  new MutationObserver(sched).observe(box, { childList: true, subtree: true, characterData: true });
  new MutationObserver(sched).observe(root, { attributes: true });
  if (window.ResizeObserver) new ResizeObserver(sched).observe(box);
  if (document.fonts) { document.fonts.ready.then(sched); document.fonts.addEventListener('loadingdone', sched); }
  sched();
})();
