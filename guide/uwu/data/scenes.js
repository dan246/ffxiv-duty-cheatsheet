// 座標與時間沿用原素材；請勿自行變更。
import {sceneText} from './garuda.js';
const OFF={MT:[0,-2],ST:[-2,-.7],H1:[2,-.7],H2:[2,1.3],D1:[-2,1.3],D2:[0,0],D3:[-1.05,2.9],D4:[1.05,2.9]};
const at=(r,cx,cy)=>[cx+OFF[r][0],cy+OFF[r][1]];
export const SCENES={};
// 座標：x 東為正、y 南為正，單位公尺，場地半徑 20。站位依模擬器回放紀錄（2026-11-19 第 13 場）校正。
const G=(cx,cy)=>Object.fromEntries(Object.keys(OFF).map(r=>[r,at(r,cx,cy)]));
const flash=(t,label)=>({k:'circle',x:0,y:0,r:20,t0:t,hit:t,t1:t+.7,col:'125,211,252',label,ly:-150,ls:20});
const DOME={k:'dome',x:-7.9,y:-.2,r:5};

SCENES.s0={title:sceneText.s001,base:0,dur:1,actors:{},keys:[[0,0]],
 caps:[[0,9,[sceneText.s002,sceneText.s003,sceneText.s004] ]]};

// 開場：風神在 (0,-3) 面北，MT 在北，其他人在中央；兩位治療都去東邊場邊，ST 站治療前面。
SCENES.s1={title:sceneText.s005,base:2,dur:14,boss:[0,-3],face:[[0,'MT'],[7.6,'H1'],[9.2,'MT']],
 actors:{MT:[[0,0,-5.4],[3.2,0,-5.4],[4.3,-3,-2.8],[5.7,-3,-2.8],[6.8,0,-5.4]],
  ST:[[0,.9,-.5],[5.8,.9,-.5],[8,12.6,-.2],[9,12.6,-.2],[11.2,.9,-.5]],
  H1:[[0,3.4,2.6],[.5,3.4,2.6],[3.6,16.2,-.9],[9,16.2,-.9],[12.2,2.6,2.4]],
  H2:[[0,3,4.8],[.5,3,4.8],[3.8,16.2,1.2],[9,16.2,1.2],[12.4,1,4.4]],
  D1:[-2.6,.2],D2:[-2.2,2.8],D3:[-4.6,1.4],D4:[-4.2,4]},
 shapes:[{k:'cone',at:'boss',dir:-90,w:90,r:14,t0:3,hit:5.6,label:sceneText.s006,ly:-110},
  {k:'mark',on:'H1',t0:6,t1:8.4},
  {k:'cone',at:'boss',to:[16.2,0],w:150,r:26,t0:7,hit:8.3,label:sceneText.s007,lx:130,ly:-60},
  {k:'circle',x:12.6,y:-.2,r:8,t0:9,hit:11,t1:14,label:sceneText.s008,ly:-70}],
 caps:[[0,99,['']]]};

