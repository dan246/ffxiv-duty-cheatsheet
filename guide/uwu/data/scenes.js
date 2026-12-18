// 座標：x 東為正、y 南為正，單位公尺，場地半徑 20；base＝場景 t=0 對應的戰鬥秒數。
// 八個人與風神的走位直接取自回放（data/replay.js，2026-11-19 第 13 場），不排開、不美化：
// 回放裡疊在一起就照實疊著畫，由繪圖程式在旁邊標出「誰疊在這裡」。
import {sceneText} from './garuda.js';
import {RT,FEATHER} from './replay.js';
export const SCENES={};
const flash=(t,label)=>({k:'circle',x:0,y:0,r:20,t0:t,hit:t,t1:t+.7,col:'125,211,252',label,ly:-150,ls:20});
// 高壓圈：中心是回放的刺羽死亡點。半徑沒有資料；回放裡 ST、D1 最深只踩到離圈心 5.1～5.3 公尺就解掉了，所以畫 5.5（不確定）。
const DOME={k:'dome',x:-7.9,y:-.2,r:5.5};
const who=(rt)=>{const {boss,...a}=rt;return a;};
const posAt=(p,t)=>{if(t<=p[0][0])return p[0].slice(1);for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i],u=(t-a[0])/(b[0]-a[0]||1);return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}return p.at(-1).slice(1);};
// 飛翎雨：落點取自回放每一發的實際座標；叫聲在命中前約 1.4 秒。
const feather=(base,ft,dy=-70)=>{const f=FEATHER.filter(c=>Math.abs(c[0]-ft)<.3),t=f[0][0]-base,cx=f.reduce((s,c)=>s+c[1],0)/f.length,cy=f.reduce((s,c)=>s+c[2],0)/f.length;
 return [...f.map(c=>({k:'circle',x:c[1],y:c[2],r:3,t0:t-1,hit:t})),{k:'text',at:[cx,cy],cry:1,text:sceneText.s017,dy,size:20,col:'#fff',t0:t-1.4,t1:t-.1}];};
// 柔羽：四隻從場邊沿著線走向被連線的輸出；輸出都在人群裡，所以四隻會走到人群同一點。
const PLUMES=(t1,te,c)=>[[11,-10,.9,-.8],[11,11,1,.9],[-9,13,-1,.9],[-11,-11,-1,-.8]].map(([x,y,dx,dy],i)=>({n:'k'+(i+1),p:[[1,x,y],[te,c[0]+dx,c[1]+dy]],t0:1,t1,col:'#a855f7',r:8,...(i?{}:{tag:sceneText.s011})}));
// 0:36 飛翎雨：H1、D1、D4 在 0:33～0:38 沒有回放取樣（看不出有沒有動），照「聽到叫聲全員離開原地」補上走開再回來；方向是示意。
const stepOut=(p,base,x,y)=>{const a=35.4-base;return [...p.filter(q=>q[0]<a),[a,...posAt(p,a)],[a+1,x,y],[a+2.1,x,y],...p.filter(q=>q[0]>=a+3.1)];};
const PLUMET=t1=>[['k1','D4'],['k2','D3'],['k3','D2'],['k4','D1']].map(([a,b])=>({k:'tether',a,b,col:'#c084fc',t0:1,t1}));

SCENES.s0={title:sceneText.s001,base:0,dur:1,actors:{},keys:[[0,0]],
 caps:[[0,9,[sceneText.s002,sceneText.s003,sceneText.s004] ]]};

// 開場（0:02～0:16）：螺旋氣流 0:07、寒風之歌 0:10、大旋風 0:16。
SCENES.s1={title:sceneText.s005,base:2,dur:14.6,noPush:1,boss:RT.s1.boss,face:[[0,'MT'],[3.15,-90],[6.3,'MT'],[7.6,'H1'],[9.2,'MT']],actors:who(RT.s1),
 shapes:[{k:'cone',at:'boss',dir:-90,w:90,r:14,t0:3.15,hit:5.64,label:sceneText.s006,ly:-110},
  {k:'mark',on:'H1',t0:6,t1:8.4},
  {k:'cone',at:'boss',to:'H1',lock:8.2,w:150,r:26,t0:7,hit:8.2,label:sceneText.s007,lx:130,ly:-60},
  {k:'circle',x:13.3,y:-.1,r:8,t0:10,hit:14.3,t1:14.6,label:sceneText.s008,ly:-70}],
 caps:[[0,99,['']]]};

