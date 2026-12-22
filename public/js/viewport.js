try {
(function(){
  var vv = window.visualViewport;
  var root = document.documentElement;
  var body = document.body;
  if (!vv) return;
  var lastH = 0, lastT = -1;
  function lockScroll(){
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    if (root.scrollTop) root.scrollTop = 0;
    if (body.scrollTop) body.scrollTop = 0;
    var els = document.querySelectorAll('.device-wrapper, .screen');
    for (var i = 0; i < els.length; i++) {
      if (els[i].scrollTop) els[i].scrollTop = 0;
      if (els[i].scrollLeft) els[i].scrollLeft = 0;
    }
  }
  function sync(){
    if (vv.scale > 1.02) {
      if (lastT !== 0) { lastT = 0; body.style.transform = ''; }
      return;
    }
    var h = Math.round(vv.height);
    if (h > 0 && h !== lastH) {
      lastH = h;
      if (!(window.__kbHold && window.__kbHold(h))) root.style.setProperty('--app-h', h + 'px');
    }
    var t = Math.round(vv.offsetTop) || 0;
    if (t !== lastT) {
      lastT = t;
      body.style.top = '0px';
      body.style.transform = t ? 'translate3d(0,' + t + 'px,0)' : '';
    }
    lockScroll();
  }
  var burst = 0;
  function burstSync(){
    var start = performance.now();
    var id = ++burst;
    (function tick(now){
      if (id !== burst) return;
      sync();
      if (now - start < 700) requestAnimationFrame(tick);
    })(start);
  }
  vv.addEventListener('resize', sync, { passive: true });
  vv.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('scroll', lockScroll, { passive: true });
  document.addEventListener('focusin', function(e){
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) burstSync();
  }, true);
  document.addEventListener('focusout', burstSync, true);
  window.addEventListener('orientationchange', function(){ setTimeout(sync, 150); }, { passive: true });
  sync();
})();
} catch (e) { console.error(e); }

try {
(function(){
  var d=document.getElementById('settingsDrawer');
  if(d){
    var sync=function(){
      if(d.classList.contains('chat-context')) d.dataset.ctx='chat';
      else if(d.classList.contains('menu-context')) d.dataset.ctx='menu';
    };
    new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['class']});
    sync();
  }
  var KEY='yukiPrefs', root=document.documentElement;
  var DEF={amoled:1,fs:1,accent:0,rm:0,hc:0,cl:0,hp:0,ts:0,mav:1,cb:1,bub:0,notif:1};
  var P={}, k;
  for(k in DEF) P[k]=DEF[k];
  try{
    var saved=JSON.parse(localStorage.getItem(KEY)||'{}');
    for(k in DEF) if(typeof saved[k]==='number') P[k]=saved[k];
  }catch(e){ console.warn(e); }
  P.amoled=1; P.ts=0; P.cb=1;
  var NAMES={
    fs:['Small','Medium','Large'],
    accent:['Ocean','Royal','Sky','Indigo','Grey']
  };
  var DATA={amoled:'pAmoled',fs:'pFs',accent:'pAccent',rm:'pRm',hc:'pHc',cl:'pCl',ts:'pTs',mav:'pMav',cb:'pCb',bub:'pBub'};
  var holdRoot=false;
  function apply(){
    var amEff=(P.amoled&&root.getAttribute('data-theme')==='dark')?1:0;
    if(!holdRoot){
    for(var key in DATA) root.dataset[DATA[key]]=String(P[key]);
    root.dataset.pAmoled=String(amEff);
    if(!P.bub) root.dataset.pMav='1';
    }
    var rows=document.querySelectorAll('[data-pref]');
    for(var i=0;i<rows.length;i++){
      var r=rows[i], pk=r.dataset.pref;
      if(pk==='reset') continue;
      var sw=r.querySelector('[data-sw]'), val=r.querySelector('[data-val]');
      if(sw) sw.classList.toggle('on',pk==='amoled'?!!amEff:!!P[pk]);
      if(val&&NAMES[pk]) val.textContent=NAMES[pk][P[pk]];
    }
  }
  function save(){ P.amoled=1; P.ts=0; P.cb=1; try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){ console.warn(e); } }
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest) return;
    if(P.hp&&navigator.vibrate&&t.closest('button,.settings-row,.chat-card')){ try{navigator.vibrate(8);}catch(x){ console.warn(x); } }
    var r=t.closest('[data-pref]');
    if(!r) return;
    var pk=r.dataset.pref;
    if(pk==='reset'){ for(var q in DEF) P[q]=DEF[q]; }
    else if(r.dataset.type==='cycle'){ P[pk]=(P[pk]+1)%Number(r.dataset.n); }
    else { P[pk]=P[pk]?0:1; }
    var box=document.getElementById('messagesContainer');
    if(pk==='bub' && box && box.animate && !P.rm && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      save(); holdRoot=true; apply(); holdRoot=false;
      if(box.__bubAnim){ box.__bubAnim.cancel(); box.__bubAnim=null; }
      box.style.willChange='filter, opacity';
      var outA=box.animate([{filter:'blur(0px)',opacity:1},{filter:'blur(7px)',opacity:0}],{duration:240,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
      box.__bubAnim=outA;
      outA.onfinish=function(){
        apply();
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          var inA=box.animate([{filter:'blur(7px)',opacity:0},{filter:'blur(3px)',opacity:.55,offset:.45},{filter:'blur(0px)',opacity:1}],{duration:520,easing:'cubic-bezier(.33,0,.2,1)',fill:'both'});
          box.__bubAnim=inA;
          outA.cancel();
          inA.onfinish=function(){ inA.cancel(); box.__bubAnim=null; box.style.willChange=''; };
        }); });
      };
    } else { save(); apply(); }
  });
  apply();
})();
} catch (e) { console.error(e); }

