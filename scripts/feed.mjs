import {readFileSync as read,readdirSync,writeFileSync} from 'node:fs';
import {marked} from 'marked';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const posts=readdirSync('writing').filter(f=>f.endsWith('.md')).map(file=>{
 const [line,...body]=read('writing/'+file,'utf8').split(/\r?\n/);
 const [date,type,topic,title]=line.split(' | ');
 const id=file.slice(0,-3);
 if(!title||!/^\d{4}-\d\d-\d\d$/.test(date)||!/^[a-z0-9-]+$/.test(id))throw Error(file);
 return {id,date,type,topic,title,parts:body.join('\n').split(/^---$/m).map(s=>marked.parse(s))};
}).sort((a,b)=>b.date.localeCompare(a.date));
writeFileSync('feed-data.js','window.posts='+JSON.stringify(posts,null,2)+';\n');
