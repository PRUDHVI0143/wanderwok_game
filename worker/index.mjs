// Production requests arrive through the Sites identity dispatch.
const maxBody=6*1024*1024;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});
const statement=(db,sql,...args)=>db.prepare(sql).bind(...args);
function validProfile(p){
 if(!p||typeof p.name!=='string'||p.name!==p.name.trim()||!/^\p{L}[\p{L}\p{M}\p{N} _'-]{1,23}$/u.test(p.name))return false;
 // Profiles created before the avatar selector use the original explorer.
 if(p.look?.avatar!==undefined&&p.look.avatar!==0&&p.look.avatar!==1)return false;
 return ['skin','hair','coat','scarf','headwear'].every(key=>Number.isInteger(p.look?.[key])&&p.look[key]>=0&&p.look[key]<(key==='headwear'?3:4));
}
async function readBody(request){
 if(!request.body||Number(request.headers.get('content-length'))>maxBody)throw new RangeError();
 const reader=request.body.getReader(),decoder=new TextDecoder(),out=[];let total=0;
 for(;;){const {done,value}=await reader.read();if(done)break;
  total+=value.length;if(total>maxBody){await reader.cancel();throw new RangeError();}
  out.push(decoder.decode(value,{stream:true}));
 }
 out.push(decoder.decode());return JSON.parse(out.join(''));
}
async function readPlayer(db,owner){
 const [player,parts]=await db.batch([
  statement(db,'SELECT username, appearance_json, revision, write_id, updated_at FROM explorers WHERE owner_id=?',owner),
  statement(db,'SELECT p.data FROM world_parts p JOIN explorers e ON p.owner_id=e.owner_id AND p.write_id=e.write_id WHERE e.owner_id=? ORDER BY p.part',owner)
 ]);
 const row=player.results[0];
 if(!row)return json({owner,revision:0,writeId:null,profile:null,world:null});
 const decoder=new TextDecoder();
 const saved=parts.results.map(p=>decoder.decode(new Uint8Array(p.data),{stream:true})).join('')+decoder.decode();
 return json({owner,revision:row.revision,writeId:row.write_id,profile:{name:row.username,look:JSON.parse(row.appearance_json)},world:saved?JSON.parse(saved):null,updatedAt:row.updated_at});
}
function validWorld(w){
 return w===null||w&&Number.isFinite(w.p?.x)&&Number.isFinite(w.p?.y)&&w.bag&&typeof w.bag==='object'&&!Array.isArray(w.bag)&&Array.isArray(w.friends)&&Array.isArray(w.builds);
}
async function writePlayer(db,owner,request){
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({message:'Open Wanderwok to save.'},403);
 if(!/^application\/json\b/i.test(request.headers.get('content-type')||''))return json({message:'JSON required.'},415);
 let data;
 try{data=await readBody(request);}catch(error){return json({message:error instanceof RangeError?'Save exceeds the cloud size limit.':'Invalid save data.'},error instanceof RangeError?413:400);}
 if(!data||data.owner!==owner)return json({message:'The active account changed. Reload to continue.'},409);
 const {base,writeId,profile,world}=data;
 if(!Number.isSafeInteger(base)||base<0||typeof writeId!=='string'||!/^[-a-zA-Z0-9]{12,80}$/.test(writeId)||!validProfile(profile)||!validWorld(world))return json({message:'Check the explorer name, appearance, and save data.'},400);
 const row=await statement(db,'SELECT revision, write_id FROM explorers WHERE owner_id=?',owner).first();
 if(row?.write_id===writeId&&row.revision===base+1)return json({revision:row.revision,writeId});
 if((row?.revision||0)!==base)return json({message:'Another session saved first.'},409);
 const revision=base+1,now=Date.now(),appearance=JSON.stringify(profile.look);
 const claim=base===0?
  statement(db,'INSERT INTO explorers(owner_id,username,appearance_json,revision,write_id,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(owner_id) DO NOTHING',owner,profile.name,appearance,revision,writeId,now):
  statement(db,'UPDATE explorers SET username=?,appearance_json=?,revision=?,write_id=?,updated_at=? WHERE owner_id=? AND revision=?',profile.name,appearance,revision,writeId,now,owner,base);
 const batch=[claim];
 // The revision change, replacement chunks, and cleanup commit as a single transaction.
 const bytes=world===null?new Uint8Array():new TextEncoder().encode(JSON.stringify(world));
 for(let start=0;start<bytes.length;start+=65536){
  batch.push(statement(db,'INSERT OR IGNORE INTO world_parts(owner_id,write_id,part,data) SELECT owner_id,write_id,?,? FROM explorers WHERE owner_id=? AND revision=? AND write_id=?',start/65536,bytes.slice(start,start+65536).buffer,owner,revision,writeId));
 }
 batch.push(statement(db,'DELETE FROM world_parts WHERE owner_id=? AND write_id<>? AND EXISTS(SELECT 1 FROM explorers WHERE owner_id=? AND revision=? AND write_id=?)',owner,writeId,owner,revision,writeId));
 const result=await db.batch(batch);
 if(!result[0].meta.changes){
  const winner=await statement(db,'SELECT revision,write_id FROM explorers WHERE owner_id=?',owner).first();
  if(winner?.write_id!==writeId||winner.revision!==revision)return json({message:'Another session saved first.'},409);
 }
 return json({revision,writeId});
}
export async function playerAPI(request,env){
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return json({message:'Sign in to open your adventure.'},401);
 try{
  if(request.method==='GET')return await readPlayer(env.DB,owner);
  if(request.method==='PUT')return await writePlayer(env.DB,owner,request);
  return json({message:'Method unavailable.'},405);
 }catch{return json({message:'Cloud storage is temporarily unavailable. Please retry.'},503);}
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/player')return playerAPI(request,env);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405});
 const file=Object.hasOwn(files,path==='/'?'/index.html':path)?files[path==='/'?'/index.html':path]:null;
 if(!file)return new Response('Not found',{status:404});
 const [type,binary,value]=file;
 const body=request.method==='HEAD'?null:binary?Uint8Array.from(atob(value),c=>c.charCodeAt(0)):value;
 return new Response(body,{headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
}};
