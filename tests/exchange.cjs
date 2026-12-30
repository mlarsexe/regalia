'use strict';
const C=require('../core.js'),X=require('../exchange.js'),test=require('node:test'),a=require('node:assert/strict');
const json=JSON.stringify;
async function fixture(){
 let w=C.create('Fictional sample','local');
 w=C.change(w,'project',{name:'Garden guide',lead:'Editor'});
 w=C.change(w,'task',{id:null,project:w.projects[0].id,owner:'Editor',title:'Choose stock',due:null,detail:'Compare the proofs',stage:'Ready'});
 const task=w.tasks[0].id;
 w=C.change(w,'assign',{task,note:'Which proof is clearer?'});
 const raw=await X.pack(w,task);
 const req=json({workspace:w.id,task,actor:'Dot',workflow:'decision',kind:'result',note:'Test cream stock next.',evidence:'Fine type stayed clear.'});
 const file=await X.propose(raw,req),preview=await X.preview(w,file);
 return {w,task,raw,req,file,preview};
}
test('supported assisted handoff, explicit review, stable task, exact replay',async()=>{
 const {w,task,file,preview:{next,event}}=await fixture();
 a.equal(next.tasks[0].stage,'Ready');a.equal(w.assistant.log.length,1);
 const v={task,note:'Agreed after comparing both examples',confirmed:true,result:event.id};
 a.throws(()=>C.change(next,'review',{...v,confirmed:false}));
 a.throws(()=>C.change(next,'review',{...v,result:task}));
 const {doneOn:oldDate,...work}=next.tasks[0];a.throws(()=>C.change(next,'task',{...work,stage:'Done'}));
 const approved=C.change(next,'review',v);
 a.equal(approved.tasks[0].stage,'Done');a.equal(approved.tasks[0].id,task);
 a.equal((await X.preview(approved,file)).replay,true);
 await a.rejects(()=>X.preview(approved,file.replace('cream','white')));
 const {doneOn,...t}=approved.tasks[0],reopened=C.change(approved,'task',{...t,stage:'Ready'});
 const altered=structuredClone(reopened);
 altered.tasks[0].stage='Done';altered.tasks[0].doneOn=reopened.day;
 a.throws(()=>C.check(altered));
 a.equal(C.latest(reopened,task).kind,'edited');a.throws(()=>C.change(reopened,'review',v));
});
test('scope, stale base, changed workspace, invalid claims and predecessor, size and duplicates',async()=>{
 const {w,file}=await fixture();
 await a.rejects(()=>X.preview(C.change(w,'assistantName',{name:'Another'}),file));
 for(const mutate of [p=>p.workspace=crypto.randomUUID(),p=>p.revision++,p=>p.base='1'.repeat(64),p=>p.events.push(p.events[0]),
   (p,e)=>e.kind='reviewed',(p,e)=>e.task=crypto.randomUUID(),(p,e)=>e.actor='x'.repeat(33),(p,e)=>e.workflow='send',
   (p,e)=>e.skill='Other',(p,e)=>e.verified=true,(p,e)=>e.evidence='',(p,e)=>e.source='manual',(p,e)=>e.supersedes=e.id,
   (p,e)=>e.at='1900-01-01T00:00:00.000Z',(p,e)=>e.at='2099-01-01T00:00:00.000Z',(p,e)=>e.note='\u202e']){
   const p=JSON.parse(file);mutate(p,p.events[0]);await a.rejects(()=>X.preview(w,json(p)));
 }
 for(const raw of ['{','x'.repeat(10001),file.replace('{"format"', '{"format":null,"format"')])await a.rejects(()=>X.preview(w,raw));
});
test('rehashing changed handoff cannot pass exact source context comparison',async()=>{
 const {w,raw,req}=await fixture();
 const {sha256,...p}=JSON.parse(raw);
 p.view.tasks[0].detail='Altered detail';
 await a.rejects(()=>X.inspect(json({...p,sha256})));
 const forged=json({...p,sha256:await X.digest(json(p))});
 const file=await X.propose(forged,req);
 await a.rejects(()=>X.preview(w,file),/context mismatch/);
});
test('blocker has no completion or recurring result, unsupported workflow refused',async()=>{
 const {w,raw,req}=await fixture();
 const file=await X.propose(raw,req.replace('"result"','"blocked"'));
 const {next}=await X.preview(w,file);
 a.equal(next.tasks[0].stage,'Blocked');a.equal(next.tasks[0].doneOn,null);a.equal(next.checks.length,0);
 await a.rejects(()=>X.propose(raw,req.replace('decision','telemetry')));
});
test('prior snapshots without assistant field stay readable',async()=>{
 const {w,task}=await fixture();delete w.assistant;
 const copy=C.decode(json(w));a.deepEqual(copy,w);a.equal(C.latest(w,task),undefined);
 await a.rejects(()=>X.pack(w,task));
});
test('strict transition and inherited provenance checks',async()=>{
 const {preview:{next}}=await fixture();
 for(const mutate of [w=>w.assistant.log.reverse(),w=>w.assistant.log[1].revision=1,w=>w.assistant.log[1].origin=crypto.randomUUID(),
   w=>w.assistant.log[1].event.id=w.assistant.log[0].event.id,w=>w.assistant.log[1].packet=null,w=>w.assistant.log[0].event.kind='reviewed',
   w=>w.assistant.retired=[w.assistant.log[1].event.id],w=>w.assistant.origins=[{id:w.id,digest:'0'.repeat(64),revision:5}]]){
   const x=structuredClone(next);mutate(x);a.throws(()=>C.check(x));
 }
});
