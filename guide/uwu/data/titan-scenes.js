// 泰坦階段的場景。座標：x 東為正、y 南為正，單位公尺；base＝場景 t=0 對應的戰鬥秒數。
// 八個人與泰坦的走位直接取自回放（data/replay-titan.js：同一隊 2026-12-13 第 15 場，自殺三連桶打法），不排開、不美化。
// 招式時間、地裂每一條線的方向、炸彈與石牢的位置都取自同一場的施放紀錄；範圍大小取自模擬器整理的技能資料（sim/uwu-titan.js 的 CFG）。
// 不是回放的東西：大地之重的落點（回放沒有落點，見 build-replay.mjs 的推法）、大地粉碎的危險範圍（只標落點）。
import {RTT,LINES,BUSTER,BOMBS,WOTL,GAOLS} from './replay-titan.js';
export const SCENES={};
const r2=v=>Math.round(v*100)/100;
const posAt=(p,t)=>{if(t<=p[0][0])return p[0].slice(1);for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i],u=(t-a[0])/(b[0]-a[0]||1);return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}return p.at(-1).slice(1);};
// 泰坦跳起來（大地粉碎讀條）那幾秒的座標是前後兩點的連線，不是真的位置：場景用 bossGone 把那段藏起來。
const bossCut=(a,b)=>[[0,...posAt(RTT.boss,a)],...RTT.boss.filter(q=>q[0]>a&&q[0]<b).map(q=>[r2(q[0]-a),q[1],q[2]]),[r2(b-a),...posAt(RTT.boss,b)]];
const IT={noPush:1,bossName:'泰坦',bossCol:'#854d0e',legend:'紅色虛線外＝已崩落，掉下去會死',foot:'黃框：疊在同一點的人　灰色：這個打法裡刻意倒地的人'};
const flash=(t,label,ly=-150)=>({k:'circle',x:0,y:0,r:20,t0:t,hit:t,t1:t+.6,soft:1,label,ly,ls:18});
const inWin=(t,b,dur)=>t>=b-.01&&t<=b+dur+.01;
// 地裂：從泰坦射出去的直線，寬 6 公尺，每一條的方向取自回放。一發五條；兩秒後第二發補在第一發的空隙。
const lines=(base,dur,lab='地裂')=>{let first=1;return LINES.filter(l=>inWin(l[1],base,dur)).map(([t0,t,x,y,dir])=>({k:'strip',x,y,dir,hw:3,len:45,t0:t0-base,hit:t-base,t1:t-base+.5,...(first&&!(first=0)?{label:lab,ly:-150,ls:15}:{})}));};
// 死刑兩連：碎岩（扇形 120 度、約 10.6 公尺）→ 3～4 秒後山崩（扇形 90 度、約 15.6 公尺），都朝當時的第一仇恨。角度與長度是模擬器的估計值。
const buster=(base,dur)=>BUSTER.filter(b=>inWin(b[0],base,dur)).map(([t,x,y,dir,ab])=>ab===11106?{k:'cone',x,y,dir,w:120,r:10.6,t0:t-base-1.2,hit:t-base,label:'碎岩（死刑）',ly:60,ls:15}:{k:'cone',x,y,dir,w:90,r:15.6,t0:t-base-1.2,hit:t-base,label:'山崩（死刑）',ly:60,ls:15});
// 大地之重：腳下的圈，半徑 6，3 秒後爆。
const wotl=(base,dur)=>{let first=1;return WOTL.filter(w=>inWin(w[1],base,dur)).flatMap(([t0,t,pts])=>pts.map(([x,y])=>({k:'circle',x,y,r:6,t0:t0-base,hit:t-base,t1:t-base+.5,...(first&&!(first=0)?{label:'大地之重',ly:-100,ls:15}:{})})));};
// 炸彈：落地（半徑 4.3）後約 5.6 秒爆炸（半徑 6.3）。
const bombs=(base,dur)=>{const b=BOMBS.filter(x=>inWin(x[0],base,dur)||inWin(x[1],base,dur));return {adds:b.map(([l,e,x,y],i)=>({n:'bomb'+l+'_'+i,p:[x,y],t0:Math.max(0,l-base),t1:e-base+.3,col:'#44403c',ring:'#fbbf24',label:'炸',r:11,fs:12})),
 shapes:b.flatMap(([l,e,x,y])=>[...(l-base>0?[{k:'circle',x,y,r:4.3,t0:l-base-1.5,hit:l-base,t1:l-base+.3}]:[]),{k:'circle',x,y,r:6.3,t0:Math.max(0,l-base+.3),hit:e-base,t1:e-base+.5}])};};
