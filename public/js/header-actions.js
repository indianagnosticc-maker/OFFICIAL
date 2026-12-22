(function(){
  var hdr=document.getElementById('appHeader'); if(!hdr) return;
  var acts=hdr.querySelector('.header-actions'); if(!acts) return;
  var HOME='<svg viewBox="0 0 24 24"><path d="M3.5 10.5 12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-5.5a2.5 2.5 0 0 0-5 0V21H5a1.5 1.5 0 0 1-1.5-1.5z"/></svg>';
  var box=document.getElementById('btnToggleSlide');
  var home=document.createElement('button'); home.className='action-btn-circle'; home.id='btnHdrHome';
  home.setAttribute('aria-label','Home'); home.title='Home'; home.innerHTML=HOME; acts.insertBefore(home,acts.firstChild);
  var s2=document.getElementById('btnSearchToSlide');
  if(s2){ s2.innerHTML=HOME; s2.setAttribute('aria-label','Home'); s2.title='Home'; }
  var ind=document.createElement('span'); ind.className='hdr-ind'; acts.appendChild(ind);
  var pop=document.createElement('div'); pop.className='hdr-pop'; pop.id='hdrPop'; pop.setAttribute('role','menu');
  pop.innerHTML='<button class="hdr-pop-item" data-go="0" role="menuitem">'+HOME+'<span>Home</span></button>'+
    '<button class="hdr-pop-item" data-go="1" role="menuitem"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2"/><rect x="13" y="13" width="7.5" height="7.5" rx="2.2"/></svg><span>Room</span></button>';
  hdr.appendChild(pop);
  var open=false, placed=false;
  function curTab(){ var a=document.querySelector('.inbox-tab.active'); return a?a.getAttribute('data-tab'):'0'; }
  function go(n){ var t=document.querySelector('.inbox-tab[data-tab="'+n+'"]'); if(t) t.click(); }
  function sync(){
    var b=curTab()==='1'?box:home;
    if(!b||!b.offsetWidth) return;
    var x=b.offsetLeft+(b.offsetWidth-20)/2;
    if(!placed){ ind.style.transition='none'; ind.style.transform='translateX('+x+'px)'; void ind.offsetWidth; ind.style.transition=''; placed=true; }
    else ind.style.transform='translateX('+x+'px)';
    ind.classList.add('on');
    home.classList.toggle('hdr-sel',b===home); box.classList.toggle('hdr-sel',b===box);
  }
  function place(){ pop.style.right=Math.max(8,hdr.clientWidth-(acts.offsetLeft+box.offsetLeft+box.offsetWidth))+'px'; }
  function setOpen(v){
    open=v;
    if(v){ place(); var c=curTab(); [].forEach.call(pop.children,function(i){ i.classList.toggle('cur',i.getAttribute('data-go')===c); }); }
    pop.classList.toggle('open',v);
    box.setAttribute('aria-expanded',v?'true':'false');
  }
  box.addEventListener('click',function(e){ e.stopPropagation(); setOpen(false); go(1); });
  home.addEventListener('click',function(){ setOpen(false); go(0); });
  if(s2) s2.addEventListener('click',function(){ go(0); });
  pop.addEventListener('click',function(e){
    var it=e.target.closest('.hdr-pop-item'); if(!it) return;
    go(it.getAttribute('data-go')); setOpen(false);
  });
  document.addEventListener('pointerdown',function(e){ if(open && !pop.contains(e.target) && !e.target.closest('#btnToggleSlide')) setOpen(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && open) setOpen(false); });
  var mo=new MutationObserver(sync);
  [].forEach.call(document.querySelectorAll('.inbox-tab'),function(t){ mo.observe(t,{attributes:true,attributeFilter:['class']}); });
  window.addEventListener('resize',function(){ sync(); if(open) place(); });
  if(window.ResizeObserver) new ResizeObserver(sync).observe(acts);
  sync(); requestAnimationFrame(sync); setTimeout(sync,400);
})();
