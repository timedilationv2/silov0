const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 article:'M5 2H15L20 7V22H5ZM14 2V8H20M9 12H16M9 16H15',
 layers:'M2 7 12 2 22 7 12 12ZM2 12 12 17 22 12M2 17 12 22 22 17',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 save:'M5 3H19V21L12 16 5 21Z',moon:'M20 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 20 15Z',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
 search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
 share:'M12 15V2M7 7L12 2 17 7M4 13V21H20V13',
 pin:'M14 3 21 10 18 10 14 15 14 19 5 10 9 10 14 5ZM4 20 9 15'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
function get(key){try{return localStorage.getItem(key)}catch{return null}}
let timer;
function notice(s){
 const out=$('output');out.textContent=s;out.hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>out.hidden=true,2700);
}
function storeValue(key,value){try{localStorage.setItem(key,value)}catch{notice('Changes will last only until reload.')}}
let saved=new Set(JSON.parse(get('silov-bookmarks')||'[]'));
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('#mode').innerHTML=dark?icon('sun')+'Light mode':icon('moon')+'Dark mode';
}
theme(get('silov0-theme')==='dark');
$('#mode').onclick=()=>{
 const dark=!document.documentElement.classList.contains('dark');
 theme(dark);storeValue('silov0-theme',dark?'dark':'light');
};
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const slug=t=>'#topic/'+encodeURIComponent(t);
function updateTopics(){$('#topics').innerHTML=[...new Set(posts.map(p=>p.topic))].map(t=>'<a href="'+slug(t)+'">'+escapeText(t)+'</a>').join('')}
updateTopics();
const labels={home:'Home',articles:'Articles',projects:'Projects',saved:'Bookmarks',threads:'Threads',research:'Research'};
const query=$('#query');
const root=location.href.split(/[?#]/)[0];
function card(p,full,pin){
 const url='#post/'+p.id,mark=saved.has(p.id);
 const date=new Date(p.date.length===10?p.date+'T12:00:00':p.date).toLocaleDateString('en-US',{month:'short',day:'numeric'});
 return `<article data-id="${p.id}">
 ${pin?'<div class="pin">'+icon('pin')+'Pinned project</div>':''}
 <span class="avatar">AK</span><div>
 <div class="by"><strong>Arsalan Khan</strong><time datetime="${p.date}">· ${date}</time><small><a href="${slug(p.topic)}">${escapeText(p.topic)}</a></small></div>
 ${pin||!p.title?'':'<h3><a href="'+url+'">'+escapeText(p.title)+'</a></h3>'}
 ${p.parts[0]}
 ${full?p.parts.slice(1).map(part=>'<div class="reply">'+part+'</div>').join(''):''}
 <div class="actions"><a href="${full?'#home':url}">${full?'← Home':p.parts.length>1?'Read thread ('+p.parts.length+') →':p.type+' ↗'}</a>
 ${p.editable?'<button data-edit>Edit</button><button data-delete>Delete</button>':''}
 <button data-save aria-label="Bookmark ${escapeText(p.title)}" aria-pressed="${mark}">${icon('save')}</button>
 <button data-share aria-label="Share ${escapeText(p.title)}">${icon('share')}</button></div></div></article>`;
}
const legacy={architecture:'running.html#storage',cards:'documentation.html#cards',table:'documentation.html#table','live-demo':'documentation.html#live-demo',samples:'documentation.html#live-demo','case-study':'history.html','api-reference':'api.html'};
function render(){
 const route=location.hash.slice(1)||'home';
 if(Object.hasOwn(legacy,route))return location.replace(legacy[route]);
 if(/^(faq|overview|try-review|report|standards|reader|main|purpose|demo-heading|start-heading)$/.test(route))return location.replace('analyzer.html#'+route);
 const search=query.value.trim().toLowerCase();
 const full=!search&&route.startsWith('post/');
 const match=posts.find(p=>route==='post/'+p.id);
 const topic=posts.find(p=>route===slug(p.topic).slice(1))?.topic;
 const title=search?'Search results':full?match?.type:topic||labels[route];
 $('h1').textContent=title||'Page unavailable';
 document.title=(full&&match?match.title:$('h1').textContent)+' · Arsalan Khan · Ember';
 all('nav a,#tabs a,#topics a').forEach(a=>a.toggleAttribute('aria-current',!search&&a.hash==='#'+route));
 const items=posts.filter(p=>{
 if(search)return [p.title,p.topic,p.type,...p.parts.map(html=>new DOMParser().parseFromString(html,'text/html').body.textContent)].join(' ').toLowerCase().includes(search);
 if(full)return p===match;
 if(topic)return p.topic===topic;
 switch(route){
 case 'home':return true;
 case 'saved':return saved.has(p.id);
 case 'research':return p.topic==='Research';
 case 'projects':return p.type==='Project';
 case 'threads':return p.parts.length>1;
 case 'articles':return p.type==='Article';
 }
 });
 const home=route==='home'&&!search;
 if(home)items.sort((a,b)=>Number(b.id==='checks')-Number(a.id==='checks'));
 $('#list').innerHTML=items.map(p=>card(p,full,home&&p.id==='checks')).join('')||
 '<p class="empty">'+(route==='saved'&&!search?'Use the bookmark icon to save posts on this device.':'No posts found. Try another topic.')+'</p>';
}
$('#list').onclick=async e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const id=btn.closest('article').dataset.id;
 if(btn.hasAttribute('data-edit')||btn.hasAttribute('data-delete'))return window.managePost(id,btn.hasAttribute('data-delete'));
 if(btn.hasAttribute('data-save')){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 storeValue('silov-bookmarks',JSON.stringify([...saved]));
 btn.setAttribute('aria-pressed',saved.has(id));
 if(location.hash==='#saved')render();
 }else{
 const url=root+'#post/'+id;
 try{await navigator.clipboard.writeText(url);notice(location.protocol==='file:'?'Local link copied · opens on this Mac':'Post link copied')}
 catch{$('dialog input').value=url;$('dialog').showModal();$('dialog input').select()}
 }
};
query.oninput=render;
function navigate(){query.value='';render();scrollTo(0,0)}
addEventListener('hashchange',navigate);
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&a.href.startsWith(root+'#'))navigate();
});
render();

window.refreshFeed=rows=>{
 posts=posts.filter(p=>!p.custom).concat(rows.filter(row=>{
   if(row.editable || row.type!=='Note' || row.parts.length!==1) return true;
   const body=new DOMParser().parseFromString(row.parts[0],'text/html').body.textContent.trim();
   return !['Hello World.','this is a test'].includes([row.title.trim(),body].filter(Boolean).join(' '));
 })).sort((a,b)=>b.date.localeCompare(a.date));
 updateTopics();render();
};
