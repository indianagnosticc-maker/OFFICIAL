/* Touch screens keep :hover after the finger lifts, so drop hover-only styles there. */
(() => {
  if (!matchMedia('(hover: none), (pointer: coarse)').matches) return;
  const split = s => s.split(/,(?![^(]*\))/);
  const clean = list => {
    for (let i = list.cssRules.length - 1; i >= 0; i--) {
      const r = list.cssRules[i];
      if (r.selectorText && r.selectorText.includes(':hover')) {
        const keep = split(r.selectorText).filter(x => !x.replace(/:not\([^)]*\)/g, '').includes(':hover'));
        if (!keep.length) list.deleteRule(i);
        else r.selectorText = keep.join(',');
      } else if (r.cssRules && r.cssRules.length) clean(r);
    }
  };
  const run = () => { for (const sh of document.styleSheets) { try { clean(sh); } catch (e) { /* cross-origin sheet */ } } };
  run();
  addEventListener('load', () => { run(); setTimeout(run, 1500); });
})();