try {
(function(){
  var box=document.getElementById('messagesContainer');
  if(!box) return;
  var root=document.documentElement, raf=0, lastW=0;
  function sigOf(b){ return b.textContent+'|'+box.clientWidth+'|'+(root.dataset.pFs||'')+'|'+(root.dataset.pCb||'')+'|'+(root.dataset.pTs||'')+'|'+(root.dataset.pBub||''); }
  function run(){
    raf=0;
    if(!box.clientWidth) return;
    var list=[].slice.call(box.querySelectorAll('.msg-bubble')).filter(function(b){ return b.__fit!==sigOf(b); });
    if(!list.length) return;
    list.forEach(function(b){ b.style.width=''; });
    var info=list.map(function(b){
      var cs=getComputedStyle(b), r=b.getBoundingClientRect(), rg=document.createRange(), maxR=0, i;
      var tm = root.dataset.pBub==='1' ? b.querySelector(':scope > .msg-time') : null;
      var pad=(parseFloat(cs.paddingRight)||0)+(parseFloat(cs.borderRightWidth)||0);
      if(tm){
        var all=[], maxB=-1, lastR=0;
        [].slice.call(b.childNodes).forEach(function(n){
          if(n===tm) return;
          rg.selectNode(n);
          var rs=rg.getClientRects();
          for(var k=0;k<rs.length;k++){ if(rs[k].width>0) all.push(rs[k]); }
        });
        all.forEach(function(q){ if(q.right>maxR) maxR=q.right; if(q.bottom>maxB) maxB=q.bottom; });
        all.forEach(function(q){ if(q.bottom>=maxB-2 && q.right>lastR) lastR=q.right; });
        var tmW = tm.getBoundingClientRect().width + (parseFloat(getComputedStyle(tm).marginLeft)||0);
        if(lastR && lastR+tmW>maxR) maxR=lastR+tmW;
        return { b:b, h:r.height, w:r.width, need: maxR ? Math.ceil(maxR-r.left+pad)+1 : 0 };
      }
      rg.selectNodeContents(b);
      var rects=rg.getClientRects();
      for(i=0;i<rects.length;i++){ if(rects[i].width>0 && rects[i].right>maxR) maxR=rects[i].right; }
      return { b:b, h:r.height, w:r.width, need: maxR ? Math.ceil(maxR-r.left+pad)+1 : 0 };
    });
    info.forEach(function(x){ if(x.need>0 && x.need<x.w-1) x.b.style.width=x.need+'px'; });
    info.forEach(function(x){
      if(x.b.style.width && x.b.getBoundingClientRect().height>x.h+1) x.b.style.width='';
      x.b.__fit=sigOf(x.b);
    });
  }
  function sched(){ if(!raf) raf=requestAnimationFrame(run); }
  new MutationObserver(sched).observe(box,{childList:true,subtree:true,characterData:true});
  new MutationObserver(sched).observe(root,{attributes:true,attributeFilter:['data-p-fs','data-p-cb','data-p-ts','data-p-bub']});
  if(window.ResizeObserver) new ResizeObserver(function(){ var w=box.clientWidth; if(w!==lastW){ lastW=w; sched(); } }).observe(box);
  if(document.fonts){ if(document.fonts.ready) document.fonts.ready.then(sched); }
  sched();
})();
} catch (e) { console.error(e); }

