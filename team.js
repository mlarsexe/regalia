'use strict';
// Temporary view choice. History, skill definitions and role links stay in the workspace.
let skillPage='Registry';

function teamView(type,rows){
 const isSkills=type==='skills';
 const pages=['Registry','Usage by Task','Most Used','When to Use','Archive'];
 const controls=isSkills?tabs('skillpage',pages,skillPage,'Skill views'):'';
 const wrap=body=>`<div class="section">${controls}${body}</div>`;
 if(isSkills&&skillPage==='Archive')return wrap(archiveView(rows));
 if(isSkills&&(skillPage==='Registry'||skillPage==='When to Use')&&rows.length){
   rows=rows.filter(s=>!Core.archived(db,s.id));
   if(!rows.length)return wrap(empty('No active skills in this selection','Check Archive for past definitions or add a skill.'));
 }
 if(!rows.length){
   const hasData=db[type].length>0;
   return wrap(empty(hasData?'No matches':isSkills?'No skills yet':'No delegate roles yet',
     hasData?'Clear the search to see the full catalog.':isSkills?
       'Add a skill and describe when to use it. Link it to a new role in Agents.':
       'Add a skill in Skills, then link it to a role here. Prepare a task handoff in Agent Command to request work.'));
 }

 // Only explicit stable IDs in preserved work records qualify. Never infer use from a
 // workflow suggestion, a reviewer's name, a configured skill or a role description.
 const selected=new Set(rows.map(r=>r.id));
 const records=workEntries().filter(({event:e})=>selected.has(isSkills?e.work.skillId:e.work.actorId));
 if(!isSkills){
   const contributors=new Set(records.map(r=>r.event.work.actorId));
   const skills=new Set(rows.flatMap(row=>row.skills).filter(id=>!Core.archived(db,id)));
   const coverage=`<section class="card spread wrap" aria-label="Role coverage">
     <div class="stack"><small>Configured roles shown</small><strong>${rows.length} · ${skills.size} active ${skills.size===1?'skill':'skills'}</strong></div>
     <div class="stack"><small>Roles with task reports</small><strong>${contributors.size} of ${rows.length}</strong></div>
     <div class="stack"><small>Capacity and availability</small>${tag('Unknown')}</div>
   </section>`;
   return wrap(coverage+registryView(type,rows));
 }
 if(skillPage==='Registry')return wrap(registryView(type,rows));

 const skillButton=(s,body)=>`<button type="button" class="line" data-do="skills:${db.skills.indexOf(s)}">
   <span class="tile small purple">${icon('notes',18)}</span>
   <span class="stack grow"><strong>${esc(s.name)}${Core.archived(db,s.id)?' · Archived':''}</strong>${body}</span>${icon('right',16)}</button>`;
 if(skillPage==='When to Use'){
   const methods=rows.map(s=>{
     const roles=db.agents.filter(a=>a.skills.includes(s.id));
     return skillButton(s,`<span class="sub">${esc(s.detail)}</span><span class="row wrap">${roles.map(r=>tag(r.name,'azure')).join('')||'<small>No linked role</small>'}</span>`);
   });
   return wrap(`<section class="card">${title('When to use each skill')}<p class="muted">Choose a method for the next brief. Open a skill to check its linked roles and task evidence.</p>${methods.join('')}</section>`);
 }

 const tasks=new Map(),perSkill=new Map();
 for(const record of records){
   const {task,work}=record.event;
   if(!tasks.has(task))tasks.set(task,[]);
   tasks.get(task).push(record);
   if(!perSkill.has(work.skillId))perSkill.set(work.skillId,new Set());
   perSkill.get(work.skillId).add(task);
 }
 if(skillPage==='Usage by Task'){
   if(!tasks.size)return wrap(empty('No linked task reports','Inspect a proposal that names the skill used. A role assignment alone cannot establish use.'));
   const groups=Array.from(tasks,([id,entries])=>{
     const t=taskBy(id),p=project(t.project);
     return `<section class="card">
       <div class="spread wrap"><div class="stack"><small>${esc(p.name)} · Task ${id.slice(0,8)}</small><h2>${esc(t.title)}</h2></div>${status(t.stage)}</div>
       ${entries.map(workLine).join('')}</section>`;
   });
   return wrap(`<small>Each row is a reported contribution, including archived skills. Select one for evidence and any recorded decision. Task status is current.</small>${groups.join('')}`);
 }

 // Each task counts once per skill even across multiple attempts or editions.
 const ranked=rows.map(s=>({s,count:perSkill.get(s.id)?.size||0})).sort((a,b)=>b.count-a.count);
 const lines=ranked.map(({s,count})=>{
   if(!count)return skillButton(s,'<small>No linked task reports</small>');
   const label=count+(count===1?' distinct task':' distinct tasks');
   return skillButton(s,`<span class="row wrap"><span class="grow"><progress aria-hidden="true" value="${count}" max="${tasks.size}"></progress></span>${tag(label,'azure')}</span>`);
 });
 return wrap(`<section class="card">${title('Most used by distinct task',tag(tasks.size+(tasks.size===1?' task shown':' tasks shown'),'purple'))}
   <p class="muted">Each skill counts once per task with a matching report, including past editions and blockers. A task can name several skills. Actual invocation counts are unknown.</p>
   ${lines.join('')}</section>`);
}
