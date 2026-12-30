'use strict';
const C=require('../core.js'),X=require('../exchange.js'),test=require('node:test'),a=require('node:assert/strict');
const clone=structuredClone,json=JSON.stringify;
function setup(){
 let w=C.create('Trial','local');
 const add=(k,v)=>{w=C.change(w,k,v);};
 add('project',{name:'Project 1',lead:'Editor'});add('project',{name:'Project 2',lead:'Designer'});
 const project=w.projects[0].id;
 add('skills',{name:'Proof comparison',detail:'Compare fine labels on two samples.'});
 add('agents',{name:'Kai',detail:'Compare proofs',skills:[w.skills[0].id]});
 add('routines',{name:'Proof review',project,cadence:'Upon request',next:null});
 add('routines',{name:'Other project',project:w.projects[1].id,cadence:'Monday',next:null});
 add('task',{id:null,project,title:'Check the proof',detail:'Read the small labels',owner:'Editor',due:null,stage:'Ready'});
 const task=w.tasks[0].id;add('assign',{task,note:'Which sample should we test?'});
 const work={version:1,actorId:w.agents[0].id,skillId:w.skills[0].id,source:'Mockup 1',observed:w.day,precision:'day',
  report:{series:crypto.randomUUID(),edition:1,title:'Print study',question:'Which sheet?',finding:'One was clear.',recommendation:'Check the cream sheet.',limitations:'Two samples',model:null,effort:null},
  attempt:{rule:w.routines.find(r=>r.project===project).id,slot:w.day+'T00:00:00.000Z',at:w.at,outcome:'Completed',detail:'Read the labels.'}};
 return {w,request:{workspace:w.id,task,actor:'Kai',workflow:'decision',kind:'result',note:'Try cream.',evidence:'Labels remained clear.',work}};
}
test('empty instance → scoped proposal → evidence → acceptance → readback',async()=>{
 const {w,request:r}=setup(),packet=await X.pack(w,r.task);
 a.ok(!packet.includes('Other project'));
 const file=await X.propose(packet,json(r)),{next,event}=await X.preview(w,file);
 a.equal(next.tasks[0].stage,'Ready');a.equal(next.checks.length,0);
 const args={task:r.task,note:'Accepted after review.',confirmed:true,result:event.id,check:{reviewer:'Jo',method:'Repeat comparison',evidence:'One sample clear.'}};
 const accepted=C.change(next,'review',args);
 const copy=(await X.inspect(await X.pack(accepted,r.task))).view;
 a.deepEqual(copy.assistant.log.at(-2).event.work,r.work);a.deepEqual(C.latest(copy,r.task).check,args.check);
 a.equal((await X.preview(accepted,file)).replay,true);
 await a.rejects(()=>X.preview(accepted,file.replace('Mockup 1','Mockup 2')));
 args.check.reviewer='kAI';a.throws(()=>C.change(next,'review',args));
});
test('work requires strict shape, role, source, precision, linked skill, project and outcome',async()=>{
 const {w,request:r}=setup(),pack=await X.pack(w,r.task);
 for(const mutate of [v=>v.version=2,v=>v.actorId=w.id,v=>v.verified=true,v=>v.skillId=w.id,v=>v.source='',v=>v.observed=w.at,
  v=>v.attempt.rule=w.routines.find(x=>x.project!==w.tasks[0].project).id,v=>v.attempt.slot='2099-12-01T14:00:00.000Z',
  v=>v.attempt.outcome='Failed',v=>v.report.series=w.id,v=>v.report.edition=2,v=>v.report.score=1,v=>v.report.effort='x'.repeat(41)]){
   const x=clone(r);mutate(x.work);await a.rejects(()=>X.propose(pack,json(x)));
 }
 await a.rejects(()=>X.propose(pack,json({...r,actor:'Someone else'})));
 const file=await X.propose(pack,json(r)),p=JSON.parse(file);p.events[0].check={reviewer:'Jo',method:'Read',evidence:'A'};
 await a.rejects(()=>X.preview(w,json(p)));
});
test('attempt retry, consecutive editions and old evidence survive. No duplicate close',async()=>{
 const {w,request:r}=setup(),first=clone(r);first.kind='blocked';first.work.attempt.outcome='Failed';first.work.attempt.at=first.work.attempt.slot;
 async function apply(base,input){const pack=await X.pack(base,input.task);return (await X.preview(base,await X.propose(pack,json(input)))).next;}
 const failed=await apply(w,first);
 await a.rejects(()=>apply(failed,r));
 r.work.report.edition=2;
 const completed=await apply(failed,r);a.equal(completed.assistant.log.at(-2).event.work.report.edition,1);
 a.equal(completed.assistant.log.at(-1).event.work.report.edition,2);a.equal(completed.tasks[0].stage,'Blocked');
 r.work.report.edition=3;r.work.attempt.at=new Date().toISOString();await a.rejects(()=>apply(completed,r));
 const drift=clone(completed);drift.assistant.log.at(-1).event.work.report.edition=4;a.throws(()=>C.check(drift));
});
test('fictional studio contains three series, one correction and two slots. No extra local rows',()=>{
 const d=C.create('Studio','demo'),events=d.assistant.log.map(x=>x.event),work=events.filter(e=>e.work).map(e=>e.work);
 a.deepEqual(d.projects.map(p=>p.name),['Project 1','Project 2','Project 3']);
 a.equal(new Set(work.filter(v=>v.report).map(v=>v.report.series)).size,3);
 a.equal(work.filter(v=>v.report?.edition===2).length,1);
 a.equal(new Set(work.filter(v=>v.attempt).map(v=>v.attempt.slot)).size,2);
 a.equal(C.create('Empty','local').assistant.log.length,0);
});
test('archive in a handoff, replay, stale proposals, confirmed transitions and exact IDs',async()=>{
 const {w,request:r}=setup(),skill=w.skills[0].id;
 const status=(s,archived,confirmed=true)=>C.change(s,'skillStatus',{skill,archived,confirmed});
 const base=json(w),old=await X.propose(await X.pack(w,r.task),json(r));
 const archived=status(w,true),file=await X.pack(archived,r.task);
 a.equal(C.archived((await X.inspect(file)).view,skill),true);
 a.throws(()=>status(w,true,false));a.throws(()=>status(archived,true));
 a.throws(()=>C.change(archived,'agents',{name:'New',detail:'Role',skills:[skill]}));
 a.deepEqual(w.agents,archived.agents);a.equal(json(w),base);
 await a.rejects(()=>X.preview(archived,old),/Stale/);
 await a.rejects(()=>X.propose(file,json(r)),/Archived/);
 const restored=status(archived,false);a.equal(restored.skillChanges.length,2);
 await a.rejects(()=>X.preview(restored,old),/Stale/);
 const fresh=await X.propose(await X.pack(restored,r.task),json(r));
 const recorded=(await X.preview(restored,fresh)).next,later=status(recorded,true);
 a.equal((await X.preview(later,fresh)).replay,true);
 a.deepEqual(later.assistant.log,recorded.assistant.log);
 for(const patch of [{archived:false},{skill:w.id},{at:'bad'},{id:skill},{proof:true}]){
   const s=clone(archived);Object.assign(s.skillChanges[0],patch);a.throws(()=>C.check(s));
 }
});
