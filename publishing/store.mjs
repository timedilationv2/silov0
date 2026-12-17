export function deviceStore(){
 const ready=new Promise((resolve,reject)=>{
  const req=indexedDB.open('silov-publication',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('content');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
 async function run(action,...args){
  const db=await ready;
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('content',action.startsWith('get')?'readonly':'readwrite');
   const req=tx.objectStore('content')[action](...args);
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(tx.error);
  });
 }
 return {list:async()=> (await run('getAll')).filter(p=>p.published),
 save:p=>run('put',p,p.id),remove:id=>run('delete',id),
 draft:key=>run('get','draft:'+key),cache:(key,p)=>p?run('put',p,'draft:'+key):run('delete','draft:'+key)};
}
export function cloudStore({url,publishableKey}){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!publishableKey||publishableKey.startsWith('sb_secret_'))throw Error('Check the Supabase public configuration.');
 let session;
 async function call(path,body,method=body?'POST':'GET',extra={}){
  const headers={apikey:publishableKey,'Content-Type':'application/json',...extra};
  if(session)headers.Authorization='Bearer '+session.access_token;
  const res=await fetch(url+path,{headers,method,body:body?JSON.stringify(body):undefined});
  if(res.status===429)throw Error('Email limit reached. Wait before requesting another link.');
  if(!res.ok)throw Error(res.status===401||res.status===403?'Sign in with the approved author account.':'Request failed ('+res.status+'). Check the connection and retry.');
  const text=await res.text();return text?JSON.parse(text):null;
 }
 const posts='/rest/v1/silov_posts';
 return {
  send:email=>call('/auth/v1/otp?redirect_to='+encodeURIComponent('https://timedilationv2.github.io/silov0/'),{email,create_user:false}),
  async acceptLink(access_token){
   session={access_token};
   try{
    session.user=await call('/auth/v1/user');
    if(!await call('/rest/v1/rpc/silov_can_write',{}))throw Error('This account cannot publish.');
    return session.user.id;
   }catch(e){session=null;throw e}
  },
  async verify(email,token){
   session=await call('/auth/v1/verify',{email,token,type:'email'});
   try{if(!await call('/rest/v1/rpc/silov_can_write',{}))throw Error('This account cannot publish.');return session.user.id}
   catch(e){session=null;throw e}
  },
  async logout(){try{await call('/auth/v1/logout',{})}finally{session=null}},
  list:async()=> (await call(posts+'?select=id,content&order=created_at.desc')).map(r=>({...r.content,id:r.id})),
  async save(content){
   if(!session)throw Error('Sign in again.');
   const rows=await call(posts,{id:content.id,author:session.user.id,content},'POST',{Prefer:'resolution=merge-duplicates,return=representation'});
   if(!rows?.length)throw Error('Save was not confirmed.');
  },
  async remove(id){
   const rows=await call(posts+'?id=eq.'+encodeURIComponent(id),undefined,'DELETE',{Prefer:'return=representation'});
   if(!rows?.length)throw Error('Deletion was not confirmed.');
  }
 };
}
