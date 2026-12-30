'use strict';
const fs=require('node:fs'),{createHash}=require('node:crypto'),path=require('node:path');
const target=process.argv[2];
if(!/^qa-[a-f0-9]{32}$/.test(target))throw Error('Test directory required');
const original=fs.readFileSync(path.resolve(__dirname,'../Regalia.html'),'utf8');
const test=fs.readFileSync(path.join(__dirname,'scenarios.js'),'utf8').replace(/<\/script/gi,'<\\/script');
const pin=createHash('sha256').update(test).digest('base64');
const html=original.replace('script-src ', "script-src 'sha256-"+pin+"' ").replace('</body>',()=>'<script>'+test+'</script></body>');
fs.writeFileSync(path.join(__dirname,target,'probe.html'),html,{flag:'wx'});