// 小怪（0:18～0:44）：刺羽在人群裡被 ST 打（兩發氣旋的施放位置都是 (-1.2,-0.4)）；0:35 起 ST 往西跑，刺羽跟到 (-8.1,-0.2)，
// 0:39.7～0:42.7 讀「大暴風」，讀完才留下高壓圈（圈出現的確切時間不確定，取讀條結束）。柔羽與刺羽的出生點、走進來的路線回放沒有，是示意。
SCENES.s2={title:sceneText.s009,base:18,dur:26,noPush:1,boss:RT.s2.boss,face:[[0,'MT'],[2.5,-90],[5.6,'MT']],
 actors:{...who(RT.s2),H1:stepOut(RT.s2.H1,18,-3.4,6),D1:stepOut(RT.s2.D1,18,-4.6,-3.4),D4:stepOut(RT.s2.D4,18,4.8,-2.4)},
 adds:[{n:'sp',p:[[1,-12,-1],[4,-1.2,-.4],[17.7,-1.2,-.4],[21.6,-8.1,-.2]],t0:1,t1:24.7,col:'#22c55e',r:10,tag:sceneText.s010},...PLUMES(12.5,9,[-.3,.4])],
 stacks:{ST:[[0,0],[8.75,1],[18.2,2]]},
 shapes:[...PLUMET(12.5),
  {k:'tether',a:'sp',b:'ST',t0:4,t1:24.7},
  {k:'cone',at:'boss',dir:-90,w:90,r:14,t0:2.5,hit:5,label:sceneText.s012,ly:-110},
  {k:'cone',at:'boss',dir:-90,w:60,r:11,t0:8.3,hit:8.5,t1:9.5,label:sceneText.s013,ly:-100},
  {k:'circle',at:'ST',r:.9,t0:8.3,hit:8.6,t1:9.4,col:'34,197,94',label:sceneText.s014,lx:-50,ly:-34},
  {k:'circle',x:13.3,y:-.1,r:8,t0:2.5,hit:4.5,t1:5.3,label:sceneText.s008,ly:-70},{k:'circle',x:13.3,y:-.1,r:8,t0:8.7,hit:10.7,t1:11.5,label:sceneText.s008,ly:-70},
  {k:'circle',at:'ST',r:.9,t0:17.4,hit:17.7,t1:18.5,col:'34,197,94',label:sceneText.s015,lx:-50,ly:-34},
  {...DOME,t0:24.7,t1:99}],
 caps:[[0,99,['']]]};

// 飛翎雨（0:34～0:43）：五發都落在人群那一點。H1、D1、D4 在 0:33～0:38 沒有回放取樣（看不出有沒有動），
// 照「聽到叫聲全員離開原地」補上走開再回來的幾步；其他五人是回放實際走位。

SCENES.s3={title:sceneText.s016,base:34,dur:9,noPush:1,boss:RT.s3.boss,face:[[0,'MT']],
 actors:{...who(RT.s3),H1:stepOut(RT.s3.H1,34,-3.4,6),D1:stepOut(RT.s3.D1,34,-4.6,-3.4),D4:stepOut(RT.s3.D4,34,4.8,-2.4)},
 adds:[{n:'sp',p:[[0,-1.2,-.4],[1.7,-1.2,-.4],[5.6,-8.1,-.2]],t0:0,t1:8.7,col:'#22c55e',r:10,tag:sceneText.s010}],
 shapes:[{k:'tether',a:'sp',b:'ST',t0:0,t1:8.7},...feather(34,36.4),{...DOME,t0:8.7,t1:99}],
 caps:[[0,99,['']]]};

