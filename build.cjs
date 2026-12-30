'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
// Working display label only. Keep filenames, IDs, database and protocol names stable.
const product='Regalia';
if(!/^[A-Za-z][A-Za-z0-9 ]{0,17}$/.test(product)||product.trim()!==product)throw Error('Use a short plain product label.');
function build(){
 const js=['sample.js','core.js','exchange.js','store.js','team.js','operations.js','command.js','studio.js'].map(f=>f==='studio.js'?read(f).replace(/\bRegalia\b/g,product):read(f)).join('\n;\n'),style=read('studio.css'),shell=read('shell.txt');
 if(/<\/script/i.test(js)||/<\/style|@import|url\s*\(/i.test(style)||/<script|<style/i.test(shell))throw Error('Unexpected source boundary');
 new vm.Script(js);
 const digest=str=>createHash('sha256').update(str).digest('base64');
 const policy="default-src 'none'; script-src 'sha256-"+digest(js)+"'; style-src 'sha256-"+digest(style)+"'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'";
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="author" content="mlars.exe"><meta name="referrer" content="no-referrer"><meta name="description" content="'+product+' runs on your computer. Explore one configurable AI coordinator and optional delegates with no hosted account or provider. Review assignments, research and decisions via local JSON."><title>'+product+' · Local AI workspace</title><style>'+style+'</style></head><body>'+shell+'<script>'+js+'</script></body></html>\n';
}
const html=build(),file=path.join(__dirname,'Regalia.html');
if(process.argv[2]==='--verify'){
 if(fs.readFileSync(file,'utf8')!==html)throw Error('Source mismatch');
}else if(process.argv.length===2)fs.writeFileSync(file,html,{flag:'wx'});
else throw Error('Use --verify or no arguments');
console.log('Regalia.html '+createHash('sha256').update(html).digest('hex'));
