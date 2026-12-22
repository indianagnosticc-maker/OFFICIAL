(function(){
  function f(e){ var t = e.target; return t && t.matches && t.matches('textarea.no-af-field') ? t : null; }
  document.addEventListener('beforeinput', function(e){
    var t = f(e); if (!t) return;
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); t.blur(); }
  }, true);
  document.addEventListener('keydown', function(e){
    var t = f(e); if (t && e.key === 'Enter') { e.preventDefault(); t.blur(); }
  }, true);
  document.addEventListener('paste', function(e){
    var t = f(e); if (!t) return;
    var d = e.clipboardData && e.clipboardData.getData('text');
    if (d == null || !/[\r\n]/.test(d)) return;
    e.preventDefault();
    t.setRangeText(d.replace(/[\r\n]+/g, ' '), t.selectionStart, t.selectionEnd, 'end');
    t.dispatchEvent(new Event('input', { bubbles: true }));
  }, true);
})();
