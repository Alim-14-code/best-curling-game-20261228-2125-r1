import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root=dirname(fileURLToPath(import.meta.url));
const output=resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
function validate(base:string){
 const index=join(base,'game','index.html');
 if(!existsSync(index))throw new Error('Missing game/index.html');
 if(/https?:|(?:src|href)\s*=\s*["']\s*\/\//i.test(readFileSync(index,'utf8')))throw new Error('index.html contains an external HTTP reference');
 const images=readdirSync(join(base,'screenshots')).filter(n=>!n.startsWith('.'));
 if(images.length<3||images.length>4)throw new Error('Exactly 3–4 screenshots required');
 for(const name of images){
  const path=join(base,'screenshots',name);
  if(!statSync(path).isFile())throw new Error('Screenshot is not a file: '+name);
  const b=readFileSync(path);
  const png=b.length>=8&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpg=b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255;
  if(!png&&!jpg)throw new Error('Invalid JPEG/PNG magic: '+name);
  if(b.length>262144)throw new Error('Screenshot exceeds 262144 bytes: '+name);
 }
 return images;
}
try{
 const images=validate(root);
 for(const sub of ['game','screenshots']){
  const src=join(root,sub),dest=join(output,sub);
  if(resolve(src)===resolve(dest))throw new Error('Output must not overwrite the source directories');
  if(output.startsWith(resolve(src)+'/'))throw new Error('Output cannot be inside a source directory');
 }
 mkdirSync(output,{recursive:true});
 for(const sub of ['game','screenshots']){const dest=join(output,sub);rmSync(dest,{recursive:true,force:true});cpSync(join(root,sub),dest,{recursive:true});}
 validate(output);
 const dossier=buildDossier(output,caps);writeFileSync(join(output,'dossier.json'),dossier);
 console.log('Built '+output+' — '+images.length+' screenshots; dossier.json '+dossier.length+' bytes');
 for(const image of images)console.log(image+': '+statSync(join(output,'screenshots',image)).size+' bytes');
}catch(error){console.error('BUILD FAILED:',error);process.exitCode=1;}
