// 火神階段的場景。座標：x 東為正、y 南為正，單位公尺，場地半徑 20；base＝場景 t=0 對應的戰鬥秒數。
// 八個人與火神的走位直接取自回放（data/replay-ifrit.js，2026-11-19 第 13 場），不排開、不美化。
// 招式的時間取自同一場回放的施放紀錄；範圍大小取自模擬器整理的技能資料（sim/uwu-ifrit.js 的 CFG）。
// 不是回放的東西都在該處註明：光輝炎柱的範圍、四隻火神出現的時間、f5（45 度）整段。
import {RTI} from './replay-ifrit.js';
export const SCENES={};
const r2=v=>Math.round(v*100)/100;
const posAt=(p,t)=>{if(t<=p[0][0])return p[0].slice(1);for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i],u=(t-a[0])/(b[0]-a[0]||1);return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}return p.at(-1).slice(1);};
// 本體的一般走位（戰鬥秒 a～b）。247.1 秒那一筆是分身的座標、266～282 秒是四連衝，兩者都不是本體的位置，拿掉。
const BOSS=RTI.boss.filter(q=>!(q[0]>247&&q[0]<247.15&&q[1]>19)&&!(q[0]>266.2&&q[0]<282.2));
const bossCut=(a,b)=>[[0,...posAt(BOSS,a)],...BOSS.filter(q=>q[0]>a&&q[0]<b).map(q=>[r2(q[0]-a),q[1],q[2]]),[r2(b-a),...posAt(BOSS,b)]];
// 取樣空檔的兩處補點（都不是回放座標，其餘一律照回放）：
// D4 在 3:23.1～3:26.1 沒有取樣，直線內插會讓他停在自己第 3 圈地火裡；補一個繼續沿場邊往西南釘子跑的點。
// ST 在 4:32.3～4:34.8 沒有取樣，直線內插會讓他在第 1 隻衝過來前就起跑、擦到衝鋒邊緣；其他人都是 4:34.8 才動，所以讓他原地等到第 1 隻衝完。
const addPt=(p,pt)=>[...p.filter(q=>q[0]<pt[0]),pt,...p.filter(q=>q[0]>pt[0])];
const F2={...RTI.f2,D4:addPt(RTI.f2.D4,[22.3,-10.5,8.5])},F4A={...RTI.f4,ST:addPt(RTI.f4.ST,[25.05,-17.2,-.9]),D2:RTI.f4.D1},F6={...RTI.f6,D2:RTI.f6.D1};
const IF={noPush:1,bossName:'火神',bossCol:'#b45309',bossAwakeCol:'#1e40af',bossAwakeRing:'#93c5fd',legend:'藍色火神＝本體（覺醒）',foot:'黃框：疊在同一點的人'};
const FIRE='255,151,76',SHARE='74,222,128';
const flash=(t,label,ly=-150)=>({k:'circle',x:0,y:0,r:20,t0:t,hit:t,t1:t+.7,label,ly,ls:20});
// 烈焰焚燒：火神正面 120 度、15 公尺的扇形，朝著接王的坦克。
const incin=(hits,who)=>hits.map((h,i)=>({k:'cone',at:'boss',to:who,w:120,r:15,t0:h-1.2,hit:h,...(i?{}:{label:'烈焰焚燒 ×3',ly:150,ls:15})}));
// 灼熱：帶著的人身邊 14 公尺每 6 秒炸一次。虛線圈跟著人走，炸的那一下變實色。
const sear=(who,t0,t1,pulses,lab=1)=>[{k:'mark',on:who,col:'#fb923c',t0,t1},{k:'circle',at:who,r:14,t0,t1,soft:1,...(lab?{label:'灼熱（'+who+'）',ly:-214,ls:14}:{})},...pulses.map(h=>({k:'circle',at:who,r:14,t0:h,hit:h,t1:h+.5,soft:1}))];
// 地火：每一輪兩個圈，出在被點的兩個人（D3、D4）腳下，3 秒後爆炸。回放的施放紀錄沒有落點，所以落點＝出圈那一刻 D3、D4 的回放位置。
const erupt=(rt,base,t0s,hits)=>t0s.flatMap((t0,i)=>['D3','D4'].map((w,j)=>{const [x,y]=posAt(rt[w],t0-base);return {k:'circle',x:r2(x),y:r2(y),r:8,t0:t0-base,hit:hits[i]-base,...(i||j?{}:{label:'地火',ly:-126,ls:15})};}));
// 深紅旋風：寬 18 公尺的直線，從場邊衝到對面。
const dash=(x,y,dir,t0,hit,extra={})=>({k:'strip',x,y,dir,hw:9,t0,hit,t1:hit+.5,...extra});
const runner=(n,x,y,t0,hit,o={})=>({n,p:[[0,x,y],[hit,x,y],[hit+.35,-x,-y]],t0,t1:hit+.5,col:'#b45309',r:20,fs:15,ring:'#fef08a',...o});
const BLUE={col:'#1e40af',ring:'#93c5fd',glow:'#60a5fa'};
// 回放這場 D2 在 4:09 之後倒地、沒有座標。照打法他這段沒有別的工作、跟著人群走，所以 4:09 之後 D2 直接用 D1（另一位近戰）的回放走位，兩人會疊在同一點。

