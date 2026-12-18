// 移植自素材 render.html；原始座標不變，僅調整文字與職能顯示。
export function createRenderer(cv){

const W=640,H=900,CX=320,CY=406,S=14.2,FONT='"PingFang TC","Heiti TC",sans-serif';
const g=cv.getContext('2d');
if(!g) throw new Error('Canvas unavailable');
let selected='', R=17;

const P=(x,y)=>[CX+x*S,CY+y*S];
const MARK=[["A",0,-6.5,"#ff6b6b"],["B",6.5,0,"#ffd166"],["C",0,6.5,"#60a5fa"],["D",-6.5,0,"#c084fc"],["1",0,0,"#ff6b6b"],["2",0,-18,"#ffd166"],["3",12.7,-12.7,"#60a5fa"],["4",12.7,12.7,"#c084fc"]];
const ROLE={MT:"#245b9e",ST:"#245b9e",H1:"#23734b",H2:"#23734b",D1:"#aa3847",D2:"#aa3847",D3:"#aa3847",D4:"#aa3847"};
const OFF={MT:[0,-2],ST:[-2,-.7],H1:[2,-.7],H2:[2,1.3],D1:[-2,1.3],D2:[0,0],D3:[-1.05,2.9],D4:[1.05,2.9]};
const at=(r,cx,cy)=>[cx+OFF[r][0],cy+OFF[r][1]];
const bossVis=(sc,t)=>!!sc.boss&&(sc.bossT1==null||t<=sc.bossT1)&&!(sc.bossGone||[]).some(([a,b])=>t>=a&&t<b);
function tr(track,t){ if(typeof track[0]==='number')return track; let a=track[0]; if(t<=a[0])return [a[1],a[2]];
  for(const q of track){ if(q[0]>=t){const f=q[0]===a[0]?1:(t-a[0])/(q[0]-a[0]);return [a[1]+(q[1]-a[1])*f,a[2]+(q[2]-a[2])*f];} a=q;} return [a[1],a[2]];}
function step(list,t){let v=list[0][1];for(const [tt,n] of list){if(t>=tt)v=n;}return t<list[0][0]?null:v;}
function ent(sc,name,t){ if(sc.actors[name])return tr(sc.actors[name],t); if(name==='boss')return tr(sc.boss,t); const a=(sc.adds||[]).find(a=>a.n===name); return a?tr(a.p,t):[0,0]; }
function pos(sc,v,t){return typeof v==='string'?ent(sc,v,t):v;}
function arrow(x1,y1,x2,y2,col,w=3){const a=Math.atan2(y2-y1,x2-x1),L=11;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2-Math.cos(a)*6,y2-Math.sin(a)*6);g.stroke();g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-L*Math.cos(a-.45),y2-L*Math.sin(a-.45));g.lineTo(x2-L*Math.cos(a+.45),y2-L*Math.sin(a+.45));g.fill();}
function txt(s,x,y,size,col,align='center',bold=true,stroke){g.font=(bold?'bold ':'')+size+'px '+FONT;g.textAlign=align;g.textBaseline='middle';if(stroke){g.lineWidth=4;g.strokeStyle=stroke;g.strokeText(s,x,y);}g.fillStyle=col;g.fillText(s,x,y);}
// 場地縮小（泰坦）：sc.arenaR=[[t,半徑],...]，外圈塗黑表示已經崩落。
function ring(sc,t){if(!sc.arenaR)return;const r=step(sc.arenaR,t);if(!r||r>=20)return;g.save();g.beginPath();g.arc(CX,CY,20*S,0,Math.PI*2);g.closePath();g.moveTo(CX+r*S,CY);g.arc(CX,CY,r*S,0,Math.PI*2,true);g.closePath();g.fillStyle='rgba(6,9,14,.8)';g.fill('evenodd');g.beginPath();g.arc(CX,CY,r*S,0,7);g.strokeStyle='#f87171';g.lineWidth=2;g.setLineDash([6,4]);g.stroke();g.restore();}
function arena(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);
 g.beginPath();g.arc(CX,CY,20*S,0,7);g.fillStyle='#202e37';g.fill();g.lineWidth=2;g.strokeStyle='#81929c';g.stroke();
 g.strokeStyle='#35434c';g.lineWidth=1;g.setLineDash([3,7]);g.beginPath();g.moveTo(CX-20*S,CY);g.lineTo(CX+20*S,CY);g.moveTo(CX,CY-20*S);g.lineTo(CX,CY+20*S);g.stroke();g.setLineDash([]);
 txt('北',CX,CY-20*S-12,18,'#d2dde3');txt('南',CX,CY+20*S+15,18,'#d2dde3');txt('西',17,CY,18,'#d2dde3');txt('東',623,CY,18,'#d2dde3');
 for(const [n,x,y,c] of MARK){const [px,py]=P(x,y);g.strokeStyle=c;g.fillStyle='#202e37';g.lineWidth=1;g.globalAlpha=.75;g.beginPath();if(/\d/.test(n))g.rect(px-10,py-10,20,20);else g.arc(px,py,11,0,7);g.fill();g.stroke();txt(n,px,py,14,c);g.globalAlpha=1;}
}
// Only the labels move; the small anchor and leader retain the original actor position.
function actorLayout(sc,t){
 const nodes=Object.keys(sc.actors).filter(n=>!(sc.hide&&sc.hide[n]&&t>=sc.hide[n])&&!(sc.gone?.[n]||[]).some(([a,b])=>t>=a&&t<b)).map(n=>{const [x,y]=P(...tr(sc.actors[n],t));const v=sc.stacks?.[n]?step(sc.stacks[n],t):0;return {n,x,y,px:x,py:y,v,top:R+(v?22:0)+(n===selected?22:0)};});
 if(sc.noPush)return nodes;
 const boss=bossVis(sc,t)?P(...tr(sc.boss,t)):null;
 for(let k=0;k<200;k++){
  let changed=false;
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const a=nodes[i],b=nodes[j],dx=b.px-a.px,dy=(b.py-b.top/2)-(a.py-a.top/2);
   const ox=2*R+6-Math.abs(dx),oy=R+4+(a.top+b.top)/2-Math.abs(dy);
   if(ox>0&&oy>0){changed=true;if(ox<oy){const push=(ox+.1)/2*(dx>=0?1:-1);a.px-=push;b.px+=push;}else{const push=(oy+.1)/2*(dy>=0?1:-1);a.py-=push;b.py+=push;}}
  }
  if(boss)for(const a of nodes){const dx=a.px-boss[0],dy=a.py+(R-a.top)/2-boss[1];const ox=R+31-Math.abs(dx),oy=31+(R+a.top)/2-Math.abs(dy);if(ox>0&&oy>0){changed=true;if(ox<oy)a.px+=(dx>=0?1:-1)*(ox+.1);else a.py+=(dy>=0?1:-1)*(oy+.1);}}
  for(const a of nodes){a.px=Math.max(R+8,Math.min(W-R-8,a.px));a.py=Math.max(99+a.top,Math.min(724-R,a.py));}
  if(!changed)break;
 }
 return nodes;
}
// 回放裡疊在同一點的人照實疊著畫；旁邊用一個框列出「誰疊在這裡」（含低氣壓層數）。現在貼著、且前或後 0.2 秒也貼著才算疊。
function stackGroups(sc,t,nodes,r){const lim=r*1.3/S,near=(a,b,tt)=>{const p=tr(sc.actors[a],tt),q=tr(sc.actors[b],tt);return Math.hypot(p[0]-q[0],p[1]-q[1])<lim;};
 const par=nodes.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i].n,b=nodes[j].n;if(near(a,b,t)&&(near(a,b,t-.2)||near(a,b,t+.2)))par[f(i)]=f(j);}
 const gs={};nodes.forEach((n,i)=>(gs[f(i)]??=[]).push(n));return Object.values(gs).filter(a=>a.length>1);}
