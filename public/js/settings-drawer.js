try {
(function(){
  function bind(){
    const drawer=document.getElementById('settingsDrawer');
    const scrim=document.getElementById('masterScrim');
    const open=document.getElementById('btnOpenSettings');
    const nav=document.getElementById('btnNavSettings');
    const close=document.getElementById('btnDrawerClose');
    if(!drawer||!scrim) return;
    const show=()=>{
      drawer.classList.remove('chat-context','dp-ctx');
      drawer.classList.add('menu-context');
      var _m=document.getElementById('drawerMainView'), _p=document.getElementById('drawerProfileView'), _b=document.getElementById('drawerBlockView'), _bb=document.getElementById('btnDrawerBack');
      if(_m){ _m.classList.remove('hidden'); delete _m.dataset.page; }
      if(_p) _p.classList.remove('active');
      if(_b) _b.classList.remove('active');
      if(_bb) _bb.style.display='none';
      const chatActions=document.getElementById('chatContextActions');
      const main=document.getElementById('drawerMainView');
      if(chatActions) chatActions.style.display='none';
      if(main) main.dataset.context='menu';
      if(document.getElementById('drawerTitle')) document.getElementById('drawerTitle').textContent='Settings';
      drawer.classList.add('active');
      scrim.classList.add('active');
      document.documentElement.style.overflow='hidden';
    };
    const hide=()=>{
      drawer.classList.remove('chat-context','menu-context');
      const chatActions=document.getElementById('chatContextActions');
      const main=document.getElementById('drawerMainView');
      if(chatActions) chatActions.style.display='none';
      if(main) delete main.dataset.context;
      drawer.classList.remove('active');
      scrim.classList.remove('active');
      document.documentElement.style.overflow='';
    };
    if(open && !open.dataset.yukiSettingsBound){ open.dataset.yukiSettingsBound='1'; open.addEventListener('click',show); }
    if(nav && !nav.dataset.yukiSettingsBound){ nav.dataset.yukiSettingsBound='1'; nav.addEventListener('click',show); }
    if(close && !close.dataset.yukiSettingsBound){ close.dataset.yukiSettingsBound='1'; close.addEventListener('click',hide); }
    if(!scrim.dataset.yukiSettingsBound){ scrim.dataset.yukiSettingsBound='1'; scrim.addEventListener('click',hide); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bind,{once:true}); else bind();
})();
} catch (e) { console.error(e); }

try {
(function(){
  var root = document.documentElement;
  var queued = false;
  var lastH = 0;
  var lastW = 0;
  var vv = window.visualViewport;
  function syncViewport(){
    queued = false;
    if (vv && vv.scale > 1.02) return;
    var h = Math.round(vv ? vv.height : window.innerHeight);
    var w = Math.round(vv ? vv.width : window.innerWidth);
    if (!(h > 0)) return;
    if (h !== lastH) {
      lastH = h;
      if (!window.__chatKeyboardAnimationOwnsHeight && !(window.__kbHold && window.__kbHold(h))) {
        root.style.setProperty('--app-h', h + 'px');
      }
    }
    lastW = w;
  }
  function scheduleSync(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(syncViewport);
  }
  syncViewport();
  window.addEventListener('resize', scheduleSync, { passive: true });
  window.addEventListener('orientationchange', scheduleSync, { passive: true });
  if (vv) {
    vv.addEventListener('resize', scheduleSync, { passive: true });
    vv.addEventListener('scroll', scheduleSync, { passive: true });
  }
})();
} catch (e) { console.error(e); }