// 登場（2:32～3:03）：深紅旋風＋光輝炎柱、地獄之火炎、火神爆裂、烈焰焚燒 ×3。
// 光輝炎柱會蓋滿全場，只留一個安全點（在衝鋒路線兩側的正點其中一邊）。每一根的位置回放沒有紀錄，所以不畫個別的圈：
// 整個場地塗成危險，只在回放裡八個人實際躲的地方（正南場邊）留一個洞。洞的大小是示意。
SCENES.f1={...IF,title:'登場',base:152,dur:31,boss:[[0,-19.5,0],[3.26,-19.5,0],[3.6,19.5,0],[7.69,19.5,0],[7.7,0,0],[31,0,0]],bossGone:[[0,.3],[3.6,7.7]],face:[[0,0],[7.7,'ST']],actors:RTI.f1,
 shapes:[dash(-19.5,0,0,.3,3.26,{label:'深紅旋風',ly:-150,ls:16}),
  {k:'donut',x:.5,y:14.8,r1:4.5,r2:45,t0:.3,hit:4.28,t1:4.9,label:'光輝炎柱（蓋滿全場）',ly:-330,ls:15},
  {k:'text',at:[.5,14.8],dx:120,dy:-20,text:'唯一的安全點',size:16,col:'#86efac',t0:.3,t1:4.9},
  flash(10.53,'地獄之火炎（全場）'),
  {k:'text',at:[0,0],dy:150,text:'火神爆裂：有群盾就不會被推',size:16,t0:15.68,t1:18.6},flash(18.68,'火神爆裂（擊退）',150),
  ...incin([21.5,24.63,28.75],'ST')]};

