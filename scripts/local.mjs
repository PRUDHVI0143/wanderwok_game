import './build.mjs';
import {openDatabase} from './local-db.mjs';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const {default:worker}=await import('../dist/server/index.js');
const preview=process.argv.includes('--preview');
const args=process.argv.slice(2),portArg=args.indexOf('--port');
const dir=new URL('../.wanderwok-local/',import.meta.url);mkdirSync(dir,{recursive:true});
const DB=preview?null:openDatabase(fileURLToPath(new URL('players.sqlite',dir)));
const port=Number(portArg>=0?args[portArg+1]:process.env.PORT||(preview?4173:3000)),origin='http://127.0.0.1:'+port;
const session=randomUUID(),cookieName='wanderwok-local';
createServer(async(req,res)=>{
 try{
  if(!preview&&req.headers.host!==new URL(origin).host){res.writeHead(400).end();return;}
  const url=new URL(req.url,origin),cookies=req.headers.cookie||'';
  if(!preview&&url.pathname==='/local-signin'){
   if(req.method==='POST'&&req.headers.origin===origin){
    res.writeHead(303,{'Set-Cookie':cookieName+'='+session+'; HttpOnly; SameSite=Strict; Path=/','Location':'/'}).end();
   }else if(req.method==='GET')res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end('<meta name="viewport" content="width=device-width"><title>Local development login</title><h1>Local development login</h1><p>This computer has its own local explorer and SQLite database.</p><form method="post"><button>Continue as local explorer</button></form>');
   else res.writeHead(403).end();
   return;
  }
  if(!preview&&url.pathname==='/local-signout'){
   res.writeHead(303,{'Set-Cookie':cookieName+'=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/','Location':'/'}).end();return;
  }
  const headers=new Headers();
  for(const name of ['content-type','content-length','origin'])if(req.headers[name])headers.set(name,req.headers[name]);
  if(!preview&&cookies.split(';').some(pair=>pair.trim()===cookieName+'='+session))headers.set('oai-authenticated-user-id','local-explorer');
  const input={method:req.method,headers};
  if(!['GET','HEAD'].includes(req.method)){input.body=req;input.duplex='half';}
  const response=await worker.fetch(new Request(url,input),{DB});
  const type=response.headers.get('Content-Type')||'';
  const body=!preview&&(type.includes('text/html')||type.includes('javascript'))?(await response.text()).replaceAll('/signin-with-chatgpt?return_to=%2F','/local-signin').replaceAll('/signout-with-chatgpt?return_to=%2F','/local-signout').replaceAll('Sign in with ChatGPT','Local development login'):Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status,Object.fromEntries(response.headers)).end(body);
 }catch{res.writeHead(500).end('Local server error.');}
}).listen(port,preview?'0.0.0.0':'127.0.0.1',()=>console.log('Open '+origin+' to play. Use Ctrl+C to stop.'));