const down=(n,x,y,t0,t1)=>({n:n+'x',p:[x,y],t0,t1,col:'#4b5563',ring:'#9ca3af',label:n,r:13,fs:11});

// 開場（4:50～5:18）：泰坦落在場中、大地之怒、碎岩 → 山崩（死刑）、大地之重 ×2。
// 三位輸出在第二發大地之重刻意留在圈裡倒地（施放 5:14.9 命中，死亡紀錄在 5:17.2）。
SCENES.g1={...IT,title:'開場',base:290.1,dur:27.9,boss:bossCut(290.1,318),bossGone:[[27.4,99]],face:[[0,'MT']],actors:RTT.g1,
 gone:{D1:[[25.1,99]],D2:[[25.1,99]],D3:[[25.1,99]]},
 adds:[down('D1',6.6,-.9,25.1,99),down('D2',6.9,-1.2,25.1,99),down('D3',7.8,-.1,25.1,99)],
 shapes:[flash(5.4,'大地之怒（全場）'),...buster(290.1,27.9),...lines(290.1,27.9),...wotl(290.1,27.9),
  {k:'text',at:[7,-1],dy:-56,text:'D1、D2、D3 留在圈裡（刻意倒地）',size:15,t0:22,t1:27.9}]};

// 第二次大地粉碎 → 三連桶 → 怒震（5:18～5:52）。泰坦跳到正北（0,-14）；外圈在 5:30.7 崩落，場地縮到半徑 16（時間取自模擬器）。
const B2=bombs(318,34),G=GAOLS.map(([r,b,e,x,y])=>({r,b:b-318,e:e-318,x,y}));
SCENES.g2={...IT,title:'三連桶',base:318,dur:34,boss:[[0,0,-14],[34,0,-14]],bossGone:[[0,2.5]],face:[[0,90],[2.5,'MT']],actors:RTT.g2,arenaR:[[0,20],[12.73,16]],
 gone:{D1:[[0,25.65]],D2:[[0,25.2]],D3:[[0,25.33]],ST:[[13.1,99]]},
 adds:[down('D1',6.6,-.9,0,25.65),down('D2',6.9,-1.2,0,25.2),down('D3',7.8,-.1,0,25.33),...B2.adds,
  ...G.map((g,i)=>({n:'gaol'+(i+1),p:[g.x,g.y],t0:g.b,t1:g.e,col:'#57534e',ring:'#d6d3d1',label:'',r:24,tag:'桶 '+(i+1)}))],
 shapes:[{k:'circle',x:0,y:-14,r:5,t0:0,hit:2.5,t1:3,label:'大地粉碎：落在正北',ly:70,ls:16},
  {k:'text',at:[0,10],text:'離落點越遠越好：全隊到正對面場邊',size:15,t0:0,t1:3.4},
  ...B2.shapes,
  {k:'text',at:[-9,-7],text:'大怒震：從泰坦往外擊飛',size:15,t0:7,t1:11},flash(11,'大怒震（擊飛 24 公尺）',120),
  {k:'text',at:[-1.5,-17.5],dx:-90,dy:20,text:'ST 在泰坦背後的場邊，掉出場外（刻意）',size:14,t0:8.5,t1:13.6},
  ...['H2','H1','D4'].map(on=>({k:'mark',on,col:'#fbbf24',t0:13.14,t1:18.05})),{k:'text',at:[-8,-8],text:'石牢點名：H2、H1、D4',size:15,t0:13.14,t1:17.3},
  ...lines(318,34),{k:'text',at:[0,-2],dx:-150,text:'三個石牢排在兩條地裂線中間',size:14,t0:15.3,t1:18.6},
  {k:'tether',a:'bomb334_5',b:'gaol1',col:'#fbbf24',t0:21.58,t1:22.3},{k:'tether',a:'gaol1',b:'gaol2',col:'#fbbf24',t0:21.93,t1:22.9},{k:'tether',a:'gaol2',b:'gaol3',col:'#fbbf24',t0:22.6,t1:23.5},
  ...[24.1,25.2,26.3,27.4,28.6,29.7,30.8,31.9].map((t,i)=>flash(t,'怒震 '+(i+1)+'/8',130))]};

