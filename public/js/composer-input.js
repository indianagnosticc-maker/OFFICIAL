(function(){
  var input=document.getElementById('chatInputText'); if(!input) return;
  var send=document.getElementById('btnSendMessage'), box=document.getElementById('messagesContainer');
  var menu=document.getElementById('msgMenu'), scrim=document.getElementById('msgMenuScrim');
  var focused=false, guardUntil=0;
  var KEEP='.msg-bubble, #msgMenu, #msgMenuScrim, #btnSendMessage';
  input.addEventListener('focus',function(){ focused=true; });
  var vv=window.visualViewport, full={}, wasOpen=false;
  function kbOpen(){
    if(!vv) return true;
    var w=Math.round(vv.width), h=vv.height*vv.scale;
    full[w]=Math.max(full[w]||0,h,w===Math.round(window.innerWidth)?window.innerHeight:0);
    return full[w]-h>150;
  }
  function release(){ guardUntil=0; focused=false; if(document.activeElement===input) input.blur(); }
  if(vv){
    kbOpen();
    vv.addEventListener('resize',function(){ var open=kbOpen(); if(wasOpen && !open) release(); wasOpen=open; });
  }
  document.addEventListener('pointerdown',function(e){
    if(e.pointerType==='touch' && e.target.closest && e.target.closest('.msg-bubble, #msgMenu, #msgMenuScrim') && !kbOpen()) release();
  },true);
  function refocus(){ try{ input.focus({preventScroll:true}); }catch(e){ console.warn(e); } }
  input.addEventListener('blur',function(){
    if(Date.now()>guardUntil){ focused=false; return; }
    refocus();
    if(window.queueMicrotask) queueMicrotask(function(){ if(document.activeElement!==input) refocus(); });
  });
  document.addEventListener('pointerdown',function(e){
    var t=e.target; if(!t||!t.closest) return;
    if(focused && t.closest(KEEP)) guardUntil=Date.now()+3000;
    else if(!t.closest(KEEP)) guardUntil=0;
  },true);
  function noSteal(el){ if(el) el.addEventListener('mousedown',function(e){ if(focused) e.preventDefault(); }); }
  noSteal(send); noSteal(menu); noSteal(scrim);
  if(box){
    box.addEventListener('mousedown',function(e){ if(focused && e.target.closest && e.target.closest('.msg-bubble')) e.preventDefault(); });
    box.addEventListener('selectstart',function(e){ var n=e.target&&(e.target.nodeType===1?e.target:e.target.parentElement); if(focused && n && n.closest && n.closest('.msg-bubble')) e.preventDefault(); });
  }
  if(send) send.addEventListener('click',function(){ guardUntil=Date.now()+1500; refocus(); });
})();
