// 從 sim/uwu-reference.js（FFLogs 回放座標）產生各場景的真實走位：node guide/uwu/js/build-replay.mjs
// 輸出 data/replay.js。座標不做任何排開或美化；沒有取樣的時段就是兩筆之間的直線。
import fs from 'node:fs';
const here=new URL('.',import.meta.url);
const src=fs.readFileSync(new URL('../../../sim/uwu-reference.js',here),'utf8');
const root={};new Function('window','globalThis','self',src.replace(/\}\)\(([^)]*)\);?\s*$/,'})(window);'))(root,root,root);
const g=root.UWU_REFERENCE.garuda,ROLES=['MT','ST','H1','H2','D1','D2','D3','D4'];
const at=(p,t)=>{if(t<=p[0][0])return p[0].slice(1);for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i],u=(t-a[0])/(b[0]-a[0]||1);return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}return p.at(-1).slice(1);};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
function cut(path,t0,t1){const pts=[[0,...at(path,t0)],...path.filter(p=>p[0]>t0&&p[0]<t1).map(p=>[p[0]-t0,p[1],p[2]]),[t1-t0,...at(path,t1)]].map(([t,x,y])=>[r2(t),r1(x),r1(y)]);
 for(let i=1;i<pts.length-1;i++){const a=pts[i-1],p=pts[i],n=pts[i+1],d=(u,v)=>Math.hypot(u[1]-v[1],u[2]-v[2]);if(n[0]-a[0]<.7&&d(a,n)<.6&&d(a,p)>1.5){pts.splice(i,1);i--;}}
 const out=[];for(let i=0;i<pts.length;i++){const p=pts[i],a=out.at(-1),n=pts[i+1];if(a&&n&&a[1]===p[1]&&a[2]===p[2]&&n[1]===p[1]&&n[2]===p[2])continue;if(a&&a[0]===p[0])continue;out.push(p);}return out;}
// 場景時間窗（戰鬥秒）。s8a＝覺醒後螺旋氣流；s8b＝風神倒下後集合、撿超越界限。
const WIN={s1:[2,16.6],s2:[18,44],s3:[34,43],s4:[43,79],s6:[90,107],s7:[108,132],s8a:[139,143.4],s8b:[146,149]};
const RT={};for(const k in WIN){const [a,b]=WIN[k];RT[k]={boss:cut(g.bossPath,a,b)};for(const r of ROLES)RT[k][r]=cut(g.paths[r],a,b);}
// 攻略的進圈順序是 D1 先、D2 後；回放那場相反，所以清層這段把兩人的走位對調（唯一刻意不同處）。
[RT.s4.D1,RT.s4.D2]=[RT.s4.D2,RT.s4.D1];
RT.spiny=g.spinyPath.map(([t,x,y])=>[t,r1(x),r1(y)]);
// 飛翎雨每一發的落點（技能 11085）：[命中秒, x, y]
const FEATHER=g.eventCasts.filter(c=>c.ability===11085).map(c=>[r2(c.t),r1(c.x),r1(c.y)]);
fs.writeFileSync(new URL('../data/replay.js',here),'// 由 js/build-replay.mjs 從回放產生，請勿手改。\nexport const RT='+JSON.stringify(RT)+';\nexport const FEATHER='+JSON.stringify(FEATHER)+';\n');
console.log('replay.js',Object.keys(RT).join(' '),'feather',FEATHER.length);

// ---------- 火神 ----------
// 同一場回放的火神階段（戰鬥 152～301 秒）。D2 在 249.8 秒之後沒有任何取樣（倒地），所以 f4、f6 不輸出 D2。
const f=root.UWU_REFERENCE.ifrit;
const WINF={f1:[152,183],f2:[183,220],f3:[219,249.6],f4:[249,283],f6:[282,300.7]};
const RTI={};for(const k in WINF){const [a,b]=WINF[k];RTI[k]={};for(const r of ROLES){if(r==='D2'&&a>=249)continue;RTI[k][r]=cut(f.paths[r],a,b);}}
RTI.f3.D2=cut(f.paths.D2.filter(p=>p[0]<=249.76),219,249.6);
// 火神本體：回放的 bossPath 混了四連衝時四隻的座標，場景裡自己照施放紀錄擺；這裡只給一般時段。
RTI.boss=f.bossPath.filter((p,i,a)=>i===0||p[1]!==a[i-1][1]||p[2]!==a[i-1][2]||(a[i+1]&&(a[i+1][1]!==p[1]||a[i+1][2]!==p[2]))).map(([t,x,y])=>[r2(t),r1(x),r1(y)]);
fs.writeFileSync(new URL('../data/replay-ifrit.js',here),'// 由 js/build-replay.mjs 從回放產生，請勿手改。\nexport const RTI='+JSON.stringify(RTI)+';\n');
console.log('replay-ifrit.js',Object.keys(RTI).join(' '));


