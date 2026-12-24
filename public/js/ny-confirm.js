window.nyAsk = function (msg, ok = 'OK', danger = false, copy) {
  return new Promise(resolve => {
    document.querySelector('.nyc')?.remove();
    const w = document.createElement('div');
    w.className = 'nyc';
    w.innerHTML = '<div class="nyc-box" role="dialog" aria-modal="true"><p></p><div class="nyc-btns"><button type="button" class="nyc-no">Cancel</button><button type="button" class="nyc-ok"></button></div></div>';
    const p = w.querySelector('p'), yes = w.querySelector('.nyc-ok'), no = w.querySelector('.nyc-no');
    p.textContent = msg; yes.textContent = ok;
    if (danger) yes.classList.add('danger');
    if (copy) {
      const i = document.createElement('input');
      i.readOnly = true; i.value = copy; i.onfocus = () => i.select();
      p.after(i); no.remove();
    }
    const done = v => { w.remove(); resolve(v); };
    ['pointerdown', 'touchstart', 'touchmove', 'touchend'].forEach(t => w.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    w.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === yes) done(true); else if (e.target === w || e.target === no) done(false);
    });
    document.body.appendChild(w);
    yes.focus({ preventScroll: true });
  });
};