// 小怪：全隊在中央，刺羽由 ST 第一個打；第 2 發氣旋後 ST 把它拉去西邊打死。
SCENES.s2={title:sceneText.s009,base:18,dur:26,boss:[0,-3],face:[[0,'MT']],
 actors:{MT:[[0,0,-5.4],[3.2,0,-5.4],[4.3,-3,-2.8],[5.7,-3,-2.8],[6.8,0,-5.4]],
  ST:[[0,-2.2,.2],[18,-2.2,.2],[20,-5,-.2],[21.6,-5,-.2],[23.6,-2.2,.2]],
  H1:[2.2,.2],H2:[2.2,2.4],D1:[-2,2.4],D2:[0,1.2],D3:[-1,4.2],D4:[1.1,4.2]},
 adds:[{n:'sp',p:[[1,-13,-1],[5,-4.4,.1],[18,-4.4,.1],[20,-7.9,-.2]],t0:1,t1:21.6,col:'#22c55e',r:10,tag:sceneText.s010},
  {n:'k1',p:[[1,11,-10],[9,1.4,-.9]],t0:1,t1:12.5,col:'#a855f7',r:8,tag:sceneText.s011},
  {n:'k2',p:[[1,11,11],[9,2.9,3.9]],t0:1,t1:12.5,col:'#a855f7',r:8},
  {n:'k3',p:[[1,-9,13],[9,-2.5,4.2]],t0:1,t1:12.5,col:'#a855f7',r:8},
  {n:'k4',p:[[1,-11,-11],[9,-.6,-.6]],t0:1,t1:12.5,col:'#a855f7',r:8}],
 stacks:{ST:[[0,0],[8.6,1],[17.7,2]]},
 shapes:[{k:'tether',a:'k1',b:'D2',col:'#c084fc',t0:1,t1:12.5},{k:'tether',a:'k2',b:'D4',col:'#c084fc',t0:1,t1:12.5},{k:'tether',a:'k3',b:'D3',col:'#c084fc',t0:1,t1:12.5},{k:'tether',a:'k4',b:'D1',col:'#c084fc',t0:1,t1:12.5},
  {k:'tether',a:'sp',b:'ST',t0:4.6,t1:21.6},
  {k:'cone',at:'boss',dir:-90,w:90,r:14,t0:3,hit:5.6,label:sceneText.s012,ly:-110},
  {k:'cone',at:'boss',dir:-90,w:60,r:11,t0:8.4,hit:8.6,t1:9.6,label:sceneText.s013,ly:-100},
  {k:'circle',at:'ST',r:1.8,t0:8.3,hit:8.6,t1:9.4,col:'34,197,94',label:sceneText.s014,lx:-34,ly:-30},
  {k:'circle',at:'ST',r:1.8,t0:17.4,hit:17.7,t1:18.5,col:'34,197,94',label:sceneText.s015,lx:-34,ly:-30},
  {...DOME,t0:21.6,t1:99}],
 caps:[[0,99,['']]]};

// 飛翎雨：集合 → 叫聲 → 各自往外離開原地 → 回來集合。
// 飛翎雨：回放裡 MT 以外七人疊在中央同一點；畫成一顆貼一顆的蜂巢。
const S3H={D2:[0,0],ST:[-3,0],H1:[3,0],D3:[-1.5,-2.6],D4:[1.5,-2.6],D1:[-1.5,2.6],H2:[1.5,2.6]};
SCENES.s3={title:sceneText.s016,base:34,dur:9,noPush:1,boss:[0,-3],face:[[0,'MT']],
 actors:(()=>{const a={},o={};for(const r in S3H)a[r]=[S3H[r][0],S3H[r][1]+3.5];for(const r in a){const dx=S3H[r][0],dy=S3H[r][1],L=Math.hypot(dx,dy)||1;const b=r==='D2'?[0,12.5]:[a[r][0]+dx/L*5.4,a[r][1]+dy/L*5.4];o[r]=[[0,...a[r]],[3.1,...a[r]],[4.5,...b],[6.2,...b],[7.8,...a[r]]];}
  o.MT=[[0,0,-6.8],[3.1,0,-6.8],[4.5,-4.6,-8.6],[6.2,-4.6,-8.6],[7.8,0,-6.8]];return o;})(),
 shapes:[...['H1','D1','D3','D2'].map(r=>({k:'circle',x:S3H[r][0],y:S3H[r][1]+3.5,r:3,t0:2.9,hit:4.9})),{k:'circle',x:0,y:-6.8,r:3,t0:2.9,hit:4.9},
  {k:'text',at:[0,-3],cry:1,text:sceneText.s017,dy:-44,size:20,col:'#fff',t0:2.5,t1:3.9}],
 caps:[[0,99,['']]]};

