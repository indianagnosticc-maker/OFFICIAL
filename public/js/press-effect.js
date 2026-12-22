(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !CSS.supports('scale', '1 1')) return;
  let el = null, card = null, lastY = 0, lastX = 0, pull = 0;
  const find = n => {
    for (; n && n !== document.body; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n;
    }
    return null;
  };
  const release = () => {
    const x = el; el = null;
    if (!x || !pull) return;
    pull = 0;
    const from = getComputedStyle(x).scale;
    x.style.scale = '';
    if (from === 'none') return;
    x._an = x.animate([{ scale: from }, { scale: '1 1' }], { duration: 900, easing: 'cubic-bezier(.37,0,.25,1)' });
    x._an.onfinish = () => { if (!x.classList.contains('pc-card')) x.style.transition = x.style.transformOrigin = ''; };
  };
  addEventListener('touchstart', e => {
    release();
    el = card = null; pull = 0;
    if (e.touches.length !== 1 || e.target.closest('textarea, input, select, .pc-btns, .pc-pop, .pc-sh-top')) return;
    const c = !e.target.closest('.pc-sheet-wrap') && e.target.closest('.pc-card');
    if (c) {
      if (+c.dataset.p < .999) return;
      el = c; card = c.querySelector('.pc-scroll') || c;
    } else el = find(e.target) || e.target.closest('.yg-pg, .pc-sheet, .drawer-body, .user-sheet-modal, .inbox-scroll-body, .messages-container, #authScreen');
    if (!el) return;
    el.style.overscrollBehaviorY = 'none';
    lastY = e.touches[0].clientY; lastX = e.touches[0].clientX;
  }, { passive: true, capture: true });
  addEventListener('touchmove', e => {
    if (!el) return;
    const y = e.touches[0].clientY, x = e.touches[0].clientX, dy = y - lastY, dx = x - lastX;
    lastY = y; lastX = x;
    if (!pull && Math.abs(dx) > Math.abs(dy)) return;
    const box = card || el, top = !card && el.scrollTop <= 0, bottom = box.scrollTop >= box.scrollHeight - box.clientHeight - 1;
    if (!pull && !(top && dy > 0) && !(bottom && dy < 0)) return;
    const next = pull + dy;
    pull = pull && next * pull <= 0 ? 0 : next;
    const k = (card ? 0.06 : 0.025) * (1 - Math.exp(-Math.abs(pull) / 220));
    el._an?.cancel();
    if (!card) el.style.transition = 'none';
    el.style.transformOrigin = pull > 0 ? '50% 0' : '50% 100%';
    el.style.scale = '1 ' + (1 + k);
  }, { passive: true, capture: true });
  addEventListener('touchend', release, { passive: true, capture: true });
  addEventListener('touchcancel', release, { passive: true, capture: true });
})();
