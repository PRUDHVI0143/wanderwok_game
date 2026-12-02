import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync} from 'node:fs';
import {extname,resolve,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)), dist=resolve(root,'dist');
const files={};
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4'};
function collect(dir){
 for(const e of readdirSync(dir,{withFileTypes:true})){
  const path=resolve(dir,e.name);
  if(e.isDirectory()){if(['media'].includes(e.name))collect(path);continue;}
  const ext=extname(path);if(!types[ext])continue;
  const binary=['.png','.webp','.mp4'].includes(ext);
  files['/'+relative(dist,path).replaceAll('\\','/')]=[types[ext],binary,readFileSync(path,binary?'base64':'utf8')];
 }
}
collect(dist);
mkdirSync(resolve(dist,'server'),{recursive:true});
writeFileSync(resolve(dist,'server/index.js'),readFileSync(resolve(root,'worker/index.mjs'),'utf8')+'\nconst files='+JSON.stringify(files)+';\n');
cpSync(resolve(root,'.openai'),resolve(dist,'.openai'),{recursive:true});
cpSync(resolve(root,'drizzle'),resolve(dist,'drizzle'),{recursive:true});
console.log('Built game worker with '+Object.keys(files).length+' assets.');
