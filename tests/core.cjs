'use strict';
const C=require('../core.js'),test=require('node:test'),a=require('node:assert/strict');
const demo=()=>C.create('Studio','demo'),local=()=>C.create('Fresh','local');
const project=(s,i)=>C.change(s,'project',{name:'Module '+i,lead:'Editor'});
test('no automatic inheritance, IDs are unique across instances',()=>{
 const x=local(),d=demo();
 for(const k of ['projects','tasks','agents','skills','notes','resources','checks','routines'])a.equal(x[k].length,0);
 a.notEqual(x.id,d.id);a.notEqual(d.projects[0].id,demo().projects[0].id);
 a.equal(d.tasks.length,47);a.equal(d.checks.length,3);
});
test('4th project rename and reorder through 32, no cross-join',()=>{
 let w=local();
 for(let i=0;i<32;i++)w=project(w,i);
 a.throws(()=>project(w,33));
 const id=w.projects[3].id;
 w=C.change(w,'task',{id:null,title:'Draft',owner:'Lead',project:id,due:'2028-02-29',detail:'Start',stage:'Ready'});
 w=C.change(w,'rename',{id,name:'Renamed',lead:'New lead'});w=C.change(w,'move',{id,step:-1});
 const v=C.decode(JSON.stringify(w));a.equal(v.projects[2].id,v.tasks[0].project);a.equal(v.projects[2].name,'Renamed');
 a.throws(()=>C.change(v,'rename',{id,name:'MODULE 2',lead:'Alias'}));
});
test('refuse invalid JSON, unsigned fields, duplicates including escaped names and excess bytes',()=>{
 const raw=JSON.stringify(local());
 for(const s of [raw.slice(1),'{','[]','null',raw.replace('{"day"','{"day":"bad","day"'),raw.replace('{"day"','{"\\u0064ay":"bad","day"'),raw.replace('"name"','"unexpected"'),'1'.repeat(3000001)])a.throws(()=>C.decode(s));
});
test('reject invalid references, chronology, numbers and unsupported modes',()=>{
 for(const fn of [w=>w.tasks[0].project=w.id,w=>w.checks[0].rule=w.tasks[0].id,w=>w.tasks[0].due='2026-02-29',
   w=>w.projects[0].id='../escape',w=>w.mode='online',w=>w.checks[0].date='2026-06-15',w=>w.projects[0].daily[0]=-1,
   w=>w.projects[0].daily.length=12,w=>w.tasks[0].doneOn=null,w=>w.name='x'.repeat(61),w=>w.agents[0].skills.push(w.id),
   w=>w.mode='local',w=>w.notes[0].name='unsafe\u202e',w=>w.tasks[0].id=w.notes[0].id]){
   const w=demo();fn(w);a.throws(()=>C.check(w));
 }
});
test('completion updates current snapshot only and reopening reverses the count',()=>{
 const w=demo(),task=w.tasks.find(t=>t.stage==='Blocked');
 const set=(s,k)=>C.change(s,'task',{id:task.id,project:task.project,stage:k,title:'Changed',owner:'Next',due:null,detail:'Review'});
 const t=set(w,'Done'),u=set(t,'Ready');a.equal(task.doneOn,null);
 a.equal(t.tasks.find(x=>x.id===task.id).doneOn,w.day);a.equal(u.tasks.find(x=>x.id===task.id).doneOn,null);
});
test('definitions do not create a result, adding one does not change the definition',()=>{
 const w=demo(),x=C.change(w,'routines',{name:'Manual',cadence:'When needed',next:null,project:w.projects[0].id});
 a.deepEqual(w.checks,x.checks);const y=C.change(x,'checks',{rule:x.routines.at(-1).id,result:'Failed',detail:'Unavailable'});
 a.deepEqual(x.routines,y.routines);a.equal(y.checks[0].result,'Failed');
});
test('foreign settings and commands refused, new projects do not get sample metrics',()=>{
 a.throws(()=>C.change(local(),'publish',{}));a.throws(()=>C.change(local(),'settings',{theme:'Light',name:'Test',density:'compact',role:'admin'}));
 a.equal(project(demo(),4).projects.at(-1).daily,null);
});
test('known zero and missing remain distinct after round trip',()=>{
 const w=C.decode(JSON.stringify(demo())),p=w.projects[1].daily.slice(-7);
 a.equal(p[2],null);a.equal(p[5],0);a.equal(p.filter(x=>x!==null).length,6);
 a.equal(p.reduce((a,x)=>a+(x??0),0),37);
});