// 大地之重 ×2 → 地裂 ×2（5:52～6:12）。ST 在 6:02 復活，復活後幾秒無敵，所以站在線上沒事。
SCENES.g3={...IT,title:'大地之重、地裂',base:352,dur:20,boss:bossCut(352,372),bossGone:[[19.6,99]],face:[[0,'MT']],actors:RTT.g3,arenaR:[[0,16]],
 gone:{ST:[[0,10.42]]},
 shapes:[...wotl(352,20),...lines(352,20),{k:'text',at:'ST',dy:44,text:'ST 剛復活（無敵中）',size:14,t0:10.5,t1:15.4}]};

// 第三次大地粉碎、第四個石牢（6:10～6:36）。泰坦跳到正東（14,0）；外圈在 6:25 崩落，場地縮到半徑 12。第四個石牢點 H1（6:22.0 關，6:29.9 打破）。
SCENES.g4={...IT,title:'第三次大地粉碎、第四個石牢',base:370,dur:26.5,boss:bossCut(370,396.5),bossGone:[[1.6,4.6]],face:[[0,'MT'],[4.6,180],[8,'MT']],actors:RTT.g4,arenaR:[[0,16],[14.98,12]],
 adds:[{n:'gaol4',p:[0,0],t0:11.97,t1:19.89,col:'#57534e',ring:'#d6d3d1',label:'',r:24,tag:'石牢（H1）'}],
 shapes:[{k:'circle',x:14,y:0,r:5,t0:1.6,hit:4.6,t1:5.1,label:'大地粉碎：落在正東',lx:-110,ly:-50,ls:16},
  {k:'text',at:[0,10],text:'全隊到正對面（正西）場邊',size:15,t0:1,t1:5.4},
  {k:'mark',on:'H1',col:'#fbbf24',t0:7,t1:11.97},{k:'text',at:[0,0],dy:-50,text:'第四個石牢點 H1：走到場中，大家打破',size:15,t0:7,t1:19.5},
  ...lines(370,26.5)]};

// 怒震 ×6、碎岩 → 山崩（6:36～6:52）。這一組死刑由 ST 接（6:36 換坦，6:53 換回 MT）。
SCENES.g5={...IT,title:'怒震、ST 接死刑',base:396,dur:16.5,boss:bossCut(396,412.5),face:[[0,'MT'],[.4,'ST']],actors:RTT.g5,arenaR:[[0,12]],
 shapes:[...[.6,1.7,2.8,3.9,5,6.1].map((t,i)=>flash(t,'怒震 '+(i+1)+'/6')),...buster(396,16.5),...lines(396,16.5)]};

// 四顆炸彈、大地之重 ×3、地裂 ×2（6:50～7:08）。
const B6=bombs(410,18);
SCENES.g6={...IT,title:'四顆炸彈繞場',base:410,dur:18,boss:bossCut(410,428),face:[[0,'ST'],[3.2,'MT']],actors:RTT.g6,arenaR:[[0,12]],
 adds:B6.adds,shapes:[...B6.shapes,...wotl(410,18),...lines(410,18)]};

// 收尾（7:06～7:32）：碎岩 → 山崩、大地之重 ×3、怒震 ×4，泰坦在 7:30 變成不可選。
SCENES.g7={...IT,title:'收尾',base:426,dur:26,boss:bossCut(426,452),bossGone:[[24.4,99]],face:[[0,'MT']],actors:RTT.g7,arenaR:[[0,12]],
 shapes:[...buster(426,26),...lines(426,26),...wotl(426,26),...[20,21.2,22.3,23.4].map((t,i)=>flash(t,'怒震 '+(i+1)+'/4'))]};
