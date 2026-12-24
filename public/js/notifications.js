try {
(function(){
  var items={}, wrap, bub, card, dim, cross;
  function unhold(){
    if(dim){ dim.remove(); dim=null; }
    if(cross){ cross.remove(); cross=null; }
    if(wrap) wrap.classList.remove('drag');
  }
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function av(x,cls){
    var a=el('span','yn-av '+(cls||'')), ch=(x.name.charAt(0)||'?').toUpperCase();
    var src=(x.profile&&window.yukiPfp)?window.yukiPfp(x.profile):x.photo;
    if(src){ var i=el('img'); i.alt=''; i.onerror=function(){ a.textContent=ch; }; i.src=src; a.appendChild(i); }
    else a.textContent=ch;
    return a;
  }
  function ago(ms){ var m=Math.floor((Date.now()-ms)/60000); return m<1?'now':m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d'; }
  var pos={side:'right',y:280};
  try{ var sv=JSON.parse(localStorage.getItem('yukiBubPos')); if(sv) pos=sv; }catch (e) {}
  function clampY(y){ return Math.max(10,Math.min(y,window.innerHeight-64)); }
  function place(){
    if(!wrap) return;
    var y=clampY(pos.y);
    wrap.style.right='auto';
    wrap.style.left=(pos.side==='left'?10:document.documentElement.clientWidth-58)+'px';
    wrap.style.top=y+'px';
    wrap.classList.toggle('left',pos.side==='left');
    wrap.classList.toggle('up',y>window.innerHeight*.55);
  }
  window.addEventListener('resize',place);
  function draggable(){
    var sx,sy,ox,oy,down=false,moved=false,timer=0;
    bub.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    function hold(){
      if(!down||!wrap) return;
      moved=true;
      wrap.classList.remove('open'); wrap.classList.add('drag');
      dim=el('div'); dim.id='ynDim';
      cross=el('div'); cross.id='ynX';
      cross.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      document.body.append(dim,cross);
      try{ if(navigator.vibrate) navigator.vibrate(35); }catch (e) {}
    }
    function over(){
      if(!cross) return false;
      var a=bub.getBoundingClientRect(), b=cross.getBoundingClientRect();
      return Math.hypot(a.left+a.width/2-b.left-b.width/2, a.top+a.height/2-b.top-b.height/2)<56;
    }
    bub.addEventListener('pointerdown',function(e){
      var r=wrap.getBoundingClientRect();
      down=true; moved=false; sx=e.clientX; sy=e.clientY; ox=r.left; oy=r.top;
      bub.setPointerCapture(e.pointerId);
      clearTimeout(timer); timer=setTimeout(hold,450);
    });
    bub.addEventListener('pointermove',function(e){
      if(!down) return;
      var dx=e.clientX-sx, dy=e.clientY-sy;
      if(!moved&&Math.hypot(dx,dy)<7) return;
      clearTimeout(timer);
      moved=true;
      wrap.classList.remove('open'); wrap.classList.add('drag');
      wrap.style.left=Math.max(0,Math.min(ox+dx,document.documentElement.clientWidth-48))+'px';
      wrap.style.top=clampY(oy+dy)+'px';
      if(cross){
        var on=over();
        if(on&&!cross.classList.contains('on')&&navigator.vibrate) navigator.vibrate(15);
        cross.classList.toggle('on',on);
      }
    });
    function end(e){
      clearTimeout(timer);
      if(!down) return;
      down=false;
      var drop=e.type==='pointerup'&&over();
      unhold();
      if(drop){ items={}; render(); return; }
      if(!moved) return;
      if(!wrap) return;
      var r=wrap.getBoundingClientRect();
      pos={side:r.left+24<document.documentElement.clientWidth/2?'left':'right',y:r.top};
      wrap.classList.remove('drag'); void wrap.offsetWidth; place();
      try{ localStorage.setItem('yukiBubPos',JSON.stringify(pos)); }catch (e) {}
    }
    bub.addEventListener('pointerup',end);
    bub.addEventListener('pointercancel',end);
    bub.addEventListener('click',function(){
      if(moved){ moved=false; return; }
      render(); wrap.classList.toggle('open');
    });
  }
  function build(){
    wrap=el('div'); wrap.id='ynWrap';
    bub=el('button'); bub.id='ynBub'; bub.type='button';
    card=el('div'); card.id='ynCard';
    wrap.append(bub,card); document.body.appendChild(wrap);
    draggable(); place();
    document.addEventListener('pointerdown',function(e){ if(wrap&&!wrap.contains(e.target)) wrap.classList.remove('open'); },true);
  }
  function render(){
    var l=Object.keys(items).map(function(k){return items[k];}).sort(function(a,b){return b.ms-a.ms;});
    if(!l.length){
      unhold();
      if(wrap){ var old=wrap; wrap=null; old.classList.remove('open'); old.classList.add('gone'); setTimeout(function(){ old.remove(); },260); }
      return;
    }
    if(!wrap) build();
    var total=l.reduce(function(n,x){return n+x.count;},0), many=l.length>1;
    bub.setAttribute('aria-label',total+' new messages');
    bub.textContent='';
    bub.append(av(l[0]),el('b'));
    card.className='many';
    card.textContent='';
    var box=el('div','yn-list');
    l.forEach(function(x){
      var r=el('button','yn-row'); r.type='button';
      var t=el('span','yn-txt'); t.append(el('strong',null,x.name),el('span',null,x.text));
      r.append(av(x),t);
      if(x.count>1) r.appendChild(el('i'));
      r.appendChild(el('small',null,ago(x.ms)));
      r.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>');
      r.onclick=function(){
        wrap.classList.remove('open');
        setTimeout(function(){ delete items[x.chatId]; render(); },240);
        if(x.open) x.open(); else if(window.yukiOpenDM) window.yukiOpenDM(x.uid,x.profile);
      };
      box.appendChild(r);
    });
    card.appendChild(box);
  }
  var base={};
  function notifOn(){ try{ return JSON.parse(localStorage.getItem('yukiPrefs')||'{}').notif!==0; }catch(e){ return true; } }
  setInterval(function(){
    var a=window.yukiActive&&window.yukiActive();
    if(a&&items[a]){ delete items[a]; render(); }
  },600);
  window.yukiPop={
    push:function(o){
      if(!notifOn()||(window.yukiActive&&window.yukiActive()===o.chatId)) return;
      var old=items[o.chatId];
      o.ext=true; o.count=(old?old.count:0)+1; o.ms=o.ms||Date.now();
      items[o.chatId]=o; render();
      if(window.yukiSysNotify) window.yukiSysNotify(o.name,o.text,o.chatId);
    },
    feed:function(mine,o){
      var prev=base[o.chatId];
      base[o.chatId]=Math.max(prev||0,o.ms);
      if(prev===undefined||o.ms<=prev||mine||!o.text) return;
      this.push(o);
    },
    add:function(it,me,ms){
      var d=it.data||{}, p=it.profile||{}, old=items[it.chatId];
      var unread=(d.unread&&d.unread[me])||0;
      items[it.chatId]={chatId:it.chatId,uid:it.otherUid,profile:it.profile,ms:ms,text:d.lastMsg,
        name:p.display||p.username||'New message',photo:p.photoURL||'',
        count:unread||((old?old.count:0)+1)};
      render();
    },
    sync:function(list,me,active,on,muted,blocked){
      var live={};
      list.forEach(function(it){
        var u=it.data&&it.data.unread;
        if(it.chatId!==active&&!(u&&u[me]===0)&&muted.indexOf(it.otherUid)<0&&blocked.indexOf(it.otherUid)<0) live[it.chatId]=1;
      });
      Object.keys(items).forEach(function(k){ if(!on||(!items[k].ext&&!live[k])) delete items[k]; });
      if(wrap) render();
    }
  };
})();
} catch (e) { console.error(e); }

try {
(function(){
  var seen=null, asked=false;
  try{ if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function(){}); }catch (e) {}
  function ask(){
    if(asked||!('Notification' in window)||Notification.permission!=='default') return;
    asked=true;
    try{ Notification.requestPermission(); }catch (e) {}
  }
  async function show(title,body,tag){
    var o={body:body,tag:tag,renotify:true,badge:undefined,data:{tag:tag}};
    try{
      var reg=('serviceWorker' in navigator)?(await navigator.serviceWorker.getRegistration()):null;
      if(reg&&reg.showNotification){ await reg.showNotification(title,o); return; }
    }catch (e) {}
    try{ var n=new Notification(title,o); n.onclick=function(){ window.focus(); n.close(); }; }catch (e) {}
  }
  document.addEventListener('click',function(e){
    var r=e.target&&e.target.closest&&e.target.closest('[data-pref="notif"]');
    if(!r) return;
    setTimeout(function(){
      try{ var sp=JSON.parse(localStorage.getItem('yukiPrefs')||'{}'); if(sp.notif!==0){ asked=false; ask(); } else if(window.yukiPop){ window.yukiPop.sync([],null,null,false,[],[]); } }catch (x) {}
    },0);
  });
  window.yukiSysNotify=function(title,body,tag){
    if(('Notification' in window)&&Notification.permission==='granted') show(title,body,tag);
  };
  window.yukiNotifyCheck=function(list,me,activeChatId,muted,blocked){
    if(!me||!Array.isArray(list)) return;
    var on=true; try{ var sp=JSON.parse(localStorage.getItem('yukiPrefs')||'{}'); if(sp.notif===0) on=false; }catch (x) {}
    document.addEventListener('pointerdown',ask,{once:true});
    var first=(seen===null); if(first) seen={};
    if(window.yukiPop) window.yukiPop.sync(list,me,activeChatId,on,muted,blocked);
    list.forEach(function(it){
      var d=it.data||{}, t=d.lastMsgAt||d.touchAt, ms=(t&&t.toMillis)?t.toMillis():0;
      var prev=seen[it.chatId]||0;
      if(ms>prev) seen[it.chatId]=ms;
      if(first||ms<=prev) return;
      if(!d.lastMsgBy||d.lastMsgBy===me||!d.lastMsg) return;
      if(muted.indexOf(it.otherUid)>-1||blocked.indexOf(it.otherUid)>-1) return;
      if(it.chatId===activeChatId&&!document.hidden) return;
      if(!on) return;
      if(window.yukiPop&&it.chatId!==activeChatId) window.yukiPop.add(it,me,ms);
      if(!('Notification' in window)||Notification.permission!=='granted') return;
      var p=it.profile||{};
      show(p.display||p.username||'New message', d.lastMsg, it.chatId);
    });
  };
})();
} catch (e) { console.error(e); }
