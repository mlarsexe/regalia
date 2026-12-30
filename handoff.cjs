'use strict';
// No file paths, provider calls or database access. Read one compact packet and an optional request.
const X=require('./exchange.js');
(async()=>{
 const chunks=[];let size=0;
 for await(const b of process.stdin){size+=b.length;if(size>4010000)throw Error();chunks.push(b);}
 const lines=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)).replace(/\r?\n$/,'').split(/\r?\n/);
 if(process.argv.length!==3)throw Error();
 if(process.argv[2]==='inspect'&&lines.length===1){
   const p=await X.inspect(lines[0]);process.stdout.write(JSON.stringify(p,null,2)+'\n');
 }else if(process.argv[2]==='propose'&&lines.length===2){
   process.stdout.write(await X.propose(...lines));
 }else throw Error();
})().catch(()=>{console.error('Refused. Check the approved packet, request fields and assignment.');process.exitCode=1;});
