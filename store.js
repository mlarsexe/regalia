'use strict';
const Store=(()=>{
  let opening;
  async function database(){
    if(!opening)opening=(async()=>{
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(location.href.split(/[?#]/)[0]));
      const name='daymark.local.v1.'+Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
      return new Promise((resolve,reject)=>{
        const req=indexedDB.open(name,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('workspaces');
        req.onerror=()=>reject(Error('Local storage unavailable. Use a supported browser profile with storage enabled.'));
        req.onsuccess=()=>resolve(req.result);
      });
    })();
    return opening;
  }
  function read(raw,id){
    const state=Core.decode(raw);
    if(state.id!==id)throw Error('Workspace identity mismatch.');
    return state;
  }
  async function tx(mode,work){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const t=db.transaction('workspaces',mode,mode==='readwrite'?{durability:'strict'}:{});
      let output,error;
      t.oncomplete=()=>resolve(output);
      t.onabort=()=>reject(error||Error('Storage refused the transaction. Prior data was kept.'));
      const store=t.objectStore('workspaces');
      const guarded=fn=>event=>{
        try{fn(event.target.result);}catch(e){error=e;t.abort();}
      };
      try{work(store,guarded,result=>{output=result;});}catch(e){error=e;t.abort();}
    });
  }
  const need=(ok,msg='Unverified saved version. No changes made.')=>{if(!ok)throw Error(msg);};
  async function digest(str){
    const data=new TextEncoder().encode(str);
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function seal(w,prev=null){
    const head=JSON.stringify(Core.check(w)),previous=prev?JSON.stringify(Core.check(prev)):null;
    if(w.mode==='local'&&Core.profileOf(w).log.some(row=>row.event.work)){
      const size=new TextEncoder().encode(JSON.stringify({format:'daymark-backup-2',operations:Core.playbook(),payload:head,sha256:'0'.repeat(64)})).length;
      need(size<=4000000,'The new snapshot would exceed the backup limit. Prior data kept.');
    }
    const meta={id:w.id,mode:w.mode,rev:w.revision,hash:await digest(head),prior:prev?await digest(previous):null};
    return {head,previous,meta,seal:await digest(JSON.stringify(meta))};
  }
  async function verified(pair,id,prior=false){
    need(pair && Core.validId(id) && pair.meta?.id===id && await digest(JSON.stringify(pair.meta))===pair.seal);
    const bytes=prior?pair.previous:pair.head;
    need(typeof bytes==='string'&&bytes.length<3000000,'No readable saved version here.');
    const w=read(bytes,id),h=await digest(bytes);
    need(w.mode===pair.meta.mode && w.revision===pair.meta.rev-(prior?1:0) && h===(prior?pair.meta.prior:pair.meta.hash));
    return w;
  }
  const get=id=>tx('readonly',(s,g,done)=>{s.get(id).onsuccess=g(done);});
  async function list(){
    const ids=await tx('readonly',(s,g,done)=>{s.getAllKeys(null,33).onsuccess=g(done);});
    need(ids.length<=32);
    const rows=[];
    for(const id of ids){
      const pair=await get(id);
      try{
        const w=await verified(pair,id);
        rows.push({id,name:w.name,mode:w.mode,revision:w.revision,at:w.at});
      }catch{
        try{const p=await verified(pair,id,true);rows.push({id,name:p.name,mode:p.mode,broken:true,seal:pair.seal,prior:p.revision});}
        catch{rows.push({broken:true});}
      }
    }
    return rows;
  }
  async function create(w){
    const state=Core.decode(JSON.stringify(Core.check(w)));
    need(state.revision===1);
    const pair=await seal(state);
    return tx('readwrite',(s,g,done)=>{
      s.count().onsuccess=g(n=>{need(n<32,'Limit of 32 workspaces reached.');s.add(pair,state.id);done(state);});
    });
  }
  async function load(id){return verified(await get(id),id);}
  const conflict='A newer save exists. Reload the workspace before editing.';
  async function swap(id,seen,next,prior){
    const fresh=await seal(next,prior);
    return tx('readwrite',(s,g,done)=>{
      s.get(id).onsuccess=g(current=>{
        need(JSON.stringify(current)===JSON.stringify(seen),conflict);
        s.put(fresh,id);done(next);
      });
    });
  }
  async function advance(old,candidate){
    const seen=await get(old.id),current=await verified(seen,old.id);
    need(JSON.stringify(current)===JSON.stringify(old),conflict);
    let next;
    if(candidate===null){
      next=await verified(seen,old.id,true);
      const kept=Core.profileOf(next),departing=Core.profileOf(current);
      const live=new Set(kept.log.map(r=>r.event.id));
      const retired=[...new Set([...(kept.retired||[]),...(departing.retired||[]),...departing.log.map(r=>r.event.id)])].filter(key=>!live.has(key));
      if(retired.length)next.assistant={...kept,retired};
      next.revision=current.revision+1;next.at=new Date().toISOString();
    }else next=Core.decode(JSON.stringify(Core.check(candidate)));
    need(next.id===current.id&&next.mode===current.mode&&next.revision===current.revision+1);
    const content=w=>JSON.stringify({...w,at:null,revision:null});
    need(content(current)!==content(next),'No changes to save.');
    return swap(old.id,seen,next,current);
  }
  async function recover(id,sealId){
    const seen=await get(id);need(seen&&seen.seal===sealId,conflict);
    let valid=true;
    try{await verified(seen,id);}catch{valid=false;}
    need(!valid,'Current version is valid. Open it instead.');
    const next=await verified(seen,id,true);
    next.at=new Date().toISOString();next.revision+=2;
    return swap(id,seen,next,null);
  }
  async function backup(w){
    need(Core.check(w).mode==='local','Local workspaces only.');
    need(JSON.stringify(w)===JSON.stringify(await load(w.id)),conflict);
    const payload=JSON.stringify(w);
    const bundle={format:'daymark-backup-2',operations:Core.playbook(),payload};
    return JSON.stringify({...bundle,sha256:await digest(JSON.stringify(bundle))});
  }
  async function inspect(raw){
    need(typeof raw==='string' && raw.length<=4000000);
    let packet;try{packet=JSON.parse(raw);}catch{throw Error('Unreadable backup.');}
    need(JSON.stringify(packet)===raw&&packet&&typeof packet.payload==='string');
    const {sha256,...body}=packet;
    if(packet.format==='daymark-backup-2'){
      need(Object.keys(packet).join(',')==='format,operations,payload,sha256'&&JSON.stringify(packet.operations)===JSON.stringify(Core.playbook())&&sha256===await digest(JSON.stringify(body)),'Backup contract or checksum mismatch.');
    }else need(packet.format==='daymark-backup-1'&&Object.keys(packet).join(',')==='format,payload,sha256'&&sha256===await digest(packet.payload),'Backup format or checksum mismatch.');
    const w=Core.decode(packet.payload);if(packet.format==='daymark-backup-1')need(!w.assistant&&!w.projectActivity);need(w.mode==='local','Demo imports are not allowed.');return w;
  }
  async function importNew(raw,name){
    const w=await inspect(raw);
    const profile=Core.profileOf(w);
    w.assistant={...profile,origins:[...profile.origins,{id:w.id,revision:w.revision,digest:await digest(JSON.stringify(w))}]};
    return create({...w,name,id:crypto.randomUUID(),revision:1,at:new Date().toISOString()});
  }
  async function previous(w){
    const pair=await get(w.id);
    need(JSON.stringify(await verified(pair,w.id))===JSON.stringify(w),conflict);
    return verified(pair,w.id,true);
  }
  async function current(w){
    const loaded=await load(w.id);need(JSON.stringify(w)===JSON.stringify(loaded),conflict);return loaded;
  }
  async function apply(w,raw,confirmed){
    need(confirmed===true,'Confirm the proposed change first.');
    const proposal=await Exchange.preview(await current(w),raw);
    if(!proposal.replay)await advance(w,proposal.next);
    const head=await load(w.id);
    const replay=await Exchange.preview(head,raw);
    need(replay.replay&&JSON.stringify(proposal.receipt)===JSON.stringify(replay.receipt),'Reload and check the log before retrying.');
    return {head,receipt:replay.receipt,replay:proposal.replay};
  }
  return Object.freeze({current,apply,create,list,load,previous,save:advance,rollback:w=>advance(w,null),recover,backup,inspect,importNew});
})();
