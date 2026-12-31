'use strict';
// Shared by the offline view and the optional, stdin-only assistant adapter.
const Exchange=(()=>{
 const C=typeof Core==='undefined'?require('./core.js'):Core;
 const json=JSON.stringify;
 const must=(test,message='Invalid handoff. No update accepted.')=>{if(!test)throw Error(message);};
 async function digest(s){
   return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
 }
 function read(raw,keys,limit){
   must(typeof raw==='string'&&new TextEncoder().encode(raw).length<=limit);
   let x;try{x=JSON.parse(raw);}catch{throw Error('Unreadable JSON.');}
   must(x&&json(x)===raw&&keys.split('|').includes(Object.keys(x).join(',')),'Use compact Regalia JSON in field order.');
   return x;
 }
 const scope='One assigned task with its log, project, project notes, references, routines and reported checks, workspace role and skill definitions. No other tasks. Coverage outside the packet is unknown.';
 async function pack(w,key){
   C.check(w);
   const task=w.tasks.find(t=>t.id===key);
   must(task&&C.latest(w,key),'Choose an assigned task.');
   const project=task.project,related=a=>a.filter(r=>r.project===project),routines=related(w.routines);
   const profile=C.profileOf(w);
   const view={...w,projects:w.projects.filter(p=>p.id===project),tasks:[task],routines,
     checks:w.checks.filter(c=>routines.some(r=>r.id===c.rule)),notes:related(w.notes),resources:related(w.resources),
     assistant:{name:profile.name,origins:profile.origins,log:profile.log.filter(r=>r.event.task===key)}};
   // Project-wide activity is intentionally outside a single-task handoff.
   delete view.projectActivity;
   const payload={format:'daymark-handoff-1',base:await digest(json(w)),scope,operations:C.playbook(),view:C.check(view)};
   return json({...payload,sha256:await digest(json(payload))});
 }
 async function inspect(raw){
   const {sha256,...p}=read(raw,'format,base,scope,operations,view,sha256',4000000);
   must(p.format==='daymark-handoff-1'&&C.validDigest(p.base)&&p.scope===scope&&json(p.operations)===json(C.playbook()));
   must(sha256===await digest(json(p)),'Handoff checksum mismatch.');
   const w=C.check(p.view);
   must(w.tasks.length===1&&w.projects.length===1&&C.latest(w,w.tasks[0].id));
   return p;
 }
 async function propose(raw,request){
   const p=await inspect(raw),w=p.view,t=w.tasks[0];
   const r=read(request,'workspace,task,actor,workflow,kind,note,evidence|workspace,task,actor,workflow,kind,note,evidence,work',6000);
   must(r.workspace===w.id&&r.task===t.id&&t.stage!=='Done','Wrong workspace, task or closed assignment.');
   const flow=C.playbook().workflows.find(f=>f.id===r.workflow);must(flow);
   const event={id:crypto.randomUUID(),task:r.task,kind:r.kind,actor:r.actor,source:'proposal',at:new Date().toISOString(),precision:'instant',
     note:r.note,evidence:r.evidence,workflow:r.workflow,role:flow.role,skill:flow.skill,supersedes:C.latest(w,r.task).id};
   if(Object.hasOwn(r,'work'))event.work=r.work;
   C.eventShape(event);
   C.change(w,'proposal',{event,base:p.base,packet:JSON.parse(raw).sha256});
   return json({format:'daymark-proposal-1',workspace:w.id,revision:w.revision,base:p.base,packet:JSON.parse(raw).sha256,events:[event]});
 }
 async function preview(w,raw){
   C.check(w);
   const p=read(raw,'format,workspace,revision,base,packet,events',10000);
   must(p.format==='daymark-proposal-1'&&p.workspace===w.id,'Wrong workspace or format.');
   must(Number.isSafeInteger(p.revision)&&p.revision>0&&C.validDigest(p.base)&&C.validDigest(p.packet)&&Array.isArray(p.events)&&p.events.length===1);
   const e=p.events[0];C.eventShape(e);must(e.source==='proposal');
   const seen=C.profileOf(w).log.find(x=>x.event.id===e.id);
   if(seen){
     must(seen.origin===w.id&&seen.revision===p.revision+1&&seen.base===p.base&&seen.packet===p.packet&&json(seen.event)===json(e),'Conflicting or inherited event ID.');
     return {replay:true,event:e,receipt:seen};
   }
   must(p.revision===w.revision&&p.base===await digest(json(w)),'Stale revision or digest. Export a fresh handoff.');
   must(C.latest(w,e.task)?.id===e.supersedes,'Missing assignment or wrong predecessor.');
   must(!C.profileOf(w).retired?.includes(e.id),'Retired event ID. Use a fresh proposal.');
   must(p.packet===JSON.parse(await pack(w,e.task)).sha256,'Assignment context mismatch. Export a fresh handoff.');
   const next=C.change(w,'proposal',{event:e,base:p.base,packet:p.packet});
   return {replay:false,event:e,next,receipt:next.assistant.log.at(-1)};
 }
 return Object.freeze({pack,inspect,propose,preview,digest,scope});
})();
if(typeof module!=='undefined')module.exports=Exchange;
