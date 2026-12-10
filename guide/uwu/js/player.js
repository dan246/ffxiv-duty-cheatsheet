import {createRenderer} from './renderer.js';
import {escapeHTML} from './content.js';

// Time points are derived from source actor tracks, stack changes and attack events.
export function keyTimes(sc,start,end){
 const times=new Set([start,end]);
 const visit=v=>{if(Array.isArray(v)){if(v.length&&typeof v[0]==='number'&&Array.isArray(v[1])===false)times.add(v[0]);else v.forEach(visit);}};
 Object.values(sc.actors).filter(v=>Array.isArray(v[0])).forEach(visit);
 Object.values(sc.stacks||{}).forEach(visit);visit(sc.counter||[]);
 for(const s of [...sc.shapes||[],...sc.adds||[]])for(const k of ['t0','t1','hit','lock'])if(typeof s[k]==='number')times.add(s[k]);
 return [...times].filter(t=>t>=start&&t<=end).sort((a,b)=>a-b);
}
export class MechanismPlayer{
 constructor(host,clip,scene,coordinator){
  this.host=host;this.clip=clip;this.scene=scene;this.coordinator=coordinator;
  this.start=clip[2];this.end=clip[3];this.time=this.start;this.speed=1;this.role='';this.playing=false;this.userPaused=false;this.visible=false;this.failed=false;this.keys=keyTimes(scene,this.start,this.end);
  const ui=document.createElement('div');ui.className='interactive-player';
  ui.innerHTML=`<div class="player-heading"><span class="battle-clock"></span><span class="battle-counter"></span><span class="identity">八人站位</span></div><canvas width="640" height="630" role="img" aria-label="${escapeHTML(clip[4])}俯視站位圖；上北下南，白點為實際站位"></canvas><div class="player-controls"><div class="timeline"><input type="range" min="${this.start}" max="${this.end}" step="0.01" value="${this.start}" aria-label="${escapeHTML(clip[4])}時間軸"><output></output></div><div class="transport"><button type="button" class="play" aria-label="播放${escapeHTML(clip[4])}">播放</button><button type="button" class="replay">重播</button><button type="button" class="previous" aria-label="${escapeHTML(clip[4])}上一步">上一步</button><button type="button" class="next" aria-label="${escapeHTML(clip[4])}下一步">下一步</button><label>速度 <select aria-label="${escapeHTML(clip[4])}播放速度"><option value="0.5">0.5×</option><option value="1" selected>1×</option></select></label></div></div><ul class="clip-caption">${clip[5].map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ul>`;
  const canvas=ui.querySelector('canvas');this.renderer=createRenderer(canvas);
  host.append(ui);this.ui=ui;
  this.range=ui.querySelector('input');this.output=ui.querySelector('output');this.playButton=ui.querySelector('.play');
  this.render();
  host.querySelector('.fallback').hidden=true;host.querySelector('.fallback-note').hidden=true;
  this.playButton.addEventListener('click',()=>{if(this.playing){this.userPaused=true;this.pause();}else{this.userPaused=false;this.coordinator.play(this);}});
  ui.querySelector('.replay').addEventListener('click',()=>{this.time=this.start;this.userPaused=false;this.coordinator.play(this);});
  const seek=()=>{this.userPaused=true;this.pause();this.time=Number(this.range.value);this.render();};
  this.range.addEventListener('input',seek);
  this.range.addEventListener('pointerdown',()=>{this.userPaused=true;this.pause();});
  for(const [selector,direction] of [['.previous',-1],['.next',1]])ui.querySelector(selector).addEventListener('click',()=>{this.userPaused=true;this.pause();const points=direction<0?[...this.keys].reverse():this.keys;this.time=points.find(t=>direction<0?t<this.time-.001:t>this.time+.001)??(direction<0?this.start:this.end);this.render();});
  ui.querySelector('select').addEventListener('change',e=>{this.speed=Number(e.target.value);});
 }
 render(){
  this.renderer.draw(this.scene,this.time,this.role);
  this.range.value=this.time;
  this.output.textContent=`${(this.time-this.start).toFixed(1)} / ${(this.end-this.start).toFixed(1)} 秒`;
  this.range.setAttribute('aria-valuetext',this.output.textContent);
  const battle=this.scene.base+this.time;
  this.ui.querySelector('.battle-clock').textContent=`戰鬥約 ${Math.floor(battle/60)}:${String(Math.floor(battle%60)).padStart(2,'0')}`;
  const counter=this.ui.querySelector('.battle-counter');
  let count=0;for(const [time,value] of this.scene.counter||[])if(this.time>=time)count=value;
  counter.hidden=!this.scene.counter;
  counter.textContent=`以太供給 ${count} / 4${this.scene.awake!=null&&this.time>=this.scene.awake?' · 覺醒':''}`;
  this.ui.querySelector('.identity').textContent=this.role?`${this.role} 是你 · 黃圈`:'八人站位';
  this.ui.querySelector('.previous').disabled=this.time<=this.start;
  this.ui.querySelector('.next').disabled=this.time>=this.end;
 }
 setRole(role){this.role=role;this.render();}
 play(){if(this.failed)return;if(this.time>=this.end)this.time=this.start;this.playing=true;this.last=0;this.playButton.textContent='暫停';this.playButton.setAttribute('aria-label','暫停'+this.clip[4]);this.host.dataset.playing='true';this.frame=requestAnimationFrame(t=>this.tick(t));}
 pause(){this.playing=false;cancelAnimationFrame(this.frame);this.playButton.textContent='播放';this.playButton.setAttribute('aria-label','播放'+this.clip[4]);this.host.dataset.playing='false';}
 tick(stamp){if(!this.playing)return;try{if(this.last)this.time=Math.min(this.end,this.time+Math.min((stamp-this.last)/1000,.1)*this.speed);this.last=stamp;this.render();if(this.time>=this.end){this.pause();return;}this.frame=requestAnimationFrame(t=>this.tick(t));}catch{this.fallback();}}
 fallback(){this.pause();this.failed=true;this.ui.hidden=true;this.host.querySelector('.fallback').hidden=false;const note=this.host.querySelector('.fallback-note');note.hidden=false;note.textContent='互動動畫無法載入，已改用預錄動畫。重新整理可再試一次。';}
}
export class PlaybackCoordinator{
 constructor(){this.players=[];this.current=null;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.observer=new IntersectionObserver(entries=>{for(const entry of entries){const p=this.players.find(p=>p.host===entry.target);if(!p)continue;p.visible=entry.isIntersecting&&entry.intersectionRatio>=.35;if(!p.visible&&p.playing)p.pause();}this.choose();},{threshold:[0,.35,.6,1]});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.players.forEach(p=>p.pause());else this.choose();});
 }
 add(p){this.players.push(p);this.observer.observe(p.host);}
 play(p){this.players.forEach(other=>other.pause());this.current=p;p.play();}
 choose(){if(document.hidden||this.reduced)return;if(this.current?.playing&&this.current.visible)return;const p=this.players.find(p=>p.visible&&!p.userPaused&&!p.failed&&p.time<p.end);if(p)this.play(p);}
}
