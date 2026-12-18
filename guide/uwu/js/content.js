// 每個階段一頁：資料在 data/<階段>.js，這裡只放版面設定。
const PAGES={
 garuda:{dir:'garuda',ids:['read-map','awakening','role-notes','mechanisms','macro','video','notes','sources'],mech:3,map:0,roles:2,macro:4,keyAt:1,
  key:'<div class="status-key"><span><img class="status-icon" src="assets/以太供給_4層.png" alt="以太供給 4 層">以太供給 4 層</span><span><img class="status-icon" src="assets/覺醒.png" alt="覺醒">覺醒</span></div>',
  video:{id:'Sb6NfNCUWtM',label:'みんとっと · 風神階段',title:'みんとっと：風神階段原版影片'}},
 ifrit:{dir:'ifrit',ids:['read-map','overview','role-notes','mechanisms','notes'],mech:3,map:-1,roles:2,macro:-1,keyAt:-1,key:'',video:null},
 titan:{dir:'titan',ids:['read-map','overview','role-notes','mechanisms','notes'],mech:3,map:-1,roles:2,macro:-1,keyAt:-1,key:'',video:null},
};
let guideMarkdown='',CLIPS=[],bulletRoles=[];export let PG=PAGES.garuda;
export function setPhase(name,data){PG=PAGES[name];({guideMarkdown,CLIPS,bulletRoles}=data);}
export const roles=['MT','ST','H1','H2','D1','D2','D3','D4'];
export const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(text){
 let s=escapeHTML(text);
 s=s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_,alt,src)=>`<img src="${src}" alt="${alt}" class="${src.startsWith('assets/')?'status-icon':'diagram'}" loading="lazy">`);
 s=s.replace(/\[([^\]]+)\]\((assets\/[^)]+\.mp3)\)/g,'<audio class="cue" controls preload="none" src="$2" aria-label="$1"></audio>');
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
 s=s.replace(/\[([^\]]+)\]\((\.\/[^)]*)\)/g,'<a href="$2">$1</a>');
 s=s.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
 if(!s.includes('href=')&&!s.includes('<img'))s=s.replace(/https?:\/\/[^\s<]+/g,'<a href="$&" target="_blank" rel="noopener noreferrer">$&</a>');
 return s;
}
export function markdown(text,{mechanism=-1,roleTable=false}={}){
 const lines=text.trim().split('\n');let out='',i=0,bullet=0;
 while(i<lines.length){const l=lines[i];if(!l.trim()){i++;continue;}
  if(l.startsWith('```')){const code=[];while(++i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i]);out+=`<pre id="macro-text" tabindex="0"><code>${escapeHTML(code.join('\n'))}</code></pre>`;i++;continue;}
  if(l.startsWith('|')){const rows=[];while(i<lines.length&&lines[i].startsWith('|'))rows.push(lines[i++]);const cells=l=>l.slice(1,-1).split('|').map(x=>x.trim());out+='<div class="table-scroll"><table'+(roleTable?' class="role-table"':'')+'><thead><tr>'+cells(rows[0]).map(c=>`<th scope="col">${inline(c)}</th>`).join('')+'</tr></thead><tbody>';
   for(const row of rows.slice(2)){const cs=cells(row);const target=roleTable?(cs[0].includes('所有人')?'*':roles.filter(r=>cs[0].includes(r)).join(' ')):'';out+=`<tr${roleTable?` data-roles="${target}"`:''}>`+cs.map((c,j)=>`<${j?'td':'th scope="row"'}>${inline(c)}</${j?'td':'th'}>`).join('')+'</tr>';}
   out+='</tbody></table></div>';continue;}
  if(l.startsWith('- ')){out+='<ul'+(mechanism>=0?' class="instructions"':'')+'>';while(i<lines.length&&lines[i].startsWith('- ')){const target=bulletRoles[mechanism]?.[bullet++]||'*';out+=`<li${mechanism>=0?` data-roles="${target}" data-order="${bullet}">`: '>'}${inline(lines[i++].slice(2))}</li>`;}out+='</ul>';continue;}
  if(l.startsWith('> ')){out+='<p class="intro">'+inline(l.slice(2))+'</p>';i++;continue;}
  if(l.startsWith('### ')){out+='<h3>'+inline(l.slice(4))+'</h3>';i++;continue;}
  if(l.startsWith('{%youtube')){if(PG.video)out+=`<div class="video-shell"><button type="button" id="load-video" hidden>載入原版影片</button><p>${PG.video.label}</p><a href="https://www.youtube.com/watch?v=${PG.video.id}" target="_blank" rel="noopener noreferrer">在 YouTube 開啟影片</a></div>`;i++;continue;}
  const para=[];while(i<lines.length&&lines[i].trim()&&!/^(?:- |\||### |```|> |{%youtube)/.test(lines[i]))para.push(lines[i++]);out+=`<p${para[0]?.startsWith('出現時間')?' class="timing"':''}>${inline(para.join('\n'))}</p>`;
 }
 return out;
}
export function sections(){return guideMarkdown.split(/^## /m).slice(1).map(s=>{const p=s.indexOf('\n');return {title:s.slice(0,p),body:s.slice(p+1)};});}
export function navigation(){const list=sections();return list.map((s,i)=>`<a href="#${PG.ids[i]}">${escapeHTML(s.title)}</a>`+(i===PG.mech?'<ol>'+CLIPS.map((c,n)=>`<li><a href="#${c[0]}"><span>${String(n+1).padStart(2,'0')}</span>${escapeHTML(c[4])}</a></li>`).join('')+'</ol>'+(guideMarkdown.includes('只需要補血')?'<a href="#healing">只需要補血的招式</a>':''):'')).join('');}
export function renderPage(){
 const intro=guideMarkdown.split(/^## /m)[0].replace(/^# .*\n/,'');
 let html=`<header class="page-heading"><h1>塔塔露也能過的<br>絕神兵攻略</h1>${markdown(intro)}</header>`;
 sections().forEach((s,i)=>{const ids=PG.ids;
  html+=`<section id="${ids[i]}" class="chapter" aria-labelledby="heading-${ids[i]}"><h2 id="heading-${ids[i]}">${escapeHTML(s.title)}</h2>`;
  if(i===PG.mech){const parts=s.body.split(/^### /m).slice(1);parts.forEach((p,n)=>{const split=p.indexOf('\n'),title=p.slice(0,split),body=p.slice(split+1);if(n<CLIPS.length){const c=CLIPS[n];html+=`<article id="${c[0]}" class="mechanism" aria-labelledby="heading-${c[0]}"><h3 id="heading-${c[0]}">${escapeHTML(title)}</h3><div class="player" data-clip="${c[0]}"><img class="fallback diagram" src="${PG.dir}/${c[0]}.gif" alt="${escapeHTML(c[4])}：八人站位預錄動畫" width="640" height="900" loading="lazy"><p class="fallback-note">預錄動畫備援；互動播放器載入後可暫停、逐步查看。</p></div>${markdown(body.replace(/!\[\]\(\w+\/[a-z]\d+\.gif\)/,''),{mechanism:n})}</article>`;}else{html+=`<div ${n===CLIPS.length?'id="healing"':''} class="subsection"><h3>${escapeHTML(title)}</h3>${markdown(body)}</div>`;}});
  }else if(i===PG.map){const b=s.body.replace(/!\[\]\(garuda\/markers.png\)/,'');html+=`<div class="map-intro"><img src="garuda/markers.png" width="640" height="900" alt="場標圖：上北下南，A 北、B 東、C 南、D 西" class="diagram" fetchpriority="high">${markdown(b)}</div>`;
  }else{html+=markdown(s.body,{roleTable:i===PG.roles});if(i===PG.keyAt)html+=PG.key;if(i===PG.macro)html+='<button type="button" id="copy-macro" hidden>複製巨集</button><p id="copy-status" class="status-message" role="status"></p>';}
  html+='</section>';
 });return html;
}
