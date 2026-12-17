import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(file,'utf8');
test('Feed is current, ordered and linked to real samples',async()=>{
 const before=read('feed-data.js');
 await import('../scripts/feed.mjs');
 assert.equal(read('feed-data.js'),before);
 const posts=runInNewContext(before,{window:{}});
 assert.equal(new Set(posts.map(p=>p.id)).size,posts.length);
 assert.ok(posts.some(p=>p.parts.length>1));
 for(const [i,p] of posts.entries()){
  if(i)assert.ok(posts[i-1].date>=p.date);
  for(const [,url] of p.parts.join('').matchAll(/(?:href|src)="([^"]+)"/g)){
   if(url.includes(':'))continue;
   const [file,id]=url.split('#');
   assert.ok(existsSync(file),url);
   if(id)assert.ok(read(file).includes('id="'+id+'"'),url);
  }
 }
});
