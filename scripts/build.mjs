import fs from 'node:fs/promises';
const assets={};
for(const [file,type,binary] of [['index.html','text/html; charset=utf-8',false],['app.js','text/javascript; charset=utf-8',false],['ml.js','text/javascript; charset=utf-8',false],['styles.css','text/css; charset=utf-8',false],['items.png','image/png',true]]){
 const data=await fs.readFile('web/'+file);assets['/'+file]={type,binary,data:binary?data.toString('base64'):data.toString('utf8')};
}
await fs.rm('dist',{recursive:true,force:true});await fs.mkdir('dist/server',{recursive:true});await fs.mkdir('dist/.openai',{recursive:true});
let source=await fs.readFile('worker/index.js','utf8');await fs.writeFile('dist/server/index.js',source.replace('/* ASSETS_INSERT */',()=> 'const ASSETS='+JSON.stringify(assets)+';'));
await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json');await fs.cp('drizzle','dist/drizzle',{recursive:true});
