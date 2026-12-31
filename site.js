(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement,bar=$('#bar');
const read=k=>{try{return sessionStorage.getItem(k)}catch{}},save=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}};
const reduced=()=>root.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(m){
 root.dataset.motion=m;
 all('[data-fx]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.fx===m)));
}
motion(read('fx')||'aurora');
all('[data-fx]').forEach(el=>el.onclick=()=>{
 const mode=el.dataset.fx;save('fx',mode);motion(mode);$('.effects').open=false;
 if(!reduced()&&scrollY<innerHeight){
  $('.hero h1').getAnimations().forEach(a=>a.currentTime=0);
  $('.hero img').getAnimations().forEach(a=>a.currentTime=0);
 }
});
function menu(on){bar.classList.toggle('expanded',on);$('.burger').setAttribute('aria-expanded',String(on))}
$('.burger').onclick=()=>menu(!bar.classList.contains('expanded'));
bar.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);if($('.effects'))$('.effects').open=false}});
if(!$('.hero')){
 all('.back').forEach(a=>a.onclick=e=>{if(read('from')===location.href&&history.length>1){e.preventDefault();history.back()}});
 return
}
const sections=all('main>section,footer'),layers=all('[data-layer]'),services=all('.service');
function update(){
 bar.classList.toggle('stuck',scrollY>60);
 const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.42).pop();
 const id=({questions:'top',practice:'solutions'})[current?.id]||current?.id;
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
}
update();addEventListener('scroll',update,{passive:true});
const watch=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}));all('.diagnosis,.route').forEach(s=>watch.observe(s));
const replace=id=>history.replaceState(null,'','#'+id);
function choose(i){
 layers.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 all('.answer').forEach((el,k)=>el.hidden=i!==k);
}
choose(0);layers.forEach((el,i)=>el.onclick=()=>{choose(i);replace(el.id)});
function sample(i){
 all('.sample').forEach((el,k)=>el.hidden=i!==k);
 all('.switch button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 $('.plan').hidden=!!i;$('.comparison').hidden=!i
}
sample(0);all('.switch button').forEach((el,i)=>el.onclick=()=>sample(i));
function animateOpen(el){
 if(reduced())return;
 const height=el.offsetHeight;
 el.animate([{height:'0px',overflow:'hidden',opacity:0},{height:height+'px',overflow:'hidden',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})
}
function openService(item,on,follow){
 const summary=item.querySelector('summary'),y=summary.getBoundingClientRect().top;
 services.forEach(d=>{if(d!==item)d.open=false});
 item.open=on;
 if(follow){item.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'})}
 else{
  const top=summary.getBoundingClientRect().top;
  const desired=Math.max(86,Math.min(y,innerHeight*.35));
  if(Math.abs(top-desired)>3)scrollBy({top:top-desired,behavior:'instant'});
 }
 if(on)animateOpen(item.querySelector('.panel'))
}
services.forEach(item=>{
 const sum=item.querySelector('summary');
 sum.onclick=e=>{e.preventDefault();openService(item,!item.open,false);replace(item.open?item.id:'solutions')};
 item.querySelector('.close').onclick=()=>{openService(item,false,false);sum.focus({preventScroll:true});replace('solutions')}
});
all('.q,.case').forEach(el=>el.addEventListener('toggle',()=>{if(el.open&&!reduced())el.querySelectorAll('p').forEach(p=>p.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:240}))}));
function go(id){
 const item=document.getElementById(id);if(!item)return;
 if(item.matches('.service'))openService(item,true,true);
 else{
  if(item.matches('[data-layer]'))choose(layers.indexOf(item));
  (item.matches('[data-layer]')?$('#method'):item).scrollIntoView({block:'start'});
 }
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const id=a.hash.slice(1);replace(id);go(id)});
const opened=history.state?.insight;
if(opened){
 choose(opened.layer);
 if(opened.service){
  const target=document.getElementById(opened.service);
  if(target){target.open=true;const c=target.querySelector('.case');if(c)c.open=opened.caseOpen}
 }
 if(opened.more){all('[data-more]').forEach(a=>a.hidden=false);if($('.more'))$('.more').hidden=true}
 requestAnimationFrame(()=>$('#insights').scrollIntoView({behavior:'instant'}))
}else if(location.hash)requestAnimationFrame(()=>go(location.hash.slice(1)));
addEventListener('hashchange',()=>go(location.hash.slice(1)));
const more=$('.more');if(more){all('[data-more]').forEach(a=>a.hidden=true);more.onclick=()=>{all('[data-more]').forEach(a=>a.hidden=false);more.hidden=true}}
all('.post').forEach(a=>a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey)return;
 save('from',a.href);
 history.replaceState({insight:{layer:layers.findIndex(el=>el.getAttribute('aria-pressed')==='true'),service:$('.service[open]')?.id,caseOpen:!!$('.service[open] .case[open]'),more:more?.hidden}},'','#insights')
}));
})();
