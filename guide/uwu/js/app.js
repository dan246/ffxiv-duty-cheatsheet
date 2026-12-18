import {renderPage,navigation,roles,setPhase} from './content.js';
import {MechanismPlayer,PlaybackCoordinator} from './player.js';

// 這一頁是哪個階段寫在 <html data-phase>；資料檔照階段載入。
const phase=['ifrit','titan'].includes(document.documentElement.dataset.phase)?document.documentElement.dataset.phase:'garuda';
const data=await import(`../data/${phase}.js`);const {CLIPS}=data;
const {SCENES}=await import(phase==='garuda'?'../data/scenes.js':`../data/${phase}-scenes.js`);
setPhase(phase,data);
// Static content stays readable even if this module or its dependencies fail to load.
document.querySelector('#guide-content').innerHTML=renderPage();
document.querySelector('.toc nav').innerHTML=navigation();
const toc=document.querySelector('.toc');const narrow=matchMedia('(max-width:900px)');
function adaptNavigation(){toc.open=!narrow.matches;}
adaptNavigation();narrow.addEventListener('change',adaptNavigation);
toc.querySelector('summary').addEventListener('click',e=>{if(!narrow.matches)e.preventDefault();});
toc.addEventListener('click',e=>{if(e.target.closest('a')&&narrow.matches)toc.open=false;});
const coordinator=new PlaybackCoordinator();
for(const clip of CLIPS){const host=document.querySelector(`[data-clip="${clip[0]}"]`);try{coordinator.add(new MechanismPlayer(host,clip,SCENES[clip[1]],coordinator));}catch{host.querySelector('.interactive-player')?.remove();host.querySelector('.fallback').hidden=false;host.querySelector('.fallback-note').textContent='互動動畫無法載入，已改用預錄動畫。重新整理可再試一次。';}}
const picker=document.querySelector('#role-select');let role='';
try{const saved=localStorage.getItem('uwu-role');if(roles.includes(saved))role=saved;}catch{/* Private browsing can deny storage; selection still works in this tab. */}
function applyRole(value){
 role=value;picker.value=role;
 document.querySelector('#role-hint').textContent=role?'黃圈是你；你的重點已排在前面。':'選擇職能，標出你的站位與重點。';
 for(const item of document.querySelectorAll('[data-roles]')){const relevant=!!role&&(item.dataset.roles==='*'||item.dataset.roles.split(' ').includes(role));item.classList.toggle('is-relevant',relevant);item.classList.toggle('is-muted',!!role&&!relevant);}
 const priority=item=>!role?0:item.dataset.roles.split(' ').includes(role)?2:item.dataset.roles==='*'?1:0;
 for(const list of document.querySelectorAll('.instructions')){const items=[...list.children].sort((a,b)=>priority(b)-priority(a)||Number(a.dataset.order)-Number(b.dataset.order));list.append(...items);}
 for(const p of coordinator.players)try{p.setRole(role);}catch{p.fallback();}
}
applyRole(role);document.querySelector('.role-picker').hidden=false;
picker.addEventListener('change',()=>{applyRole(picker.value);try{localStorage.setItem('uwu-role',role);}catch{document.querySelector('#role-hint').textContent='已標出你的重點；此瀏覽器無法儲存選擇。';}});
new ResizeObserver(()=>{for(const p of coordinator.players)if(!p.failed)try{p.render();}catch{p.fallback();}}).observe(document.querySelector('main'));
const sectionObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('.toc a[aria-current]').forEach(a=>a.removeAttribute('aria-current'));document.querySelector(`.toc a[href="#${e.target.id}"]`)?.setAttribute('aria-current','location');}},{rootMargin:'-15% 0px -65% 0px'});
document.querySelectorAll('.mechanism').forEach(el=>sectionObserver.observe(el));
const copy=document.querySelector('#copy-macro');if(copy){copy.hidden=false;
copy.addEventListener('click',async()=>{const text=document.querySelector('#macro-text').textContent;const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText(text);status.textContent='已複製巨集。';}catch{const selection=getSelection(),range=document.createRange();range.selectNodeContents(document.querySelector('#macro-text'));selection.removeAllRanges();selection.addRange(range);status.textContent='無法自動複製，已選取巨集，請使用系統的複製功能。';}});}
const load=document.querySelector('#load-video');if(load){load.hidden=false;
load.addEventListener('click',()=>{const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/Sb6NfNCUWtM';iframe.title='みんとっと：風神階段原版影片';iframe.loading='lazy';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';iframe.allowFullscreen=true;load.replaceWith(iframe);});}
// An initial fragment must be reapplied after static content is refreshed.
if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