// ---------- 泰坦 ----------
// 來源：同一隊後來的紀錄（2026-12-13 第 15 場，自殺三連桶打法，泰坦有打過）。原始檔 sim/uwu-reference-titan2.json 不在版控裡，沒有就略過。
const tp=new URL('../../../sim/uwu-reference-titan2.json',here);
if(fs.existsSync(tp)){
 const T=JSON.parse(fs.readFileSync(tp,'utf8'));
 // 石牢裡的人沒有取樣：補上石牢本身的座標（回放的石牢 NPC 位置），從被關到解除都在那一點。
 const paths={};for(const r of ROLES){let p=T.paths[r].slice();for(const g of T.gaols.filter(g=>g.role===r))p=[...p.filter(q=>q[0]<g.bind||q[0]>g.release),[g.bind,g.x,g.y],[g.release,g.x,g.y]].sort((a,b)=>a[0]-b[0]);paths[r]=p;}
 const deg=a=>Math.round(((a*180/Math.PI)%360+360)%360);
 // 地裂的每一條線（同一發裡方向重複的只留一條）：[讀條開始, 命中, 起點 x, y, 方向（度；0＝東、90＝南）, 技能]
 const LINES=T.eventCasts.filter(c=>[11119,11120,11121,11298].includes(c.ability)).map(c=>[r2(c.t0??c.t),r2(c.t),r1(c.x),r1(c.y),deg(c.angle),c.ability]).filter((l,i,a)=>a.findIndex(m=>Math.abs(m[1]-l[1])<.2&&m[4]===l[4])===i);
 // 死刑：[命中, x, y, 方向, 技能（11106 碎岩／11107 山崩）]
 const BUSTER=T.eventCasts.filter(c=>c.ability===11106||c.ability===11107).map(c=>[r2(c.t),r1(c.x),r1(c.y),deg(c.angle),c.ability]);
 // 炸彈：[落地, 爆炸, x, y]
 const land=T.eventCasts.filter(c=>c.ability===11113),boom=T.eventCasts.filter(c=>c.ability===11114);
 const BOMBS=land.map(c=>{const e=boom.find(b=>Math.abs(b.x-c.x)<.1&&Math.abs(b.y-c.y)<.1&&b.t>c.t);return [r2(c.t),r2(e.t),r1(c.x),r1(c.y)];});
 // 這個打法裡倒地的時段（死亡紀錄 → 復活後第一筆取樣），以及復活後 5 秒的無敵。
 const DEAD={D1:[317.245,343.8],D2:[317.245,343.4],D3:[317.514,343.4],ST:[331.096,362.42]};
 const alive=(r,t)=>!(DEAD[r]&&t>=DEAD[r][0]&&t<DEAD[r][1]);
 const safeNow=(r,t)=>(DEAD[r]&&t>=DEAD[r][1]&&t<DEAD[r][1]+5)||T.gaols.some(g=>g.role===r&&t>=g.bind-.05&&t<=g.release)||(r==='H1'&&t>=381.9&&t<=389.9);
 const gapAt=(p,t)=>{for(let i=1;i<p.length;i++)if(t<=p[i][0])return p[i][0]-p[i-1][0];return 99;};
 const near=(p,t)=>p.some(q=>Math.abs(q[0]-t)<=.35);
 // 大地之重：回放沒有落點座標（施放者是看不見的輔助物件）。只知道每一發幾個圈、讀條與命中時間。
 // 落點一定在讀條開始那一刻某幾個人的腳下：從當時活著的人裡挑出「圈數」個位置，條件是命中時沒死的人都不在圈裡、死在這一發的人在圈裡；有多組就取離倖存者最遠的一組。
 const dying=(r,t)=>T.deaths.some(x=>x.role===r&&x.ability===11109&&x.time>t&&x.time<t+3.5);
 const WOTL=[...new Set(T.eventCasts.filter(c=>c.ability===11109).map(c=>r2(c.t0)+'|'+r2(c.t)))].map(w=>{const [t0,t]=w.split('|').map(Number);
  const n=T.eventCasts.filter(c=>c.ability===11109&&Math.abs(c.t-t)<.2).length,liv=ROLES.filter(r=>alive(r,t0));
  const cand=liv.map(r=>at(paths[r],t0)),surv=liv.filter(r=>!dying(r,t)&&gapAt(paths[r],t)<4).map(r=>at(paths[r],t)),die=liv.filter(r=>dying(r,t)).map(r=>at(paths[r],t));
  let best=null;const rec=(i,pick)=>{if(pick.length===n){const m=Math.min(...surv.map(p=>Math.min(...pick.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1])))),99),ok=die.every(p=>pick.some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])<6));const all=liv.filter(r=>!dying(r,t)).map(r=>at(paths[r],t)),mAll=Math.min(...all.map(p=>Math.min(...pick.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1])))),99);const sc=(ok?1000:0)+(m>=6.3?500:0)+Math.min(mAll,12)+m*.01;if(!best||sc>best.sc)best={sc,m,pick:pick.slice()};return;}for(let k=i;k<cand.length;k++)rec(k+1,[...pick,cand[k]]);};rec(0,[]);
  console.log('wotl',t,'圈',n,'倖存者最近',best.m.toFixed(1));
  return [t0,t,best.pick.map(c=>[r1(c[0]),r1(c[1])])];});
 // 取樣空檔：兩筆取樣之間用直線連，有時會把人連進山崩線／圈裡（實際上沒被打到）。命中那一刻前後 0.35 秒內沒有取樣的人，
 // 補一個「離內插位置最近的範圍外」的點，並記在 FIXES（這些點不是回放）。
 // 前後有取樣的，差 1 公尺以內當成時間誤差一樣補點；差更多的列在 REAL，不動。
 const arenaR=t=>t<330.73?20:t<384.98?16:12;
 const hits=[];
 for(const [t0,t,x,y,dir] of LINES){const a=dir*Math.PI/180;hits.push({t,name:'地裂',f:p=>{const dx=p[0]-x,dy=p[1]-y;return dx*Math.cos(a)+dy*Math.sin(a)>=0&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<3.4;}});}
 for(const [t0,t,pts] of WOTL)for(const c of pts)hits.push({t,name:'大地之重',f:p=>Math.hypot(p[0]-c[0],p[1]-c[1])<6.3});
 for(const [l,e,x,y] of BOMBS){hits.push({t:l,name:'炸彈落地',f:p=>Math.hypot(p[0]-x,p[1]-y)<4.6});hits.push({t:e,name:'炸彈爆炸',f:p=>Math.hypot(p[0]-x,p[1]-y)<6.6});}
 const FIXES=[],REAL=[];
 for(const t of [...new Set(hits.map(h=>h.t))].sort((a,b)=>a-b)){const hs=hits.filter(h=>Math.abs(h.t-t)<.3),bad=p=>hs.some(h=>h.f(p))||Math.hypot(p[0],p[1])>arenaR(t)-.6;
  for(const r of ROLES){if(!alive(r,t)||safeNow(r,t)||dying(r,t))continue;const p=at(paths[r],t);if(!hs.some(h=>h.f(p)))continue;const what=hs.filter(h=>h.f(p)).map(h=>h.name)[0];
   let q=null;for(let d=.25;d<=10&&!q;d+=.25)for(let k=0;k<48;k++){const c=[p[0]+d*Math.cos(k*Math.PI/24),p[1]+d*Math.sin(k*Math.PI/24)];if(!bad(c)){q=c;break;}}
   if(!q){REAL.push([r2(t),r,what+'（找不到安全點）',r1(p[0]),r1(p[1])]);continue;}
   if(near(paths[r],t)&&Math.hypot(q[0]-p[0],q[1]-p[1])>1){REAL.push([r2(t),r,what,r1(p[0]),r1(p[1])]);continue;}
   paths[r]=[...paths[r],[t,q[0],q[1]]].sort((a,b)=>a[0]-b[0]);FIXES.push([r2(t),r,what,r1(q[0]),r1(q[1]),r1(Math.hypot(q[0]-p[0],q[1]-p[1]))]);}}
 console.log('FIXES（補點，不是回放）');for(const f of FIXES)console.log(' ',f.join(' '));console.log('REAL（有取樣仍在範圍內）');for(const f of REAL)console.log(' ',f.join(' '));
 const WINT={g1:[290.1,318],g2:[318,352],g3:[352,372],g4:[370,396.5],g5:[396,412.5],g6:[410,428],g7:[426,452]};
 var RTT={};for(const k in WINT){const [a,b]=WINT[k];RTT[k]={};for(const r of ROLES)RTT[k][r]=cut(paths[r],a,b);}
 RTT.boss=T.bossPath.filter((p,i,a)=>i===0||p[1]!==a[i-1][1]||p[2]!==a[i-1][2]||(a[i+1]&&(a[i+1][1]!==p[1]||a[i+1][2]!==p[2]))).map(([t,x,y])=>[r2(t),r1(x),r1(y)]);
 fs.writeFileSync(new URL('../data/replay-titan.js',here),'// 由 js/build-replay.mjs 從回放產生，請勿手改。\nexport const RTT='+JSON.stringify(RTT)+';\nexport const LINES='+JSON.stringify(LINES)+';\nexport const BUSTER='+JSON.stringify(BUSTER)+';\nexport const BOMBS='+JSON.stringify(BOMBS)+';\nexport const WOTL='+JSON.stringify(WOTL)+';\nexport const FIXES='+JSON.stringify(FIXES)+';\nexport const GAOLS='+JSON.stringify(T.gaols.map(g=>[g.role,r2(g.bind),r2(g.release),r1(g.x),r1(g.y)]))+';\n');
 console.log('replay-titan.js',Object.keys(RTT).join(' '),'lines',LINES.length,'bombs',JSON.stringify(BOMBS),'\nwotl',JSON.stringify(WOTL),'\ngaols',JSON.stringify(T.gaols));
}