try {
(function(){
  var $=function(i){return document.getElementById(i);};
  var hdr=$('appHeader'), wrap=$('searchBoxWrap'), input=$('searchInput');
  var lS=$('hdrSearchLayer'), lL=$('hdrSlideLayer'), badge=$('directsUnreadBadge'), bL=$('btnToggleSlide');
  if(!hdr||!wrap||!lS||!lL) return;
  var mode='';
  function setMode(m,clear){
    var prev=mode, wasSearch=(prev==='search')||hdr.classList.contains('mode-search'); mode=m;
    hdr.classList.toggle('mode-search',m==='search');
    hdr.classList.toggle('mode-slide',m==='slide');
    wrap.classList.toggle('search-open',m==='search');
    lS.setAttribute('aria-hidden',m==='search'?'false':'true');
    lL.setAttribute('aria-hidden',m==='slide'?'false':'true');
    $('btnToggleSearch').setAttribute('aria-expanded',m==='search'?'true':'false');
    bL.setAttribute('aria-expanded',m==='slide'?'true':'false');
    if(wasSearch && m!=='search'){
      if(input) input.blur();
      var clr=$('searchClear');
      if(clear && clr && input && input.value) clr.click();
      if(clear){ var rvw=$('searchResultsView'); if(rvw){ rvw.classList.remove('active'); rvw.innerHTML=''; } if(input) input.value=''; wrap.classList.remove('has-value'); }
    }
  }
  $('btnToggleSearch').addEventListener('click',function(){ setMode('search'); });
  $('btnSearchToSlide').addEventListener('click',function(){ setMode('',true); });
  $('btnSlideToSearch').addEventListener('click',function(){ setMode('search'); });
  if(input) input.addEventListener('keydown',function(e){
    if(e.key==='Enter'){ e.preventDefault(); input.blur(); }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && mode) setMode('',true); });
  document.addEventListener('click',function(e){
    if(!mode || !e.target || !e.target.closest) return;
    if(hdr.contains(e.target)) return;
    var onResult=!!e.target.closest('#searchResultsView .chat-card');
    if(onResult && window.innerWidth < 900){ mode=''; return; }
    setMode('',!onResult);
  });
  function syncDot(){
    var on=badge && badge.style.display!=='none' && badge.textContent.trim()!=='' && badge.textContent.trim()!=='0';
    bL.classList.toggle('unread-dot',!!on);
  }
  if(badge){ new MutationObserver(syncDot).observe(badge,{attributes:true,childList:true,characterData:true,subtree:true}); syncDot(); }
})();
} catch (e) { console.error(e); }

try {
(function(){
  var view=document.getElementById('drawerProfileView');
  var btn=document.getElementById('btnProfileSaveAll');
  var nameIn=document.getElementById('inputDisplayName');
  var userIn=document.getElementById('inputUsername');
  var nameBtn=document.getElementById('btnSaveDisplayName');
  var userBtn=document.getElementById('btnSaveUsername');
  if(!view||!btn||!nameIn||!userIn||!nameBtn||!userBtn) return;
  var base={n:'',u:''};
  function snap(){ base.n=nameIn.value; base.u=userIn.value; }
  new MutationObserver(function(){ if(view.classList.contains('active')) snap(); })
    .observe(view,{attributes:true,attributeFilter:['class']});
  btn.addEventListener('click',function(){
    var nameChanged=nameIn.value!==base.n;
    var userChanged=userIn.value!==base.u;
    if(nameChanged) nameBtn.click();
    if(userChanged) userBtn.click();
    if(nameChanged||userChanged) setTimeout(snap,0);
  });
})();
} catch (e) { console.error(e); }
