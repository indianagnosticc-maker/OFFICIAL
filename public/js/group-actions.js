try {
document.getElementById('btnGroupAdd').addEventListener('click',function(e){e.stopPropagation();if(window.__ygCreate)window.__ygCreate();});
} catch (e) { console.error(e); }

try {
(function(){
  var tries=0, LB={home:'Home',search:'Search',groups:'Groups',square:'Channels',me:'Profile'};
  function bez(x1,y1,x2,y2){return function(t){if(t<=0)return 0;if(t>=1)return 1;var lo=0,hi=1,u=t;for(var i=0;i<22;i++){var x=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;if(x<t)lo=u;else hi=u;u=(lo+hi)/2;}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;};}
  var ease=bez(.2,.7,.2,1), DUR=500;
  function boot(){
    var nav=document.getElementById('botNav'); if(!nav) return false;
    if(nav.__bb) return true; nav.__bb=1;
    var btns=[].slice.call(nav.querySelectorAll('button'));
    btns.forEach(function(b){ if(!b.querySelector('.nl')){ var sp=document.createElement('span'); sp.className='nl'; sp.textContent=LB[b.dataset.n]||''; b.appendChild(sp); } });
    var cur=null, raf=0, pend=0, pendHd=0;
    function rect(b){return {x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};}
    function paint(r){cur=r; nav.style.setProperty('--bx',r.x+'px'); nav.style.setProperty('--by',r.y+'px'); nav.style.setProperty('--bw',r.w+'px'); nav.style.setProperty('--bh',r.h+'px');}
    function labels(){ btns.forEach(function(b){ var sp=b.querySelector('.nl'); if(sp) sp.style.maxWidth=b.classList.contains('on')?(sp.scrollWidth+4)+'px':'0px'; }); }
    function reduced(){ return document.documentElement.getAttribute('data-p-rm')==='1' || (window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function go(animate){
      var b=nav.querySelector('button.on');
      if(!b||!b.offsetWidth){nav.classList.remove('has-bubble'); cur=null; return;}
      if(!animate||!cur||reduced()){
        nav.classList.add('bb-init'); labels(); void nav.offsetWidth; paint(rect(b)); nav.classList.add('has-bubble');
        requestAnimationFrame(function(){nav.classList.remove('bb-init');});
        return;
      }
      var snap=btns.map(function(x){ var sp=x.querySelector('.nl'); if(!sp) return null; var cs=getComputedStyle(sp); return {sp:sp,mw:cs.maxWidth,ml:cs.marginLeft,op:cs.opacity}; });
      nav.classList.add('bb-measure');
      snap.forEach(function(s){ if(s){ s.sp.style.marginLeft=''; s.sp.style.opacity=''; } });
      labels();
      var to=rect(b);
      snap.forEach(function(s){ if(s){ s.sp.style.maxWidth=s.mw; s.sp.style.marginLeft=s.ml; s.sp.style.opacity=s.op; } });
      void nav.offsetWidth;
      nav.classList.remove('bb-measure');
      void nav.offsetWidth;
      snap.forEach(function(s){ if(s){ s.sp.style.marginLeft=''; s.sp.style.opacity=''; } });
      labels();
      paint(to);
      nav.classList.remove('jelly'); void nav.offsetWidth; nav.classList.add('jelly');
    }
    function later(){ if(pend) return; pend=1; requestAnimationFrame(function(){ pend=0; try{go(true);}catch(e){ console.warn(e); } }); }
    btns.forEach(function(btn){ new MutationObserver(later).observe(btn,{attributes:true,attributeFilter:['class']}); });
    var rt=0; function relayout(){ clearTimeout(rt); rt=setTimeout(function(){ try{go(false);}catch(e){ console.warn(e); } },60); }
    if(window.ResizeObserver) new ResizeObserver(relayout).observe(nav.parentElement);
    window.addEventListener('resize',relayout);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(relayout);
    var hd=document.getElementById('appHeader');
    if(hd) new MutationObserver(function(){
      if(pendHd) return; pendHd=1;
      setTimeout(function(){
        pendHd=0;
        if(hd.classList.contains('mode-search')) return;
        var sb=nav.querySelector('button[data-n="search"].on'), hm=nav.querySelector('button[data-n="home"]');
        if(sb&&hm){sb.classList.remove('on'); hm.classList.add('on');}
      },60);
    }).observe(hd,{attributes:true,attributeFilter:['class']});
    go(false);
    return true;
  }
  var iv=setInterval(function(){ tries++; var ok=false; try{ok=boot();}catch(e){ok=true;} if(ok||tries>200) clearInterval(iv); },150);
})();
} catch (e) { console.error(e); }
