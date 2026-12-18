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