// 清層（0:43～1:19），時間照回放：ST 進圈 0:46、烈風刃 0:51、五人踩圈 0:53～0:55、烈風刃 0:57、
// D1 進圈 1:01、D2 進圈 1:05、飛翎雨 1:11。全隊疊在高壓圈東緣外，踩圈只是往西跨一步。
SCENES.s4={title:sceneText.s018,base:43,dur:36,noPush:1,boss:RT.s4.boss,face:[[0,'MT']],counter:[[0,0],[3.4,1],[18.1,2],[22.1,3]],actors:who(RT.s4),
 // 低氣壓層數用狀態實際更新的時間（烈風刃讀條結束後約 1.4 秒才上層）。
 stacks:{ST:[[0,2],[3.4,0],[8.9,1],[10.3,0],[15.1,1]],D3:[[8.9,1],[10.7,0],[15.1,1]],H1:[[8.9,1],[11.3,0],[15.1,1]],H2:[[8.9,1],[11.4,0],[15.1,1]],D4:[[8.9,1],[12.4,0],[15.1,1]],
  MT:[[8.9,1],[15.2,2]],D1:[[8.9,1],[15.2,2],[18.1,0]],D2:[[8.9,1],[15.2,2],[22.1,0]]},
 shapes:[{...DOME,t0:0,t1:99},flash(3.4,sceneText.s019),
  {k:'circle',x:0,y:1,r:7.5,t0:6.6,hit:7.6,label:sceneText.s020,ly:-90},
  {k:'circle',x:0,y:1,r:7.5,t0:12.8,hit:13.8,label:sceneText.s021,ly:-90},
  ...feather(43,71.46,-96),
  flash(18.1,sceneText.s022),flash(22.1,sceneText.s023),
  {k:'text',at:[6,-5],text:sceneText.s024,size:14,col:'#fca5a5',t0:14.2,t1:99},
  {k:'text',at:[0,-9.5],text:sceneText.s050,size:17,col:'#fde047',t0:18.8,t1:22},
  ...[['ST',3.4],['ST',10.3],['D3',10.7],['H1',11.3],['H2',11.4],['D4',12.4],['D1',18.1],['D2',22.1]].map(([r,t])=>({k:'mark',on:r,col:'#fde047',t0:t-.9,t1:t+.5}))],
 caps:[[0,99,['']]]};

// 分身（1:30～1:47）：分身在西、南。飛翎雨 1:32、寒風之歌 1:39、飛翎雨 1:44、大旋風 1:45。
SCENES.s6={title:sceneText.s025,base:90,dur:17,noPush:1,boss:RT.s6.boss,face:[[0,'MT']],actors:who(RT.s6),
 adds:[{n:'c1',p:[-19.3,0],t0:4,t1:11.4,col:'#0f766e',r:14,label:sceneText.s026,ring:'#fef08a'},{n:'c2',p:[.8,18.5],t0:4,t1:11.4,col:'#0f766e',r:14,label:sceneText.s027,ring:'#fef08a'}],
 shapes:[...feather(90,92.42),
  {k:'donut',x:0,y:0,r1:12,r2:20,t0:7,hit:9.6,col:'167,139,250',label:sceneText.s028,lx:-150,ly:-190,ls:14},
  {k:'circle',at:'boss',r:8.4,t0:6.8,hit:9.8,label:sceneText.s029,ly:62},
  {k:'cone',x:-19.3,y:0,to:'ST',lock:9.2,w:150,r:13,t0:7.2,hit:9.2,label:sceneText.s030,lx:60,ly:-34,ls:14},
  {k:'cone',x:.8,y:18.5,to:'MT',lock:9.2,w:150,r:16.2,t0:7.2,hit:9.2,label:sceneText.s031,lx:66,ly:-70,ls:14},
  ...feather(90,103.86,-56),
  // 大旋風冒在坦克接寒風之歌的位置（1:39 當下 ST (-8,-0.1)、MT (2.8,4.4)）。
  {k:'circle',x:-8,y:-.1,r:8,t0:13.4,hit:15.4,t1:16.9,label:sceneText.s033,ly:0},{k:'circle',x:2.8,y:4.4,r:8,t0:13.4,hit:15.4,t1:16.9,label:sceneText.s034,ly:20}],
 caps:[[0,99,['']]]};

