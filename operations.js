'use strict';

// Read the saved sequence. A later task decision and a later attempt are different evidence.
function recoveryView(){
 const log=Core.profileOf(db).log,blocked=db.tasks.filter(t=>t.stage==='Blocked');
 const groups=new Map();
 for(const {event:e} of log){
   const a=e.work?.attempt;
   if(!a)continue;
   // Unknown slots stay independent even for the same routine and task.
   const key=a.slot===null?e.id:[e.task,a.rule,a.slot].join('|');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(e);
 }
 const traces=[...groups.values()].filter(events=>events.some(e=>e.work.attempt.outcome!=='Completed'));
 const blocker=t=>{
   const e=Core.latest(db,t.id),p=project(t.project),review=e?.kind==='result';
   return `<article class="assignment stack">
     <div class="row wrap">${tile(p,'small')}<div class="stack grow"><small>${esc(p.name)} · ${esc(t.owner)}${t.due?' · Due '+esc(t.due):''}</small>
     <h3>${esc(t.title)}</h3></div>${review?tag('Review needed','purple'):status(t.stage)}</div>
     ${review||e?.kind==='blocked'?`<p><b>${review?'Proposed result':'Blocker'} · </b>${esc(e.note)}</p>`:''}
     <small>Task instruction · ${esc(t.detail)}</small>
     <div class="row wrap">${review?taskControl('review',t,'Review result','btn primary'):taskControl('task',t,'Edit task','btn')}
     ${e?taskControl('history',t,'History')+taskControl('pack',t,'Prepare handoff'):link('command','Assign in Agent Command')}</div>
   </article>`;
 };
 const trace=events=>{
   const first=events[0],t=taskBy(first.task),a=first.work.attempt,rule=db.routines.find(r=>r.id===a.rule);
   return `<article class="block section">
    <div class="stack"><small>${esc(project(t.project).name)} · ${esc(t.title)}</small><h3>${esc(rule.name)}</h3>
    <small>${a.slot?'Slot · '+esc(a.slot):'Slot unknown · No retry match possible'}</small></div>
    ${events.map((e,i)=>{
      const x=e.work.attempt;
      return `<div class="assignment stack"><div class="row wrap">${tag(x.outcome,x.outcome==='Completed'?'green':'orange')}
      <small>${i?'Retry '+i:'Report'} · ${esc(e.actor)} · ${esc(x.at)}</small></div>
      <p>${esc(x.detail)}</p>${workButton(e)}</div>`;
    }).join('')}
    <div class="spread wrap">${events.length===1&&a.slot?'<small>No later report for this slot.</small>':''}
    ${taskControl('history',t,'History','link','right',' · '+first.id.slice(0,8))}</div>
   </article>`;
 };
 return `${clockWarning()}<div class="grid hero">
  <section class="card section">${title('Blocked tasks',tag(blocked.length,blocked.length?'orange':''))}
  ${blocked.map(blocker).join('')||note('No task is marked Blocked. Check the reported attempts below for earlier problems.')}</section>
  <section class="card section">${title('Workspace recovery',link('settings','Settings'))}
   <strong>${esc(db.name)} · ${esc(db.id.slice(0,8))} · v${db.revision}</strong>
   <p>If a save conflicts, reload the workspace in Settings. Check the latest task history before sending another proposal.</p>
   <div class="block stack"><b>Before restoring</b>
   <small>${db.mode==='demo'?'Demo export recreates the original example. It omits your edits.':'Make a private backup and inspect it. Import creates a separate workspace.'} Restoring a previous version replaces the whole workspace, including preferences.</small></div>
   <div class="row wrap">${log.length?action('worklog','Full work log','link','arrow'):''}${link('board','Work board')}</div>
  </section></div>
  <section class="card section">${title('Retry evidence',link('repeat','Recurring'))}
  <small>Reports appear in saved order within each group. Only the same task, routine and known slot can match. A reported completion still needs a separate task decision.</small>
  ${traces.length?`<div class="grid two">${traces.map(trace).join('')}</div>`:note('No failed, skipped or incomplete attempts reported. Schedule coverage is unknown.')}</section>
  <section class="card section">${title('Manual check history')}
  <small>Open a routine to compare manual outcomes or record an observation. Manual dates cannot identify a retry.</small>
  ${db.routines.filter(r=>db.checks.some(c=>c.rule===r.id)).map(r=>recordLine('routines',r)).join('')||note('No manual checks recorded.')}</section>`;
}

function workflowView(){
 const book=Core.playbook(),roles={owner:'Owner',coordinator:'Coordinator',contributor:'Contributor',reviewer:'Independent reviewer',writer:'Authorized operator'};
 const goals={decision:'Compare options',quality:'Test a result',brief:'Draft a recommendation'};
 const catalog=db.agents.map((r,i)=>`<article class="assignment stack">
  ${action('agents:'+i,esc(r.name),'link','right')}<p>${esc(r.detail)}</p>
  <div class="row wrap">${db.skills.map((s,j)=>r.skills.includes(s.id)?action('skills:'+j,esc(s.name+(Core.archived(db,s.id)?' · Archived':'')),'btn'):'').join('')||'<small>No skills linked</small>'}</div>
 </article>`).join('');
 return `<section class="card section">${title('Choose a workflow',link('command','Agent Command'))}
   <p>Assign one task to ${named()}. Choose the method below when preparing the response. Delegation requires your permission and happens outside this workspace.</p>
   <div class="grid three">${book.workflows.map(w=>`<article class="block stack">
    <div class="spread wrap"><h3>${esc(goals[w.id]||w.id)}</h3>${tag(w.id,'azure')}</div>
    <strong>${esc(w.role)} · ${esc(w.skill)}</strong><p>${esc(w.steps)}</p></article>`).join('')}</div>
  </section>
  <div class="grid hero"><section class="card section">${title('From request to decision')}
   ${Object.entries(book.responsibilities).map(([key,step])=>`<div class="assignment stack"><strong>${esc(roles[key]||key)}</strong><p>${esc(step)}</p></div>`).join('')}
   <div class="block stack"><b>Read back the decision</b><p>Prepare a fresh handoff. Match the workspace, task, event and revision. If the receipt is missing, pause and compare the work log before retrying.</p></div>
  </section>
  <section class="card section">${title('Handoff rules')}
    <strong>Share only the approved context</strong><p>Inspect the local file first. It includes the task, project notes, resources, routines and workspace catalog.</p>
    <strong>Return one proposal</strong><p>Give the result and evidence. If blocked, name the missing input, who can provide it and what to do next. A human decides whether to accept a result.</p>
    <strong>Check recurring evidence</strong><p>${esc(book.recurrence)}</p>${link('repeat','Recurring')}
  </section></div>
  <section class="card section">${title('Workspace roles and skills',link('agents','Agents'))}
  <small>Starter methods describe suggested skills. These links show your catalog. Open a role or skill for reported contributions. A link alone proves no use.</small>
  ${catalog?`<div class="grid two">${catalog}</div>`:note('Add a skill, then link it when creating a role. You can use the starter workflows without delegates.')}</section>`;
}
