/* Header ambient: pinned avatars ke rang ki aurora light, naram (dark aur light) */
(function(){
var hdr=document.querySelector("#screenInbox #appHeader");if(!hdr)return;
var box=document.createElement("div"),cv=document.createElement("canvas"),g=cv.getContext("2d"),raf=0;
box.id="hdrAmbient";box.setAttribute("aria-hidden","true");box.appendChild(cv);hdr.appendChild(box);
var K=4,cache={},probe=document.createElement("canvas"),pg;
probe.width=probe.height=24;pg=probe.getContext("2d",{willReadFrequently:true});

/* avatar ka sabse jaandaar rang; cross-origin photo padh na sake to null */
function tone(im){
  var key=im.currentSrc||im.src;if(key in cache)return cache[key];
  var d,bins=[],best=null,i,r,gr,b,mx,mn,s,h,w,n;
  try{pg.clearRect(0,0,24,24);pg.drawImage(im,0,0,24,24);d=pg.getImageData(0,0,24,24).data}
  catch(e){probe.width=24;pg=probe.getContext("2d",{willReadFrequently:true});return cache[key]=null}
  for(i=0;i<d.length;i+=4){
    if(d[i+3]<200)continue;
    r=d[i];gr=d[i+1];b=d[i+2];mx=Math.max(r,gr,b);mn=Math.min(r,gr,b);
    if(mx<50||mx-mn<28)continue;
    s=(mx-mn)/mx;w=s*s*mx/255;
    h=mx===r?((gr-b)/(mx-mn)+6)%6:mx===gr?(b-r)/(mx-mn)+2:(r-gr)/(mx-mn)+4;
    n=bins[h*2|0]||(bins[h*2|0]={w:0,r:0,g:0,b:0});
    n.w+=w;n.r+=r*w;n.g+=gr*w;n.b+=b*w;
  }
  bins.forEach(function(n){if(!best||n.w>best.w)best=n});
  if(!best||best.w<4)return cache[key]=[150,165,190,.55];
  r=best.r/best.w;gr=best.g/best.w;b=best.b/best.w;
  mx=Math.max(r,gr,b);mn=Math.min(r,gr,b);
  /* rang ko saaf aur ek jaisi roshni par lao */
  var f=function(v){return Math.round(45+(v-mn)/(mx-mn||1)*200)};
  return cache[key]=[f(r),f(gr),f(b),1];
}
/* naram ellipse: beech se kinare tak bina kisi edge ke ghulta hai */
function light(x,y,rx,ry,c,a){
  g.save();g.translate(x,y);g.scale(rx,ry);
  var gd=g.createRadialGradient(0,0,0,0,0,1);
  [[0,1],[.15,.9],[.3,.7],[.45,.47],[.6,.27],[.75,.12],[.88,.035],[1,0]].forEach(function(s){
    gd.addColorStop(s[0],"rgba("+c[0]+","+c[1]+","+c[2]+","+(s[1]*a*c[3]).toFixed(4)+")");
  });
  g.fillStyle=gd;g.fillRect(-1,-1,2,2);g.restore();
}
function draw(){
  raf=0;
  var row=document.getElementById("pinnedRow");
  /* pinned row ki jagah Home page me reserve */
  var ph=row&&row.style.display!=="none"?row.offsetHeight:0;
  hdr.parentNode.style.setProperty("--pin-h",ph+"px");
  var W=hdr.clientWidth,H=box.clientHeight;
  /* row band/slide ho rahi ho to pichla glow rehne do, CSS use fade karta hai */
  if(!row||!W||row.offsetHeight<60)return;
  var imgs=row.querySelectorAll(".pinned-avatar>img");
  for(var i=0;i<imgs.length;i++)if(!imgs[i].complete)return;
  var w=Math.ceil(W/K),h=Math.ceil(H/K);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}else g.clearRect(0,0,w,h);
  if(row.style.display==="none")return;
  var base=row.getBoundingClientRect().left;
  imgs.forEach(function(im){
    if(!im.naturalWidth)return;
    var a=im.parentNode,x=(a.getBoundingClientRect().left-base+a.offsetWidth/2)/K,y=(row.offsetTop+a.offsetTop+a.offsetHeight/2)/K,s=a.offsetWidth/K,c=tone(im);
    g.globalCompositeOperation="lighter";
    if(c){
      light(x,y,s*1.7,y*1.15,c,.24);      /* chaudi naram roshni, line tak */
      light(x,y+s*.35,s*1.2,s*1.1,c,.12);
    }else{
      /* rang padha nahi ja sakta: photo ko hi lamba karke naram mask */
      var t=document.createElement("canvas"),tg=t.getContext("2d");t.width=w;t.height=h;
      tg.drawImage(im,x-s*1.5,0,s*3,h);
      tg.globalCompositeOperation="destination-in";
      var keep=g;g=tg;light(x,y,s*1.7,y*1.15,[0,0,0,1],1);g=keep;
      g.globalAlpha=.24;g.drawImage(t,0,0);g.globalAlpha=1;
    }
    g.globalCompositeOperation="source-over";
  });
}
function sched(){if(!raf)raf=requestAnimationFrame(draw)}
new MutationObserver(sched).observe(hdr,{childList:true,subtree:true,attributes:true,attributeFilter:["src","style"]});
hdr.addEventListener("load",sched,true);
hdr.addEventListener("scroll",sched,{capture:true,passive:true});
if(window.ResizeObserver){var ro=new ResizeObserver(sched);ro.observe(hdr);ro.observe(box);
  new MutationObserver(function(){var r=document.getElementById("pinnedRow");if(r)ro.observe(r)}).observe(hdr,{childList:true})}
sched();
})();
