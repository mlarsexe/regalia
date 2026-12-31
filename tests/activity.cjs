'use strict';
const C=require('../core.js'),X=require('../exchange.js'),test=require('node:test'),a=require('node:assert/strict');
const row=(p,extra={})=>({project:p,kind:'Credit',title:'Fictional credit',status:'Debit',observed:null,source:'Manual sample',screened:null,retained:null,delta:-4,...extra});
function local(){return C.change(C.create('Local','local'),'project',{name:'Project 1',lead:'Editor'});}
test('old snapshot stays exact, new activity appears only on explicit append',()=>{
 const w=local(),raw=JSON.stringify(w),p=w.projects[0].id; a.ok(!w.projectActivity);a.equal(JSON.stringify(C.decode(raw)),raw);
 const next=C.change(w,'projectActivity',row(p));a.equal(next.projectActivity.version,1);a.equal(next.projectActivity.records[0].delta,-4);a.equal(next.projectActivity.records[0].observed,null);a.equal(JSON.stringify(w),raw);
 a.deepEqual(C.decode(JSON.stringify(next)),next);
 const settings=C.change(next,'settings',{name:next.name,theme:'Dark',density:'compact'});a.deepEqual(settings.projectActivity,next.projectActivity);
});
test('reject unknown schema, wrong kind/status, bad dates/IDs/credits/counts',()=>{
 const w=local(),p=w.projects[0].id;
 for(const x of [{project:w.id},{status:'Accepted'},{delta:4},{delta:null},{screened:0},{observed:'2099-12-31'},{kind:'Search',status:'Screened',delta:null,screened:2,retained:3},{kind:'Search',status:'Unavailable',screened:0,delta:null},{kind:'Proposal',status:'Submitted',delta:2}])a.throws(()=>C.change(w,'projectActivity',row(p,x)));
 const n=C.change(w,'projectActivity',row(p));n.projectActivity.version=2;a.throws(()=>C.check(n));
});
test('fictional demo activities are scoped and preserve unknown vs zero',()=>{
 const w=C.create('Fiction','demo'),r=w.projectActivity.records;
 a.ok(r.every(x=>x.project===w.projects[0].id));a.equal(r.filter(x=>x.kind==='Credit'&&x.delta!==null).reduce((s,x)=>s+x.delta,0),16);
 a.equal(r.filter(x=>x.kind==='Credit'&&x.delta===null).length,1);a.equal(r.find(x=>x.kind==='Search'&&x.status==='Unavailable').observed,null);
 a.equal(C.change(w,'projectActivity',row(w.projects[1].id,{kind:'Search',status:'Screened',delta:null,screened:0,retained:0})).projectActivity.records[0].screened,0);
});
test('single-task handoff excludes project-wide activity and keeps exact base digest',async()=>{
 let w=C.create('Fiction','demo');const t=w.tasks.find(t=>C.latest(w,t.id));const file=await X.pack(w,t.id),packet=await X.inspect(file);
 a.ok(!packet.view.projectActivity);a.equal(packet.base,await X.digest(JSON.stringify(w)));a.equal(packet.view.tasks.length,1);
});
