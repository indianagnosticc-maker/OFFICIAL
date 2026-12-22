(function(){
  var box=document.getElementById('messagesContainer'); if(!box) return;
  function isRow(el){ return !!(el && el.nodeType===1 && el.classList.contains('chat-message-row')); }
  function visible(el){ return el.style.display!=='none' && !el.hidden; }
  function regroup(){
    var k=box.children, rows=[], i;
    for(i=0;i<k.length;i++){ if(isRow(k[i]) && visible(k[i])) rows.push(k[i]); }
    for(i=0;i<rows.length;i++){
      var el=rows[i], nx=rows[i+1], end=true;
      if(nx && nx===nextVisible(el) && nx.classList.contains('is-mine')===el.classList.contains('is-mine') && nx.dataset.by===el.dataset.by && !nx.querySelector('.ig-reply')) end=false;
      if(el.classList.contains('grp-end')!==end) el.classList.toggle('grp-end',end);
      var pv=rows[i-1], cont=!!(pv && pv.classList.contains('is-mine')===el.classList.contains('is-mine') && pv.dataset.by===el.dataset.by && !el.querySelector('.ig-reply') && el===nextVisible(pv));
      if(el.classList.contains('grp-cont')!==cont) el.classList.toggle('grp-cont',cont);
    }
  }
  function nextVisible(el){
    var n=el.nextElementSibling;
    while(n && (n.id==='typingIndicator' || !visible(n))) n=n.nextElementSibling;
    return n;
  }
  var raf=0;
  var pend=false; function sched(){ if(!pend){ pend=true; Promise.resolve().then(function(){ pend=false; regroup(); }); } if(!raf) raf=requestAnimationFrame(function(){ raf=0; regroup(); }); }
  new MutationObserver(sched).observe(box,{childList:true});
  new MutationObserver(function(m){ for(var i=0;i<m.length;i++){ if(m[i].target!==box){ sched(); return; } } }).observe(box,{childList:true,subtree:true});
  regroup(); window.__rg_bubbleGroupJs = regroup;
})();
