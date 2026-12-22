(function () {
  const SEL = '.chat-card, .gx-row, .gx-mr, .msg-menu-row, .profile-pill-btn, .gx-empty-create, .settings-row, .ai-companion-card, .rg-row, button';
  const drop = () => {
    const a = document.activeElement;
    if (a && a !== document.body && a.matches && a.matches(SEL) && !a.matches('input,textarea,select,[contenteditable]')) { try { a.blur(); } catch (e) { console.warn(e); } }
  };
  ['pointerup', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, () => { setTimeout(drop, 60); setTimeout(drop, 350); }, true));

  let holdAt = 0;
  document.addEventListener('pointerdown', e => {
    if (e.target && e.target.closest && e.target.closest('.gx-row[data-id]')) holdAt = Date.now();
  }, true);
  document.addEventListener('pointerup', e => {
    if (e.target && e.target.closest && e.target.closest('.gx-row[data-id], #msgMenu, .msg-menu-scrim')) holdAt = Date.now();
  }, true);
  const origClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () {
    if (this.type === 'file' && Date.now() - holdAt < 1500 && !document.querySelector('.gx-ov, #pfpPicker, .pc-sheet-wrap.on, .pc-wrap')) return;
    return origClick.apply(this, arguments);
  };
  const origPick = HTMLElement.prototype.click;
  HTMLElement.prototype.click = function () {
    if (this instanceof HTMLInputElement && this.type === 'file' && Date.now() - holdAt < 1500 && !document.querySelector('.gx-ov, #pfpPicker, .pc-sheet-wrap.on, .pc-wrap')) return;
    return origPick.apply(this, arguments);
  };
  document.addEventListener('contextmenu', e => { if (e.target && e.target.closest && e.target.closest('.gx-row[data-id]')) e.preventDefault(); }, true);
})();
