'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const work={
 labbra:{label:'Labbra',detail:'Trucco permanente delle labbra',alts:['Rosso profondo dal contorno definito','Rosa intenso con finitura lucida','Rosa malva in luce naturale','Rosa luminoso, vista di tre quarti','Labbra rosso rubino','Rosa tenue dal profilo naturale','Rosso vivo, dettaglio del contorno','Rosa naturale, vista frontale','Rosa lucido, vista frontale','Rosa caldo con arco di Cupido definito','Rosa cipria','Dettaglio della forma delle labbra','Labbra dai toni caldi','Rosa delicato, vista di tre quarti','Rosa freddo','Rosa chiaro naturale']},
 sopracciglia:{label:'Sopracciglia',detail:'Dermopigmentazione delle sopracciglia',alts:['Dettaglio dell’arco e della coda','Sfumatura del sopracciglio','Arco definito, occhio chiuso','Pettinatura del sopracciglio con scovolino nero','Dettaglio della sfumatura e dei peli','Dettaglio del sopracciglio con scovolino rosa','Definizione dell’arco, vista ravvicinata']},
 ciglia:{label:'Ciglia',detail:'Laminazione delle ciglia',alts:['Curvatura delle ciglia su occhio azzurro','Ciglia sollevate su occhio nocciola','Laminazione su occhio verde','Laminazione e curvatura delle punte','Ciglia a ventaglio su occhio azzurro']}
};
const study=[
 [[1,'Colori e correzioni',2025,'EliteDerma Academy','Certificato di partecipazione · Milano'],
 [3,'Trucco permanente',2023,'EliteDerma Academy','Sopracciglia, labbra ed eyeliner · Milano'],
 [2,'Microblading e microshading',2022,'EliteDerma Academy','Tecniche base E-Blade'],
 [4,'Uso del dermografo',2022,'EliteDerma Academy','Formazione per la dermopigmentazione · 18 ore']],
 [[5,'Tecnici estetisti',2017,'Università degli Studi di Ferrara','Corso di formazione · 30 crediti'],
 [8,'Tecnico dei trattamenti estetici',2016,'Regione Lombardia','Diploma professionale · IV livello EQF'],
 [7,'Specializzazione in estetica',2013,'Regione Lombardia · Fondazione Luigi Clerici','Attestato di competenze con valore di specializzazione'],
 [6,'Estetista',2012,'Regione Lombardia · CIAS','Qualifica di secondo livello per le cure estetiche']]
].map(list=>list.map(([id,title,year,issuer,detail])=>({src:'formazione-'+id+'.webp',alt:title+' · '+issuer+', '+year,title,year,issuer,detail})));
const menu=$('#menu'),toggle=$('.toggle');
function nav(open){
 menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Chiudi menu':'Apri menu');
}
toggle.onclick=()=>nav(!menu.classList.contains('open'));
document.addEventListener('click',event=>{if(!toggle.contains(event.target)) nav(false)});
const navItems=all('nav a');
function active(){
 let target='profilo';
 for(const item of navItems) if($(item.hash).getBoundingClientRect().top<=window.innerHeight*.38)target=item.hash.slice(1);
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)target='contatti';
 for(const item of navItems)if(item.hash==='#'+target)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current');
}
window.addEventListener('scroll',active,{passive:true});active();
const rail=$('#rail'),counter=$('#counter');
const requestedIndex=new URLSearchParams(location.search).get('indice');
const numbered=Object.hasOwn(work,requestedIndex);
if(numbered){
 $('#lavori').classList.add('numbered');
 $('.slider').removeAttribute('aria-roledescription');
}
let pics=[],certs=[],curCert=0;
function metrics(){
 const el=rail.firstElementChild,step=el.offsetWidth+parseFloat(getComputedStyle(rail).gap);
 const at=Math.round(rail.scrollLeft/step),n=Math.min(pics.length,Math.round((rail.clientWidth+12)/step));
 return {at,step,n,max:pics.length-n};
}
function track(){
 if(numbered)return;
 const {at,n}=metrics(),end=Math.min(pics.length,at+n);
 counter.textContent=(n===1?String(at+1):(at+1)+'–'+end)+' / '+pics.length;
 $('.track div').style.width=(100*end/pics.length)+'%';
}
const behavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function roll(direction){
 const {at,step,n,max}=metrics();
 const start=direction>0?(at>=max?0:Math.min(at+n,max)):(at===0?max:Math.max(at-n,0));
 rail.scrollTo({left:step*start,behavior:behavior()});
}
function showGallery(group){
 const cat=work[group];$('#treatment').textContent=cat.detail;
 if(numbered){
  const url=new URL(location.href);
  url.searchParams.set('indice',group);
  history.replaceState(null,'',url);
 }
 for(const el of all('#filters button'))el.setAttribute('aria-pressed',String(el.dataset.group===group));
 pics=cat.alts.map((alt,i)=>({src:group+'-'+(i+1)+'.webp',label:cat.label,title:cat.detail,alt:cat.label+' · '+alt,detail:alt}));
 rail.replaceChildren(...pics.map((photo,i)=>{
 const b=document.createElement('button');b.className='work';b.setAttribute('aria-label','Ingrandisci foto '+(i+1)+'. '+photo.alt);
 b.innerHTML='<img loading="lazy" decoding="async" alt="'+photo.alt+'" width="656" height="613" src="'+photo.src.replace('.webp','-anteprima.webp')+'"><span>'+icon('expand')+'</span>';
 if(numbered){
  photo.code=cat.label[0]+String(i+1).padStart(2,'0');
  b.setAttribute('aria-label','Ingrandisci '+photo.code+'. '+photo.alt);
  const code=document.createElement('strong');
  code.textContent=photo.code;b.append(code);
 }
 b.onclick=()=>view(pics,i,false);return b;
 }));
 rail.scrollLeft=0;track()
}
for(const button of all('#filters button'))button.onclick=()=>showGallery(button.dataset.group);
$('#prev').onclick=()=>roll(-1);$('#after').onclick=()=>roll(1);
rail.addEventListener('scroll',track,{passive:true});
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=[...rail.children].indexOf(e.target);rail.children[(n+(e.key==='ArrowRight'?1:-1)+pics.length)%pics.length].focus({preventScroll:true});rail.children[(n+(e.key==='ArrowRight'?1:-1)+pics.length)%pics.length].scrollIntoView({block:'nearest',inline:'nearest',behavior:behavior()})}});
showGallery(numbered?requestedIndex:'labbra');
function selectCert(i){
 curCert=i;const doc=certs[i];$('#certImg').src=doc.src;$('#certImg').alt=doc.alt;$('#openCert').setAttribute('aria-label','Ingrandisci attestato. '+doc.alt);
 all('.record').forEach((el,k)=>{el.setAttribute('aria-pressed',String(k===i));el.lastElementChild.firstElementChild.setAttribute('href',k===i?'#zoom':'#next')})
}
function showHistory(group){
 certs=study[group];
 for(const el of all('#study button'))el.setAttribute('aria-pressed',String(+el.dataset.study===group));
 $('#history').replaceChildren(...certs.map((doc,i)=>{
 const b=document.createElement('button');b.className='record';
 b.innerHTML='<time>'+doc.year+'</time><span><strong>'+doc.title+'</strong><small>'+doc.issuer+'</small></span>'+icon('next');
 b.onclick=()=>{const was=curCert===i;selectCert(i);if(was||matchMedia('(max-width:760px)').matches)view(certs,i,true)};
 return b;
 }));selectCert(0)
}
for(const btn of all('#study button'))btn.onclick=()=>showHistory(+btn.dataset.study);
showHistory(0);$('#openCert').onclick=()=>view(certs,curCert,true);
const dialog=$('#viewer'),big=$('#display'),stage=$('#stage'),privacy=$('#policy');
let show=[],idx=0,isDoc=false,touch=null,trigger=null;
function magnified(yes,x=.5,y=.5){
 dialog.classList.toggle('enlarged',yes);
 $('#magnify use').setAttribute('href',yes?'#reduce':'#zoom');$('#magnify').setAttribute('aria-label',yes?'Riduci':'Ingrandisci');
 stage.scrollLeft=yes?x*stage.scrollWidth-stage.clientWidth*.5:0;stage.scrollTop=yes?y*stage.scrollHeight-stage.clientHeight*.5:0
}
function showImage(){
 const data=show[idx];magnified(false);big.src=data.src;big.alt=data.alt;
 $('#what').textContent=(isDoc?'Formazione':data.label)+' · '+(data.code||idx+1)+' / '+show.length;
 $('#caption').textContent=data.title+(isDoc?' · '+data.year:'');
 $('#note').textContent=isDoc?data.issuer+' · '+data.detail:data.detail;
 if(isDoc){if(idx!==curCert)selectCert(idx)}
 else if(!numbered){const {at,n,step,max}=metrics();if(idx<at||idx>=at+n)rail.scrollLeft=Math.min(idx,max)*step}
}
function view(list,i,docs){
 trigger=document.activeElement;show=list;idx=i;isDoc=docs;dialog.showModal();showImage();$('#exit').focus({preventScroll:true})
}
dialog.addEventListener('close',()=>{magnified(false);trigger?.focus({preventScroll:true})});
function change(dir){idx=(idx+dir+show.length)%show.length;showImage()}
$('#goBack').onclick=()=>change(-1);$('#goNext').onclick=()=>change(1);
$('#magnify').onclick=()=>magnified(!dialog.classList.contains('enlarged'));
big.onclick=e=>{const box=big.getBoundingClientRect();magnified(!dialog.classList.contains('enlarged'),(e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height)};
$('#exit').onclick=()=>dialog.close();
stage.addEventListener('click',e=>{if(e.target===stage)dialog.close()});
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{if(!touch||dialog.classList.contains('enlarged'))return;
 const end=e.changedTouches[0];const dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;touch=null;
 if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))change(dx<0?1:-1)
},{passive:true});
$('#privacy').onclick=()=>privacy.showModal();$('#closePolicy').onclick=()=>privacy.close();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.classList.contains('open')){nav(false);toggle.focus()}
 if(dialog.open&&!dialog.classList.contains('enlarged')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
});
window.addEventListener('resize',()=>{active();track();if(innerWidth>760)nav(false)})