// 清層：高壓圈在西邊（中心約 D 標外側），全隊在圈的東緣外集合。
const S4O={ST:[-.6,-4.6],H1:[-.6,.5],D3:[-.6,5.6],H2:[3.1,-2],D4:[3.1,3.1],MT:[6.8,-4.6],D2:[6.8,.5],D1:[6.8,5.6]};
const S4I={ST:[-4.2,-2],D4:[-3.8,0],H1:[-5.8,-.6],H2:[-5.6,1.6],D3:[-3.8,2.2],MT:[-1.6,-1.7],D2:[-1.7,.5],D1:[-1.7,2.6]};
SCENES.s4={title:sceneText.s018,base:43,dur:36,noPush:1,boss:[6.8,-11],face:[[0,-90]],counter:[[0,0],[3.4,1],[22.2,2],[28.6,3]],
 actors:(()=>{const o={};for(const r in S4O)o[r]=[[0,...S4O[r]]];
  const dip=(r,t,x,y)=>o[r].push([t-1,...S4O[r]],[t,x,y],[t+.5,x,y],[t+1.5,...S4O[r]]);
  o.ST.push([2,...S4O.ST],[3.4,-5.5,-2.5],[4.2,-5.5,-2.5],[5.4,...S4O.ST]);
  dip('ST',9.4,-5.5,-2.5);dip('D3',11.2,-5.5,3);dip('H1',13,-5.5,.3);dip('H2',14.8,-6,-1);dip('D4',16.6,-6,1.5);
  o.D1.push([20.6,...S4O.D1],[22.2,-6,3],[22.9,-6,3],[24.3,...S4O.D1]);o.D2.push([27,...S4O.D2],[28.6,-6,-3],[29.3,-6,-3],[30.7,...S4O.D2]);
  const S4F={ST:[-.6,-9.6],H1:[3.1,.5],D3:[-1.5,11],H2:[3.1,-7.5],D4:[3.5,8.8],MT:[11.5,-6],D2:[12,.5],D1:[11,8.5]};for(const r in S4F)o[r].push([31.6,...S4O[r]],[33,...S4F[r]]);return o;})(),
 stacks:{ST:[[0,2],[3.4,0],[7.6,1],[9.4,0],[19.4,1]],D3:[[7.6,1],[11.2,0],[19.4,1]],H1:[[7.6,1],[13,0],[19.4,1]],H2:[[7.6,1],[14.8,0],[19.4,1]],D4:[[7.6,1],[16.6,0],[19.4,1]],
  MT:[[7.6,1],[19.4,2]],D1:[[7.6,1],[19.4,2],[22.2,0]],D2:[[7.6,1],[19.4,2],[28.6,0]]},
 shapes:[{...DOME,t0:0,t1:99},flash(3.4,sceneText.s019),
  {k:'circle',x:3.1,y:.5,r:7.5,t0:6.6,hit:7.6,label:sceneText.s020,ly:-70},
  {k:'circle',x:3.1,y:.5,r:7.5,t0:18.4,hit:19.4,label:sceneText.s021,ly:-70},
  {k:'text',at:[3.1,.5],cry:1,text:sceneText.s017,dy:-96,size:20,col:'#fff',t0:31,t1:32.4},
  ...['ST','D3','MT','D1','D2'].map(r=>({k:'circle',x:S4O[r][0],y:S4O[r][1],r:3,t0:31.4,hit:33.4})),
  flash(22.2,sceneText.s022),flash(28.6,sceneText.s023),
  {k:'text',at:'MT',text:sceneText.s024,dx:44,dy:2,size:14,col:'#fca5a5',t0:19.8,t1:99},
  {k:'text',at:[-2,9.5],text:sceneText.s050,size:17,col:'#fde047',t0:23.2,t1:27.6},
  ...[['ST',2.4],['ST',9.4],['D3',11.2],['H1',13],['H2',14.8],['D4',16.6],['D1',22.2],['D2',28.6]].map(([r,t])=>({k:'mark',on:r,col:'#fde047',t0:t-1.2,t1:t+.6}))],
 caps:[[0,99,['']]]};