// 釘子（3:03～3:40）：換坦、炎獄之鎖（ST＋D1）、灼熱（H1）、第一輪地火、照 1→2→3→4 打釘子。
// 釘子位置與被打掉的時間取自回放；數字是擊殺順序（逆 Z：東南 → 北 → 西南 → 西）。
SCENES.f2={...IF,title:'釘子',base:183,dur:37,boss:bossCut(183,220),bossGone:[[35.56,99]],face:[[0,'MT']],actors:F2,
 // 釘子剛出現、放地火的時候不標數字（免得以為可以先打掉）；地火炸完（3:27.4）才標擊殺順序。
 adds:[[7,7,25.94],[0,-10,28.17],[-7,7,30.55],[-10,0,31.8]].flatMap(([x,y,t1],i)=>[{n:'nailA'+(i+1),p:[x,y],t0:.88,t1:24.4,col:'#7f1d1d',ring:'#fca5a5',label:'',r:11,fs:13,...(i===1?{tag:'炎獄之楔'}:{})},{n:'nail'+(i+1),p:[x,y],t0:24.4,t1,col:'#7f1d1d',ring:'#fca5a5',label:String(i+1),r:11,fs:13}]),
 // 四根釘子排成梯形（回放座標）。釘子剛出現時只畫梯形的四條邊（灰線）；擊殺順序的黃線（逆 Z）只在開始打釘子時出現。放地火時都不畫，免得蓋住地火。
 shapes:[...[['nail1','nail2'],['nail2','nail4'],['nail4','nail3'],['nail3','nail1']].map(([a,b])=>({k:'tether',a,b,col:'#94a3b8',t0:.88,t1:13.6})),
  {k:'text',at:[0,13.5],text:'四根釘子排成梯形',size:15,t0:.88,t1:13.6},
  ...[['nail2','nail4'],['nail3','nail1']].map(([a,b])=>({k:'tether',a,b,col:'#64748b',t0:24.4,t1:31.8})),...[['nail1','nail2'],['nail2','nail3'],['nail3','nail4']].map(([a,b])=>({k:'tether',a,b,col:'#fde047',t0:24.4,t1:31.8})),
  {k:'text',at:[0,13.5],text:'黃線＝擊殺順序（逆 Z）',size:15,t0:24.4,t1:31.8},
  {k:'tether',a:'ST',b:'D1',col:'#f87171',t0:9.95,t1:31},{k:'text',at:[-9,-9],text:'炎獄之鎖：ST ↔ D1',size:15,col:'#fecaca',t0:9.95,t1:15.5},
  ...sear('H1',13.08,31.04,[18.13,24.15,30.19]),
  ...erupt(F2,183,[198.4,200.3,202.3,204.3],[201.35,203.32,205.32,207.33]),
  ...[25.94,28.17,30.55,31.8].map((t,i)=>({k:'text',at:[0,0],dy:-150,text:'釘子 '+(i+1)+' 打掉（全場傷害）',size:16,col:'#fff',t0:t,t1:t+1.1}))]};

// 火神跳走再回來（3:39～4:09）：中央地獄之火炎、灼熱（H2）、第二輪地火、全隊西南角、兩隻分身深紅旋風。
SCENES.f3={...IF,title:'西南角',base:219,dur:30.6,boss:bossCut(219,249.6),bossGone:[[0,3.6]],awake:3.6,face:[[0,90],[11.8,'MT']],actors:RTI.f3,
 adds:[runner('c1',0,19.5,24.6,28.12,{label:'分身'}),runner('c2',19.5,0,24.6,28.12,{label:'分身'})],
 shapes:[flash(6.57,'地獄之火炎（全場）'),
  ...sear('H2',15.83,31,[20.88,26.92]),
  ...erupt(RTI.f3,219,[237.1,239.1,241.1,243.1],[240.1,242.07,244.09,246.1]),
  dash(0,19.5,-90,25.1,28.12,{label:'分身深紅旋風 ×2',lx:60,ly:-150,ls:15}),dash(19.5,0,180,25.1,28.12)]};

// 烈焰碎擊＋四連深紅旋風（4:09～4:43）。藍火（本體）是第 4 隻（正西）：全隊從正西順時針跑 90 度到正北。
// 四隻的位置、衝的時間、十字的時間取自回放；四隻「出現」的時間（4:27.6）取自模擬器，回放沒有這筆。
const DASH=[[13.7,13.7,-135,270.66,273.645],[0,-19.5,90,272.09,275.076],[-13.7,13.7,-45,273.47,276.461],[-19.5,0,0,274.9,277.893]];
const four=(base,real)=>({adds:DASH.map(([x,y,,,hit],i)=>runner('i'+(i+1),x,y,267.6-base,hit-base,{label:String(i+1),...(i===real?{...BLUE,tag:'藍火＝本體'}:{})})),
 // 遊戲裡深紅旋風沒有地面預兆；圖上的路線是輔助線，一次只顯示「下一條」（上一隻衝完才出現）。
 shapes:[...DASH.map(([x,y,dir,,hit],i)=>dash(x,y,dir,(i?DASH[i-1][4]+.5:hit-3)-base,hit-base,{label:'第 '+(i+1)+' 隻',lx:Math.round(-x*4),ly:Math.round(-y*4),ls:15})),
  // 十字：本體衝完 2.1 秒後。本體在正點 → 打兩條斜線（X）；本體在斜點 → 打正十字（＋）。寬 10 公尺。
  ...(DASH[real][0]&&DASH[real][1]?[[-20,0,0],[0,-20,90]]:[[-14.2,-14.2,45],[-14.2,14.2,-45]]).map(([x,y,dir],j)=>({k:'strip',x,y,dir,hw:5,t0:DASH[real][4]-base+.4,hit:DASH[real][4]-base+2.14,t1:DASH[real][4]-base+2.9,col:'96,165,250',...(j?{}:{label:'十字火焰',ly:real===3?40:60,lx:real===3?0:90,ls:15})}))]});
