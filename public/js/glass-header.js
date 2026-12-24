(() => {
  const h = document.querySelector('#screenInbox #appHeader');
  if (!h || !window.ResizeObserver) return;
  new ResizeObserver(() => { if (h.offsetHeight) h.parentNode.style.setProperty('--hdr-h', h.offsetHeight + 'px'); }).observe(h);
})();
