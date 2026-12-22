try {
(function(){
  var root=document.documentElement, busy=false;
  function wanted(){ try{ return true; }catch(e){ return true; } }
  function sync(){
    if(busy) return; busy=true;
    var dark=root.getAttribute('data-theme')==='dark';
    var eff=(wanted()&&dark)?'1':'0';
    if(root.getAttribute('data-p-amoled')!==eff) root.setAttribute('data-p-amoled',eff);
    var sw=document.querySelector('#rowPrefAmoled [data-sw]');
    if(sw) sw.classList.toggle('on',eff==='1');
    busy=false;
  }
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme','data-p-amoled']});
  var row=document.getElementById('rowPrefAmoled');
  if(row) row.addEventListener('click',function(e){
    e.stopPropagation(); e.preventDefault();
  },true);
  sync();
})();
} catch (e) { console.error(e); }

try {
(function(){
  var d=document.getElementById('settingsDrawer'), m=document.getElementById('drawerMainView');
  if(!d||!m) return;
  function reset(){
    if(m.dataset.page!=='more') return;
    delete m.dataset.page;
    var b=document.getElementById('btnDrawerBack'), t=document.getElementById('drawerTitle');
    if(b) b.style.display='none';
    if(t) t.textContent='Settings';
  }
  var was=d.classList.contains('active'), tmr=0;
  new MutationObserver(function(){
    var now=d.classList.contains('active');
    if(now===was) return; was=now;
    clearTimeout(tmr);
    if(now) reset();
    else tmr=setTimeout(reset,650);
  }).observe(d,{attributes:true,attributeFilter:['class']});
})();
} catch (e) { console.error(e); }