const F4=four(249,3);
SCENES.f4={...IF,note:'藍火＝第 4 隻（正西）',title:'烈焰碎擊、四連深紅旋風',base:249,dur:34,boss:[[0,-9.1,7.9],[17.1,-9.1,7.9],[33.27,-9.1,7.9],[33.28,0,0],[33.7,0,-1.1],[34,0,-3.2]],bossGone:[[17.1,33.28]],awake:0,face:[[0,'MT']],actors:F4A,
 adds:F4.adds,
 shapes:[...sear('H2',0,15.82,[2.95,8.99,15.01]),...sear('H1',3.94,33.9,[8.99,15.01,21.03,27.06,33.1]),
  {k:'circle',at:'D4',r:4,t0:8.23,hit:13.23,col:SHARE,label:'烈焰碎擊（分攤）',ly:-78,lx:90,ls:15},
  ...F4.shapes,
  {k:'text',at:[2,-7],text:'① 先站第 4 隻正前方',size:16,t0:20,t1:25.6},
  {k:'text',at:[0,-5],text:'② 順時針跑 90 度 → 正北',size:16,t0:25.7,t1:33}]};

// 45 度（示意，不是回放）：藍火是第 3 隻（西南）。跑之前的走位是 f4 的回放，第 1 隻衝完後改成只跑 45 度到西北。
// 終點＝回放裡每個人在正北的站位往回轉 45 度；H1（帶灼熱、在對面）同樣少轉 45 度。
// 規則的佐證：同一份報告第 7 場藍火是第 3 隻，全隊從第 4 隻前方順時針 45 度收尾；那一場的取樣太稀，不能直接拿來畫。
const back45=([x,y])=>[r2(.7071*x+.7071*y),r2(-.7071*x+.7071*y)];
const SPLIT=274.9,ARR=277.2;
const F5=four(264,2);
SCENES.f5={...IF,note:'示意：藍火＝第 3 隻（西南）',title:'四連深紅旋風（45 度）',base:264,dur:18,boss:[0,0],bossGone:[[0,99]],awake:0,
 actors:Object.fromEntries(Object.entries(F4A).map(([r,p])=>{const q=p.map(([t,x,y])=>[r2(t-15),x,y]).filter(a=>a[0]>=0&&a[0]<SPLIT-264);
  return [r,[[0,...posAt(p,15)],...q,[SPLIT-264,...posAt(p,SPLIT-249)],[ARR-264,...back45(posAt(p,30.5))],[18,...back45(posAt(p,30.5))]]];})),
 adds:F5.adds,
 shapes:[...sear('H1',0,18,[6.03,12.06]),...F5.shapes,
  {k:'text',at:[2,-7],text:'① 先站第 4 隻正前方',size:16,t0:5,t1:10.6},
  {k:'text',at:[3,-9],text:'② 順時針只跑 45 度 → 西北',size:16,t0:10.7,t1:18}]};

// 收尾（4:42～5:00）：火神回到場中，MT 拉到正北場邊接烈焰焚燒 ×3。回放這場在第三輪地火前就打死了，所以沒有第三輪地火的圖。
SCENES.f6={...IF,title:'收尾',base:282,dur:18.7,boss:bossCut(282,300.7),bossGone:[[0,.28]],awake:0,face:[[0,'MT']],actors:F6,
 shapes:[...sear('H1',0,.9,[.1],0),...incin([4.25,7.37,11.47],'MT')]};