// 分身：本體拉東北；例子＝分身在西、南（與回放相同）。
SCENES.s6={title:sceneText.s025,base:90,dur:17,noPush:1,boss:[[0,0,-1],[1.5,0,-1],[4.2,10,-12]],face:[[0,'MT'],[6.6,-50],[13,'MT']],
 actors:(()=>{const o={};for(const r of ['H1','H2','D1','D2','D3','D4']){const h=S3H[r],L=Math.hypot(...h)||1,a=[h[0],h[1]+5],b=r==='D2'?[0,13]:[a[0]+h[0]/L*5.4,a[1]+h[1]/L*5.4],c=[h[0],h[1]+.4],m=[h[0]+4.6,h[1]-4.8];
   o[r]=[[0,...a],[1.5,...a],[2.9,...b],[3.8,...b],[5.8,...c],[11,...c],[12.5,...m]];}
  o.MT=[[0,0,-4.6],[1.5,0,-4.6],[4.4,12.4,-15],[6.6,12.4,-15],[9.6,0,8],[10.6,0,8],[13.6,9.4,2.6]];
  o.ST=[[0,-3,5],[1.5,-3,5],[2.9,-8.4,5],[3.8,-8.4,5],[5.8,-3,.4],[7.6,-8,0],[10.6,-8,0],[13.6,-2.4,-9.6]];return o;})(),
 adds:[{n:'c1',p:[-19.3,0],t0:4,t1:11.4,col:'#0f766e',r:14,label:sceneText.s026,ring:'#fef08a'},{n:'c2',p:[.8,18.5],t0:4,t1:11.4,col:'#0f766e',r:14,label:sceneText.s027,ring:'#fef08a'}],
 shapes:[{k:'text',at:[0,5],cry:1,text:sceneText.s032,dy:-70,size:20,col:'#fff',t0:.9,t1:2.3},
  ...['H1','D1','D3','D2'].map(r=>({k:'circle',x:S3H[r][0],y:S3H[r][1]+5,r:3,t0:1.3,hit:3.3})),{k:'circle',x:0,y:-4.6,r:3,t0:1.3,hit:3.3},
  {k:'donut',x:0,y:0,r1:12,r2:20,t0:7,hit:9.8,col:'167,139,250',label:sceneText.s028,lx:-150,ly:-190,ls:14},
  {k:'circle',at:'boss',r:8.4,t0:6.8,hit:9.9,label:sceneText.s029,ly:62},
  {k:'cone',x:-19.3,y:0,dir:0,w:46,r:21,t0:7.6,hit:9.6,label:sceneText.s030,lx:60,ly:-34,ls:14},
  {k:'cone',x:.8,y:18.5,dir:-90,w:46,r:21,t0:7.6,hit:9.6,label:sceneText.s031,lx:66,ly:-70,ls:14},
  {k:'text',at:[0,.4],cry:1,text:sceneText.s032,dy:-56,size:20,col:'#fff',t0:10.5,t1:11.8},
  ...['H2','D1','D4'].map(r=>({k:'circle',x:S3H[r][0],y:S3H[r][1]+.4,r:3,t0:10.9,hit:12.6})),
  {k:'circle',x:-8,y:0,r:8,t0:12.2,hit:14.2,t1:16.5,label:sceneText.s033,ly:0},{k:'circle',x:0,y:8,r:8,t0:12.2,hit:14.2,t1:16.5,label:sceneText.s034,ly:20}],
 caps:[[0,99,['']]]};

