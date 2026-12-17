import {Editor} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import purify from 'dompurify';
import {deviceStore,cloudStore} from './store.mjs';
const $=s=>document.querySelector(s),box=$('#compose'),bar=$('#author'),form=$('#postform'),kind=$('#kind'),title=$('#headline'),topic=$('#topic'),parts=$('#parts'),status=$('#draftState');
const local=deviceStore(),cfg=window.silovCloud,cloud=!!cfg.url&&location.protocol!=='file:';
const device=['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:';
let db,owner=cloud?null:device?'local':null,rows=[],draft,editors=[],preview=false,timer,queue=Promise.resolve();
const scope=()=>cloud?cfg.url+':'+owner:'device';
const clean=html=>purify.sanitize(html,{ALLOWED_TAGS:['p','strong','em','s','u','a','ul','ol','li','code','pre','h2','h3','blockquote','hr','br','img'],ALLOWED_ATTR:['href','src','alt']});
const msg=e=>status.textContent=e.message||String(e);
const button=(label,fn)=>{
 const b=document.createElement('button');b.type='button';b.textContent=label;
 b.onclick=async()=>{try{await fn()}catch(e){if(box.open)msg(e);else alert(e.message)}};return b;
};
function controls(){
 bar.hidden=!owner&&!cloud;bar.replaceChildren();
 if(!owner){
  if(cloud){
   const hint=document.createElement('small');hint.textContent='Author sign-in required to publish';
   const b=button('＋ Compose',()=>$('#signin').showModal());b.className='primary';bar.append(hint,b);
  }return
 }
 const hint=document.createElement('small');hint.textContent=cloud?'Author · Public feed':'Local feed · Only on this Mac';
 const compose=button(draft?'Resume draft':'＋ Compose',()=>openEditor(draft));compose.className='primary';
 bar.append(hint,compose);
 if(cloud)bar.append(button('Sign out',async()=>{try{await db.logout()}finally{location.reload()}}));
}
async function refresh(){
 rows=await db.list();
 draft=owner?await local.draft(scope()):null;
 window.refreshFeed(rows.map(p=>({id:p.id,title:String(p.title||''),date:p.date,type:['Thread','Article','Note'].includes(p.type)?p.type:'Note',topic:String(p.topic),parts:p.parts.map(clean),custom:true,editable:!!owner})));
 controls();
}
function snapshot(){
 return {...draft,published:false,title:title.value.trim(),topic:topic.value.trim(),type:kind.value,
 parts:editors.map(e=>clean(e.getHTML()))};
}
function cache(value){
 const key=scope();
 queue=queue.catch(()=>{}).then(()=>local.cache(key,value));
 return queue;
}
async function saveDraft(){
 clearTimeout(timer);draft=snapshot();
 try{await cache(draft);msg('Draft saved on this device.');controls();return true}
 catch{msg('Could not save draft. Keep this window open.');return false}
}
function changed(){clearTimeout(timer);msg('Saving…');timer=setTimeout(saveDraft,350)}
function destroy(){editors.forEach(e=>e.destroy());editors=[];parts.replaceChildren()}
async function addImage(file,editor){
 if(!file)return;
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>10000000)throw Error('Choose a PNG, JPEG or WebP under 10 MB.');
 const image=await createImageBitmap(file);
 const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(image.width,image.height));
 canvas.width=image.width*scale;canvas.height=image.height*scale;
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();
 const alt=prompt('Describe the image for readers who cannot see it.');
 if(alt!==null)editor.chain().focus().setImage({src:canvas.toDataURL('image/webp',.78),alt}).run();
}
function part(html=''){
 const row=document.createElement('div');row.className='part';
 row.innerHTML='<div class="tools"><span></span></div><div class="editor"></div>';
 parts.append(row);
 const tools=row.firstChild;
 const editor=new Editor({element:row.lastChild,extensions:[StarterKit.configure({link:{openOnClick:false},heading:{levels:[2,3]}}),Image.configure({allowBase64:true})],
 content:clean(html),onUpdate:changed,editorProps:{attributes:{'aria-label':'Post body',role:'textbox'},handleDrop:(_,ev)=>{
 const f=ev.dataTransfer.files[0];if(!f)return false;ev.preventDefault();addImage(f,editor).catch(msg);return true;
 }}});
 editors.push(editor);
 const chain=()=>editor.chain().focus();
 tools.append(button('Bold',()=>chain().toggleBold().run()),button('Code',()=>chain().toggleCodeBlock().run()),
 button('Link',()=>{const url=prompt('Enter an HTTPS link for the selected text');if(!url)return;
 if(!/^https?:\/\//i.test(url))throw Error('Use an http or https link.');
 if(editor.state.selection.empty)chain().insertContent({type:'text',text:url,marks:[{type:'link',attrs:{href:url}}]}).run();
 else chain().setLink({href:url}).run()}),
 button('Image',()=>{const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.onchange=()=>addImage(input.files[0],editor).catch(msg);input.click()}));
 if(editors.length>1)tools.append(button('Remove',()=>{
 if(!editor.isEmpty&&!confirm('Remove this part?'))return;
 editors.splice(editors.indexOf(editor),1);editor.destroy();row.remove();number();changed()
 }));
 number();
}
function number(){
 parts.querySelectorAll('.tools span').forEach((s,i)=>s.textContent=String(i+1)+' / '+editors.length);
 kind.disabled=editors.length>1||preview;
 $('#another').hidden=preview||kind.value==='Article';
}
function setPreview(value){
 preview=value;
 for(const e of editors)e.setEditable(!value,false);
 parts.querySelectorAll('.tools').forEach(t=>t.hidden=value);
 title.readOnly=topic.readOnly=value;
 $('#previewPost').textContent=value?'Edit':'Preview';
 $('#previewPost').setAttribute('aria-pressed',value);
 number();
}
function openEditor(p){
 destroy();draft=p||{id:crypto.randomUUID(),parts:[''],type:'Note'};
 title.value=draft.title||'';topic.value=draft.topic||'';kind.value=draft.type;
 draft.parts.forEach(part);setPreview(false);
 $('#composer-title').textContent=draft.date?'Edit post':'New post';
 $('#publish').textContent=draft.date?'Save changes':cloud?'Publish publicly':'Publish on this Mac';
 msg(cloud?'Drafts stay on this device.':'Only visible in this browser on this Mac.');
 box.showModal();editors[0].commands.focus('end');
}
$('#another').onclick=()=>{kind.value='Thread';part();editors.at(-1).commands.focus();changed()};
kind.onchange=()=>{number();changed()};title.oninput=topic.oninput=changed;
$('#previewPost').onclick=()=>setPreview(!preview);
async function close(){
 if(!(await saveDraft()))return;
 box.close();destroy();
}
$('#closeEditor').onclick=close;box.oncancel=e=>{e.preventDefault();close()};
$('#discard').onclick=async()=>{
 if(!confirm('Discard this draft? Published posts will stay unchanged.'))return;
 clearTimeout(timer);await cache(null);draft=null;box.close();destroy();controls();
};
form.onsubmit=async ev=>{
 ev.preventDefault();
 const btn=$('#publish');if(btn.disabled)return;
 if(editors.some(e=>!e.getText().trim()&&!e.getHTML().includes('<img')))return msg('Write something in each part first.');
 if(kind.value==='Thread'&&editors.length<2)return msg('Add another part or choose Note.');
 if(kind.value==='Article'&&!title.value.trim())return msg('Give your article a title.');
 const p=snapshot();p.topic||='Notes';
 if(new Blob([JSON.stringify(p)]).size>2900000)return msg('This post is too large. Remove an image or split it into two posts.');
 btn.disabled=true;clearTimeout(timer);
 try{
  p.date||=new Date().toISOString();p.published=true;
  await db.save(p);await cache(null);draft=null;box.close();destroy();
  $('#query').value='';location.hash='post/'+p.id;
  await refresh();
 }catch(e){if(box.open)msg(e);else alert(e.message)}
 finally{btn.disabled=false}
};
window.managePost=async(id,remove)=>{
 const p=rows.find(x=>x.id===id);if(!owner||!p)return;
 if(remove){
 if(!confirm('Permanently delete this post and all its parts?'))return;
 try{await db.remove(id);if(draft?.id===id)await cache(null);location.hash='home';await refresh()}catch(e){alert(e.message)}
 }else if(draft&&draft.id!==id)alert('Finish or discard the existing draft first.');
 else openEditor(draft||p);
};
const login=$('#signin'),[email,code]=login.querySelectorAll('input');
const loginForm=login.querySelector('form'),submitLogin=login.querySelector('.primary'),message=login.querySelector('p');
const resend=button('Send a fresh link',()=>sendLink());
resend.hidden=true;loginForm.append(resend);
async function sendLink(){
 if(submitLogin.disabled||!email.reportValidity())return;
 submitLogin.disabled=resend.disabled=true;
 try{
  await db.send(email.value.trim());
  code.hidden=false;code.required=true;code.value='';email.readOnly=true;
  message.textContent='Open the newest email and use its link once. If the email contains a code instead, enter it below.';
  submitLogin.textContent='Verify code';resend.hidden=false;
 }catch(e){message.textContent=e.message}
 finally{submitLogin.disabled=resend.disabled=false}
}
login.addEventListener('close',()=>{
 code.hidden=true;code.required=false;code.value='';email.readOnly=false;
 resend.hidden=true;submitLogin.textContent='Send sign-in email';
 message.textContent='Only approved authors can publish.';
});
loginForm.onsubmit=async e=>{
 e.preventDefault();
 if(code.hidden)return sendLink();
 try{owner=await db.verify(email.value,code.value.trim());login.close();await refresh()}
 catch(error){message.textContent=error.message}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.open)saveDraft()});
async function start(){
 if(!cloud&&!device)return;
 db=cloud?cloudStore(cfg):local;
 if(cloud){
  const response=new URLSearchParams(location.hash.slice(1));
  if(response.has('access_token')||response.has('error_description')){
   history.replaceState(null,'',location.pathname);
   try{
    if(!response.has('access_token'))throw Error('Sign-in link expired. Request a fresh link.');
    owner=await db.acceptLink(response.get('access_token'));
   }catch(e){message.textContent=e.message;login.showModal()}
  }
 }
 await refresh();
 for(const a of document.querySelectorAll('#topics a'))$('#suggestions').append(new Option(a.textContent));
}
start().catch(e=>{bar.hidden=false;bar.textContent='Publishing unavailable. '+e.message});
