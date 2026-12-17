import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {deviceStore,cloudStore} from '../publishing/store.mjs';
test('Draft isolation and local publish, edit, reload, delete',async()=>{
 const db=deviceStore(),p={id:'test',parts:['one','two'],published:false};
 await db.cache('owner',p);assert.deepEqual(await db.list(),[]);
 assert.equal(await db.draft('guest'),undefined);
 await db.save({...p,published:true});
 await db.cache('owner',{...p,title:'pending'});
 assert.equal((await deviceStore().list()).length,1);
 assert.equal((await db.list())[0].title,undefined);
 await db.save({...p,published:true,title:'updated'});
 assert.equal((await db.list())[0].title,'updated');
 await db.remove('test');await db.cache('owner',null);
 assert.deepEqual(await db.list(),[]);
});
test('Cloud denies unapproved accounts and does not create users',async t=>{
 const db=cloudStore({url:'https://example.supabase.co',publishableKey:'test'});
 const req=t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('verify')?{user:{id:'x'},access_token:'test'}:false));
 await db.send('test@example.com');
 assert.equal(new URL(req.mock.calls[0].arguments[0]).searchParams.get('redirect_to'),'https://timedilationv2.github.io/silov0/');
 assert.equal(JSON.parse(req.mock.calls[0].arguments[1].body).create_user,false);
 await assert.rejects(db.verify('test@example.com','123'),/cannot publish/);
 await assert.rejects(db.save({}),/Sign in/);
});