function stackHint(sc,t,nodes,groups,r,sel){const ORD=['MT','ST','H1','H2','D1','D2','D3','D4'],fs=r>=20?17:r>=16?14:12,ch=fs+8,gap=4,placed=[];
 const boss=bossVis(sc,t)?P(...tr(sc.boss,t)):null;
 for(const gr of groups){gr.sort((a,b)=>ORD.indexOf(a.n)-ORD.indexOf(b.n));const ids=new Set(gr.map(a=>a.n));
  const cx=gr.reduce((s,a)=>s+a.px,0)/gr.length,cy=gr.reduce((s,a)=>s+a.py,0)/gr.length,rad=Math.max(...gr.map(a=>Math.hypot(a.px-cx,a.py-cy)))+r+5;
  const title=gr.length+' 人疊在這裡';g.font='bold '+fs+'px '+FONT;const tw=g.measureText(title).width,cw=fs*2.2+(gr.some(a=>a.v)?fs*.95:0),per=Math.min(gr.length,4),rows=Math.ceil(gr.length/4);
  const bw=Math.max(tw,per*(cw+gap)-gap)+16,bh=fs+12+rows*(ch+gap)+4;let best=null;
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0],[.71,.71],[-.71,.71],[.71,-.71],[-.71,-.71]]){const bx=cx+dx*(rad+16+bw/2*Math.abs(dx)),by=cy+dy*(rad+16+bh/2*Math.abs(dy)),l=bx-bw/2,rr=bx+bw/2,tp=by-bh/2,bt=by+bh/2;
   const hit=(x,y,m)=>x>l-m&&x<rr+m&&y>tp-m&&y<bt+m;
   const ok=l>=6&&rr<=W-6&&tp>=106&&bt<=716&&!nodes.some(a=>!ids.has(a.n)&&hit(a.px,a.py,r+2))&&!(boss&&hit(boss[0],boss[1],30))&&!placed.some(q=>l<q.r&&rr>q.l&&tp<q.b&&bt>q.t);
   if(!best||ok){best={bx,by,dx,dy,l,r:rr,t:tp,b:bt};if(ok)break;}}
  const {bx,by,dx,dy,l,t:tp}=best;placed.push(best);
  g.save();g.setLineDash([5,4]);g.strokeStyle='#fde68a';g.lineWidth=2;g.beginPath();g.arc(cx,cy,rad,0,7);g.stroke();g.setLineDash([]);g.lineWidth=1.5;g.beginPath();g.moveTo(cx+dx*rad,cy+dy*rad);g.lineTo(bx,by);g.stroke();
  g.fillStyle='rgba(13,21,31,.94)';g.beginPath();g.roundRect(l,tp,bw,bh,8);g.fill();g.stroke();g.restore();
  txt(title,bx,tp+(fs+12)/2+1,fs,'#fde68a');
  gr.forEach((a,i)=>{const row=Math.floor(i/4),n=Math.min(4,gr.length-row*4),x0=bx-(n*(cw+gap)-gap)/2+(i%4)*(cw+gap),y0=tp+fs+12+row*(ch+gap);
   g.fillStyle=ROLE[a.n];g.beginPath();g.roundRect(x0,y0,cw,ch,5);g.fill();if(sel===a.n){g.strokeStyle='#ffe1a6';g.lineWidth=2.5;g.stroke();}
   const bwid=a.v?fs*.95:0;txt(a.n,x0+(cw-bwid)/2,y0+ch/2+1,fs,'#fff');
   if(a.v){g.fillStyle='#bceff3';g.beginPath();g.roundRect(x0+cw-bwid-3,y0+3,bwid,ch-6,3);g.fill();txt(String(a.v),x0+cw-bwid/2-3,y0+ch/2+1,fs*.85,'#102b36');}});
 }}
