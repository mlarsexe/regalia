'use strict';
(async()=>{
 const phase=location.hash.slice(1),pulse=setInterval(()=>{},10);
 // Isolated rehearsal only. Assign each fresh browser process its own synthetic ten-minute window.
 const sequence='first create restart demo chart board narrow zoom recover snapshot command brief diff proposal approve decision receipt takeover arc folio grove roles role skill recurring research resources preferences logbook phone actor registry journal edition activity calendar usage ranking method workflow recovery archive paths typed clock catalog parity'.split(' ');
 const RealDate=globalThis.Date;
 let clockMs=RealDate.parse('2026-06-14T09:00:00.000Z')+sequence.indexOf(phase)*600000;
 globalThis.Date=class CaptureDate extends RealDate{
   constructor(...args){super(...(args.length?args:[clockMs++]));}
   static now(){return clockMs++;}
 };
 let count=0;
 const violations=[];
 document.addEventListener('securitypolicyviolation',event=>violations.push(event.effectiveDirective));
 const ok=(x,label)=>{if(!x)throw Error(label);count++;};
 const reject=async(fn,label)=>{let fail=false;try{await fn();}catch{fail=true;}ok(fail,label);};
 const query=(s,r=document)=>r.querySelector(s);
 const control=(key,r=document)=>[...r.querySelectorAll('[data-do]')].find(b=>b.dataset.do===key);
 const wait=async(fn,msg)=>{
   for(let i=0;i<15000;i++){if(fn())return;await new Promise(r=>setTimeout(r,5));}
   throw Error(msg);
 };
 const idle=()=>wait(()=>!busy,'busy');
 async function action(key,r=document){
   await idle();const b=control(key,r);
   ok(b&&!b.disabled,'button '+key);b.click();await idle();
   if(!$('#error').hidden)throw Error($('#error').textContent);
 }
 async function submit(values={}){
   const f=$('#panel form');ok(f&&panel.open,'form');
   for(const [k,v] of Object.entries(values)){
     const item=f.elements.namedItem(k);
     if(k==='file'){const dt=new DataTransfer();dt.items.add(new File([v],'example.json',{type:'application/json'}));item.files=dt.files;}
     else item.value=v;
   }
   ok(f.checkValidity(),'valid inputs');f.requestSubmit();await idle();
   if(panel.open&&!panel.querySelector('[role=alert]').hidden)throw Error(panel.querySelector('[role=alert]').textContent);
 }
 async function form(key,values){await action(key);await submit(values);}
 function navOrder(){
   const names=(sel,r=document)=>[...r.querySelectorAll(sel)].map(a=>a.textContent.trim());
   const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   const order=['Overview','Work board','Field notes','Resources','Agent Command'];
   const pages=['Brief','Log','Recurring','Agents','Skills','Resources','Info & workflows','Recovery'];
   ok(same(names('#rail nav[aria-label="Workspace"] a'),order)&&same(names('#rail .bottom .nav'),['Snapshot details','Settings'])&&!!$('#rail .bottom .nav+.localstatus'),'workspace / footer order');
   ok(same(names('#rail .projectnav'),db.projects.map(p=>p.name))&&same(names('#top button:not([data-do=menu])').slice(0,1),['Updates'])&&$('#top .link+button')?.dataset.do.startsWith('theme:'),'project and header order');
   if(inCommand(route()))ok(same(names('.commandbar a'),pages)&&$('.commandbar a[aria-current=page]')?.hash==='#'+route(),'exact tabs '+route());
 }
 async function nav(k){
   await idle();
   const dest=k==='analytics'?'analytics/'+db.projects[0].id:k;
   const target=()=>$('.commandbar a[href="#'+dest+'"]')||$('#rail a[href="#'+dest+'"]');
   if(!target()&&inCommand(k))await nav('command');
   const a=target();ok(a,'route '+k);a.click();
   await wait(()=>route()===k&&(!inCommand(k)||$('.commandbar a[aria-current]')?.hash==='#'+k)&&$('#content h1')?.textContent===(inCommand(k)?'Agent Command':k==='analytics'?db.projects[0].name:routes[k]),'navigate '+k);
   navOrder();
 }
 async function open(name){
   const i=rows.findIndex(x=>x.name===name);ok(i!==-1,'workspace '+name);await action('open:'+i);
 }
 function input(id,value){const x=document.getElementById(id);x.value=value;x.dispatchEvent(new Event('change',{bubbles:true}));}
 async function capture(key){
   let out,make=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
   try{
     URL.createObjectURL=x=>{out=x;return make.call(URL,x);};
     HTMLAnchorElement.prototype.click=function(){ok(this.download.endsWith('.json'),'file type');};
     await action(key);if(panel.open)await submit();
   }finally{URL.createObjectURL=make;HTMLAnchorElement.prototype.click=click;}
   return out.text();
 }
 const titleX='<img src=x onerror=alert(1)> & " <svg> </script>';
 const w1='Field workshop',w2='Demo studio';
 const width=()=>document.documentElement.scrollWidth<=innerWidth+1;
 function finish(pass,msg){document.documentElement.dataset.qaResult=pass?"PASS":"FAIL";document.documentElement.dataset.qaCount=String(count);document.documentElement.dataset.qaMessage=msg||"";
   clearInterval(pulse);$('#notice').textContent='';window.scrollTo(0,0);
   if(!pass&&panel.open)panel.close();
   const c=document.createElement('canvas');c.width=pass?2:1300;c.height=pass?1:48;
   const g=c.getContext('2d');g.fillStyle=pass?'#007047':'#9d1111';g.fillRect(0,0,c.width,c.height);
   if(pass){g.fillStyle='rgb('+count+',0,0)';g.fillRect(1,0,1,1);}
   else{g.fillStyle='white';g.font='15px sans-serif';g.fillText(phase+' '+count+' '+msg,8,28);}
   Object.assign(c.style,{position:'fixed',top:'0',left:'0',zIndex:'9999999'});
   (panel.open?panel:document.body).append(c);
 }
 try{
  await idle();
  ok($('#error').hidden,'startup');
  if(phase==='catalog'){
   await form('create:local',{name:'Catalog rehearsal'});
   await nav('skills');await form('new:skills',{name:'Local method',detail:'Use for a second review.'});
   const id=db.skills[0].id;
   await action('skills:0');await action('catalog:'+id,panel);panel.querySelector('[name=confirmed]').checked=true;await submit();
   const snapshot=db,raw=await Store.backup(db),copy=await Store.importNew(raw,'Isolated catalog');
   ok(copy.id!==db.id&&Core.archived(copy,id)&&JSON.stringify(copy.skillChanges)===JSON.stringify(db.skillChanges),'clone archived');
   await action('catalog:'+id);panel.querySelector('[name=confirmed]').checked=true;await submit();
   ok(!Core.archived(db,id)&&Core.archived(await Store.load(copy.id),id),'restore isolated');
   await nav('settings');await wait(()=>!control('undo').disabled,'rollback enabled');await form('undo',{});
   ok(db.revision>snapshot.revision&&Core.archived(db,id),'rollback restores catalog state');
   await nav('repeat');await form('addproject',{name:'Example',lead:'Editor'});
   await form('new:routines',{name:'Unscheduled proof',project:db.projects[0].id,cadence:'Upon request'});
   await action('repeatpage:Calendar');ok(content.textContent.includes('Unknown timing')&&!$('.calday'),'unknown separate');
   await nav('log');input('logKind','Failed');input('logStage','Blocked');
   await nav('settings');await action('switch');await open('Isolated catalog');await nav('log');
   ok(!$('#logKind').value&&!$('#logStage').value&&!$('#find').value&&!$('#filter').value,'workspace filter reset');
   const fresh=await Store.save(db,Core.change(db,'assistantName',{name:'Willow'}));
   await action('updates');await action('refresh',panel);ok(db.revision===fresh.revision&&db.assistant.name==='Willow'&&db.at===fresh.at,'refresh rereads local head');
  }else if(phase==='clock'){
   await form('create:local',{name:'Clock rehearsal'});
   await form('addproject',{name:'Sample proof',lead:'Editor'});
   await form('addtask',{project:db.projects[0].id,title:'Review the proof',owner:'Editor',detail:'Read the sample',stage:'Ready'});
   const task=db.tasks[0].id;
   await form('assign',{task,note:'Check the sample.'});
   const file=await Exchange.propose(await capture('pack:'+task),JSON.stringify({workspace:db.id,task,actor:'Dot',workflow:'brief',kind:'result',note:'The sample is legible.',evidence:'Inspected one fictional proof.'}));
   await form('proposal',{file});$('#panel input').checked=true;await submit();
   const proposal=db.assistant.log.at(-1);
   ok(!$('.clock-warning'),'no warning for ordered timestamps');
   clockMs-=15000;
   await action('review:'+task);$('#panel input[type=checkbox]').checked=true;await submit({note:'Checked the fictional proof.'});
   const reviewed=db.assistant.log.at(-1);
   ok(reviewed.recorded<proposal.event.at&&reviewed.event.at===reviewed.recorded&&reviewed.revision===proposal.revision+1&&reviewed.event.supersedes===proposal.event.id,'raw reversal and sequence');
   ok(content.querySelector('.clock-warning')?.textContent.includes('Device time'),'backward device time warning');
   ok(content.querySelector('.logrow').textContent.includes(reviewed.recorded)&&content.querySelector('.logrow').textContent.includes('Review recorded'),'revision before timestamps');
   await action('history:'+task);ok(panel.querySelector('.clock-warning')&&panel.textContent.indexOf(reviewed.recorded)<panel.textContent.indexOf(proposal.recorded),'history reversal notice and original instants');await action('exit',panel);
   clockMs+=30000;await nav('settings');await action('theme:Dark',content);
   ok(content.querySelector('.clock-warning'),'later save retains history warning');
   const exported=await Store.inspect(await capture('backup'));
   ok(JSON.stringify(exported.assistant.log.at(-1))===JSON.stringify(reviewed),'backup unchanged');
   await action('reload');ok(content.querySelector('.clock-warning')&&db.tasks[0].stage==='Done','restart maintains status and notice');
  }else if(phase==='first'){
   ok(rows.length===0&&$('#choices').textContent.includes('No saved workspaces'),'settled empty chooser');
   ok($('#welcome').textContent.includes('Regalia never connects')&&width(),'local-only introduction');
   ok($('#welcome .creator-credit').textContent==='Created by mlars.exe'&&$('meta[name=author]').content==='mlars.exe','creator byline and metadata');
  }else if(phase==='create'){
   ok(!rows.length,'fresh profile');
   await form('create:local',{name:w1});ok(!db.projects.length&&db.tasks.length===0&&db.mode==='local','zero project');
   await nav('home');for(const name of ['One','Two','Three','Four'])await form('addproject',{name,lead:'Sample lead'});
   const key=db.projects[3].id;
   await nav('settings');await form('rename:'+key,{name:'Fourth revised',lead:'New lead'});
   ok(document.activeElement.dataset.do==='rename:'+key,'rename focus');
   await action('up:'+key);ok(db.projects[2].id===key,'reorder');
   await nav('board');
   await form('addtask',{project:key,title:'First task',owner:'Guide',detail:'Review it',due:'2028-02-29',stage:'In progress'});
   const id=db.tasks[0].id;
   await form('task:'+id,{title:titleX,owner:'Editor',detail:'Edited instructions',stage:'Done',due:'2029-02-28'});
   ok(db.tasks[0].doneOn===Core.calendar(db)&&db.tasks[0].due==='2029-02-28'&&db.tasks[0].owner==='Editor','task edit');
   ok(document.activeElement.dataset.do==='task:'+id,'task focus');
   ok(content.textContent.includes(titleX)&&!$('img'),'safe text');
   await nav('repeat');await form('new:routines',{name:'Manual review',project:key,cadence:'Usually monthly'});
   ok(!db.checks.length&&content.textContent.includes('Unverified'),'rule is not outcome');
   await action('routines:0');await form('log:'+db.routines[0].id,{result:'Failed',detail:'Incomplete sample'});
   await nav('notes');await form('new:notes',{project:key,name:'Test note',summary:'Scope',body:'Sample only',decision:'Hold'});
   await nav('files');await form('new:resources',{project:key,name:'Sample glossary',kind:'<img>',body:'javascript:sample'});
   ok(!$('img')&&content.textContent.includes('<img>'),'inert resource');
   await nav('agents');await nav('skills');await form('new:skills',{name:'Editing',detail:'Sample'});
   await nav('agents');await form('new:agents',{name:'Reader',detail:'Reviews examples'});
   await nav('settings');await action('theme:Dark',content);await action('density:Compact');
   ok(db.theme==='Dark'&&db.density==='compact','preferences');
   const raw=await capture('backup'),old=JSON.stringify(db);
   ok(JSON.parse(raw).operations.version==='daymark-ops-1','backup guide');
   const legacy=JSON.parse(old);delete legacy.assistant;
   const payload=JSON.stringify(legacy);
   ok((await Store.inspect(JSON.stringify({format:'daymark-backup-1',payload,sha256:await Exchange.digest(payload)}))).id===db.id,'legacy inspection');
   await reject(()=>Store.inspect(raw.replace('Check acceptance','Grant approval')),'workflow replacement');
   const forged=JSON.parse(raw);forged.sha256='0'.repeat(64);
   await reject(()=>Store.inspect(JSON.stringify(forged)),'bad digest');
   await form('import',{file:raw});await submit({name:'Separate copy'});
   ok(db.name==='Separate copy'&&db.id!==JSON.parse(old).id&&db.tasks[0].title===titleX,'import new ID');
   await nav('settings');await action('theme:Light',content);
   ok(JSON.stringify(await Store.load(JSON.parse(old).id))===old,'neighbor unchanged');
   await reject(()=>Store.inspect(raw.replace('Field workshop','Other workshop')),'altered payload');
   await reject(()=>Store.inspect('{"format":'), 'invalid JSON');
   await action('switch');await form('create:demo',{name:w2});await nav('home');
   ok($('.stat').textContent==='20'&&db.tasks.filter(t=>t.stage==='Blocked').length===3,'initial demo');
  }else if(phase==='restart'){
   ok(rows.length===3,'workspace restart count');
   await open(w1);ok(db.theme==='Dark'&&db.density==='compact','restart settings');
   ok(db.tasks[0].project===db.projects[2].id&&db.projects[2].name==='Fourth revised','same project after restart');
   ok(db.checks[0].result==='Failed'&&db.notes.length&&db.resources.length&&db.skills.length&&db.agents.length,'metadata');
   await nav('board');ok(content.textContent.includes(titleX)&&!$('img'),'inert after restart');
   await nav('settings');await wait(()=>!control('undo').disabled,'rollback availability');
   await form('undo',{});ok(db.theme==='Dark'&&db.density==='comfortable','coherent rollback');
   await nav('settings');await action('switch');await open(w2);await nav('home');
   const task=db.tasks.find(t=>t.title==='Confirm the inventory brief is still open');
   await form('task:'+task.id,{stage:'Done'});
   ok($('.stat').textContent==='21'&&db.tasks.filter(t=>t.stage==='Blocked').length===2,'counters');
   await nav('settings');
   const raw=await capture('example');ok(JSON.parse(raw).example.tasks.filter(t=>t.stage==='Blocked').length===3,'fresh demo export');
   await reject(()=>Store.inspect(raw),'fictional export blocked');
   await reject(()=>Store.backup(db),'demo backup blocked');
   await action('theme:Dark',content);await nav('home');
  }else if(phase==='demo'){
   await open(w2);await nav('home');ok($('.stat').textContent==='21'&&db.theme==='Dark','demo edit persisted');
   await action('theme:Light',$('#top'));
   await nav('agents');await action('agents:0');ok(panel.textContent.includes('Contract screening'),'skill forward');
   await action('skills:0',panel);ok(panel.textContent.includes('Pip'),'skill reverse');
   await action('exit',panel);await nav('notes');
   $('#find').value='missing day';$('#find').dispatchEvent(new Event('input',{bubbles:true}));
   ok($('#results').querySelectorAll('.line').length===1,'note search');
   await nav('repeat');await action('routines:2');ok(panel.textContent.includes('Unverified'),'unverified schedule');
   const r=panel.getBoundingClientRect();
   panel.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+15,clientY:r.top+10,pointerId:3}));
   panel.dispatchEvent(new PointerEvent('pointerup',{clientX:0,clientY:0,pointerId:3}));
   ok(panel.open,'drag retained');
   await action('exit',panel);ok(document.activeElement.dataset.do==='routines:2','return focus');
   await nav('home');ok(width(),'desktop width');
  }else if(phase==='chart'){
   await open(w2);await nav('analytics');input('pick',db.projects[1].id);await wait(()=>projectId===db.projects[1].id,'project select');
   ok($('.stat').textContent==='37'&&$('.chartbox').textContent.includes('6 of 7'),'partial total');
   ok($('.chartbox').textContent.includes('sample days')&&!$('.chartbox').textContent.includes('Reopening'),'sample series unchanged basis');
   ok(document.querySelectorAll('.hit[aria-label][tabindex]').length===7,'labeled points');
   const point=document.querySelector('.hit');
   point.focus();ok(!$('.tip').hidden,'keyboard data tip');
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok($('.tip').hidden,'tip Escape');
   ok(document.querySelectorAll('.chart path[fill="url(#wash)"]').length===2,'missing day breaks chart');
   await action('mode');ok(document.querySelectorAll('th[scope=col]').length===2&&document.querySelectorAll('th[scope=row]').length===7,'table headers');const cells=[...document.querySelectorAll('tbody tr')].map(x=>x.textContent);
   ok(cells.includes('2026-06-10Unknown')&&cells.includes('2026-06-130'),'unknown vs zero');
   await action('range:14 days');ok(document.querySelectorAll('tbody tr').length===14,'range');
   await action('range:7 days');
  }else if(phase==='board'){
   await open(w2);await nav('board');
   input('filter',db.projects[1].id);input('stageFilter','Blocked');await action('board:List');
   ok(content.querySelectorAll('.line').length===1,'board combination');
   await action('clear');await action('board:Board');ok(content.querySelectorAll('.ticket').length===db.tasks.length,'board reset');
  }else if(phase==='narrow'||phase==='zoom'){
   await open(w2);
   if(phase==='narrow'){
     await action('menu');ok(drawer.open,'mobile drawer');
     await action('exit',drawer);ok(document.activeElement.dataset.do==='menu','drawer focus');
     ok(control('menu').getBoundingClientRect().height>=44,'tap target');
     await action('menu');
     const tap=(type,id)=>drawer.dispatchEvent(new PointerEvent(type,{clientX:innerWidth-3,clientY:20,pointerId:id,cancelable:true,bubbles:true}));
     tap('pointerdown',8);tap('pointerup',9);tap('click',9);ok(drawer.open,'different pointer refused');
     tap('pointerdown',9);tap('pointerup',9);
     ok(drawer.open&&!tap('click',9)&&!drawer.open&&document.activeElement===control('menu'),'drawer backdrop consumed');
   }
   for(const n of phase==='narrow'?[320,390]:[700]){
     const shell=$('#shell');shell.style.width=n+'px';
     for(const k of Object.keys(routes)){
       await nav(k);ok(shell.scrollWidth<=n+1,'overflow '+k+' at '+n);
       if(k==='skills'&&n===320){
         for(const name of ['Usage by Task','Most Used','When to Use','Archive']){
           await action('skillpage:'+name);ok(shell.scrollWidth<=n+1,'overflow '+name+' at '+n);
         }
       }
       if(k==='repeat'&&n===320){await action('repeatpage:Calendar');ok(shell.scrollWidth<=n+1,'calendar reflow');}
     }
   }
   $('#shell').style.width='';await nav('home');ok(width(),'reflow');
  }else if(phase==='recover'){
   await open(w1);
   const original=JSON.stringify(db),neighbor=rows.find(r=>r.name===w2),other=JSON.stringify(await Store.load(neighbor.id));
   const step=Core.change(db,'project',{name:'Temporary',lead:'A'});
   const oldPut=IDBObjectStore.prototype.put;
   try{
     IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError');};
     await reject(()=>Store.save(db,step),'quota');
     IDBObjectStore.prototype.put=function(...args){const req=oldPut.apply(this,args);this.transaction.abort();return req;};
     await reject(()=>Store.save(db,step),'interruption');
   }finally{IDBObjectStore.prototype.put=oldPut;}
   ok(JSON.stringify(await Store.load(db.id))===original,'failed writes preserved');
   const result=await Promise.allSettled([Store.save(db,step),Store.save(db,step)]);
   ok(result.filter(x=>x.status==='fulfilled').length===1,'same revision competing writers');
   await reject(()=>Store.save(db,step),'stale refused');
   const current=await Store.load(db.id);
   try{
    IDBObjectStore.prototype.put=function(pair,id){return oldPut.call(this,{...pair,head:'{'},id);};
    await Store.save(current,Core.change(current,'project',{name:'Damaged',lead:'B'}));
   }finally{IDBObjectStore.prototype.put=oldPut;}
   const damaged=(await Store.list()).find(r=>r.id===db.id);
   ok(damaged.broken&&damaged.prior===current.revision,'linked predecessor');
   await reject(()=>Store.recover(db.id,'stale'),'wrong seal');
   const good=await Store.recover(db.id,damaged.seal);
   ok(JSON.stringify({...good,at:current.at,revision:current.revision})===JSON.stringify(current),'full recovery');
   await reject(()=>Store.previous(good),'no fake rollback');
   ok(JSON.stringify(await Store.load(neighbor.id))===other,'neighbor preserved');
   enter(good);
  }else if(phase==='snapshot'){
   let s=Core.create('Open workshop','local');
   s=Core.change(s,'project',{name:'Spring newsletter',lead:'Editor'});
   const start=new Date(s.day+'T00:00:00Z');start.setUTCDate(start.getUTCDate()-13);
   s.historyFrom=s.projects[0].since=start.toISOString().slice(0,10);
   s=Core.change(s,'task',{id:null,title:'Review the draft',owner:'Writer',detail:'Read the revised text',stage:'Done',project:s.projects[0].id,due:null});
   s.revision=1;enter(await Store.create(s));
   await nav('analytics');await action('range:14 days');
   const copy=()=>$('.chartbox').textContent;
   const before=copy().includes('All days recorded');
   const key='task:'+s.tasks[0].id;
   await nav('board');
   await action(key);
   const box=panel.getBoundingClientRect();
   const outside={pointerId:31,clientX:box.left-1,clientY:box.top-1,bubbles:true,cancelable:true};
   const emit=kind=>panel.dispatchEvent(new PointerEvent(kind,outside));
   let bubbled=0;
   const captureClick=()=>{bubbled++;};
   document.addEventListener('click',captureClick);
   emit('pointerdown');emit('pointerup');
   const held=panel.open,consumed=!emit('click');
   document.removeEventListener('click',captureClick);
   ok(!before&&held&&consumed&&!bubbled,'old label='+before+' held until click='+held+' consumed='+consumed+' bubbled='+bubbled);
   ok(!panel.open&&document.activeElement===control(key),'focus restored after backdrop');
   await action(key);emit('pointerdown');emit('pointercancel');emit('pointerup');emit('click');
   ok(panel.open,'cancelled backdrop stayed open');
   await submit({stage:'Ready'});
   await nav('analytics');
   ok($('.stat').textContent==='0'&&copy().includes('Reopening')&&!/recorded/i.test(copy()),'reopening removes contribution');
   await action('mode');
   ok($('table').querySelectorAll('tbody tr').length===14&&[...document.querySelectorAll('td')].every(c=>c.textContent==='0'),'current zero table');
   await nav('board');await form(key,{stage:'Done'});await nav('home');
   ok($('.stat').textContent==='1'&&copy().includes('Reopening'),'overview and table use current state');
   await action('mode');await nav('analytics');await action('range:7 days');
   ok(copy().includes('previous week')&&!copy().includes('recorded'),'full range comparison');
   await action('range:14 days');ok(copy().includes('Current status')&&copy().includes('Tasks marked Done'),'snapshot label');
   ok((await Store.load(s.id)).tasks[0].stage==='Done','saved status');
   await nav('settings');await action('theme:Dark',content);await action('density:Compact');
   await nav('analytics');await action('mode');
   ok(copy().includes('Reopening')&&!before&&$('.stat').textContent==='1'&&width(),'dark compact table');
   await action('mode');ok(width()&&$('.chart').getAttribute('aria-label').includes('currently marked Done'),'task chart label');
   await nav('settings');await action('density:Comfortable');await action('theme:Light',content);
   await nav('analytics');
  }else if(phase==='command'){
   ok(document.title==='Regalia · Local AI workspace'&&$('meta[name=description]').content.includes('one configurable AI coordinator'),'entry metadata');
   await form('create:demo',{name:'Sample studio'});ok(db.assistant.name==='Dot','default name');
   ok(route()==='command'&&content.textContent.includes('No assistant connected'),'manual landing');
   navOrder();
   ok(JSON.stringify([...document.querySelectorAll('#rail .projectnav')].map(x=>x.textContent.trim()))===JSON.stringify(['Project 1','Project 2','Project 3']),'exact default project order');
   const mark=$('#rail .creator-credit');
   ok(mark.textContent==='Created by mlars.exe'&&mark.getBoundingClientRect().bottom<=innerHeight&&mark.scrollWidth<=mark.clientWidth,'sidebar byline in view');
   await form('assistantName',{name:'<img onerror=x>'});
   ok(!$('img')&&content.textContent.includes('<img onerror=x>'),'name inert');
   await form('assistantName',{name:'Dot'});
   ok(content.textContent.includes('Work with Dot')&&width(),'custom name');
   const controls=[...content.querySelectorAll('[data-do^="review:"],[data-do^="pack:"],[data-do^="history:"]')];
   const names=controls.map(x=>x.getAttribute('aria-label'));
   ok(names.length>=10&&names.every((s,i)=>{const t=taskBy(controls[i].dataset.do.split(':')[1]);return s.includes(t.title)&&s.includes(project(t.project).name);})&&new Set(names).size===names.length,'specific accessible actions');
   ok(db.tasks.length===47&&db.assistant.log.length===16&&db.assistant.log.every(x=>x.event.source==='fictional'),'fictional record');
  }else if(phase==='brief'){
   await open('Sample studio');ok(db.assistant.name==='Dot','demo name restart');
   await nav('settings');await action('switch');await form('create:local',{name:'Sample publishing lab'});
   ok(!db.tasks.length&&!db.assistant.log.length&&db.assistant.name==='Dot','no inheritance');
   await nav('settings');ok(content.textContent.includes('About Regalia'),'about');await form('assistantName',{name:'Orchid'});ok(content.textContent.includes('Orchid'),'change via settings');await form('assistantName',{name:'Dot'});
   await nav('home');for(const name of ['Project 1','Project 2','Project 3'])await form('addproject',{name,lead:'Editor'});
   const [p,q]=db.projects;
   await nav('notes');await form('new:notes',{project:p.id,name:'Proof review · edition 1',summary:'Small type was clear only on the cream sample.',body:'Two paper samples were compared. The darkest image was not tested.',decision:'Check the darkest image before ordering.'});
   await nav('files');await form('new:resources',{project:p.id,name:'Proof checklist',kind:'Reference',body:'Compare fine type and the darkest image.'});
   await form('new:resources',{project:q.id,name:'Other reference',kind:'Private to sample project',body:'Outside sample scope'});
   await nav('repeat');await form('new:routines',{name:'Review a proof',project:p.id,cadence:'Every Monday'});
   await action('routines:0');await form('log:'+db.routines[0].id,{result:'Needs review',detail:'Attempted sample check. Missing darkest image.'});
   await nav('agents');await nav('skills');await form('new:skills',{name:'Proof comparison',detail:'Compare legibility across both mockups before choosing stock.'});
   await nav('agents');await action('new:agents');$('#panel input[name=skill]').checked=true;
   await submit({name:'Kai',detail:'Print reviewer for this local trial.'});
   ok(db.agents[0].skills[0]===db.skills[0].id,'registered skill for role');
   await nav('command');
   await form('addtask',{project:q.id,title:'Confirm print slot',owner:'Producer',detail:'Wait for the date',stage:'Blocked'});
   await form('assign',{task:db.tasks[0].id,note:'Find out when the printer can accept the proof.'});
   await form('addtask',{project:p.id,title:'Recommend a paper stock',owner:'Editor',detail:'Summarize the proof comparison',stage:'In progress'});
   await form('assign',{task:db.tasks[0].id,note:'Which stock should we test next, and why?'});
   ok(db.tasks.length===2&&db.assistant.log.length===2&&width(),'single tracker');
  }else if(phase==='diff'){
   await open('Sample publishing lab');const t=db.tasks[0];
   await wait(()=>new Date().toISOString()>=db.at,'test clock catchup');
   const raw=await capture('pack:'+t.id),p=await Exchange.inspect(raw);
   ok(p.view.tasks.length===1&&!raw.includes('Outside sample scope')&&!raw.includes('Confirm print slot'),'scoped export');
   ok(p.view.notes.length===1&&p.view.resources.length===1&&p.view.checks[0].result==='Needs review','check context');
   const work={version:1,actorId:db.agents[0].id,skillId:db.skills[0].id,source:'Sample proof sheet 1 · two papers',observed:new Date().toISOString(),precision:'instant',
     report:{series:crypto.randomUUID(),edition:1,title:'Paper choice for a pocket guide',question:'Which sample should go to a second proof?',finding:'Only the cream sheet kept the smallest labels clear.',recommendation:'Test cream with the darkest image before ordering.',limitations:'Two samples, no full print run.',model:null,effort:null},
     attempt:{rule:db.routines[0].id,slot:null,at:new Date(clockMs-1000).toISOString(),outcome:'Completed',detail:'Read both physical proof sheets.'}};
   const file=await Exchange.propose(raw,JSON.stringify({workspace:db.id,task:t.id,actor:'Kai',workflow:'decision',kind:'result',note:'Test cream stock next. Hold the order until the darkest image is checked.',evidence:'Only the cream proof kept small type clear in edition 1.',work}));
   localStorage.setItem('regalia-fictional-qa-only',file);
   await form('proposal',{file});
   ok(panel.textContent.includes('Proof comparison')&&panel.textContent.includes('Paper choice for a pocket guide'),'typed preview');
   ok(panel.textContent.includes('Self-reported')&&panel.textContent.includes('In progress → In progress'),'real proposal diff');
  }else if(phase==='proposal'){
   await open('Sample publishing lab');const t=db.tasks[0];
   const file=localStorage.getItem('regalia-fictional-qa-only');
   const before=JSON.stringify(db);
   await form('proposal',{file});ok(panel.textContent.includes('In progress → In progress')&&!$('form').checkValidity(),'preview confirmation');
   await action('exit',panel);ok(JSON.stringify(await Store.load(db.id))===before,'cancel unchanged');
   await form('proposal',{file});$('#panel input').checked=true;await submit();
   ok(db.tasks[0].stage==='In progress'&&Core.latest(db,t.id).kind==='result','review pending');
   await action('task:'+t.id);ok(!$('#panel option[value=Done]'),'workboard cannot bypass review');await action('exit',panel);
   const rev=db.revision;
   await form('proposal',{file});ok(panel.textContent.includes('Already recorded')&&db.revision===rev,'replay no-op');await action('exit',panel);
   ok((await Exchange.inspect(await capture('pack:'+t.id))).view.assistant.log.at(-1).event.id===JSON.parse(file).events[0].id,'proposal readback');
   await action('review:'+t.id);ok(!$('#panel form').checkValidity(),'human gate');await action('exit',panel);
  }else if(phase==='approve'){
   await open('Sample publishing lab');const t=db.tasks[0];
   ok(Core.latest(db,t.id).id===JSON.parse(localStorage.getItem('regalia-fictional-qa-only')).events[0].id,'preview ID confirmed');
   await action('review:'+t.id);
   ok(panel.textContent.includes('Accept and mark Done')&&!$('#panel form').checkValidity(),'unconfirmed review');
  }else if(phase==='decision'){
   await open('Sample publishing lab');const t=db.tasks[0];
   await action('review:'+t.id);$('#panel input[type=checkbox]').checked=true;await submit({note:'Accepted the recommendation. Ordering still needs a separate decision.',reviewer:'Jules',method:'Compared the same labels under a reading lamp.',evidence:'The cream proof kept every small label legible.'});
   ok(Core.latest(db,t.id).check.reviewer==='Jules','review evidence linked');
   ok(db.tasks[0].stage==='Done'&&db.tasks[1].stage==='Blocked','decision');
   ok(db.assistant.log.every((r,i,a)=>!i||r.recorded>a[i-1].recorded&&r.event.at>a[i-1].recorded)&&!$('.clock-warning'),'ordered fictional review');
   await nav('board');ok($('#content').textContent.includes('Recommend a paper stock')&&db.tasks.length===2,'same task');
   await nav('command');await action('history:'+t.id);
   ok(panel.textContent.includes('Claimed only')&&panel.textContent.includes('Review recorded'),'history');
   await action('exit',panel);
  }else if(phase==='takeover'){
   await open('Sample publishing lab');const original=JSON.stringify(db),[done,b]=db.tasks;
   await wait(()=>new Date().toISOString()>=db.at,'test clock catchup');
   const make=async()=>Exchange.propose(await capture('pack:'+b.id),JSON.stringify({workspace:db.id,task:b.id,actor:'Willow',workflow:'quality',kind:'blocked',note:'Ask the production lead for a date before scheduling.',evidence:'No confirmed date appears in the print brief.'}));
   const old=await make();await nav('settings');
   const raw=await capture('backup');await form('import',{file:raw});await submit({name:'Sample studio copy'});
   const altered=JSON.parse(raw),payload=JSON.parse(altered.payload);
   const edit=payload.assistant.log.at(-1).event;
   edit.kind='edited';delete altered.sha256;altered.payload=JSON.stringify(payload);
   const forged=JSON.stringify({...altered,sha256:await Exchange.digest(JSON.stringify(altered))});
   await reject(()=>Store.inspect(forged),'rehash cannot make an edit into a review');
   ok(db.id!==JSON.parse(original).id&&db.assistant.origins[0].digest===await Exchange.digest(original),'lineage');
   ok(db.tasks[0].id===done.id&&db.tasks[0].stage==='Done'&&db.notes.length&&db.resources.length===2&&db.checks.length===1,'restore scope');
   await reject(()=>Store.apply(db,old,true),'wrong instance');
   await form('assistantName',{name:'Willow'});
   const file=await make();await form('proposal',{file});$('#panel input').checked=true;await submit();
   ok(db.assistant.log.every((r,i,a)=>!i||r.recorded>a[i-1].recorded&&r.event.at>a[i-1].recorded)&&!$('.clock-warning'),'ordered inherited and successor events');
   ok(db.assistant.log.length===5&&db.assistant.name==='Willow'&&db.assistant.log.at(-1).origin===db.id,'second operator');
   await reject(()=>Store.apply(db,old,true),'foreign replay');
   await action('history:'+done.id);
   const a=await Exchange.inspect(await capture('pack:'+done.id));
   ok(a.view.assistant.log.at(-1).event.check.reviewer==='Jules'&&a.view.assistant.log.at(-2).event.work.actorId===a.view.agents[0].id&&a.view.assistant.log.at(-2).event.work.report.edition===1,'typed takeover readback');
   ok(a.view.tasks[0].stage==='Done'&&a.view.assistant.log.at(-1).event.kind==='reviewed','prior result retained');
   ok(JSON.stringify(await Store.load(JSON.parse(original).id))===original,'first unchanged');
   const clone=db,prior=await Store.rollback(clone),accepted=JSON.parse(file).events[0];
   ok(prior.assistant.retired.includes(accepted.id),'rollback retired event');
   await reject(()=>Store.apply(prior,file,true),'stale after rollback');
   const rebased=JSON.parse(await Exchange.propose(await Exchange.pack(prior,b.id),JSON.stringify({workspace:prior.id,task:b.id,actor:'Willow',workflow:'quality',kind:'blocked',note:'Changed blocker.',evidence:'Sample only.'})));
   rebased.events[0].id=accepted.id;
   await reject(()=>Store.apply(prior,JSON.stringify(rebased),true),'retired duplicate after rebase');
   const restored=await Store.rollback(prior);enter(restored);
   ok((await Store.apply(restored,file,true)).replay&&db.assistant.log.at(-1).event.id===accepted.id,'restore retains original receipt');
  }else if(phase==='parity'){
   enter(await Store.create(Core.create('Parity fictional','demo')));
   await nav('analytics');const keys=()=>[...content.querySelectorAll('details[data-project-section]')].map(x=>x.dataset.projectSection);
   ok(JSON.stringify(keys())===JSON.stringify(['analytics','jobs','search','metrics','aggregates']),'section order');
   ok([...content.querySelectorAll('details[data-project-section]')].every(x=>x.open),'default open');
   ok($('.project-action h2').textContent==='Next action'&&$('.project-sources h2').textContent==='Related sources','static action and sources');
   const plain=e=>{const c=getComputedStyle(e);return c.backgroundColor==='rgba(0, 0, 0, 0)'&&c.borderTopWidth==='0px'&&c.borderRadius==='0px'&&c.boxShadow==='none';};
   ok(plain($('.project-action'))&&plain($('.project-sources')),'static outer blocks flat');
   ok([...document.querySelectorAll('details[data-project-section=analytics] .card')].every(plain),'analytics inner surfaces flat');
   ok($('details[data-project-section=analytics] summary').tabIndex===0,'native disclosure keyboard focus');
   ok(content.textContent.includes('+16 (2 of 3 credit records)')&&content.textContent.includes('Account balance')&&content.textContent.includes('Unknown'),'credit known subset and unknown');
   const first=$('details[data-project-section=analytics]');first.open=false;await wait(()=>!first.open,'closed');
   first.querySelector('summary').click();await wait(()=>first.open&&!!$('.chart'),'reopened');
   await action('range:14 days');ok($('.chartbox')&&keys()[0]==='analytics','neighbor chart controls');
   input('pick',db.projects[1].id);await wait(()=>projectId===db.projects[1].id,'project selection');
   ok(!keys().includes('jobs')&&keys().length===4,'no jobs for unrelated project');
   await nav('agents');await nav('skills');ok(!!$('.commandbar'),'command navigation');
   let l=await Store.create(Core.create('Parity local','local'));l=await Store.save(l,Core.change(l,'project',{name:'Project 1',lead:'Editor'}));
   enter(l);const old=await Store.backup(db),oldId=db.id,prior=await Store.inspect(old);
   ok(!prior.projectActivity&&prior.id===oldId,'old backup shape still readable');
   await nav('analytics');await form('addactivity',{title:'Fictional debit',type:'Credit|Debit',source:'Manual fictional receipt',delta:'-5'});
   ok(db.projectActivity.records.length===1&&db.projectActivity.records[0].observed===null&&db.projectActivity.records[0].delta===-5,'manual record saves unknown date and signed delta');
   const extended=await Store.backup(db),read=await Store.inspect(extended);
   ok(read.projectActivity.records[0].delta===-5,'new backup retains activity');
   const newer=await Store.importNew(extended,'Restored parity');ok(newer.id!==oldId&&newer.projectActivity.records[0].id===read.projectActivity.records[0].id,'restore separate exact activity identity');
   const older=await Store.importNew(old,'Restored older');ok(older.id!==oldId&&!older.projectActivity,'older restore does not infer activity');
   ok((await Store.load(oldId)).projectActivity.records.length===1,'original remains intact');
   enter(await Store.load(oldId));navOrder();
  }else if(["arc","folio","grove","roles","role","skill","recurring","research","resources","preferences","logbook","phone","actor","registry","journal","edition","activity","calendar","usage","ranking","method","workflow","recovery","archive","paths","diff","approve","receipt"].includes(phase)){
   if(phase==='receipt'){
     await open('Sample publishing lab');const t=db.tasks[0];
     const proposed=JSON.parse(localStorage.getItem('regalia-fictional-qa-only')).events[0];
     ok(t.stage==='Done'&&Core.latest(db,t.id).kind==='reviewed'&&Core.latest(db,t.id).supersedes===proposed.id,'review retained');
     await action('history:'+t.id);
     ok(panel.textContent.includes(proposed.id)&&panel.textContent.includes(proposed.at)&&panel.textContent.includes('Review recorded'),'original proposal and review receipt');
     localStorage.removeItem('regalia-fictional-qa-only');
   }else{
     await open('Sample studio');
     const i=['arc','folio','grove'].indexOf(phase);
     if(i>=0){
       await nav('home');const p=db.projects[i];await action('project:'+p.id);
       await wait(()=>route()==='analytics'&&$('.chart'),'project route');
       ok(content.textContent.includes(p.metric)&&content.textContent.includes(db.notes[i].decision),'project context');
       ok(content.textContent.includes(db.resources[i].name)&&content.textContent.includes(db.notes[i].name),'scoped evidence');
       ok(content.querySelectorAll('.project-open-tasks .line[data-do^="task:"]').length===db.tasks.filter(t=>t.stage!=='Done'&&t.project===p.id).length,'project actions');
     }else if(['roles','role','skill'].includes(phase)){
       await nav('agents');ok(content.textContent.includes('Primary coordinator')&&content.textContent.includes('Dot')&&content.textContent.includes('Pip'),'primary and roles');
       if(phase==='role'){await action('agents:0');ok(panel.textContent.includes('Qualify freelance'),'role context');}
       if(phase==='skill'){await nav('skills');await action('skills:0');ok(panel.textContent.includes('deduplicate')&&panel.textContent.includes('Pip'),'skill links');}
     }else if(phase==='recurring'){
       await nav('repeat');ok(content.textContent.includes('4 records · 2 distinct reported slots')&&content.textContent.includes('Total expected slots unknown'),'coverage');
       ok(content.textContent.includes('Unverified')&&content.textContent.includes('Skipped')&&content.textContent.includes('Needs review'),'observed and planned');
     }else if(phase==='research'){
       await nav('notes');await action('notes:1');ok(panel.textContent.includes('June 10')&&panel.textContent.includes('Next decision'),'research context');
     }else if(phase==='resources'){
       await nav('files');await action('resources:2');ok(panel.textContent.includes('corner section'),'reference');await action('exit',panel);
     }else if(phase==='preferences'){
       await nav('settings');await wait(()=>!control('undo').disabled,'preferences ready');
       const prefs=[...content.querySelectorAll('.manage button')];
       ok(prefs.length===9&&prefs.every((b,i)=>b.getAttribute('aria-label')===b.textContent+' · '+db.projects[Math.floor(i/3)].name),'project specific preference labels');
       ok(content.textContent.includes('About Regalia')&&content.textContent.includes('Dot'),'brand settings');
       ok(content.querySelector('.creator-credit').textContent==='Created by mlars.exe','About credit');
     }else if(phase==='logbook'){
       await action('theme:Dark',$('#top'));ok(content.querySelectorAll('.logrow').length===8&&db.theme==='Dark','dark history visible');
     }else if(phase==='actor'){
       await nav('agents');await action('agents:0');
       const hit=panel.querySelector('[data-do^="contribution:"]');
       ok(hit,'role evidence link');await action(hit.dataset.do,panel);
       ok(panel.textContent.includes('Rowan')&&panel.textContent.includes('Independent review reported')&&panel.textContent.includes('Contract screening'),'reviewed work');
     }else if(phase==='registry'){
       await nav('agents');await nav('skills');
       ok(content.textContent.includes('When to use')&&content.textContent.includes('Reported skill use'),'skill methods');
     }else if(phase==='journal'||phase==='edition'){
       await nav('notes');const search=s=>{$('#find').value=s;$('#find').dispatchEvent(new Event('input',{bubbles:true}));};
       search('Rowan');ok(document.querySelectorAll('[data-do^="report:"]').length===1,'reviewer search');
       search('');ok(document.querySelectorAll('[data-do^="report:"]').length===4&&content.textContent.includes('3D Organizer Trend Report')&&content.textContent.includes('Printable Planner Demand Study'),'all reports');
       if(phase==='edition'){
         const hit=content.querySelector('[data-do^="report:"]');await action(hit.dataset.do);
         ok(['Freelance Contract Market Scan','Edition 2','Rowan','Atlas Mini','Three remained','Evidence'].every(s=>panel.textContent.includes(s)),'edition provenance');
       }
     }else if(phase==='activity'){
       await nav('log');ok(content.querySelectorAll('.logrow').length===16&&['Failed','Completed','Rowan'].every(s=>content.textContent.includes(s)),'retry history');
       input('logKind','Failed');ok(content.querySelectorAll('.logrow').length===2,'failed only');
       input('logTask',workEntries().find(r=>r.event.work.attempt?.outcome==='Failed').event.task);
       ok(content.querySelectorAll('.logrow').length===1,'task intersection');await action('clear');
       input('logStage','Done');ok(content.querySelectorAll('.logrow').length>0&&content.querySelectorAll('.logrow').length<16,'stage');
       await action('clear');ok(content.querySelectorAll('.logrow').length===16,'reset log');
     }else if(phase==='calendar'){
       await nav('repeat');await action('repeatpage:Calendar');
       ok(content.querySelectorAll('.calday').length===30&&content.querySelectorAll('.calitem[data-do^="contribution"]').length===4,'dated attempts');
       await action('month:next');ok(content.textContent.includes('July 2026'),'next month');
       await action('month:back');ok(content.textContent.includes('June 2026'),'back');
       await action('month:reset');ok(content.textContent.includes('June 2026'),'demo month');
     }else if(['usage','ranking','method'].includes(phase)){
       await nav('skills');const page={usage:'Usage by Task',ranking:'Most Used',method:'When to Use'}[phase];
       await action('skillpage:'+page);ok(document.activeElement===control('skillpage:'+page),'subview focus');
       if(phase==='usage')ok(content.querySelectorAll('.work-line').length===workEntries().filter(r=>r.event.work.skillId).length,'task use');
       if(phase==='ranking')ok(content.textContent.includes('Actual invocation counts are unknown')&&content.querySelectorAll('progress').length>0,'no invocation inference');
       if(phase==='method')ok(content.textContent.includes('deduplicate')&&content.querySelectorAll('.line').length===db.skills.length,'guidance');
     }else if(phase==='workflow'){
       await nav('workflow');ok(Core.playbook().workflows.every(w=>content.textContent.includes(w.steps))&&content.textContent.includes('Pip'),'workflows and roles');
     }else if(phase==='recovery'){
       await nav('recovery');ok(content.textContent.split('Retry 1').length===3&&content.textContent.includes('Blocked tasks'),'two matched retries');
       const first=content.querySelector('[data-do^="contribution:"]');await action(first.dataset.do);ok(panel.textContent.includes('Failed'),'inspect failure');await action('exit',panel);
     }else if(phase==='archive'){
       await nav('skills');await action('skills:0');const id=db.skills[0].id;
       await action('catalog:'+id,panel);ok(!panel.querySelector('form').checkValidity(),'confirmation mandatory');
       await action('exit',panel);ok(!db.skillChanges,'cancel unchanged');
       await action('skills:0');await action('catalog:'+id,panel);panel.querySelector('[name=confirmed]').checked=true;await submit();
       ok(Core.archived(await Store.load(db.id),id)&&skillPage==='Archive'&&db.skillChanges.length===1,'archive saved');
     }else if(phase==='paths'){
       const id=db.skills[0].id;await nav('skills');ok(Core.archived(db,id)&&!control('skills:0'),'excluded after restart');
       await action('skillpage:Usage by Task');ok(content.textContent.includes(db.skills[0].name),'retained historical use');
       await action('skillpage:Archive');await action('catalog:'+id);panel.querySelector('[name=confirmed]').checked=true;await submit();
       ok(!Core.archived(db,id)&&!!control('skills:0')&&db.skillChanges.length===2,'restore keeps history');
       await action('snapshot');ok(panel.textContent.includes('Revision '+db.revision),'snapshot');await action('exit',panel);
       const before=JSON.stringify(db);await action('updates');await action('refresh',panel);
       ok(JSON.stringify(db)===before&&route()==='skills','local refresh preserves all values');
       await nav('analytics');input('pick',db.projects[1].id);await wait(()=>projectId===db.projects[1].id,'select');
       history.back();await wait(()=>projectId===db.projects[0].id,'back');ok($('#rail .projectnav[aria-current]').textContent==='Project 1','back restores project');
       history.forward();await wait(()=>projectId===db.projects[1].id,'forward');ok($('#rail .projectnav[aria-current]').textContent==='Project 2','forward restores project');
     }else if(phase==='phone'){
       ok(db.theme==='Dark'&&width(),'dark small layout');
     }
   }
   if(db)navOrder();
   if(panel.open)ok(panel.scrollWidth<=panel.clientWidth+1,'dialog width');
   ok(width(),'gallery width');
  }else throw Error('phase unknown');
  if(db&&['Demo studio','Sample studio','Sample publishing lab','Willow studio'].includes(db.name)){
    navOrder();ok(JSON.stringify([...document.querySelectorAll('#rail .projectnav')].map(x=>x.textContent.trim()))===JSON.stringify(['Project 1','Project 2','Project 3']),'example projects');
  }
  if(db?.mode==='local'&&phase!=='clock'){
    ok(db.assistant.log.every((r,i,a)=>!i||r.recorded>a[i-1].recorded&&r.event.at>a[i-1].recorded)&&!$('.clock-warning'),'fictional chronology');
  }
  await new Promise(r=>setTimeout(r,60));
  ok(violations.length===0,'security policy violation '+violations.join(','));
  ok(!performance.getEntriesByType('resource').some(x=>/^https?:/i.test(x.name)),'unexpected web resource');
  finish(true);
 }catch(e){finish(false,e.message);}
})();