// 柔羽二波 → 中高壓：MT 東 (9,2)、D4 西 (-7,0)，與回放相同。
SCENES.s7={title:sceneText.s035,base:108,dur:24,boss:[[0,0,-3],[16.9,0,-3],[18.6,5.5,-.6]],face:[[0,'MT']],counter:[[0,3],[16.7,4]],awake:16.7,
 actors:(()=>{const c=G(-.2,1.6),o={};for(const r of ['ST','H1','H2','D1','D2','D3','D4']){const dx=c[r][0]+.2,dy=c[r][1]-1.6,L=Math.hypot(dx,dy)||1,b=r==='D2'?[-.2,8.6]:r==='H1'?[1.5,-5.5]:[c[r][0]+dx/L*5,c[r][1]+dy/L*5];o[r]=[[0,...c[r]],[20.5,...c[r]],[21.9,...b]];}
  o.MT=[[0,0,-5.4],[11,0,-5.4],[13,9,2],[20.5,9,2],[21.9,10.5,-4.5]];o.D4=[[0,...c.D4],[11.6,...c.D4],[13.6,-7.2,0],[20.5,-7.2,0],[21.9,-5,6]];return o;})(),
 adds:[{n:'k1',p:[[1,11,-10],[8,1.3,-.2]],t0:1,t1:9.5,col:'#a855f7',r:8,tag:sceneText.s036},{n:'k2',p:[[1,11,11],[8,2.6,4.4]],t0:1,t1:9.5,col:'#a855f7',r:8},
  {n:'k3',p:[[1,-9,13],[8,-2.8,5]],t0:1,t1:9.5,col:'#a855f7',r:8},{n:'k4',p:[[1,-11,-11],[8,-1.4,-.4]],t0:1,t1:9.5,col:'#a855f7',r:8},
  {n:'cE',p:[15,0],t0:10,t1:17.6,col:'#0f766e',r:14,label:sceneText.s037,ring:'#fef08a'},{n:'cW',p:[-15,0],t0:10,t1:17.6,col:'#0f766e',r:14,label:sceneText.s038,ring:'#fef08a'}],
 stacks:{MT:[[0,2],[16.7,0]],D4:[[0,1],[16.7,0]],ST:[[0,1]],H1:[[0,1]],H2:[[0,1]],D3:[[0,1]]},
 shapes:[{k:'tether',a:'k1',b:'D2',col:'#c084fc',t0:1,t1:9.5},{k:'tether',a:'k2',b:'D4',col:'#c084fc',t0:1,t1:9.5},{k:'tether',a:'k3',b:'D3',col:'#c084fc',t0:1,t1:9.5},{k:'tether',a:'k4',b:'D1',col:'#c084fc',t0:1,t1:9.5},
  {k:'donut',x:0,y:0,r1:12,r2:20,t0:12.2,hit:14.6,col:'167,139,250',label:sceneText.s039,lx:-150,ly:-190,ls:14},
  {k:'cone',at:'boss',dir:-90,w:90,r:14,t0:10.8,hit:13.3,label:sceneText.s040,ly:-110,ls:14},
  {k:'cone',at:'boss',to:'MT',w:60,r:11,t0:16.6,hit:16.8,t1:17.6,label:sceneText.s013,lx:60,ly:40,ls:14},
  {k:'mark',on:'H1',t0:10.6,t1:12.6},{k:'mark',on:'D2',t0:10.6,t1:12.6},
  {k:'tether',a:'cE',b:'H1',t0:10.6,t1:12.6},{k:'tether',a:'cW',b:'D2',t0:10.6,t1:12.6},
  {k:'tether',a:'cE',b:'MT',t0:12.6,t1:16.7},{k:'tether',a:'cW',b:'D4',t0:12.6,t1:16.7},
  {k:'circle',at:'MT',r:3,t0:14.8,hit:16.7,label:sceneText.s041,ly:-52,ls:14},{k:'circle',at:'D4',r:3,t0:14.8,hit:16.7,label:sceneText.s042,ly:-52,ls:14},
  {k:'text',at:[-.2,1.6],cry:1,text:sceneText.s017,dy:-64,size:20,col:'#fff',t0:19.9,t1:21.3},
  ...['H1','D1','D3','D2'].map(r=>({k:'circle',x:at(r,-.2,1.6)[0],y:at(r,-.2,1.6)[1],r:3,t0:20.3,hit:22.3})),{k:'circle',x:9,y:2,r:3,t0:20.3,hit:22.3},{k:'circle',x:-7.2,y:0,r:3,t0:20.3,hit:22.3},
  flash(16.9,sceneText.s043)],
 caps:[[0,99,['']]]};

// 覺醒後：風神在東側 (7,-1.5)，MT 在北，與回放相同。
SCENES.s8={title:sceneText.s044,base:139,dur:17,boss:[7,-1.5],bossT1:14,face:[[0,'MT'],[11.8,120]],awake:0,
 actors:(()=>{const c=G(6.8,1.8),far=G(-3,3.4),o={};for(const r of ['ST','H1','H2','D1','D2','D3','D4'])o[r]=[[0,...c[r]],[4.4,...c[r]],[6.4,...far[r]],[7.5,...far[r]],[8.9,...c[r]]];
  o.MT=[[0,7,-4.8],[.6,7,-4.8],[1.7,10.4,-2.2],[2.9,10.4,-2.2],[3.9,7,-4.8],[4.6,7,-4.8],[6.4,7,-10.8],[7.5,7,-10.8],[8.7,7,-4.8],[10.6,7,-4.8],[11.8,3.9,-.9]];
  o.H2=[...o.H2,[14.2,...c.H2],[15.6,7,-1.5]];return o;})(),
 shapes:[{k:'cone',at:'boss',dir:-90,w:90,r:14,t0:.4,hit:2.8,label:sceneText.s045,ly:-110,ls:14},
  {k:'circle',at:'boss',r:8.4,t0:4.2,hit:7,label:sceneText.s046,ly:-70},
  {k:'donut',at:'boss',r1:7,r2:40,t0:7.2,hit:9.6,col:'167,139,250',label:sceneText.s047,lx:-190,ly:170,ls:15},
  {k:'circle',x:6.2,y:1.8,r:4.6,t0:11.8,hit:13,col:'74,222,128',label:sceneText.s048,ly:86,ls:14},
  {k:'circle',x:7,y:-1.5,r:2,t0:14,t1:99,col:'244,114,182',label:sceneText.s049,ly:-44,ls:14}],
 caps:[[0,99,['']]]};
