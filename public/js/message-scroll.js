(function(){
  var box = document.getElementById('messagesContainer'); if (!box) return;
  var until = 0, touched = false, raf = 0;
  function pin(){
    raf = 0;
    if (touched || Date.now() > until) return;
    box.scrollTop = box.scrollHeight;
    raf = requestAnimationFrame(pin);
  }
  function start(ms){ until = Date.now() + ms; touched = false; if (!raf) raf = requestAnimationFrame(pin); }
  new MutationObserver(function(list){
    for (var i = 0; i < list.length; i++) {
      var add = list[i].addedNodes;
      for (var j = 0; j < add.length; j++) {
        var n = add[j];
        if (n.nodeType !== 1) continue;
        if (n.id === 'typingIndicator') { start(900); return; }
        if (n.classList.contains('chat-message-row') && box.querySelectorAll('.chat-message-row').length <= add.length) { start(700); return; }
      }
    }
  }).observe(box, { childList: true });
  ['touchstart','wheel','mousedown'].forEach(function(ev){ box.addEventListener(ev, function(){ touched = true; }, { passive: true }); });
})();
