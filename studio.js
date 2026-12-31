'use strict';
// Regalia · project credit: mlars.exe
const creatorCredit='<small class="creator-credit">Created by mlars.exe</small>';
const $=s=>document.querySelector(s);
const content=$('#content'), panel=$('#panel'), drawer=$('#drawer');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 command:'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z',
 home:'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
 board:'M4 4h16v16H4z M9 4v16m6-16v16',
 repeat:'M3 11V9a4 4 0 014-4h13m-4-3 4 3-4 4M21 13v2a4 4 0 01-4 4H4m4 3-4-3 4-4',
 analytics:'M4 19V9m5 10V5m6 14v-7m5 7V3',
 agents:'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a5 5 0 015-4h4a5 5 0 015 4v2M16 4a4 4 0 010 8m2 4q4 0 4 5',
 notes:'M5 3h14v18H5z M9 8h6m-6 4h6m-6 4h4',
 files:'M2 6q0-2 2-2h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z',
 settings:'M3 6h7m4 0h7M3 18h12m4 0h2M3 12h2m4 0h12 M10 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0M5 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0M15 18a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
 arrow:'M4 12h16m-6-6 6 6-6 6',right:'M9 6l6 6-6 6',plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h18',
 moon:'M20 15A9 9 0 019 4a9 9 0 1011 11Z',sun:'M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 block:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 7v6m0 3v.3',
 arc:'M3 18 11 4h3l7 14h-5L12 10 8 18z',
 folio:'m3 8 9-5 9 5-9 5z M3 12l9 5 9-5M3 16l9 5 9-5',
 grove:'M12 21V10m0 8C4 18 3 12 3 7q8 0 9 6m0 2C20 14 21 8 21 3q-8 0-9 7',
 clock:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 7v5l4 2',table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
 demo:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 up:'M5 17 18 4M6 4h12v12'
};
const icon=(k,n=19)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const logo=`<svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="#235ada"/><path d="M6 10l5.6 4.2L16 6l4.4 8.2L26 10l-2.7 10H8.7z" fill="white"/><path d="M10 24h12" stroke="white" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const routes={command:'Agent Command',home:'Overview',board:'Work board',repeat:'Recurring',analytics:'Analytics',agents:'Agents',skills:'Skills',workflow:'Info & workflows',recovery:'Recovery',log:'Log',notes:'Field notes',files:'Resources',settings:'Settings'};
const stages=Core.stages,colors=['azure','purple','green'];
let proposalRaw=null;
let db=null,busy=false,rows=[],opener=null,backupText=null,projectId='',filter='',q='',days=7,mode='Chart',board='Board',category='All',toastId;
const route=()=>location.hash.startsWith('#analytics/')?'analytics':Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'home';
const project=id=>db.projects.find(x=>x.id===id);
const visibleTasks=()=>db.tasks.filter(t=>!filter||t.project===filter);
const fmt=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'Unknown';
const initials=s=>esc(s.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join('').toUpperCase());
const tile=(p,small='')=>`<span class="tile ${small} ${colors[p.color]}">${icon(['arc','folio','grove'][p.color],small?18:23)}</span>`;
const avatar=(s,c)=>`<span class="avatar ${colors[c]}" aria-hidden="true">${initials(s)}</span>`;
const tag=(s,c='')=>`<span class="tag ${c}">${esc(s)}</span>`;
const status=s=>tag(s,({'Done':'green','In progress':'azure','Blocked':'orange','Reviewed':'green','Needs review':'orange'})[s]);
const action=(id,label,cls='btn',ico='',extra='')=>`<button type="button" data-do="${id}" class="${cls}" ${extra}>${ico?icon(ico,17):''}${label}</button>`;
const ib=(id,label,ico)=>action(id,'','iconbtn',ico,`aria-label="${label}" title="${label}"`);
const link=(to,s)=>`<a class="link" href="#${to}">${s}${icon('arrow',15)}</a>`;
const tabs=(name,options,current,label)=>`<div class="tabs" role="group" aria-label="${label}">${options.map(o=>action(name+':'+o,o,'','',`aria-pressed="${o===current}"`)).join('')}</div>`;
const select=(name,items,val,label)=>`<select id="${name}" name="${name}" aria-label="${label}">${items.map(([v,t])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
const projectOptions=()=>db.projects.map(p=>[p.id,p.name]);
const choose=()=>select('filter',[['','All projects'],...projectOptions()],filter,'Filter by project');
const note=s=>`<p class="muted">${s}</p>`;
const head=(s,subtitle,controls='')=>`<div class="pagehead spread wrap"><div><h1>${s}</h1><p>${subtitle}</p></div>${controls}</div>`;
const title=(s,x='')=>`<div class="spread wrap"><h2>${s}</h2>${x}</div>`;
const addProject=()=>action('addproject','New project','btn','plus');
const addTask=()=>action('addtask','New task','btn primary','plus');
function rail(mobile=false){
 const nav=key=>`<a class="nav" href="#${key}" ${route()===key?'aria-current="page"':key==='command'&&inCommand(route())&&route()!=='files'?'aria-current="location" data-section="current"':''}>${icon(key)}<span>${esc(({board:'Work board',command:'Agent Command',notes:'Field notes'})[key]||routes[key])}</span></a>`;
 const projects=db.projects.map(p=>`<a class="nav projectnav" href="#analytics/${p.id}" ${route()==='analytics'&&projectId===p.id?'aria-current="page"':''}>${icon(['arc','folio','grove'][p.color],17)}<span>${esc(p.name)}</span></a>`).join('');
 return `<div class="railinner"><div class="spread"><a class="logo" href="#home">${logo}Regalia</a>${mobile?ib('exit','Close menu','close'):''}</div>
 <nav aria-label="Workspace"><p class="eyebrow">Workspace</p>${['home','board','notes','files','command'].map(nav).join('')}</nav>
 <nav aria-label="Projects"><p class="eyebrow">Projects</p>${projects||addProject()}</nav>
 <div class="bottom">${action('snapshot','Snapshot details','nav','demo')}${nav('settings')}<div class="localstatus"><small>${db.mode==='demo'?'Fictional demo':'Local workspace'} · v${db.revision}</small>${creatorCredit}</div></div></div>`;
}
const blank=()=>`<div class="card empty"><span class="tile azure">${icon('files',24)}</span><h2>Start your first project</h2><p>This workspace has no projects or history. Add a project and a task, or explore the fictional studio.</p><div class="row wrap">${action('addproject','New project','btn primary','plus')}${action('switch','Switch workspace')}</div></div>`;
const empty=(s,detail='')=>`<div class="card empty"><h2>${s}</h2>${detail?note(detail):''}</div>`;
function series(p){
 return Array.from({length:14},(_,i)=>{
 const date=new Date(Core.calendar(db)+'T12:00Z');date.setUTCDate(date.getUTCDate()+i-13);
 const d=date.toISOString().slice(0,10);
 return {date:d,y:p?.daily?p.daily[i]:d<(p?.since||db.historyFrom)?null:db.tasks.filter(t=>t.doneOn===d&&(!p||t.project===p.id)).length};
 });
}
function chart(p){
 const data=series(p), values=data.slice(-days),known=values.filter(v=>v.y!=null);
 const total=known.reduce((a,r)=>a+r.y,0),last=data.slice(0,7);
 const diff=days===7&&known.length===7&&last.every(v=>v.y!==null)?total-last.reduce((a,v)=>a+v.y,0):null;
 const sample=Boolean(p?.daily);
 const metric=sample?p.metric:'Tasks marked Done';
 const summary=diff!==null?`${diff>0?'+':''}${diff} vs previous week`:
   sample?`${known.length} of ${days} sample days`:'Current status';
 const caption=sample?(known.length<days?'Only recorded days count toward the total.':''):
   'Counted by completion date. Reopening a task removes it from that day.';
 return `<section class="card chartbox" aria-label="${esc(metric)}">${title(esc(metric),tabs('range',['7 days','14 days'],days+' days','Date range'))}
 ${known.length?`<div class="row wrap measure"><span class="stat">${total}</span>${tag(summary,diff>0?'green':'')}<span class="grow"></span>${ib('mode',mode==='Chart'?'View data table':'View chart',mode==='Chart'?'table':'analytics')}</div>
 ${mode==='Chart'?`<div class="plot" id="plot"></div>`:`<div class="table" tabindex="0" role="region" aria-label="Daily values"><table><thead><tr><th scope="col">Date</th><th scope="col">${esc(metric)}</th></tr></thead><tbody>${values.map(v=>`<tr><th scope="row">${v.date}</th><td>${v.y??'Unknown'}</td></tr>`).join('')}</tbody></table></div>`}
 ${caption?`<small>${caption}</small>`:''}`:'<div class="empty"><h3>No data for this range</h3></div>'}</section>`;
}
function drawPlot(){
 const plot=$('#plot');if(!plot)return;
 const data=series(route()==='analytics'?project(projectId):null).slice(-days);
 const w=Math.floor(plot.clientWidth),h=parseInt(getComputedStyle(plot).getPropertyValue('--h'))|| (document.documentElement.dataset.density==='compact'?156:180);
 if(!w)return;
 const floor=h-30,left=31,right=w-22,peak=Math.max(...data.map(v=>v.y??0)),step=Math.max(1,Math.ceil(peak/4)),max=step*4;
 const x=i=>left+(right-left)*i/(days-1),y=n=>floor-n/max*(floor-11);
 let lines='',shapes='',marks='',labels='',seg=[];
 function flush(){if(seg.length>1){const line='M'+seg.map(i=>x(i)+','+y(data[i].y)).join('L');
 shapes+=`<path fill="url(#wash)" d="${line}L${x(seg.at(-1))},${floor}H${x(seg[0])}Z"/><path d="${line}" fill="none" stroke="var(--blue)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;}seg=[];}
 for(let k=0;k<=4;k++)lines+=`<path class="guide" d="M${left} ${y(k*step)}H${right}"/><text x="${left-9}" text-anchor="end" y="${y(k*step)+4}">${k*step}</text>`;
 const short=w<420;const ticks=days===7?7:Math.max(2,Math.min(days,Math.floor((right-left)/52)+1));
 for(let i=0;i<ticks;i++){const j=Math.round(i*(days-1)/(ticks-1));labels+=`<text x="${x(j)}" y="${h-5}" text-anchor="middle">${short && j!==0 ? Number(data[j].date.slice(-2)):fmt(data[j].date)}</text>`;}
 data.forEach((v,i)=>{
 if(v.y==null)flush();else seg.push(i);
 const info=fmt(v.date)+' · '+(v.y??'Unknown'),py=v.y==null?floor*.46:y(v.y);
 if(v.y==null && (i===0 || data[i-1].y!==null)){
   let end=i;while(end+1<days&&data[end+1].y===null)end++;
   const mid=Math.max(42,Math.min(w-32,(x(i)+x(end))/2));
   labels+='<rect x="'+(mid-26)+'" y="'+(py-10)+'" width="52" height="20" rx="5" fill="var(--soft)"/><text x="'+mid+'" y="'+(py+4)+'" text-anchor="middle">No data</text>';
 }
 marks+=`<g class="hit" role="img" tabindex="0" aria-label="${info}" data-tip="${info}" transform="translate(${x(i)} ${py})"><circle r="10" fill="transparent"/>${v.y==null?'':`<circle class="mark" r="4.8"/>`}</g>`;
 });flush();
 plot.innerHTML=`<svg class="chart" viewBox="0 0 ${w} ${h}" role="group" aria-label="${route()==='analytics'&&project(projectId)?.daily?'Sample readings':'Tasks currently marked Done'} through ${Core.calendar(db)}">${'<defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".20"/><stop offset="1" stop-color="var(--blue)" stop-opacity=".01"/></linearGradient></defs>'}${lines+shapes+labels+marks}</svg><div class="tip" hidden></div>`;
 const tip=plot.lastElementChild;
 for(const el of plot.querySelectorAll('.hit')){
 const show=()=>{const a=el.getBoundingClientRect(),b=plot.getBoundingClientRect();tip.textContent=el.dataset.tip;tip.hidden=false;tip.style.left=Math.max(60,Math.min(w-60,a.x-b.x+10))+'px';tip.style.top=a.y-b.y-3+'px';};
 el.onmouseenter=el.onfocus=el.onclick=show;el.onmouseleave=el.onblur=()=>tip.hidden=true;
 }
}

function progress(p){
 const subset=db.tasks.filter(t=>t.project===p.id),n=subset.filter(t=>t.stage==='Done').length,total=subset.length,ratio=total?Math.round(n*100/total):null;
 return `<div class="stack"><div class="spread sub"><span>${total?n+' of '+total+' tasks done':'No tasks yet'}</span>${total?`<strong>${ratio}%</strong>`:''}</div>${total?`<progress max="${total}" value="${n}" aria-label="Completed tasks"></progress>`:''}</div>`;
}
function projectCard(p){
 const open=db.tasks.filter(t=>t.project===p.id&&t.stage!=='Done');
 return `<button data-do="project:${p.id}" class="card project"><div class="row">${tile(p)}<div class="grow stack"><h3>${esc(p.name)}</h3><small>${esc(p.lead)}</small></div>${icon('right',16)}</div>
 ${progress(p)}<div class="foot spread"><span class="sub">${open.length} open</span>${open.some(t=>t.stage==='Blocked')?tag(open.filter(t=>t.stage==='Blocked').length+' blocked','orange'):open.length?tag('Active','azure'):tag(db.tasks.some(t=>t.project===p.id)?'Complete':'New','green')}</div></button>`;
}
function taskLine(t,attention=false){
 const p=project(t.project);
 return `<button class="line" data-do="task:${t.id}">${attention?`<span class="tile orange">${icon('block',18)}</span>`:tile(p,'small')}<div class="grow stack"><strong>${esc(t.title)}</strong><small>${esc(p.name)} · ${esc(t.owner)}${t.due?' · Due '+t.due:''}</small></div>${attention?avatar(t.owner,p.color):status(t.stage)}${icon('right',15)}</button>`;
}
function recordLine(type,r){
 const p=project(r.project),routine=type==='routines';
 return `<button class="line" data-do="${type}:${db[type].indexOf(r)}">${tile(p,'small')}<div class="grow stack"><strong>${esc(r.name)}</strong><small>${esc(p.name)} · ${esc(routine?r.cadence:r.kind||r.date)}</small></div>${routine?`<div class="stack"><b class="sub">Planned ${r.next||'unknown'}</b><small>Manual · ${db.checks.find(c=>c.rule===r.id)?.result||'Unverified'}</small></div>`:''}${icon('right',16)}</button>`;
}
function overview(){
 const blocked=db.tasks.filter(t=>t.stage==='Blocked');
 return `<div class="grid hero">${db.tasks.length?chart():empty('No tasks yet','Add a task to begin tracking delivery.')}
 <section class="card attention">${title(`Needs attention <span class="tag orange">${blocked.length}</span>`,action('blocked','View all'+icon('arrow',15),'link'))}
 ${blocked.slice(0,3).map(t=>taskLine(t,true)).join('')||'<p class="muted">No blocked tasks.</p>'}</section></div>
 <section class="section">${title('Projects',addProject())}<div class="grid three">${db.projects.map(projectCard).join('')}</div></section>
 <div class="grid two">${[['routines','Recurring checks','repeat'],['notes','Latest field notes','notes']].map(([type,name,to])=>`<section class="card">${title(name,link(to,'View all'))}${db[type].slice(0,3).map(r=>recordLine(type,r)).join('')||note('No entries yet.')}</section>`).join('')}</div>`;
}
function boardView(){
 const rows=visibleTasks().filter(t=>category==='All'||t.stage===category);
 const lanes=stages.filter(s=>s===category||category==='All');
 return `<div class="row wrap filters">${choose()}${select('stageFilter',['All',...stages].map(s=>[s,s==='All'?'All statuses':s]),category,'Filter by status')}${action('clear','Clear','link')}<span class="grow"></span>${tabs('board',['Board','List'],board,'Work board view')}</div>
 ${board==='List'?`<section class="card">${title(rows.length+' tasks')}${rows.map(t=>taskLine(t)).join('')||note('No tasks in this selection.')}</section>`:`<div class="board grid${lanes.length===1?' solo':''}">${lanes.map(s=>{
 const list=rows.filter(t=>t.stage===s);
 return `<section class="lane">${title(s,tag(list.length))}<div class="tickets" role="region" aria-label="${s} tasks" tabindex="0">${list.map(t=>`<button class="ticket card" data-do="task:${t.id}">${tag(project(t.project).name,colors[project(t.project).color])}<strong>${esc(t.title)}</strong><div class="row">${avatar(t.owner,project(t.project).color)}<small>${esc(t.owner)}${t.due?' · Due '+t.due:''}</small></div></button>`).join('')||note('No tasks')}</div><small class="hint" hidden></small></section>`;}).join('')}</div>`}`;
}
const projectSections=new Map();
function projectDisclosure(key,label,body){
 const open=projectSections.get(db.id+'|'+projectId+'|'+key)!==false;
 return '<details class="card project-disclosure" data-project-section="'+key+'" '+(open?'open':'')+'><summary><strong>'+label+'</strong>'+icon('right',16)+'</summary><div class="project-section-body">'+body+'</div></details>';
}
function projectActivityRows(p){return (db.projectActivity?.records||[]).filter(r=>r.project===p.id);}
function activityTable(rows,search=false){
 if(!rows.length)return note('No recorded activity for this section.');
 return '<div class="table" tabindex="0" role="region" aria-label="'+(search?'Reported searches':'Reported activity')+'"><table><thead><tr><th scope="col">Item / source</th><th scope="col">Status</th><th scope="col">Observed date</th>'+(search?'<th scope="col">Screened</th><th scope="col">Retained</th>':'<th scope="col">Credit change</th>')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row"><span class="stack"><strong>'+esc(r.title)+'</strong><small>'+esc(r.kind)+' · '+esc(r.source)+'</small></span></th><td>'+tag(r.status)+'</td><td>'+esc(r.observed??'Unknown')+'</td>'+(search?'<td>'+(r.screened??'Unknown')+'</td><td>'+(r.retained??'Unknown')+'</td>':'<td>'+(r.kind==='Credit'?(r.delta==null?'Unknown':(r.delta>0?'+':'')+r.delta):'—')+'</td>')+'</tr>').join('')+'</tbody></table></div>';
}
function analytics(){
 const p=project(projectId),related=type=>db[type].filter(r=>r.project===projectId).slice(0,2).map(r=>recordLine(type,r)).join(''),tasks=db.tasks.filter(t=>t.project===projectId&&t.stage!=='Done');
 const rows=projectActivityRows(p),jobs=rows.filter(r=>r.kind!=='Search'),searches=rows.filter(r=>r.kind==='Search'),credits=jobs.filter(r=>r.kind==='Credit'),known=credits.filter(r=>r.delta!==null),delta=known.reduce((n,r)=>n+r.delta,0);
 const evidence=workEntries().filter(r=>r.event.work.report&&taskBy(r.event.task).project===projectId).slice(0,2).map(r=>workButton(r.event,r.event.work.report.title+' · Edition '+r.event.work.report.edition,'report')).join('');
 const next=tasks.find(t=>t.stage==='Blocked')||tasks.find(t=>t.stage==='In progress')||tasks[0];
 const daily=series(p),measured=daily.filter(r=>r.y!==null),sum=measured.reduce((n,r)=>n+r.y,0);
 return '<section class="section project-action"><div class="spread wrap"><div class="row">'+tile(p)+'<div class="stack"><h2>Next action</h2><small>'+esc(p.name)+' · Lead '+esc(p.lead)+'</small></div></div>'+action('addactivity','Record activity','btn','plus')+'</div>'+(next?taskLine(next):note('No open tasks.'))+(db.notes.find(n=>n.project===projectId)?'<div class="block stack"><small>Decision from Field notes</small><strong>'+esc(db.notes.find(n=>n.project===projectId).decision)+'</strong></div>':'')+'<div class="row wrap">'+action('projectboard','Open project board','btn','board')+addTask()+'</div></section>'+
 projectDisclosure('analytics','Analytics overview','<div class="grid hero">'+chart(p)+'<section class="card section"><h3>Project progress</h3>'+progress(p)+note(!p.daily?'Completion dates count tasks currently marked Done. No activity before project creation is assumed.':'Fictional daily readings. Only recorded days count.')+'</section></div>')+
 (jobs.length?projectDisclosure('jobs','Jobs & contract delivery',note('Locally reported activity, not connected to a provider. Events are not unique jobs or verified earnings.')+activityTable(jobs)):'')+
 projectDisclosure('search','Search reports',activityTable(searches,true)+note('Search records report the stated scope only; unknown values are not zeros.'))+
 projectDisclosure('metrics','All metrics','<div class="table" tabindex="0" aria-label="All daily metrics"><table><thead><tr><th scope="col">Date</th><th scope="col">'+esc(p.daily?p.metric:'Tasks marked Done')+'</th></tr></thead><tbody>'+daily.map(v=>'<tr><th scope="row">'+v.date+'</th><td>'+(v.y??'Unknown')+'</td></tr>').join('')+'</tbody></table></div>')+
 projectDisclosure('aggregates','Reported aggregates','<div class="table" tabindex="0" aria-label="Reported aggregates"><table><tbody><tr><th scope="row">Known daily values · 14 days</th><td>'+(measured.length?sum:'Unknown')+' ('+measured.length+' of 14 days)</td></tr><tr><th scope="row">Recorded proposal events</th><td>'+jobs.filter(r=>r.kind==='Proposal').length+'</td></tr><tr><th scope="row">Recorded contract events</th><td>'+jobs.filter(r=>r.kind==='Contract').length+'</td></tr><tr><th scope="row">Known credit change subtotal</th><td>'+(known.length?(delta>0?'+':'')+delta:'Unknown')+' ('+known.length+' of '+credits.length+' credit records)</td></tr><tr><th scope="row">Account balance</th><td>Unknown</td></tr></tbody></table></div>'+note('No account balance, unique jobs, income or complete activity is inferred from these local records.'))+
 '<section class="section project-sources">'+title('Related sources')+(evidence+related('notes')+related('resources')||note('No workspace notes or resources yet.'))+'</section><section class="card project-open-tasks">'+title('Open tasks',addTask())+(tasks.map(t=>taskLine(t)).join('')||note('No open tasks.'))+'</section>';
}
document.addEventListener('toggle',e=>{const key=e.target.dataset?.projectSection;if(key&&route()==='analytics'&&e.target.isConnected&&db){projectSections.set(db.id+'|'+projectId+'|'+key,e.target.open);if(key==='analytics'&&e.target.open)drawPlot();}},true);
// Resolve by the recorded IDs only. Display names and project titles can change.
const workEntries=()=>Core.profileOf(db).log.filter(r=>r.event.work).reverse();
const roleOf=w=>db.agents.find(a=>a.id===w.actorId);
const skillOf=w=>db.skills.find(s=>s.id===w.skillId);
const reviewedBy=e=>Core.profileOf(db).log.find(r=>r.event.kind==='reviewed'&&r.event.supersedes===e.id);
const attemptEntries=id=>workEntries().filter(r=>r.event.work.attempt?.rule===id);
const observation=w=>esc(w.observed)+(w.precision==='day'?' · day precision':' · UTC');
const workBadge=e=>reviewedBy(e)?.event.check?tag('Independent review reported','green'):tag('Reported','azure');
function disposition(e){
 const last=Core.latest(db,e.task);
 if(last?.id===e.id)return e.kind==='blocked'?tag('Blocked','orange'):tag('Awaiting decision','purple');
 if(last?.kind==='reviewed'&&last.supersedes===e.id)return tag('Accepted','green');
 return tag('Earlier record');
}
function workButton(e,caption='View evidence',type='contribution'){
 return action(type+':'+e.id,esc(caption),'link','right',`aria-label="${esc(caption+' · '+taskBy(e.task).title+' · '+e.actor+' · '+e.id.slice(0,8))}"`);
}
function checkDetails(c){
 return c?`<div class="review-proof stack"><div class="spread wrap">${tag('Independent review reported','green')}<strong>${esc(c.reviewer)}</strong></div>
   <p>${esc(c.method)}</p><small>Evidence · ${esc(c.evidence)}</small><small>Reviewer identity and independence are unverified.</small></div>`:'';
}
function attemptDetail(e){
 const a=e.work.attempt,rule=db.routines.find(r=>r.id===a.rule);
 return `<div class="stack"><div class="spread wrap"><strong>${esc(rule.name)}</strong>${tag(a.outcome,({Completed:'green',Failed:'orange',Attempted:'azure'})[a.outcome])}</div>
 <p>${esc(a.detail)}</p><small>Slot · ${a.slot||'Unknown'}<br>Attempt · ${a.at} · ${esc(e.actor)}</small></div>`;
}
function reportDetail(e){
 const r=e.work.report;
 return `<section class="section research"><div class="stack"><div class="row wrap">${tag('Edition '+r.edition,'purple')}<small>Source date · ${observation(e.work)}</small></div>
 <h3>${esc(r.title)}</h3><p class="muted">${esc(r.question)}</p></div>
 <div class="stack"><strong>Finding</strong><p>${esc(r.finding)}</p></div>
 <div class="stack callout"><strong>Recommendation</strong><p>${esc(r.recommendation)}</p></div>
 <div class="stack"><strong>Limits</strong><p>${esc(r.limitations)}</p></div>
 <div class="stack"><strong>Evidence</strong><p>${esc(e.evidence)}</p>
 <small>Source · ${esc(e.work.source)}</small>
 <small>Model · ${esc(r.model||'Unknown')} &nbsp; / &nbsp; Effort · ${esc(r.effort||'Unknown')}</small>
 <small>Series · ${r.series}</small></div></section>`;
}
function workSummary(e,full=false){
 const w=e.work;
 if(!w)return '';
 return `<div class="section contribution"><div class="row wrap">${avatar(roleOf(w).name,project(taskBy(e.task).project).color)}
 <div class="stack grow"><b>${esc(roleOf(w).name)}</b><small>Reported skill · ${esc(skillOf(w)?.name||'Unknown')}</small></div>${workBadge(e)}</div>
 ${w.attempt?attemptDetail(e):''}
 ${w.report&&full?reportDetail(e):`<small>Source · ${esc(w.source)}<br>Observed · ${observation(w)}</small>`}
 ${w.report&&!full?workButton(e,'Open edition '+w.report.edition,'report'):''}</div>`;
}
function inspectContribution(id,isReport){
 const rec=workEntries().find(r=>r.event.id===id),e=rec.event,w=e.work,t=taskBy(e.task),p=project(t.project),review=reviewedBy(e);
 const series=w.report?workEntries().filter(r=>r.event.work.report?.series===w.report.series&&r.event.id!==e.id):[];
 const body=`<article class="section dossier">
 <div class="row wrap">${tile(p)}<div class="grow stack"><small>${esc(p.name)} · ${db.mode==='demo'?'Fictional example':'Local record'}</small><h3>${esc(t.title)}</h3></div>${disposition(e)}</div>
 ${isReport?reportDetail(e):`<div class="stack"><strong>${e.kind==='blocked'?'Blocker':'Reported result'}</strong><p>${esc(e.note)}</p><small>Evidence · ${esc(e.evidence)}</small></div>`}
 ${isReport?`<small>Reported by ${esc(e.actor)} · ${esc(skillOf(w)?.name||'Skill unknown')}</small>`:workSummary(e)}
 ${review?`<div class="stack"><strong>Recorded decision</strong><p>${esc(review.event.note)}</p>${checkDetails(review.event.check)||note('No separate reviewer recorded.')}</div>`:note('No acceptance recorded for this contribution.')}
 ${isReport&&series.length?`<div class="row wrap"><strong>Other editions</strong>${series.map(x=>workButton(x.event,'Edition '+x.event.work.report.edition,'report')).join('')}</div>`:''}
 <div class="spread wrap foot"><small>Event ${e.id.slice(0,8)} · v${rec.revision} · ${rec.recorded}${rec.origin===db.id?'':' · Inherited'}</small>${taskControl('history',t,'History','link','right')}</div></article>`;
 show(isReport?'Research report':'Contribution · '+e.actor,body);
}
function workLine(rec){
 const e=rec.event,w=e.work,t=taskBy(e.task),p=project(t.project);
 return `<button class="line work-line" data-do="contribution:${e.id}">${tile(p,'small')}<span class="stack grow"><small>${esc(p.name)} · ${esc(e.actor)} · ${esc(skillOf(w)?.name||'Skill unknown')}</small>
 <strong>${esc(t.title)}</strong><span class="sub">${esc(e.note)}</span></span>
 <span class="stack">${disposition(e)}<small>${esc(w.observed)}${w.report?' · Ed. '+w.report.edition:''}</small></span>${icon('right',16)}</button>`;
}
function reportCard(rec){
 const e=rec.event,w=e.work,r=w.report,p=project(taskBy(e.task).project);
 return `<button class="card project journal" data-do="report:${e.id}">
 <div class="row wrap">${tile(p,'small')}<b class="grow">${esc(p.name)}</b>${tag('Edition '+r.edition,'purple')}</div>
 <div class="stack"><h3>${esc(r.title)}</h3><p>${esc(r.finding)}</p></div>
 <div class="spread wrap foot"><div class="stack">${workBadge(e)}<small>${esc(e.actor)} · ${esc(w.observed)}</small></div>${icon('arrow',18)}</div></button>`;
}
function registryView(type,rows){
 const relevant=(r,e)=>type==='agents'?e.work.actorId===r.id:e.work.skillId===r.id;
 const work=workEntries().filter(({event})=>rows.some(r=>relevant(r,event)));
 const cards=rows.map(r=>{
   const latest=work.find(({event})=>relevant(r,event))?.event;
   const linked=r.skills?db.skills.filter(s=>r.skills.includes(s.id)):db.agents.filter(a=>a.skills.includes(r.id));
   const intro=r.skills?avatar(r.name,latest?project(taskBy(latest.task).project).color:0):`<span class="tile small purple">${icon('notes',18)}</span>`;
   return `<button class="card project registry-card" data-do="${type}:${db[type].indexOf(r)}">
     <div class="row">${intro}<h3 class="grow">${esc(r.name)}</h3>${icon('right',16)}</div>
     <div class="stack">${r.skills?'':'<small>When to use</small>'}<p>${esc(r.detail)}</p></div>
     <div class="row wrap">${linked.map(x=>tag(x.name+(r.skills&&Core.archived(db,x.id)?' · Archived':''),r.skills?'azure':'purple')).join('')||'<small>No links yet</small>'}</div>
     <div class="foot stack">${latest?`<div class="spread wrap"><small>Latest report</small>${disposition(latest)}</div>
     <strong>${esc(taskBy(latest.task).title)}</strong>`:'<small>No linked reports</small>'}</div></button>`;
 }).join('');
 return `<div class="section"><div class="grid two">${cards}</div>
 <section class="card">${title(type==='agents'?'Reported contributions':'Reported skill use',tag('By task','azure'))}
 ${work.map(workLine).join('')||note('To record contributions, link a skill when adding a role. In Agent Command, assign a task and prepare a handoff. Inspect the returned proposal before recording it.')}</section></div>`;
}
function recurringView(rows){
 const entries=workEntries().filter(({event:e})=>e.work.attempt&&rows.some(r=>r.id===e.work.attempt.rule));
 const covered=new Set(entries.map(r=>r.event.work.attempt.rule));
 const slots=new Set(entries.filter(r=>r.event.work.attempt.slot).map(r=>r.event.work.attempt.rule+':'+r.event.work.attempt.slot));
 return `<div class="section"><section class="card">
 ${title('Schedule definitions',tag(rows.length+' shown'))}
 ${rows.map(r=>recordLine('routines',r)).join('')}</section>
 <section class="card section">${title('Reported attempts',tag(covered.size+' of '+rows.length+' definitions with reports','azure'))}
 <small>${entries.length} records · ${slots.size} distinct reported slots · Total expected slots unknown. Retries can share a slot. Manual checks appear separately above.</small>
 ${entries.length?`<div class="grid two">${entries.map(({event:e})=>`<article class="block stack">${attemptDetail(e)}${workButton(e)}</article>`).join('')}</div>`:note('No assistant attempt reported. A planned date alone cannot establish that a check ran.')}</section></div>`;
}
function results(){
 if(route()==='log')return logResults();
 const k=route(),type=k==='agents'||k==='skills'?k:k==='files'?'resources':k==='repeat'?'routines':'notes';
 const match=values=>values.join(' ').toLowerCase().includes(q.trim().toLowerCase());
 const rows=db[type].filter(r=>(!r.project||!filter||r.project===filter)&&match([r.name,r.detail,r.summary,r.kind,r.cadence,r.body,r.decision,r.project?project(r.project).name:'']));
 const editions=k==='notes'?workEntries().filter(({event:e})=>{
   const w=e.work,r=w.report,t=taskBy(e.task);
   return r&&(!filter||t.project===filter)&&match([...Object.values(r),e.actor,e.evidence,e.note,w.source,w.observed,t.title,project(t.project).name,reviewedBy(e)?.event.check?.reviewer]);
 }):[];
 if(k==='agents'||k==='skills')return teamView(type,rows);
 if(k==='repeat'&&repeatPage==='Calendar')return routineCalendar(rows);
 if(!rows.length&&!editions.length){
   const had=db[type].length||(k==='notes'&&workEntries().some(r=>r.event.work.report));
   return empty(had?'No matches':'No entries yet',had?'Try clearing the search or changing the filter.':k==='agents'?'Add a skill first. Link it when you add a role, then prepare a task handoff from Agent Command.':k==='notes'?'Add a manual note or inspect an assistant proposal with a research edition in Agent Command.':'Add an entry to get started.');
 }

 if(k==='repeat')return recurringView(rows);
 if(k==='notes')return `<div class="section">${editions.length?title('Research reports',tag(editions.length+(editions.length===1?' edition':' editions'),'purple'))+`<div class="grid two">${editions.map(reportCard).join('')}</div>`:''}
 ${rows.length?`<section class="card">${title('Workspace notes',tag(rows.length))}${rows.map(r=>recordLine(type,r)).join('')}</section>`:''}</div>`;
 return `<section class="card">${title(`${rows.length} resources`)}${rows.map(r=>recordLine(type,r)).join('')}</section>`;
}
function library(k){
 const lead=k==='agents'?`<section class="card cockpit row wrap"><span class="tile azure">${icon('command',23)}</span><div class="stack grow"><small>Primary coordinator</small><h2>${named()}</h2></div>${tag('Local handoffs only','azure')}${link('command','Assigned work')}</section>`:'';
 return `${lead}<div class="filters row wrap">${k==='repeat'?tabs('repeatpage',['List','Calendar'],repeatPage,'Recurring view')+choose():k==='agents'||k==='skills'?'':choose()}<input type="search" id="find" aria-label="Search ${routes[k]}" placeholder="Search ${routes[k].toLowerCase()}" value="${esc(q)}" maxlength="100">${action('clear','Clear','link')}</div><div id="results" aria-live="polite">${results()}</div>`;
}
const taskControl=(type,t,label,css='link',ico='',context='')=>
 action(type+':'+t.id,label,css,ico,`aria-label="${esc(label+' for '+t.title+' · '+project(t.project).name+' · '+t.id.slice(0,8)+context)}"`);
const named=()=>esc(Core.profileOf(db).name);
const taskBy=id=>db.tasks.find(t=>t.id===id);
const available=()=>db.tasks.filter(t=>t.stage!=='Done'&&!Core.latest(db,t.id));
const labels={assigned:'Request',edited:'Manual edit',result:'Proposed result',blocked:'Blocker',reviewed:'Review recorded'};
function clockWarning(){
 const log=Core.profileOf(db).log;
 // Compare retained device timestamps in validated lineage order. Never sort or repair them.
 const mismatch=log.some((r,i)=>i>0&&(r.recorded<log[i-1].recorded||r.event.at<log[i-1].recorded))||
   (log.length>0&&db.at<log.at(-1).recorded);
 return mismatch?'<div class="block stack clock-warning" role="status"><strong>Device time differs from the saved sequence</strong><small>At least one timestamp goes backward. Follow the linked events and revisions within each workspace. Original times are shown unchanged.</small></div>':'';
}
function logRow(r){
 const e=r.event,w=e.work,t=taskBy(e.task),a=w?.attempt;
 const tone=a?.outcome==='Completed'||e.kind==='reviewed'?'green':e.kind==='blocked'?'orange':e.kind==='result'?'purple':'azure';
 return `<div class="spread wrap logrow"><div class="stack grow"><div class="row wrap">${tag(a?a.outcome:labels[e.kind],tone)}
 <small>${esc(e.actor)} · ${esc(project(t.project).name)} · ${e.source==='proposal'?'Self-reported · ':''}${db.mode==='demo'?'Sample · ':''}${r.recorded}</small></div>
 <strong>${esc(t.title)}</strong><p>${esc(a?.detail||e.note)}</p>
 ${e.check?`<small>Independent review reported · ${esc(e.check.reviewer)} · ${esc(e.check.method)}</small>`:''}</div>
 <div class="stack">${w?workButton(e):''}${taskControl('history',t,'History','link','right',' · '+labels[e.kind]+' '+e.id.slice(0,8))}</div></div>`;
}
function openLog(){
 const log=Core.profileOf(db).log;
 show('Work log',`<div class="section logbook">${clockWarning()}<div class="spread wrap">${tag(db.mode==='demo'?'Fictional history':'Local records','azure')}<small>Newest records first · ${log.length} entries</small></div>
 ${[...log].reverse().map(logRow).join('')}</div>`);
}
function commandView(){
 const log=Core.profileOf(db).log;
 const open=db.tasks.filter(t=>Core.latest(db,t.id)&&t.stage!=='Done');
 const pending=open.filter(t=>Core.latest(db,t.id).kind==='result');
 const blocked=open.filter(t=>t.stage==='Blocked'&&Core.latest(db,t.id).kind!=='result');
 const chooseTask=available().length?action('assign','Assign task','btn primary','plus'):'';
 const context=[['home','Projects',db.projects.length],['board','Work board',db.tasks.length],['repeat','Recurring definitions',db.routines.length],['notes','Notes & editions',db.notes.length+workEntries().filter(r=>r.event.work.report).length],['files','Resources',db.resources.length],['agents','Roles & skills',db.agents.length+' / '+db.skills.length]];
 const entry=t=>{
   const latest=Core.latest(db,t.id),p=project(t.project);
   return `<article class="assignment stack"><div class="spread wrap"><div class="row">${tile(p,'small')}<div class="stack"><small>${esc(p.name)} · ${esc(t.owner)}${t.due?' · Due '+t.due:''}</small>${action('task:'+t.id,esc(t.title),'link')}</div></div>${latest.kind==='result'?tag('Review needed','purple'):status(t.stage)}</div>
    <p>${esc(latest.kind==='edited'?t.detail:latest.note)}</p>${latest.work?`<small>Reported by ${esc(latest.actor)} · ${esc(skillOf(latest.work)?.name||'Skill unknown')}</small>`:''}
    <div class="row wrap">${latest.kind==='result'?taskControl('review',t,'Review result','btn primary'):''}${taskControl('pack',t,'Prepare handoff','link','up')}${taskControl('history',t,'History')}</div></article>`;
 };
 return `${clockWarning()}<section class="card cockpit spread wrap"><div class="row"><span class="tile azure">${icon('command',24)}</span><div class="stack"><h2>Work with ${named()}</h2><small>${open.length} open assignment${open.length===1?'':'s'} · ${pending.length} awaiting review · ${blocked.length} blocked</small></div></div>
 <div class="row wrap">${db.projects.length?addTask().replace('btn primary','btn')+chooseTask:addProject()}${log.length?action('proposal','Inspect proposal','btn','notes'):''}</div></section>
 <div class="grid hero"><section class="card section">${title('Assigned work',link('board','Work board'))}
 ${open.length?[...pending,...open.filter(t=>!pending.includes(t))].map(entry).join(''):note(log.length?'No open assignments. The work log retains previous decisions.':'Create a project and an open task, then choose Assign task. The owner remains responsible for the decision.')}
 </section><section class="card section">${title('Workspace context')}<div>${context.map(([k,label,n])=>`<a href="#${k}" class="line">${icon(k)}<strong class="grow">${label}</strong>${tag(n)}${icon('right',15)}</a>`).join('')}</div>
 <div class="block stack"><b>How handoffs work</b><small>${!db.agents.some(a=>a.skills.length)?'For reported skill use, add a skill and link it when creating a role. ':''}Prepare a local JSON file for ${named()}. Inspect the returned proposal here. A result stays open until you accept it.</small></div></section></div>
 <section class="card section">${title('Work log',log.length?link('log','Full work log'):tag('Local records'))}
 ${log.length?[...log].reverse().slice(0,8).map(logRow).join('')+action('allhistory','All assignments','link'):note('No assistant work recorded.')}
 </section>`;
}
function details(rec){
 const e=rec.event;
 return `<article class="block stack">${tag(labels[e.kind],'azure')}<p>${esc(e.note)}</p><small>Evidence · ${esc(e.evidence)}</small>
 <small>${esc(e.actor)} · ${e.source==='proposal'?'Workflow · '+esc(e.role)+' / '+esc(e.skill)+' · Claimed only':e.source} · ${e.at}</small>
 ${workSummary(e,true)}${checkDetails(e.check)}<small>Event ${e.id} · Recorded ${rec.recorded} · v${rec.revision}${rec.origin===db.id?'':' · Inherited'}</small></article>`;
}
function preferenceAction(type,p,label,disabled=false){
 return action(type+':'+p.id,label,'btn','',`aria-label="${esc(label+' · '+p.name)}"${disabled?' disabled':''}`);
}
function settings(){
 const demo=db.mode==='demo';
 return `<section class="card section">${title('Assistant display name',action('assistantName','Change name'))}<p>${esc(Core.profileOf(db).name)} · Display only. Roles, owners and connections stay unchanged.</p></section><section class="card section">${title('Appearance',action('workspace','Rename workspace'))}
 <div class="spread wrap"><strong>Theme</strong>${tabs('theme',['Light','Dark'],db.theme,'Theme')}</div>
 <div class="spread wrap"><strong>Density</strong>${tabs('density',['Comfortable','Compact'],db.density==='compact'?'Compact':'Comfortable','Density')}</div></section>
 <section class="card section">${title('About Regalia',tag('Local preview','azure'))}
 <p>Regalia runs locally on your computer. Explore without a hosted account or AI provider. Follow one AI coordinator and any delegates you authorize separately. You review proposals and decide what’s complete. A local JSON handoff carries the brief, project evidence and operating rules to a compatible assistant.</p>
 <small>Local JSON handoffs · No provider connection, live monitoring, scheduling or automatic delegation. Names are display labels. Use non-sensitive trial data.</small>${creatorCredit}</section>
 <section class="card section">${title('Project order',addProject())}
 ${db.projects.map((p,i)=>`<div class="row wrap manage">${tile(p,'small')}<b class="grow">${esc(p.name)}</b>${preferenceAction('rename',p,'Edit')}${preferenceAction('up',p,'Up',i===0)}${preferenceAction('down',p,'Down',i===db.projects.length-1)}</div>`).join('')||note('No projects yet.')}</section>
 <section class="card section">${title('Save and recovery',tag(demo?'Fictional demo':'Local only','azure'))}
 ${clockWarning()}<strong>${esc(db.name)} · ${db.id.slice(0,8)}</strong><small>Revision ${db.revision} · Saved ${db.at}</small>
 ${note('One previous version is kept in this browser profile at this file location. Clearing site data can erase all versions. Use non-sensitive trial data.')}
 <div class="row wrap">${action('switch','Switch workspace')+action('reload','Reload workspace')+action('undo','Previous version','btn','','disabled')}</div>
 ${demo?note('Demo edits persist here. A fresh demo creates a separate workspace. Export always rebuilds the original fictional example.'):note('A local backup contains your current rows, operating guide and settings in plain text. Keep it private. Import always creates a separate workspace.')}
 <div class="row wrap">${demo?action('example','Export fictional example'):action('backup','Back up workspace')+action('import','Import as new')}</div></section>`;
}
function boardHints(){
 for(const list of content.querySelectorAll('.tickets')){
  const hint=list.nextElementSibling;
  function update(){
   const max=list.scrollHeight-list.clientHeight;
   hint.hidden=max<2;
   if(!hint.hidden)hint.textContent=list.scrollTop>=max-2?'↑ Earlier tasks':list.scrollTop>2?'↕ More tasks':'↓ Scroll for more';
  }
  list.onscroll=update;update();
 }
}
const stamp=w=>w.mode==='demo'?'Fictional demo · Jun 14, 2026':'Local · '+Core.calendar(w)+' UTC';
function focusKey(key){
 const target=key==='main'?content:document.getElementById(key)||[...document.querySelectorAll('#workspace [data-do],#rail [data-do]')].find(e=>e.dataset.do===key&&!e.disabled);
 (target||content).focus({preventScroll:true});
}
function render(focus=''){
 if(!db)return;
 const k=route(),has=db.projects.length>0,dark=db.theme==='Dark',demo=db.mode==='demo';
 document.documentElement.dataset.theme=db.theme;
 document.documentElement.dataset.density=db.density;
 if(k==='analytics'&&location.hash.includes('/'))projectId=location.hash.split('/')[1];
 if(!project(projectId))projectId=db.projects[0]?.id||'';
 const heading=k==='analytics'&&projectId?project(projectId).name:inCommand(k)?'Agent Command':routes[k];
 document.title=(k==='analytics'?heading+' · Analytics':routes[k])+' · Regalia';
 $('#rail').innerHTML=rail();
 $('#top').innerHTML=`<div class="crumb row">${icon('demo',18)}<span class="short">${esc(db.name)}</span> ${icon('right',14)}<strong>${esc(k==='analytics'?heading:routes[k])}</strong></div><div class="mobile row">${ib('menu','Open menu','menu')}<b>Regalia</b></div><div class="row">${action('updates','Updates','link','clock')}${ib('theme:'+(dark?'Light':'Dark'),'Switch to '+(dark?'light':'dark')+' theme',dark?'sun':'moon')}</div>`;
 if(!project(filter))filter='';
 const tools=k==='command'?action('assistantName','Name assistant','btn','settings'):!has&&k!=='settings'?'':k==='analytics'?select('pick',projectOptions(),projectId,'Select project'):k==='home'||k==='board'?addTask():
 k==='agents'||k==='skills'?action('new:'+k,'Add '+(k==='agents'?'role':'skill'),'btn primary','plus'):
 k==='notes'?action('new:notes','New note','btn primary','plus'):k==='files'?action('new:resources','New resource','btn primary','plus'):
 k==='repeat'?action('new:routines','New definition','btn primary','plus'):'';
 const subhead={log:'Filter recorded requests, reports and human decisions.',skills:'Compare the catalog with reported use. Actual invocations are unknown.',workflow:'Choose a process, assign responsibilities and check the result.',recovery:'Resolve blocked work and inspect failed attempts before retrying.',command:stamp(db)+' · Runs locally on your computer · No assistant connected.',home:stamp(db)+' · Counts reflect current task status.',board:'Edit a task, change its status or review a next step.',repeat:'Planned dates and recorded outcomes are separate. Nothing runs automatically.',analytics:'Overview & analytics · '+stamp(db)+' · Daily counts',agents:'One coordinator and optional delegate roles. Only task reports show contributions.',notes:'Search reports and notes by project, finding or decision.',files:'Inline reference notes only. No files or links are opened.',settings:'Applies only to this workspace.'};
 const views={log:logView,recovery:recoveryView,workflow:workflowView,command:commandView,home:overview,board:boardView,analytics,settings};
 const needsProject=!has&&!['settings','agents','skills','workflow','log','recovery','command'].includes(k);
 content.innerHTML=head(esc(heading),needsProject?'Empty workspace':subhead[k],tools)+(inCommand(k)?commandBar(k):'')+(needsProject?blank():views[k]?views[k]():library(k));
 if((k==='agents'||k==='skills')&&!has)content.querySelector('.pagehead').insertAdjacentHTML('beforeend',action('new:'+k,'Add '+(k==='agents'?'role':'skill'),'btn primary','plus'));
 if(k==='settings'){
   const btn=content.querySelector('[data-do="undo"]');
   Store.previous(db).then(prev=>{if(btn.isConnected){btn.disabled=false;btn.textContent='Restore version '+prev.revision;}}).catch(()=>{btn.textContent='No verified prior version';});
 }
 drawPlot();boardHints();
 if(focus)focusKey(focus);
}
function resetView(){filter='';q='';category='All';}
function go(k){if(route()===k){render('main');window.scrollTo(0,0);}else location.hash=k;}
function toast(msg){clearTimeout(toastId);$('#notice').textContent=msg;toastId=setTimeout(()=>$('#notice').textContent='',4500);}
function failure(e){
 const message=e instanceof DOMException?'Browser storage or access refused. No success confirmed. Reopen the workspace.':e.message;
 const box=panel.open?panel.querySelector('[role=alert]'):$('#error');
 if(box){box.hidden=false;box.textContent=message;}else toast(message);
}
async function guard(fn){
 if(busy)return;
 busy=true;
 try{await fn();}catch(e){failure(e);}finally{busy=false;}
}
function show(name,body){
 if(!panel.open)opener=document.activeElement;
 panel.innerHTML=`<div class="spread"><h2 id="dialogTitle">${esc(name)}</h2>${ib('exit','Close dialog','close')}</div><p role="alert" hidden></p><div class="section">${body}</div>`;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 (panel.querySelector('input,select,textarea')||panel.querySelector('button')).focus();
}
function closePanel(){
 const active=opener;opener=null;panel.close();if(active?.isConnected)active.focus({preventScroll:true});
}
async function welcome(){
 if(panel.open)closePanel();if(drawer.open)drawer.close();
 db=null;resetView();backupText=null;rows=[];
 document.documentElement.dataset.theme='Light';document.documentElement.dataset.density='comfortable';
 document.title='Regalia · Local AI workspace';
 $('#shell').hidden=true;$('.skip').hidden=true;
 const host=$('#welcome');host.hidden=false;
 host.innerHTML=`<div class="logo">${logo}Regalia</div><section class="card section welcome-card"><small>RUNS LOCALLY ON YOUR COMPUTER</small><h1>See what your AI worked on.</h1><p>Review assignments, research and decisions from one coordinator and its optional delegates. Start with Dot or choose a name in Settings.</p><p>Explore without an account or AI provider. You review local JSON files from your assistant. Regalia never connects to a provider or runs tasks.</p><div class="row wrap">${action('create:local','New workspace','btn primary','plus')}${action('create:demo','Try fictional demo')}${action('import','Import backup')}</div></section><section id="choices" class="section" aria-live="polite">Checking local storage…</section>${note('Non-sensitive trials only. Keep this file in the same browser profile. Clearing browser data can erase workspaces. No accounts, sync or scheduled actions.')}${creatorCredit}`;
 rows=await Store.list();
 $('#choices').innerHTML=title('On this device')+(rows.length?rows.map((r,i)=>`<div class="card spread wrap"><div class="stack"><strong>${esc(r.name||'Damaged record')}</strong><small>${r.id?r.id.slice(0,8)+' · '+(r.mode==='demo'?'Fictional demo':'Local workspace'):''} · ${r.broken?'Current version unreadable':'Revision '+r.revision}</small></div>${r.broken?r.id?action('recover:'+i,'Recover version '+r.prior):tag('No verified backup','orange'):action('open:'+i,'Open')}</div>`).join(''):note('No saved workspaces here yet.'));
 host.focus();
}
function enter(w){
 if(panel.open)closePanel();if(drawer.open)drawer.close();
 db=w;projectId='';resetView();resetCommandFilters();board='Board';mode='Chart';days=7;backupText=null;
 $('#welcome').hidden=true;$('#shell').hidden=false;$('.skip').hidden=false;
 history.replaceState(null,'','#command');render('main');window.scrollTo(0,0);
}
async function saveChange(type,data,focus){
 const prev=db;
 const next=Core.change(prev,type,data);
 db=await Store.save(prev,next);
 if(panel.open)closePanel();
 if(type==='project'){projectId=db.projects.at(-1).id;resetView();}
 if(type==='task'){if(category!=='All'&&category!==data.stage)category='All';if(filter!==data.project)filter='';}
 if(['skills','agents','notes','resources','routines'].includes(type)){resetView();resetCommandFilters();}
 render(focus||'main');toast('Saved locally · Revision '+db.revision);
}
const field=(key,label,max,value='')=>`<label>${label}<input name="${key}" required maxlength="${max}" value="${esc(value)}" autocomplete="off"></label>`;
const dateInput=(name,label,val)=>`<label>${label}<input type="date" min="2000-01-01" max="2099-12-31" name="${name}" value="${esc(val||'')}"></label>`;
const projectInput=(id)=>`<label>Project${select('project',projectOptions(),id||filter||db.projects[0].id,'Project')}</label>`;
function form(key,titleText,fields,submit,id=''){
 show(titleText,`<form data-kind="${key}" data-id="${id}">${fields}<button type="submit" class="btn primary">${submit}</button></form>`);
}
function editTask(id){
 const t=db.tasks.find(x=>x.id===id);
 form('task',t?'Edit task':'New task',field('title','Task name',100,t?.title)+(t?tag(project(t.project).name,'azure')+(Core.latest(db,id)?note('Assigned · Review results in Agent Command to finish. A manual save supersedes the current proposal or decision. Task '+id):''):projectInput(route()==='analytics'?projectId:''))+
   field('owner','Owner',40,t?.owner)+field('detail','Next step',280,t?.detail)+dateInput('due','Due day (optional)',t?.due)+
   `<label>Status${select('stage',stages.filter(s=>s!=='Done'||t?.stage==='Done'||!Core.latest(db,id)).map(s=>[s,s]),t?.stage||'Ready','Status')}</label><small>${stamp(db)} · Done uses this day. Reopening removes the completion from counts.</small>`,t?'Save task':'Add task',id);
}
function newEntry(type){
 const intro=field('name','Title',100);
 const body='<label>Details<textarea name="body" required maxlength="800" rows="4"></textarea></label>';
 const detail=field('detail','Description',280);
 if(type==='agents'||type==='skills'){
   const options=type==='skills'?'':`<fieldset><legend>Skills (optional)</legend>${db.skills.filter(s=>!Core.archived(db,s.id)).map(x=>`<label class="row"><input type="checkbox" name="skill" value="${x.id}">${esc(x.name)}</label>`).join('')||note('No skills recorded yet.')}</fieldset>`;
   form(type,type==='skills'?'New skill':'New role',intro+detail+options,'Save');return;
 }
 if(type==='notes')form(type,'New field note',projectInput()+intro+field('summary','Finding',240)+body+field('decision','Next decision',280),'Save note');
 if(type==='resources')form(type,'New resource',projectInput()+intro+field('kind','Category',48)+body,'Save reference');
 if(type==='routines')form(type,'New definition',projectInput()+intro+field('cadence','Timing or cadence',160)+dateInput('next','Planned day (optional)')+note('No scheduled job will be created.'),'Save definition');
}
function openRecord(type,i){
 const r=db[type][i],p=project(r.project);
 let body=p?`<div class="row">${tile(p,'small')}<strong>${esc(p.name)}</strong></div>`:note(esc(r.detail));
 if(type==='routines'){
   const checks=db.checks.filter(x=>x.rule===r.id),attempts=attemptEntries(r.id);
   body+=`<div class="block stack"><strong>${esc(r.cadence)}</strong><small>Planned day · ${r.next||'Unknown'}</small></div>${attempts.length?title('Reported attempts')+attempts.map(({event:e})=>`<div class="contribution stack">${attemptDetail(e)}${workButton(e)}</div>`).join(''):''}${title('Manual outcomes')}${checks.map(x=>`<div class="stack">${status(x.result)}<small>${x.date}</small><p>${esc(x.detail)}</p></div>`).join('')||note('Unverified. No manual outcome.')}${action('log:'+r.id,'Record check','btn primary')}${note('Recording a manual check does not advance the planned date.')}`;
 }
 if(type==='notes')body+=`<small>${r.date} · ${db.mode==='demo'?'Fictional example':'Manual note'}</small><strong>${esc(r.summary)}</strong><p>${esc(r.body)}</p><div class="block stack"><b>Next decision</b><p>${esc(r.decision)}</p></div>`;
 if(type==='resources')body+=`${tag(r.kind,'azure')}<p>${esc(r.body)}</p>`;
 if(type==='agents'||type==='skills'){
   const key=r.skills?'skills':'agents';
   const entries=workEntries().filter(({event:e})=>r.skills?e.work.actorId===r.id:e.work.skillId===r.id);
   const latest=entries[0]?.event,review=latest&&reviewedBy(latest);
   body=`<div class="section profile-sheet"><div class="row wrap">${tag(r.skills?'Delegate role':'When to use','azure')}
   ${tag(db.mode==='demo'?'Fictional example':'Local catalog')}</div>${body}
   ${latest?`<div class="block stack"><div class="spread wrap"><strong>${r.skills?'Latest contribution':'Latest reported use'}</strong>${disposition(latest)}</div>
   <small>${esc(latest.actor)} · ${esc(taskBy(latest.task).title)}</small><p>${esc(latest.evidence)}</p>${review?`<small>Decision · ${esc(review.event.note)}</small>`:''}
   ${review?.event.check?`<small>Independent review reported · ${esc(review.event.check.reviewer)}</small>`:''}${workButton(latest)}</div>`:''}`;
   if(type==='skills')body+='<div class="row wrap">'+tag(Core.archived(db,r.id)?'Archived':'Active')+statusControl(r)+'</div>';
   body+=title(r.skills?'Reference skills':'Linked roles')+'<div class="row wrap">'+db[key].map((item,n)=>(r.skills?r.skills.includes(item.id):item.skills.includes(r.id))?action(key+':'+n,esc(item.name+(key==='skills'&&Core.archived(db,item.id)?' · Archived':'')),'btn','right'):'').join('')+'</div>';
   body+=(entries.length?`<div>${title('Task reports')}${entries.map(workLine).join('')}</div>`:note('No linked contributions recorded. A catalog entry does not prove use.'))+'</div>';
 }
 show(r.name,body);
}
function download(name,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
document.addEventListener('submit',e=>{
 e.preventDefault();if(!panel.open)return;
 guard(async()=>{
  const f=e.target,kind=f.dataset.kind,id=f.dataset.id,values=new FormData(f);
  const v=Object.fromEntries([...values].filter(([,x])=>typeof x==='string').map(([k,x])=>[k,x.trim()]));
  const focus=opener?.dataset.do;
  if(kind==='pack'){
    const raw=await Exchange.pack(await Store.current(db),id);await Exchange.inspect(raw);
    download('handoff-'+id.slice(0,8)+'-v'+db.revision+'.json',raw);closePanel();toast('Handoff prepared. Check the saved file.');return;
  }
  if(kind==='proposal'){
    const file=values.get('file');
    if(!file||file.size<2||file.size>10000)throw Error('Choose one proposal up to 10 kB.');
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    const plan=await Exchange.preview(await Store.current(db),raw);
    const e=plan.event,t=taskBy(e.task);
    if(plan.replay){show('Already recorded',clockWarning()+note('No change. Original receipt follows.')+details(plan.receipt));return;}
    proposalRaw=raw;
    form('apply','Inspect proposal',`<strong>${esc(t.title)}</strong><small>${esc(project(t.project).name)} · ${t.id}</small>
     <p>${esc(Core.latest(db,t.id).note)}</p>${tag(e.kind==='result'?'Proposed result':'Blocker','azure')}
     <p>${esc(e.note)}</p><small>Evidence · ${esc(e.evidence)}</small>
     <small>${esc(e.actor)} · Workflow ${esc(e.role)} / ${esc(e.skill)} · ${e.at} · Self-reported</small>
     ${workSummary(e,true)}
     <div class="block stack"><b>${t.stage} → ${plan.next.tasks.find(x=>x.id===t.id).stage}</b><p>Add one work log entry. The task stays open. This replaces any earlier proposal for review.</p></div>
     <label class="row"><input type="checkbox" name="confirmed" required>I reviewed this change for this workspace.</label>`,'Record proposal');return;
  }
  if(kind==='apply'){
    const saved=await Store.apply(db,proposalRaw,v.confirmed==='on');db=saved.head;
    closePanel();render('proposal');toast('Read back · v'+saved.receipt.revision+' · '+saved.receipt.event.id.slice(0,8));return;
  }
  if(kind==='review'){
    const review={task:id,note:v.note,confirmed:v.confirmed==='on',result:f.dataset.result};
    if(v.reviewer||v.method||v.evidence){
      if(!v.reviewer||!v.method||!v.evidence)throw Error('Complete all three independent review fields or leave all three blank.');
      review.check={reviewer:v.reviewer,method:v.method,evidence:v.evidence};
    }
    const saved=await Store.save(db,Core.change(db,'review',review));
    db=await Store.current(saved);closePanel();render('main');toast('Decision recorded · v'+db.revision);return;
  }
  if(kind==='create'){enter(await Store.create(Core.create(v.name,id)));return;}
  if(kind==='recover'){const r=rows[Number(id)];enter(await Store.recover(r.id,r.seal));return;}
  if(kind==='undo'){enter(await Store.rollback(db));toast('Restored previous content.');return;}
  if(kind==='backup'){
   const raw=await Store.backup(db);await Store.inspect(raw);
   download('regalia-'+db.id.slice(0,8)+'-v'+db.revision+'.json',raw);closePanel();toast('Backup prepared. Check the saved file.');return;
  }
  if(kind==='import'){
   const file=values.get('file');
   if(!file||file.size<2||file.size>4000000)throw Error('Choose one Regalia backup up to 4 MB.');
   const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()),w=await Store.inspect(raw);
   backupText=raw;
   form('confirmImport','Verified backup',note(esc(w.name)+' · '+w.projects.length+' projects · '+w.tasks.length+' tasks · Revision '+w.revision)+
     note('Checksum and structure match. This does not authenticate the author. Only use your own trusted backup.')+field('name','New workspace name',60,w.name.slice(0,53)+' copy'),'Create separate copy');return;
  }
  if(kind==='confirmImport'){enter(await Store.importNew(backupText,v.name));return;}
  if(kind==='project')return saveChange(id?'rename':'project',id?{id,...v}:v,focus);
  if(kind==='workspace')return saveChange('settings',{name:v.name,theme:db.theme,density:db.density},focus);
  if(kind==='task'){
    const t=db.tasks.find(x=>x.id===id);
    return saveChange('task',{...v,due:v.due||null,project:t?.project||v.project,id:id||null},focus);
  }
  if(kind==='projectActivity'){
    const [kind,status]=v.type.split('|');const num=k=>{if(v[k]==='')return null;if(!/^-?\d+$/.test(v[k]))throw Error('Use a whole number or leave unknown blank.');return Number(v[k]);};
    return saveChange('projectActivity',{project:id,kind,title:v.title,status,observed:v.observed||null,source:v.source,screened:num('screened'),retained:num('retained'),delta:num('delta')},focus);
  }
  if(kind==='catalog'){
    const next=Core.change(db,'skillStatus',{skill:id,archived:!Core.archived(db,id),confirmed:v.confirmed==='on'});
    db=await Store.current(await Store.save(db,next));closePanel();
    if(route()==='skills'){skillPage=Core.archived(db,id)?'Archive':'Registry';q='';}
    render('main');toast('Catalog updated · v'+db.revision);return;
  }
  if(kind==='agents'){delete v.skill;v.skills=values.getAll('skill');}
  if(kind==='routines')v.next=v.next||null;
  if(kind==='checks'){
   if(!v.result)throw Error('Choose an observed outcome.');v.rule=id;
  }
  return saveChange(kind,v,focus);
 });
});
document.addEventListener('input',e=>{
 if(e.target.id==='find'){q=e.target.value;$('#results').innerHTML=results();}
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='logTask')logTask=value;else if(id==='logKind')logKind=value;else if(id==='logStage')logStage=value;else if(id==='filter')filter=value;else if(id==='stageFilter')category=value;else if(id==='pick'){if(project(value))go('analytics/'+value);return;}else return;
 render(id);
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!el)return;
 if(busy){e.preventDefault();return;}
 if(el.tagName==='A'){
   if(drawer.open){drawer.close();content.focus();}
   if(panel.open&&el.hash){closePanel();content.focus();}
   if(el.classList.contains('skip')){e.preventDefault();content.focus();window.scrollTo(0,0);}
   return;
 }
 if(!el.dataset.do)return;
 const [key,value]=el.dataset.do.split(':');
 if(!panel.open)el.focus({preventScroll:true});
 guard(async()=>{
  $('#error').hidden=true;
  switch(key){
   case 'contribution':case 'report':inspectContribution(value,key==='report');return;
   case 'worklog':openLog();return;
   case 'snapshot':case 'updates':{
     if(drawer.open){drawer.close();focusKey('menu');}
     const recent=Core.profileOf(db).log.slice(-4).reverse();
     show(key==='snapshot'?'Snapshot details':'Updates',
       '<strong>'+esc(db.name)+' · '+db.id.slice(0,8)+'</strong>'+tag(db.mode==='demo'?'Fictional demo':'Local workspace','azure')+
       '<p>Revision '+db.revision+' · Saved '+db.at+'</p>'+
       note(db.projects.length+' projects · '+db.tasks.length+' tasks · '+db.routines.length+' routines · '+Core.profileOf(db).log.length+' work events')+
       note('Refresh reads the latest saved copy in this browser. It checks no external sources and creates no new observations.')+
       (key==='updates'?clockWarning()+title('Recent work events')+(recent.map(logRow).join('')||note('No work events recorded.'))+link('log','Open Log'):
       note('For backup, restore or a different workspace, open Settings.')+link('settings','Settings'))+action('refresh','Refresh saved workspace','btn','repeat'));return;
   }
   case 'refresh':{
     const loaded=await Store.load(db.id),same=JSON.stringify(db)===JSON.stringify(loaded);
     if(panel.open)closePanel();db=loaded;render('updates');toast((same?'Already current':'Reloaded local save')+' · v'+db.revision+' · No source checks');return;
   }
   case 'assistantName':form('assistantName','Name your assistant',field('name','Display name',32,Core.profileOf(db).name)+note('Name the one primary assistant for this workspace. Optional delegates are role descriptions. Changing the label preserves earlier attribution and connects no services.'),'Save name');return;
   case 'assign':form('assign','Assign to '+Core.profileOf(db).name,
     '<label>Open task'+select('task',available().map(t=>[t.id,project(t.project).name+' / '+t.title+' · '+t.id.slice(0,8)]),'','Open task')+'</label>'+
     field('note','What should the assistant deliver?',280)+note('Adds a brief to the existing task. Prepare a handoff to share it.'),'Assign task');return;
   case 'pack':form('pack','Prepare handoff',`<b>${esc(taskBy(value).title)}</b><small>${value} · v${db.revision}</small>`+note(Exchange.scope)+note('Includes any workspace skill archive and restoration history.')+note('Plain text. Keep local and share only with an approved assistant. No messages are sent.'),'Download handoff',value);return;
   case 'proposal':form('proposal','Inspect a proposal','<label>Proposal JSON<input type="file" name="file" required accept=".json,application/json"></label>'+note('Use a local proposal for this workspace. Inspection alone saves nothing.'),'Show changes');return;
   case 'review':{
     const events=db.assistant.log.filter(r=>r.event.task===value),last=events.at(-1);
     const extra=last.event.work?`<fieldset class="section"><legend>Independent review (optional)</legend>
       <small>Only record a separate review backed by evidence. Identity and independence are unverified.</small>
       <label>Reviewer<input name="reviewer" maxlength="60" autocomplete="off"></label>
       <label>Method<input name="method" maxlength="140" autocomplete="off"></label>
       <label>Review evidence<textarea name="evidence" maxlength="280" rows="2" autocomplete="off"></textarea></label></fieldset>`:'';
     form('review','Review result',clockWarning()+`<strong>${esc(taskBy(value).title)}</strong><p>${esc(events[0].event.note)}</p><small>Current next step · ${esc(taskBy(value).detail)}</small>`+details(last)+field('note','Decision and basis',280)+extra+
       '<label class="row"><input type="checkbox" name="confirmed" required>I checked the result and accept it as complete.</label>'+note('Cancel to keep the task open. This records your decision without authenticating identity.'),'Accept and mark Done',value);
     panel.querySelector('form').dataset.result=last.event.id;return;
   }
   case 'allhistory':show('Assigned tasks',db.tasks.filter(t=>Core.latest(db,t.id)).map(t=>action('history:'+t.id,esc(t.title)+' · '+t.id.slice(0,8),'btn')).join(''));return;
   case 'history':show(taskBy(value).title,clockWarning()+`<small>Task ${value} · ${taskBy(value).stage}</small>`+taskControl('pack',taskBy(value),'Prepare handoff','btn')+db.assistant.log.filter(r=>r.event.task===value).reverse().map(details).join(''));return;
   case 'menu':drawer.innerHTML=rail(true);drawer.showModal();return;
   case 'exit':if(drawer.open){drawer.close();focusKey('menu');}else closePanel();return;
   case 'create':form('create',value==='demo'?'Fictional demonstration':'New workspace',field('name','Workspace name',60,value==='demo'?'Demo studio':'')+note('Non-sensitive trial data only. This creates an independent workspace.'),'Create workspace',value);return;
   case 'switch':return welcome();
   case 'open':enter(await Store.load(rows[Number(value)].id));return;
   case 'recover':form('recover','Recover prior content?',note('Replace the unreadable version with the last verified prior state. No second recovery copy will remain until your next edit.'),'Recover',value);return;
   case 'reload':enter(await Store.load(db.id));return;
   case 'undo':{const prev=await Store.previous(db);form('undo','Restore version '+prev.revision+'?',note('Replace the whole workspace, including settings. The current version becomes the recovery copy.'),'Restore previous');return;}
   case 'backup':form('backup','Create a local backup?',note('Includes all current data and preferences in unencrypted JSON. Keep it in a private local folder.'),'Download backup');return;
   case 'example':download('regalia-fictional.json',JSON.stringify({format:'fictional-example-only',example:makeStudio()},null,2));return;
   case 'import':form('import','Inspect a Regalia backup','<label>Local JSON backup<input type="file" name="file" required accept=".json,application/json"></label>'+note('Select only a backup you created in this app. It stays on this device.'),'Inspect backup');return;
   case 'workspace':form('workspace','Workspace name',field('name','Name',60,db.name),'Save name');return;
   case 'addproject':case 'rename':{
    const p=project(value);form('project',p?'Edit project':'New project',field('name','Project name',60,p?.name)+field('lead','Project lead',40,p?.lead)+note('The project identity stays separate from its label.'),p?'Save project':'Create project',value);return;
   }
   case 'up':case 'down':return saveChange('move',{id:value,step:key==='up'?-1:1},'rename:'+value);
   case 'new':newEntry(value);return;
   case 'log':form('checks','Record a manual check',note(stamp(db))+'<label>Outcome'+select('result',[['','Choose outcome'],...Core.outcomes.map(x=>[x,x])],'','Outcome')+'</label>'+field('detail','What was observed?',280),'Save outcome',value);return;
   case 'addactivity':{
    const entries=Object.entries(Core.activityStatuses).flatMap(([kind,statuses])=>statuses.map(status=>[kind+'|'+status,kind+' · '+status]));
    form('projectActivity','Record project activity',field('title','Activity title',100)+'<label>Activity type and status'+select('type',entries,entries[0][0],'Activity type and status')+'</label><label>Observed date (blank if unknown)<input name="observed" type="date"></label>'+field('source','Source or evidence',160)+note('Search counts only for Search; leave other numbers blank. Credit change only for Credit, with signed debit or credit. Leave unknown values blank.')+'<label>Screened<input name="screened" type="number" step="1" min="0" max="10000000"></label><label>Retained<input name="retained" type="number" step="1" min="0" max="10000000"></label><label>Credit change<input name="delta" type="number" step="1" min="-10000000" max="10000000"></label>'+note('Adds a local record only. No provider action or submission.'),'Save activity',projectId);return;
   }
   case 'addtask':editTask();return;
   case 'task':editTask(value);return;
   case 'blocked':category='Blocked';filter='';go('board');return;
   case 'project':go('analytics/'+value);return;
   case 'projectboard':filter=projectId;category='All';go('board');return;
   case 'theme':case 'density':{
     const prefs={theme:db.theme,density:db.density,name:db.name};
     if(el.getAttribute('aria-pressed')==='true')return;
     prefs[key]=key==='theme'?value:value.toLowerCase();
     return saveChange('settings',prefs,el.closest('#top')?'theme:'+db.theme:el.dataset.do);
   }
   case 'range':days=parseInt(value);break;
   case 'mode':mode=mode==='Chart'?'Table':'Chart';break;
   case 'board':board=value;break;
   case 'catalog':reviewStatus(value);return;
   case 'skillpage':skillPage=value;break;
   case 'repeatpage':repeatPage=value;break;
   case 'month':monthOffset=value==='reset'?0:monthOffset+(value==='back'?-1:1);break;
   case 'clear':resetView();logTask=logKind=logStage='';break;
   default:openRecord(key,Number(value));return;
  }
  render(el.dataset.do);
 });
});
for(const dialog of [panel,drawer]){
 const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 let start=null,pending=null;
 function clearGesture(){start=null;pending=null;}
 dialog.addEventListener('pointerdown',e=>{
   clearGesture();
   if(e.button===0&&outside(e))start=e.pointerId;
 });
 dialog.addEventListener('pointercancel',clearGesture);
 dialog.addEventListener('close',clearGesture);
 dialog.addEventListener('pointerup',e=>{
   pending=start===e.pointerId&&outside(e)?start:null;
   start=null;
 });
 // Keep the modal in the top layer until its own backdrop click has been consumed.
 dialog.addEventListener('click',e=>{
   const matched=pending!==null&&outside(e)&&(!('pointerId' in e)||e.pointerId===pending);
   clearGesture();
   if(!matched)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!busy){if(dialog===panel)closePanel();else{drawer.close();focusKey('menu');}}
 },true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy){if(dialog===panel)closePanel();else{drawer.close();focusKey('menu');}}});
}
drawer.addEventListener('close',()=>{if(!drawer.open)drawer.replaceChildren();});
panel.addEventListener('close',()=>{if(!panel.open){panel.replaceChildren();proposalRaw=null;backupText=null;}});
window.addEventListener('hashchange',()=>{
 if(!db)return;
 if(panel.open)closePanel();if(drawer.open)drawer.close();q='';
 resetCommandFilters();if(route()!=='board'){filter='';category='All';}
 render('main');window.scrollTo(0,0);
});
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(!db)return;if(innerWidth>1060&&drawer.open)drawer.close();drawPlot();boardHints();},120);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.tip'))$('.tip').hidden=true;});
guard(welcome);
