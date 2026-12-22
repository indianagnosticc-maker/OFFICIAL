(function(){
  var box=document.getElementById('messagesContainer'); if(!box) return;
  function isRow(el){ return !!(el && el.nodeType===1 && el.classList.contains('chat-message-row')); }
  function visible(el){ return el.style.display!=='none' && !el.hidden; }
  function prevVisible(el){
    var n=el.previousElementSibling;
    while(n && (n.id==='typingIndicator' || !visible(n))) n=n.previousElementSibling;
    return n;
  }
  function dividers(){
    var list=box.querySelectorAll('.message-date-divider'), now=new Date(), t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    for(var i=0;i<list.length;i++){
      var d=list[i], parts=(d.dataset.day||'').split('-');
      if(parts.length!==3) continue;
      var dt=new Date(+parts[0],+parts[1],+parts[2]);
      var old=Math.round((t0-dt.getTime())/86400000)>=7;
      var full=d.querySelector('.dc-date-full');
      if(!full){ full=document.createElement('span'); full.className='dc-date-full'; d.appendChild(full); }
      var txt=dt.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
      if(full.textContent!==txt) full.textContent=txt;
      if(d.classList.contains('dc-old')!==old) d.classList.toggle('dc-old',old);
    }
  }
  function regroup(){
    var k=box.children, rows=[], i;
    for(i=0;i<k.length;i++){ if(isRow(k[i]) && visible(k[i])) rows.push(k[i]); }
    for(i=0;i<rows.length;i++){
      var el=rows[i], pv=rows[i-1], start=true, adj=false;
      if(pv && pv===prevVisible(el)){
        adj=true;
        if(pv.dataset.by===el.dataset.by && pv.classList.contains('is-mine')===el.classList.contains('is-mine') && !el.querySelector('.dc-reply')) start=false;
      }
      if(el.classList.contains('grp-start')!==start) el.classList.toggle('grp-start',start);
      if(pv){ var gap=adj&&start; if(pv.classList.contains('dc-gap')!==gap) pv.classList.toggle('dc-gap',gap); }
    }
    if(rows.length && rows[rows.length-1].classList.contains('dc-gap')) rows[rows.length-1].classList.remove('dc-gap');
    dividers();
  }
  var raf=0;
  var pend=false; function sched(){ if(!pend){ pend=true; Promise.resolve().then(function(){ pend=false; regroup(); }); } if(!raf) raf=requestAnimationFrame(function(){ raf=0; regroup(); }); }
  new MutationObserver(sched).observe(box,{childList:true});
  regroup(); window.__rg_dcGroupJs = regroup;
})();
