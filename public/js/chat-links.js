(()=>{
const btn=document.getElementById("btnChatLinks"),app=document.getElementById("appShell");
if(!btn||!app)return;
const chain=btn.innerHTML,arrow='<svg viewBox="0 0 24 24" class="cl-go"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
function close(){const wrap=document.querySelector(".cl-wrap");if(!wrap)return;wrap.classList.remove("show");setTimeout(()=>wrap.remove(),180)}
btn.addEventListener("click",()=>{
  if(document.querySelector(".cl-wrap.show"))return close();
  document.querySelector(".cl-wrap")?.remove();
  const peer=window.__nyPeer?.(),kit=window.__nyLinks;
  if(!peer||!kit)return;
  const list=Object.entries(peer.links||{}).filter(([key,value])=>kit.map[key]&&kit.url(key,value));
  const wrap=el("div","cl-wrap"),pop=el("div","cl-pop"),head=el("div","cl-head");
  head.innerHTML=chain;head.append(el("span",null,"Links"));
  if(list.length)head.append(el("small",null,list.length));
  pop.append(head);
  if(!list.length)pop.append(el("div","cl-empty","No links added yet"));
  for(const [key,value] of list){
    const [name,color,svg]=kit.map[key],row=el("a","cl-row"),icon=el("span","cl-ico");
    row.href=kit.url(key,value);row.target="_blank";row.rel="noopener noreferrer";
    const pics={github:"IMG_20261225_143322.png",youtube:"IMG_20261225_143247.png",discord:"Discord.jpg",instagram:"Instagram.png",x:"x.png"};
    if(pics[key]){icon.style.background="none";icon.innerHTML='<img src="/socialmedia/'+pics[key]+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px;display:block">'}
    else{icon.style.background=color;icon.innerHTML='<svg viewBox="0 0 24 24">'+svg+"</svg>"}
    row.append(icon,el("span","cl-name",name));row.insertAdjacentHTML("beforeend",arrow);
    row.addEventListener("click",close);
    pop.append(row);
  }
  wrap.append(pop);
  wrap.addEventListener("click",e=>{if(e.target===wrap)close()});
  app.append(wrap);
  const at=btn.getBoundingClientRect(),box=app.getBoundingClientRect(),edge=btn.parentElement.getBoundingClientRect().right;
  pop.style.top=at.bottom-box.top+8+"px";
  pop.style.right=box.right-edge+"px";
  requestAnimationFrame(()=>requestAnimationFrame(()=>wrap.classList.add("show")));
});
document.getElementById("btnChatBack")?.addEventListener("click",()=>document.querySelector(".cl-wrap")?.remove());
})();
