(()=>{
const one=s=>document.querySelector(s), editor=one('article[contenteditable][aria-label="Document"]'),home=one('#tabs')&&one('#list'),prefix='silov-doc-',old='silov-preview-v1'
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const go=path=>location.assign(path)
function create(title,body){
 if(location.protocol==='file:'){alert('Open the hosted Ember site to share drafts between pages.');return}
 const id=crypto.randomUUID()
 try{localStorage.setItem(prefix+id,JSON.stringify({title,body:'',text:body,modified:Date.now()}))}
 catch{alert('Browser storage unavailable. Free up space or allow site storage.');return}
 go('writer.html?id='+id)
}
const sample='When a customer reports a missing order, look up the order number. Check tracking. If tracking says delivered, ask the customer to check the delivery location. Escalate unresolved cases to support. Record the case number.'
const template='Purpose\n\nBefore you begin\n\nProcedure\n1. \n2. \n\nVerify the result\n\nExceptions and escalation\n'
const host=document.createElement('div')
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
:host{font:15px/1.5 system-ui;color:#212239;color-scheme:light}
*{box-sizing:border-box}button,select,input,textarea{font:inherit;border:1px solid #dadbea;border-radius:9px;background:white;color:inherit;padding:9px 12px}
button{cursor:pointer;font-weight:550}button:hover{background:#edeafa}button:disabled{opacity:.55;cursor:default}
.primary{background:#593fc3;color:white;border-color:transparent}.primary:hover{background:#4329a0}
#launch{position:fixed;bottom:24px;right:22px;z-index:140;box-shadow:0 4px 18px #27204130;border-radius:24px;padding:11px 18px}
dialog{border:none;color:inherit;background:#fafafe;position:fixed;margin:0 0 0 auto;width:min(444px,100vw);max-width:100vw;height:100dvh;max-height:100dvh;padding:22px;box-shadow:-8px 0 32px #21223920}
dialog::backdrop{background:#15132744}
header,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px}header{justify-content:space-between}
b{font-size:19px}small,label{display:block;margin:10px 0 5px}small{color:#575a70}label{font-weight:600}
textarea,input,select{width:100%}textarea{resize:vertical}a{color:#5032b4}
#result{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:14px;border:1px solid #dfdfec;border-radius:10px;margin:12px 0}
#result:empty,[hidden]{display:none!important}#docs button{text-align:left;width:100%;margin:4px 0;overflow-wrap:anywhere}
@media print{ :host{display:none} }
</style>
<button class="primary" id="launch">✦ AI & drafts</button>
<dialog aria-label="Ember writing tools"><header><b>Ember Assistant</b><button id="close" aria-label="Close">✕</button></header>
<div class="row"><button id="start">New document</button><button id="sop">SOP template</button><button id="library">Drafts</button></div>
<div id="docs" hidden></div>
<label for="model">Choose how to work</label>
<select id="model"><option value="local">On this device · browser AI</option><option value="cloud">OpenRouter · free models</option></select>
<small id="help"></small>
<div id="cloud" hidden><small><a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer">Create an OpenRouter key ↗</a> and paste it below. Only the task and text below go to OpenRouter and its chosen provider when you run AI. Free limits apply. The key clears when you close this panel.</small>
<input aria-label="OpenRouter key" type="password" autocomplete="off" placeholder="Your API key"></div>
<label for="task">Task</label><select id="task"><option>Ask a question</option><option>Turn notes into an SOP</option><option>Rewrite clearly</option><option>Find missing steps</option><option>Summarize</option><option>Explain in plain language</option></select>
<label for="source">Question or text to use</label><textarea rows="6" id="source" placeholder="Paste notes or ask a question"></textarea>
<div class="row"><button id="sample">Try sample notes</button><button id="context">Use selection</button></div>
<div class="row"><button id="run" class="primary">Run AI</button><button id="stop" hidden>Stop</button><button id="direct">Open text in Writer</button></div>
<small id="status" role="status"></small><div id="result"></div>
<div class="row" id="actions" hidden><button class="primary" id="accept">Open as new draft</button><button id="append">Append to document</button><button id="reject">Discard</button></div>
<div class="row"><a href="index.html">Home</a> · <a href="workspace.html">Workspace</a> · <a href="analyzer.html">Analyzer</a></div></dialog>`
const el=s=>root.querySelector(s),on=(s,f)=>el('#'+s).onclick=f
const panel=el('dialog'),source=el('#source'),task=el('#task'),model=el('#model'),status=el('#status'),result=el('#result'),token=el('input')
let selected='',local='checking',controller
function open(){selected=String(getSelection());panel.showModal()}
on('launch',open);on('close',()=>panel.close())
panel.onclose=()=>{token.value='';controller?.abort()}
on('start',()=>create('Untitled document',''))
on('sop',()=>create('Operating procedure',template))
function list(){
 const box=el('#docs');box.hidden=false;box.textContent='Drafts in this browser'
 try{
 const entries=Object.keys(localStorage).filter(k=>k===old||k.startsWith(prefix)).map(k=>[k,read(k)]).filter(([,d])=>d?.title!=null).sort((a,b)=>(b[1].modified||0)-(a[1].modified||0))
 if(!entries.length)box.textContent='No drafts yet. Start a document above.'
 for(const [k,d] of entries){const b=document.createElement('button');b.textContent=d.title||'Untitled document';b.onclick=()=>go('writer.html'+(k===old?'':'?id='+encodeURIComponent(k.slice(prefix.length))));box.append(b)}
 }catch{box.textContent='Browser storage unavailable'}
}
on('library',()=>el('#docs').hidden?list():el('#docs').hidden=true)
function example(){task.selectedIndex=1;source.value=sample;status.textContent='Run AI for a suggested procedure, or open the notes directly in Writer.'}
on('sample',example)
el('#context').textContent=editor?'Use selection or draft':one('#trial-source')?'Use selection or input':'Use selection'
on('context',()=>{const text=selected||editor?.innerText||one('#trial-source')?.value;if(text)source.value=text;else status.textContent='Select text on the page before opening AI.'})
on('direct',()=>source.value.trim()?create('Working notes',source.value):status.textContent='Add text or try sample notes first.')
function mode(){
 const cloud=model.value==='cloud';el('#cloud').hidden=!cloud
 el('#help').textContent=cloud?'Uses the free model router. An account is required.':({available:'Ready. Your text stays on this device.',checking:'Checking this browser…',downloadable:'Run AI to download the browser model. This may use several GB.',downloading:'Browser model download in progress.'}[local]||'This browser cannot run local AI. Open your notes directly in Writer or use a supported browser.')
 el('#run').disabled=!!controller||(!cloud&&!['available','downloadable','downloading'].includes(local))
}
if(location.pathname.endsWith('/workspace.html')){
 model.options[1].remove()
 el('#direct').textContent='Open text in Writer'
 el('#source').placeholder='Local-only workspace. Paste notes or select text before opening AI.'
}
model.onchange=mode;mode()
;(async()=>{try{local=await window.LanguageModel.availability()}catch{local='unavailable'}mode()})()
function clear(){result.textContent='';el('#actions').hidden=true}
on('reject',clear);el('#append').hidden=!editor
on('accept',()=>create('AI draft',result.textContent))
on('append',()=>{const p=document.createElement('p');p.innerText=result.textContent;editor.append(p);editor.dispatchEvent(new Event('input'));clear();panel.close()})
on('stop',()=>controller?.abort())
on('run',async()=>{
 if(controller)return
 const text=source.value.trim(),cloud=model.value==='cloud'
 if(!text)return status.textContent='Enter a question or try sample notes.'
 if(cloud&&!token.value.trim())return status.textContent='Enter your OpenRouter key first.'
 const prompt=task.value+'. Use plain text. Preserve provided facts. Flag unknowns instead of inventing details.\n\n'+text
 controller=new AbortController();const {signal}=controller
 model.disabled=true;mode();clear();el('#stop').hidden=false;status.textContent='Preparing model…'
 let session
 try{
 let output
 if(cloud){
 const res=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',signal,redirect:'error',headers:{Authorization:'Bearer '+token.value.trim(),'Content-Type':'application/json'},body:JSON.stringify({model:'openrouter/free',messages:[{role:'user',content:prompt}],max_tokens:1500})})
 if(!res.ok)throw Error(({401:'Check your key.',429:'Free limit reached. Try later.',402:'Free access unavailable.'})[res.status]||'Provider unavailable. Try again later.')
 output=(await res.json()).choices?.[0]?.message?.content
 }else{
 session=await window.LanguageModel.create({signal,monitor:m=>m.addEventListener('downloadprogress',e=>status.textContent='Downloading '+Math.round(e.loaded*100)+'%')})
 local='available';status.textContent='Writing…';output=await session.prompt(prompt,{signal})
 }
 signal.throwIfAborted()
 if(!output?.trim())throw Error('No response. Try again.')
 result.textContent=output;el('#actions').hidden=false;status.textContent='Review the suggestion before using it.';status.scrollIntoView({block:'nearest'})
 }catch(e){status.textContent=signal.aborted?'Stopped.':e.constructor===Error?e.message:'Could not run this model. Try a shorter input or switch models.'}
 finally{session?.destroy();controller=null;model.disabled=false;el('#stop').hidden=true;mode()}
})
if(home){
 const box=document.createElement('div')
 one('#tabs').before(box)
 box.style.cssText='margin:16px;padding:18px;border:1px solid var(--line);border-radius:16px;background:var(--soft)'
 box.innerHTML=`<strong style="font-size:clamp(23px,3vw,34px);line-height:1.15;letter-spacing:-.035em">Find the missing step.</strong>
 <div style="margin:6px 0 14px;color:var(--dim)">Ember checks a draft for gaps a reader might hit. Try a setup guide that asks for an API key halfway through.</div>
 <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><a style="background:#593fc3;color:white;padding:10px 14px;border-radius:9px;font-weight:600" href="analyzer.html?demo=1#try-review">Try the analyzer →</a><a style="color:var(--ac);font-weight:600" href="work.html">View my work →</a></div>
 <details style="margin-top:16px"><summary style="cursor:pointer;margin-bottom:10px">Write or reopen a draft</summary>
 <div style="display:flex;gap:7px;flex-wrap:wrap"><button data-action="start">New document</button><button data-action="example">Try sample notes</button><button data-action="sop">SOP template</button><button data-action="chat">✦ Ask AI</button><button data-action="library">Writer drafts</button></div></details>`
 for(const b of box.querySelectorAll('button')){
 b.style.cssText='border:1px solid var(--line);border-radius:9px;padding:9px 11px;font:inherit;font-size:14px;cursor:pointer;background:var(--bg);color:var(--fg)'
 if(b.dataset.action==='start')b.style.cssText+=';background:#593fc3;color:white'
 b.onclick=()=>{const a=b.dataset.action;if(a==='example'){open();example()}else if(a==='chat')open();else if(a==='library'){open();list()}else el('#'+a).click()}
 }
 function route(){box.hidden=!['','#home'].includes(location.hash)}
 route();addEventListener('hashchange',route)
 const articles=one('#list')
 function articleTools(){
 for(const a of articles.querySelectorAll('article[data-id]')){
 if(a.querySelector('.ask-article'))continue
 const b=document.createElement('button');b.className='ask-article';b.textContent='✦ Ask AI';b.style.cssText='color:var(--ac);background:none;border:none;cursor:pointer;font:inherit;font-size:13px'
 b.onclick=e=>{e.stopPropagation();source.value=Array.from(a.querySelectorAll('h2,h3,p,li,pre')).map(n=>n.innerText).join('\n')||a.innerText;task.selectedIndex=4;open()}
 ;(a.querySelector('.actions')||a).append(b)
 }
 }
 new MutationObserver(articleTools).observe(articles,{childList:true});articleTools()
}
})()
