// 可選：改完資料後同步「停用 JavaScript」版本；部署本身不需要執行。
import {readFile,writeFile} from 'node:fs/promises';
import {renderPage,navigation} from './content.js';
const target=new URL('../index.html',import.meta.url);
let html=await readFile(target,'utf8');
html=html.replace(/<!-- NAV START -->[\s\S]*?<!-- NAV END -->/,'<!-- NAV START -->'+navigation()+'<!-- NAV END -->');
html=html.replace(/<!-- CONTENT START -->[\s\S]*?<!-- CONTENT END -->/,'<!-- CONTENT START -->'+renderPage()+'<!-- CONTENT END -->');
await writeFile(target,html);console.log('已同步靜態備援內容。');
