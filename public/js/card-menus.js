(function(){
  function closeAll(keep){
    document.querySelectorAll('.pc-smenu.open').forEach(function(m){
      if(m===keep) return; m.classList.remove('open');
      var b=m.previousElementSibling; if(b&&b.classList&&b.classList.contains('pc-smore')) b.setAttribute('aria-expanded','false');
    });
  }
  document.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest) return;
    var d=t.closest('.pc-smore');
    if(d){var m=d.nextElementSibling,open=!m.classList.contains('open');closeAll(open?m:null);m.classList.toggle('open',open);d.setAttribute('aria-expanded',open?'true':'false');return;}
    if(t.closest('.pc-smenu')){setTimeout(function(){closeAll();},0);return;}
    closeAll();
  },true);
})();