function actors(sc,t){
 const nodes=actorLayout(sc,t);
 const groups=sc.noPush?stackGroups(sc,t,nodes,R):[],inG=new Set(groups.flat().map(a=>a.n));
 nodes.sort((a,b)=>(a.n===selected)-(b.n===selected));
 for(const a of nodes){if(Math.hypot(a.px-a.x,a.py-a.y)>1){g.strokeStyle='#edf4f6';g.lineWidth=1.5;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.px,a.py);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(a.x,a.y,2.5,0,7);g.fill();}}
 for(const a of nodes){const {n,px,py,v}=a;g.save();g.globalAlpha=selected&&selected!==n?.78:1;
  if(selected===n){g.strokeStyle='#ffe1a6';g.lineWidth=4;g.beginPath();g.arc(px,py,R+4,0,7);g.stroke();txt('你',px,py-R-(v?32:12),R===23?20:16,'#ffe1a6',undefined,true,'#101923');}
  token(px,py,R,ROLE[n],n,R===23?22:16);g.restore();
  // Shape cue supplements blue / green / red and the role letters.
  if(n[0]==='H'){g.strokeStyle='#b7f5ce';g.lineWidth=2;g.beginPath();g.moveTo(px-5,py+9);g.lineTo(px+5,py+9);g.stroke();}
  if(n==='MT'||n==='ST'){g.strokeStyle='#b8daff';g.lineWidth=2;g.beginPath();g.moveTo(px-7,py+8);g.lineTo(px,py+11);g.lineTo(px+7,py+8);g.stroke();}
  if(v&&!inG.has(n)){g.fillStyle='#bceff3';g.beginPath();g.roundRect(px-8,py-R-21,16,19,4);g.fill();txt(String(v),px,py-R-11,16,'#102b36');}
 }
 stackHint(sc,t,nodes,groups,R,selected);
}
function arenaLabel(sc,t,label,x,y,size,col){
 g.font='bold '+size+'px '+FONT;const w=g.measureText(label).width;
 x=Math.max(12+w/2,Math.min(W-12-w/2,x));
 const boxes=actorLayout(sc,t).map(a=>({l:a.px-R-3,r:a.px+R+3,t:a.py-a.top-3,b:a.py+R+3}));
 if(bossVis(sc,t)){const [bx,by]=P(...tr(sc.boss,t));boxes.push({l:bx-29,r:bx+29,t:by-29,b:by+29});}
 for(const d of [0,-24,24,-48,48,-72,72,-96,96]){const yy=y+d;if(yy-size/2<99||yy+size/2>725)continue;if(!boxes.some(b=>x+w/2>b.l&&x-w/2<b.r&&yy+size/2>b.t&&yy-size/2<b.b)){y=yy;break;}}
 txt(label,x,y,size,col,'center',true,'#101923');
}
function captionLines(text,size,max){g.font='bold '+size+'px '+FONT;const lines=[];let line='';for(const c of text){if(g.measureText(line+c).width>max&&line){lines.push(line);line=c;}else line+=c;}lines.push(line);return lines;}
function shape(sc,s,t){ if(t<s.t0||t>(s.t1??s.hit+.6))return; const hitting=s.hit!=null&&t>=s.hit; const base=s.col||((s.label==='超越界限')?'222,172,245':'255,151,76'); const [x,y]=pos(sc,s.at||[s.x||0,s.y||0],s.lock!=null?Math.min(t,s.lock):t); const [px,py]=P(x,y);
  g.save(); g.fillStyle=`rgba(${hitting?(s.col||'237,83,51'):base},${hitting?(s.soft?.3:.70):(s.soft?.05:.16)})`; g.strokeStyle=hitting?'#ffb08b':`rgba(${base},.9)`; g.lineWidth=hitting?3:1.5;g.setLineDash(hitting?[]:[7,5]);
  if(s.k==='circle'){g.beginPath();g.arc(px,py,s.r*S,0,7);g.fill();g.stroke();}
  else if(s.k==='donut'){g.save();g.beginPath();g.arc(CX,CY,20*S,0,7);g.clip();g.beginPath();g.arc(px,py,s.r2*S,0,Math.PI*2);g.moveTo(px+s.r1*S,py);g.arc(px,py,s.r1*S,0,Math.PI*2,true);g.fill('evenodd');g.beginPath();g.arc(px,py,s.r1*S,0,Math.PI*2);g.stroke();g.restore();}
  else if(s.k==='cone'){let d=s.dir; if(s.to){const [tx,ty]=pos(sc,s.to,s.lock!=null?Math.min(t,s.lock):t);d=Math.atan2(ty-y,tx-x)*180/Math.PI;} const a=d*Math.PI/180,h=s.w*Math.PI/360;g.beginPath();g.moveTo(px,py);g.arc(px,py,s.r*S,a-h,a+h);g.closePath();g.save();g.beginPath();g.arc(CX,CY,20*S,0,7);g.clip();g.beginPath();g.moveTo(px,py);g.arc(px,py,s.r*S,a-h,a+h);g.closePath();g.fill();g.stroke();g.restore();}
  else if(s.k==='strip'){const a=s.dir*Math.PI/180,L=(s.len||40)*S,h=s.hw*S,c=Math.cos(a),n=Math.sin(a);g.save();g.beginPath();g.arc(CX,CY,20*S,0,7);g.clip();g.beginPath();g.moveTo(px-n*h,py+c*h);g.lineTo(px-n*h+c*L,py+c*h+n*L);g.lineTo(px+n*h+c*L,py-c*h+n*L);g.lineTo(px+n*h,py-c*h);g.closePath();g.fill();g.stroke();g.restore();}
  else if(s.k==='dome'){g.setLineDash([]);g.fillStyle='rgba(56,189,248,.12)';g.strokeStyle='#7dd3fc';g.lineWidth=3;g.beginPath();g.arc(px,py,s.r*S,0,7);g.fill();g.stroke();txt('高壓圈',px,py-s.r*S-11,14,'#bae6fd',undefined,true,'#0b1220');}
  g.restore(); if(s.label){arenaLabel(sc,t,s.label,px+(s.lx||0),py+(s.ly||0),s.ls||15,hitting?'#fff':'#fde68a');}}