// 柔羽二波 → 中高壓 → 覺醒 → 飛翎雨（1:48～2:12）：螺旋氣流 2:01、風暴之眼 2:03、中高壓 2:05、覺醒 2:06、飛翎雨 2:09。
SCENES.s7={title:sceneText.s035,base:108,dur:24,noPush:1,boss:RT.s7.boss,face:[[0,'MT'],[10.8,-90],[13.9,'MT']],counter:[[0,3],[17.7,4]],awake:17.7,actors:who(RT.s7),
 adds:[...PLUMES(9.5,8,[0,-.2]),
  {n:'cE',p:[15,0],t0:10,t1:17.6,col:'#0f766e',r:14,label:sceneText.s037,ring:'#fef08a'},{n:'cW',p:[-15,0],t0:10,t1:17.6,col:'#0f766e',r:14,label:sceneText.s038,ring:'#fef08a'}],
 stacks:{MT:[[0,2],[17.7,0]],D4:[[0,1],[17.7,0]],ST:[[0,1]],H1:[[0,1]],H2:[[0,1]],D3:[[0,1]]},
 shapes:[...PLUMET(9.5),
  {k:'donut',x:0,y:0,r1:12,r2:20,t0:12.2,hit:14.6,col:'167,139,250',label:sceneText.s039,lx:-150,ly:-190,ls:14},
  {k:'cone',at:'boss',dir:-90,w:90,r:14,t0:10.8,hit:13.3,label:sceneText.s040,ly:-110,ls:14},
  {k:'cone',at:'boss',to:'MT',w:60,r:11,t0:16.6,hit:16.8,t1:17.6,label:sceneText.s013,lx:60,ly:40,ls:14},
  {k:'mark',on:'H1',t0:10.6,t1:13.6},{k:'mark',on:'D2',t0:10.6,t1:15.4},
  {k:'tether',a:'cE',b:'H1',t0:10.6,t1:13.6},{k:'tether',a:'cW',b:'D2',t0:10.6,t1:15.4},
  {k:'tether',a:'cE',b:'MT',t0:13.6,t1:16.7},{k:'tether',a:'cW',b:'D4',t0:15.4,t1:16.7},
  {k:'circle',at:'MT',r:3,t0:14.8,hit:16.7,label:sceneText.s041,ly:-52,ls:14},{k:'circle',at:'D4',r:3,t0:15.6,hit:16.7,label:sceneText.s042,ly:-52,ls:14},
  ...feather(108,129.27,-64),
  flash(17.7,sceneText.s043)],
 caps:[[0,99,['']]]};

// 覺醒後（2:19～）：螺旋氣流 2:22 是回放實際走位。回放裡風神 2:26 就倒了，沒打到邪輪旋風、月環、分攤，
// 這三招（t=4.4～14）沒有回放可對，照原版影片畫：離開腳邊 → 貼回腳邊 → 在風神背後疊著分攤。最後 3 秒（t=14～17）接回放 2:26～2:29 的實際走位：H2 去撿、其他人回中央。
SCENES.s8={title:sceneText.s044,base:139,dur:17,noPush:1,boss:RT.s8a.boss[0].slice(1),bossT1:14,face:[[0,-90]],awake:0,counter:[[0,4]],
 actors:(()=>{const F={MT:[15.5,3],D2:[15.6,-1],ST:[-2.2,1],D1:[-2.2,-2.6],H2:[-2.2,4.6],H1:[-5.9,-4.4],D3:[-5.9,-.8],D4:[-5.9,2.8]},
   I={MT:[7.6,2.2],ST:[6.6,2.4],H1:[7.2,3.4],H2:[6.4,3.2],D1:[7,2],D2:[7.8,3],D3:[6.8,3.8],D4:[7.4,2.8]},o={};
  for(const r in F)o[r]=[...RT.s8a[r],[6.4,...F[r]],[7.5,...F[r]],[8.9,...I[r]],[13.4,...I[r]],...RT.s8b[r].map(([t,x,y])=>[14+t,x,y])];return o;})(),
 shapes:[{k:'cone',at:'boss',dir:-90,w:90,r:14,t0:.4,hit:2.8,label:sceneText.s045,ly:-110,ls:14},
  {k:'circle',at:'boss',r:8.4,t0:4.2,hit:7,label:sceneText.s046,ly:-70},
  {k:'donut',at:'boss',r1:9.6,r2:40,t0:7.2,hit:9.6,col:'167,139,250',label:sceneText.s047,lx:-190,ly:170,ls:15},
  {k:'circle',x:7,y:2.8,r:5.5,t0:11.8,hit:13,col:'74,222,128',label:sceneText.s048,ly:100,ls:14},
  {k:'circle',x:7,y:-1.5,r:2,t0:14,t1:99,col:'244,114,182',label:sceneText.s049,ly:-44,ls:14}],
 caps:[[0,99,['']]]};
