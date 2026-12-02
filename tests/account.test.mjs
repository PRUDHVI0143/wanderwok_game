import assert from 'node:assert/strict';
import test from 'node:test';
import {playerAPI} from '../worker/index.mjs';
import {openDatabase} from '../scripts/local-db.mjs';

const profile={name:'Fern Walker',look:{skin:2,hair:1,coat:2,scarf:3,headwear:2}};
const world={p:{x:5,y:-42},bag:{wood:2},builds:[],friends:[],journey:{level:6,xp:'123'},notes:'🌲'.repeat(40000)};
const endpoint='https://example.test/api/player';
function api(db,owner,body,origin='https://example.test'){
 const headers={'Content-Type':'application/json',origin};
 if(owner)headers['oai-authenticated-user-id']=owner;
 return playerAPI(new Request(endpoint,body?{method:'PUT',headers,body:JSON.stringify(body)}:{headers}),{DB:db});
}
const change=(owner,base,overrides={})=>({owner,base,profile,world,writeId:crypto.randomUUID(),...overrides});
test('sign-in required, names validated, same-origin writes, records isolated by authenticated owner',async()=>{
 const db=openDatabase(':memory:');assert.equal((await api(db,null)).status,401);
 const write=change('A',0);
 assert.equal((await api(db,null,write)).status,401);
 assert.equal((await api(db,'B',write)).status,409);
 assert.equal((await api(db,'A',write,'https://other.test')).status,403);
 assert.equal((await api(db,'A',{...write,profile:{...profile,name:''}})).status,400);
 assert.equal((await api(db,'A',write)).status,200);
 const a=await (await api(db,'A')).json(),b=await (await api(db,'B')).json();
 assert.deepEqual(a.world,world);assert.deepEqual(a.profile,profile);assert.equal(b.profile,null);assert.equal(b.world,null);
});
test('first save, retried writes, simultaneous sessions and changing world size',async()=>{
 const db=openDatabase(':memory:');const first=change('P',0,{world:null});
 assert.equal((await api(db,'P',first)).status,200);assert.equal((await api(db,'P',first)).status,200);
 const left=change('P',1),right=change('P',1);
 const result=await Promise.all([api(db,'P',left),api(db,'P',right)]);
 assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);
 assert.equal((await (await api(db,'P')).json()).revision,2);
 const next={...world,notes:'little'};
 assert.equal((await api(db,'P',change('P',2,{world:next}))).status,200);
 assert.deepEqual((await (await api(db,'P')).json()).world,next);
});
test('an existing explorer can switch avatars and restore the choice with their world',async()=>{
 const db=openDatabase(':memory:');
 assert.equal((await api(db,'A',change('A',0))).status,200);
 for(const avatar of [null,2,'1']){
  const invalid={...profile,look:{...profile.look,avatar}};
  assert.equal((await api(db,'A',change('A',1,{profile:invalid}))).status,400);
 }
 const female={...profile,look:{...profile.look,avatar:1}};
 assert.equal((await api(db,'A',change('A',1,{profile:female}))).status,200);
 const restored=await (await api(db,'A')).json();
 assert.deepEqual(restored.profile,female);assert.deepEqual(restored.world,world);
 const original={...profile,look:{...profile.look,avatar:0}};
 assert.equal((await api(db,'A',change('A',2,{profile:original}))).status,200);
 assert.deepEqual((await (await api(db,'A')).json()).profile,original);
});
