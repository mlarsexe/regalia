'use strict';
// Regalia · project credit: mlars.exe
const commandPages={command:'Brief',log:'Log',repeat:'Recurring',agents:'Agents',skills:'Skills',files:'Resources',workflow:'Info & workflows',recovery:'Recovery'};
const inCommand=k=>Object.hasOwn(commandPages,k);
function commandBar(k){
 return '<nav class="commandbar" aria-label="Agent Command">'+Object.entries(commandPages).map(([id,name])=>
  '<a href="#'+id+'"'+(id===k?' aria-current="page"':'')+'>'+esc(name)+'</a>').join('')+'</nav>';
}
let logTask='',logKind='',logStage='',repeatPage='List',monthOffset=0;
function resetCommandFilters(){
 logTask=logKind=logStage='';repeatPage='List';monthOffset=0;skillPage='Registry';
}
function logView(){
 const assignments=db.tasks.filter(t=>Core.latest(db,t.id)&&(!filter||t.project===filter));
 if(!assignments.some(t=>t.id===logTask))logTask='';
 const outcomes=['Failed','Attempted','Completed','Skipped'];
 const filters=choose()+select('logTask',[['','All assignments'],...assignments.map(t=>[t.id,t.title+' · '+t.id.slice(0,6)])],logTask,'Filter by assignment')+
  select('logStage',[['','All current stages'],...stages.map(s=>[s,s])],logStage,'Filter by current task stage')+
  select('logKind',[['','All events'],...Object.entries(labels),...outcomes.map(s=>[s,'Attempt · '+s])],logKind,'Filter by event or outcome');
 return clockWarning()+'<div class="filters row wrap">'+filters+
  '<input type="search" id="find" maxlength="100" aria-label="Search work log" placeholder="Find a task, actor or result" value="'+esc(q)+'">'+action('clear','Clear','link')+
  '</div><div id="results" aria-live="polite">'+logResults()+'</div>';
}
function logResults(){
 const log=Core.profileOf(db).log;
 const hits=log.filter(({event:e})=>{
   const t=taskBy(e.task);
   return (!filter||filter===t.project)&&(!logTask||e.task===logTask)&&(!logStage||logStage===t.stage)&&
    (!logKind||logKind===e.kind||logKind===e.work?.attempt?.outcome)&&
    [t.title,t.owner,project(t.project).name,e.actor,e.note,e.evidence,e.work?.source,e.work?.attempt?.detail,e.check?.reviewer].join(' ').toLowerCase().includes(q.trim().toLowerCase());
 });
 return '<section class="card section">'+title('Work log',tag(hits.length+' of '+log.length+' entries','azure'))+
  '<small>Newest saved events first · Stage filters use the task’s current state. An attempt can finish before a decision.</small>'+
  (hits.length?hits.reverse().map(logRow).join(''):note(log.length?'No matching events. Clear filters to see all records.':'No assignment history yet. Start with a task in Brief.'))+'</section>';
}
function statusControl(s){
 const off=Core.archived(db,s.id),label=off?'Restore skill':'Archive skill';
 return action('catalog:'+s.id,label,'btn','','aria-label="'+label+' · '+esc(s.name)+'"');
}
function archiveView(rows){
 const shown=rows.filter(s=>Core.archived(db,s.id)),history=(db.skillChanges||[]).filter(c=>rows.some(s=>s.id===c.skill));
 return '<div class="section"><section class="card section">'+title('Archived skills',tag(shown.length+' shown'))+
  '<p class="muted">Open a skill in Registry to archive it. New roles and new reports cannot use an archived skill. Existing links and evidence remain available.</p>'+
  shown.map(s=>'<div class="spread wrap logrow">'+action('skills:'+db.skills.indexOf(s),esc(s.name),'link')+statusControl(s)+'</div>').join('')+
  '</section><section class="card section">'+title('Catalog decisions')+'<small>Local confirmations · Latest saved first · Device timestamps · Identity unverified</small>'+
  (history.length?history.reverse().map(c=>'<div class="spread wrap logrow"><strong>'+esc(db.skills.find(s=>s.id===c.skill).name)+'</strong>'+tag(c.archived?'Archived':'Restored',c.archived?'orange':'green')+'<small>'+c.at+' · '+c.id.slice(0,8)+'</small></div>').join(''):note('No changes recorded for these skills.'))+'</section></div>';
}
function reviewStatus(id){
 const s=db.skills.find(r=>r.id===id),off=Core.archived(db,id);
 form('catalog',off?'Restore skill':'Archive skill','<strong>'+esc(s.name)+'</strong>'+
   note(off?'Allow this skill in new roles and future reports.':'Stop new role links and reports with this skill. Historical uses and existing links remain visible.')+
   note('This saves a dated catalog decision. Share a new task handoff after the change.')+
   '<label class="row"><input name="confirmed" type="checkbox" required>I reviewed this change.</label>',off?'Restore skill':'Archive skill',id);
}
function monthStart(offset=monthOffset){
 const ref=new Date(Core.calendar(db)+'T00:00:00Z');
 return new Date(Date.UTC(ref.getUTCFullYear(),ref.getUTCMonth()+offset,1));
}
function routineCalendar(rows){
 const current=monthStart(),key=current.toISOString().slice(0,7);
 const events=[],unknown=[];
 const add=(r,day,label,tone='',proof=null)=>{
   const link=proof?'contribution:'+proof.id:'routines:'+db.routines.indexOf(r);
   const button='<button class="calitem stack '+tone+'" data-do="'+link+'"><b>'+esc(r.name)+'</b><span>'+esc(label)+'</span></button>';
   if(day===null)unknown.push(button);else if(day.slice(0,7)===key)events.push({day,button});
 };
 for(const r of rows){
   add(r,r.next,r.next?'Planned':'Plan date unknown','plan');
   for(const c of db.checks.filter(c=>c.rule===r.id))add(r,c.date,'Manual · '+c.result);
   for(const {event:e} of attemptEntries(r.id)){
     const a=e.work.attempt;
     add(r,a.at.slice(0,10),'Attempt · '+a.outcome+' · '+a.at.slice(11,16)+' UTC',a.outcome==='Failed'?'failed':'report',e);
   }
 }
 const label=current.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
 const days=new Date(Date.UTC(current.getUTCFullYear(),current.getUTCMonth()+1,0)).getUTCDate();
 let cells='<div class="calgrid">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<small>'+d+'</small>').join('')+'<i></i>'.repeat((current.getUTCDay()+6)%7);
 for(let i=1;i<=days;i++){
   const date=key+'-'+String(i).padStart(2,'0'),items=events.filter(e=>e.day===date);
   cells+='<section class="calday'+(items.length?' filled':'')+'" aria-label="'+date+'"><strong>'+i+'</strong>'+items.map(e=>e.button).join('')+'</section>';
 }
 const controls=action('month:back','Previous','btn','',key==='2000-01'?'disabled':'')+action('month:reset',db.mode==='demo'?'Demo month':'This month')+action('month:next','Next','btn','',key==='2099-12'?'disabled':'');
 return '<section class="card section">'+title(label,'<div class="row wrap">'+controls+'</div>')+
   '<small>Only explicit plan dates, manual outcomes and reported attempts. Attempts use UTC. No dates inferred from cadence. Open a record for slot details.</small>'+
   (events.length?cells+'</div>':note('No dated records for this month.'))+
   (unknown.length?title('Unknown timing')+unknown.join(''):'')+'</section>';
}