function token(px,py,r,col,label,size,ring){g.beginPath();g.arc(px,py,r,0,7);g.fillStyle=col;g.fill();g.lineWidth=2;g.strokeStyle=ring||'#fff';g.stroke();txt(label,px,py+1,size,'#fff');}
function draw(sc,t,arrows){ g.save();g.translate(0,-98);arena();ring(sc,t);
  for(const s of sc.shapes||[]) if(s.k&&s.k!=='tether'&&s.k!=='mark'&&s.k!=='text') shape(sc,s,t);
  for(const s of sc.shapes||[]) if(s.k==='tether'&&t>=s.t0&&t<=s.t1){const [a,b]=[pos(sc,s.a,t),pos(sc,s.b,t)],[x1,y1]=P(...a),[x2,y2]=P(...b);g.strokeStyle=s.col||'#4ade80';g.lineWidth=3;g.setLineDash([7,5]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);}
  for(const a of sc.adds||[]) if(t>=a.t0&&t<=a.t1){const [x,y]=tr(a.p,t),[px,py]=P(x,y);if(a.glow){g.strokeStyle=a.glow;g.lineWidth=3;g.beginPath();g.arc(px,py,(a.r||9)+5,0,7);g.stroke();}token(px,py,a.r||9,a.col,a.label||'',a.fs||11,a.ring);if(a.tag){g.font='bold 12px '+FONT;const tw=g.measureText(a.tag).width/2+6;txt(a.tag,Math.max(tw,Math.min(W-tw,px)),py-(a.r||9)-(a.glow?14:9),12,'#e2e8f0','center',true,'#0b1220');}}
  if(bossVis(sc,t)){const [x,y]=tr(sc.boss,t),[px,py]=P(x,y);let f=sc.face?step(sc.face,t):-90; if(typeof f==='string'){const [tx,ty]=ent(sc,f,t);f=Math.atan2(ty-y,tx-x)*180/Math.PI;} const a=f*Math.PI/180;
    g.beginPath();g.moveTo(px,py);g.arc(px,py,38,a-.5,a+.5);g.closePath();g.fillStyle='rgba(250,204,21,.85)';g.fill();const aw=sc.awake!=null&&t>=sc.awake;token(px,py,27,aw?(sc.bossAwakeCol||'#7c3aed'):(sc.bossCol||'#0f766e'),sc.bossName||'風神',14,aw&&sc.bossAwakeRing||'#fef08a');if(aw&&sc.bossAwakeRing){g.strokeStyle=sc.bossAwakeRing;g.lineWidth=3;g.beginPath();g.arc(px,py,32,0,7);g.stroke();}}
  const names=Object.keys(sc.actors);
  if(arrows){for(const n of names){const [x0,y0]=tr(sc.actors[n],t-arrows),[x1,y1]=tr(sc.actors[n],t);if(Math.hypot(x1-x0,y1-y0)>2){const [a,b]=P(x0,y0),[c,d]=P(x1,y1);g.globalAlpha=.9;arrow(a,b,c,d,'#fff',3);g.globalAlpha=1;}}}
  for(const s of sc.shapes||[]){ if(s.k==='mark'&&t>=s.t0&&t<=s.t1){const [x,y]=pos(sc,s.on,t),[px,py]=P(x,y);g.fillStyle=s.col||'#4ade80';g.beginPath();g.moveTo(px,py-17);g.lineTo(px-8,py-31);g.lineTo(px+8,py-31);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();}
    if(s.k==='text'&&t>=s.t0&&t<=s.t1){const [x,y]=pos(sc,s.at,t),[px,py]=P(x,y);arenaLabel(sc,t,s.text,px+(s.dx||0),py+(s.dy||0),s.size||15,s.col||'#fde68a');}}
  // Actor names are the final arena layer, above attacks and annotations.
  actors(sc,t);g.restore();

}

return {draw(sc,t,role=''){selected=role;R=cv.getBoundingClientRect().width<420?23:17;draw(sc,t,0);},layout(sc,t,role='',mobile=false){selected=role;R=mobile?23:17;return actorLayout(sc,t);}};
}
