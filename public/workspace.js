/* Only receives snapshots already visible to this workspace member. */
window.workspaceBoard = function(root, plans, selected, calculate, money, number, role) {
 const hu=document.documentElement.lang==='hu'
 const t=(en,magyar)=>hu?magyar:en
 const status={pending:t('Pending','Függőben'),approved:t('Approved','Jóváhagyva'),rejected:t('Rejected','Elutasítva')}
 const result=p=>p.ar_decisions?.outcome||'pending'
 const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(hu?'hu-HU':'en-GB'):v
 const add=(parent,tag,text)=>{
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 const prev=root.querySelector('select')?.value
 const expanded=root.querySelector('details')?.open
 root.replaceChildren()
 if(!plans.length)return
 add(root,'h3',t('Decision overview','Döntési áttekintés'))
 add(root,'small',t('Latest 50 versions at most · local time','Legfeljebb az utolsó 50 verzió · helyi idő'))
 const counts=add(root,'div','')
 counts.className='counts'
 for(const [key,label] of Object.entries(status)){
  const card=add(counts,'div',label)
  const count=plans.filter(p=>result(p)===key).length
  add(card,'strong',count)
  const meter=add(card,'progress','')
  meter.max=plans.length
  meter.value=count
  meter.setAttribute('aria-label',label)
 }
 const decided=plans.filter(p=>p.ar_decisions)
 const hours=decided.map(p=>(Date.parse(p.ar_decisions.decided_at)-Date.parse(p.created_at))/3600000).filter(x=>Number.isFinite(x)&&x>=0)
 const overdue=plans.filter(p=>!p.ar_decisions&&Date.now()-Date.parse(p.created_at)>=86400000)
 const summary=add(root,'div','')
 summary.className='counts'
 for(const [title,value] of [
  [t('Pending for 24h or more','Legalább 24 órája függőben'),overdue.length],
  [t('Approval rate among decisions','Jóváhagyások aránya a döntések között'),decided.length?Math.round(100*decided.filter(p=>result(p)==='approved').length/decided.length)+'%':'—'],
  [t('Mean decision time (h)','Átlagos döntési idő (óra)'),hours.length?(hours.reduce((a,b)=>a+b,0)/hours.length).toLocaleString(hu?'hu-HU':'en-GB',{maximumFractionDigits:1}):'—']
 ])add(add(summary,'div',title),'strong',String(value))
 const pending=plans.filter(p=>result(p)==='pending')
 const escalated=overdue.filter(p=>Date.now()-Date.parse(p.created_at)>=172800000)
 const action=t('Escalate to a manager','Vezetői egyeztetés szükséges')
 if(escalated.length)add(root,'p',action+' (≥48 h) · '+escalated.length)
 const print=add(root,'button',t('Management report · Print / Save PDF','Vezetői jelentés · Nyomtatás / Mentés PDF-be'))
 print.type='button'
 print.dataset.report='management'
 print.onclick=()=>{
  const report=add(document.body,'article','')
  report.id='ar-management'
  add(report,'style',`
   #ar-management{display:none}
   @media print{ @page{size:A4 portrait;margin:14mm}
    body > :not(#ar-management){display:none!important}
    #ar-management{display:block!important;background:white;color:#142942;font:12pt/1.6 system-ui;padding:1cm}
    #ar-management h1{border-bottom:3px solid #08786d;font-size:21pt}
    #ar-management p{border-bottom:1px solid #ccd5dc;margin:0;padding:5pt}
    #ar-management b{float:right}
   }`)
  add(report,'small','Agent Rehearsal · '+date(new Date().toISOString()))
  add(report,'h1',t('Management report','Vezetői jelentés'))
  add(report,'small',t('Loaded versions (max. 50)','Betöltött verziók (legfeljebb 50)')+' · '+plans.length)
  const row=(label,n)=>add(add(report,'p',label),'b',String(n))
  for(const card of [...counts.children,...summary.children])
   row(card.firstChild.textContent,card.querySelector('strong').textContent)
  add(report,'h2',t('Pending reviews by age','Függő tételek várakozási idő szerint'))
  row(t('Under 24 hours','24 órán belül'),pending.length-overdue.length)
  row(t('Reminder due','Emlékeztető esedékes')+' (24–<48 h)',overdue.length-escalated.length)
  row(action+' (≥48 h)',escalated.length)
  add(report,'small',t('Suggested actions only. No emails sent.','Javasolt teendők. A jelentés nem küld e-mailt.'))
  try{window.print()}finally{report.remove()}
 }
 const current=plans[selected]
 if(!current)return
 const notice=add(root,'p','')
 notice.setAttribute('role','status')
 notice.textContent=result(current)==='pending'?
  (role==='reviewer'?t('Load this version to review it.','A felülvizsgálathoz töltsd be ezt a verziót.'):t('Waiting for an independent reviewer.','Független felülvizsgálóra vár.')):
  status[result(current)]+' · '+current.ar_decisions.reason
 const others=plans.filter(p=>p.id!==current.id)
 if(others.length){
  const label=add(root,'label',t('Compare selected version against','A kiválasztott verzió viszonyítási alapja'))
  const select=add(label,'select','')
  for(const p of others)select.add(new Option(date(p.created_at)+' · '+p.plan?.title+' · '+p.id.slice(0,8),p.id))
  if(others.some(p=>p.id===prev))select.value=prev
  const diff=add(root,'div','')
  diff.setAttribute('aria-live','polite')
  select.onchange=()=>{
   diff.replaceChildren()
   try{
    const base=others.find(p=>p.id===select.value)
    const a=calculate(base.plan),b=calculate(current.plan)
    for(const [key,name,fmt] of [['cost',t('Annual review cost','Éves ellenőrzési költség'),money],['loss',t('Annual exposure','Éves kitettség'),money],['fte','FTE',number],['left',t('Residual points','Maradó pontszám'),number]]){
     const delta=b[key]-a[key]
     const row=add(diff,'p',name+' · '+fmt(a[key])+' → '+fmt(b[key]))
     add(row,'strong',' ('+(delta>0?'+':'')+fmt(delta)+')')
    }
   }catch{add(diff,'p',t('Invalid snapshot. Comparison unavailable.','Hibás verzió. Az összehasonlítás nem érhető el.'))}
  }
  select.onchange()
 }else add(root,'p',t('Share another version to compare results.','Az összehasonlításhoz ossz meg még egy verziót.'))
 const audit=add(root,'details','')
 audit.open=!!expanded
 add(audit,'summary',t('Version and decision log','Verziók és döntések naplója'))
 const download=add(audit,'button',t('Export audit log (CSV)','Auditnapló letöltése (CSV)'))
 download.type='button'
 download.onclick=()=>{
  const header=hu?['Idő (UTC)','Verzióazonosító','Cím','Esemény','Felhasználó','Indoklás']:['Time (UTC)','Version ID','Title','Event','Actor','Reason']
  const rows=events.map(([time,p,action,actor,reason])=>[new Date(time).toISOString(),p.id,p.plan?.title,action,actor,reason])
  const field=value=>{
   let s=String(value??'').replace(/[\r\n\t]/g,' ')
   if(/^\s*[=+@-]/.test(s))s="'"+s
   return '"'+s.replaceAll('"','""')+'"'
  }
  const csv=[header,...rows].map(row=>row.map(field).join(';')).join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
  link.download='agent-rehearsal-audit-'+new Date().toISOString().slice(0,10)+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 const list=add(audit,'ol','')
 const events=[]
 for(const p of plans){
  events.push([p.created_at,p,t('Shared','Megosztás'),p.author_id,''])
  const d=p.ar_decisions
  if(d)events.push([d.decided_at,p,status[d.outcome],d.reviewer_id,d.reason])
 }
 for(const [time,p,action,actor,reason] of events.sort((a,b)=>Date.parse(b[0])-Date.parse(a[0]))){
  const item=add(list,'li',date(time)+' · '+action+' · '+p.plan?.title)
  add(item,'small',actor+' · '+p.id)
  if(reason)add(item,'p',reason)
 }
}

// Authorization is checked on every RPC. Ignore late responses after a team switch.
window.workspaceAdmin = async function(root,target,api,active) {
 const hu=document.documentElement.lang==='hu'
 const t=(en,magyar)=>hu?magyar:en
 const roles={viewer:t('Viewer','Megtekintő'),editor:t('Editor','Szerkesztő'),reviewer:t('Reviewer','Jóváhagyó'),revoke:t('Revoke access','Hozzáférés visszavonása')}
 const add=(parent,tag,text)=>{
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 const error=t('Check permissions and refresh the workspace.','Ellenőrizd a jogosultságokat, majd frissítsd a munkaterületet.')
 async function refresh(message){
  let rows
  try{rows=await api('rpc/ar_member_directory',{target})}
  catch{rows=await api('rpc/ar_roster',{target})}
  if(!active())return
  root.replaceChildren()
  if(!Array.isArray(rows)||!rows.length)return
  const panel=add(root,'details','')
  panel.open=!!message
  add(panel,'summary',t('Manage members','Tagok kezelése')+' · '+rows.length)
  add(panel,'small',t('Changes affect this workspace only. Administrator accounts are protected.','A módosítás csak erre a munkaterületre érvényes. Az adminisztrátori fiókok védettek.'))
  window.invitationPanel(panel,target,api,active,roles,t,add)
  const status=add(panel,'p',message)
  status.setAttribute('role','status')
  const group=add(panel,'fieldset','')
  add(group,'legend',t('Email and role · ID if email is unavailable','E-mail és szerepkör · cím hiányában azonosító'))
  for(const row of rows){
   const line=add(group,'div','')
   const identity=row.address||row.uid
   const label=add(line,'label',identity+' · '+roles[row.role_name])
   if(row.protected){
    add(line,'small',t('Administrator','Adminisztrátor'))
    continue
   }
   const select=add(label,'select','')
   for(const [key,value] of Object.entries(roles))select.add(new Option(value,key))
   select.value=row.role_name
   const save=add(line,'button',t('Apply change','Módosítás'))
   save.type='button'
   save.disabled=true
   select.onchange=()=>{save.disabled=select.value===row.role_name}
   save.onclick=async()=>{
    const next=select.value
    if(!active()||group.disabled||next===row.role_name)return
    if(!confirm(identity+'\n'+roles[row.role_name]+' → '+roles[next]+'?'))return
    group.disabled=true
    status.textContent=t('Saving…','Mentés…')
    try{
     const ok=await api('rpc/ar_change_member',{target,subject_id:row.uid,previous_role:row.role_name,next_role:next})
     if(!active())return
     if(ok!==true)throw Error()
     await refresh(t('Membership updated.','Tagság módosítva.'))
    }catch{if(active())status.textContent=error}
   }
  }
 }
 try{await refresh('')}catch{if(active())root.textContent=t('Member management is unavailable.','A tagkezelés nem érhető el.')}
}

window.invitationPanel=function(panel,target,api,active,roles,t,add){
 const box=add(panel,'details','')
 add(box,'summary',t('Invite a member','Tag meghívása'))
 const email=add(box,'input','')
 email.type='email'
 email.placeholder=t('Work email','Munkahelyi e-mail')
 email.setAttribute('aria-label',email.placeholder)
 const role=add(box,'select','')
 role.setAttribute('aria-label',t('New role','Új szerepkör'))
 for(const key of ['viewer','reviewer','editor'])role.add(new Option(roles[key],key))
 const issue=add(box,'button',t('Create code','Kód létrehozása'))
 const send=api.sendInvite?add(box,'button',t('Send invitation by email','Meghívó küldése e-mailben')):null
 const note=add(box,'p',send?t('An emailed invitation creates the account if needed.','E-mailes meghíváskor szükség esetén automatikusan létrejön a fiók.'):t('Send the code privately. No automatic email. New accounts require operator setup.','A kódot külön, biztonságos csatornán add át. Automatikus levél nem indul. Új fiókot az üzemeltető hozhat létre.'))
 const output=add(box,'output','')
 const list=add(box,'div','')
 const live=()=>active()&&box.isConnected
 const failed=t('Refresh and check permissions.','Frissítsd az oldalt és ellenőrizd a jogosultságokat.')
 let seq=0
 async function pending(){
  const n=++seq
  try{
   const rows=await api('rpc/ar_pending',{target})
   if(!live()||n!==seq)return
   list.replaceChildren()
   for(const row of rows){
    const line=add(list,'p',row.address+' · '+roles[row.requested]+' · '+new Date(row.deadline).toLocaleString())
    const cancel=add(line,'button',t('Cancel invite','Meghívás visszavonása'))
    cancel.onclick=async()=>{
     if(!live()||!confirm(cancel.textContent+' · '+row.address+'?'))return
     cancel.disabled=true
     try{
      if(await api('rpc/ar_cancel',{target,invitation:row.invite_id})!==true)throw Error()
      output.textContent=''
      await pending()
     }catch{note.textContent=failed}
    }
   }
  }catch{if(live())list.textContent=failed}
 }
 box.ontoggle=()=>{if(box.open)pending();else output.textContent=''}
 if(send)send.onclick=async()=>{
  if(!live()||!email.value||!email.reportValidity())return
  const address=email.value.trim(),requested=role.value
  if(!confirm(address+' · '+roles[requested]+'\n'+t('Replace the old code and email this address?','Lecseréled a korábbi kódot és meghívót küldesz erre a címre?')))return
  send.disabled=issue.disabled=true
  output.textContent=note.textContent=''
  try{
   await api.sendInvite({target,address,requested})
   if(live())note.textContent=t('Email accepted for sending. Delivery unconfirmed.','A szolgáltató átvette a levelet. A kézbesítés még nincs megerősítve.')
  }catch{
   if(live())note.textContent=t('Sending unconfirmed. Check pending invites before retrying.','A küldés bizonytalan. Újrapróbálkozás előtt ellenőrizd a függő meghívókat.')
  }finally{
   if(live()&&box.open)await pending()
   send.disabled=issue.disabled=false
  }
 }
 issue.onclick=async()=>{
  if(!live()||!email.value||!email.reportValidity())return
  const address=email.value.trim(),requested=role.value
  if(!confirm(address+' · '+roles[requested]+'\n'+t('Replace any prior code?','Korábbi kód cseréje?')))return
  if(send)send.disabled=true
  issue.disabled=true
  output.textContent=''
  try{
   const code=await api('rpc/ar_issue',{target,address,requested})
   if(!live()||!box.open)return
   if(!/^[a-f0-9]{64}$/.test(code))throw Error()
   note.textContent=address+' · '+roles[requested]+' · '+t('Valid for 48 hours. Copy now and share privately.','48 óráig érvényes. Most másold ki és biztonságosan add át.')
   output.textContent=code
   await pending()
  }catch{note.textContent=failed}finally{issue.disabled=false;if(send)send.disabled=false}
 }
}

// A read-only poll keeps unsaved changes and review comments intact.
window.watchDecisions=function(root,plans,member,api,active,refresh){
 const t=(en,hu)=>document.documentElement.lang==='hu'?hu:en
 const banner=document.createElement('aside')
 banner.setAttribute('role','status')
 banner.hidden=true
 root.before(banner)
 const pending=plans.filter(p=>!p.ar_decisions&&p.author_id!==member.member_id)
 function notify(message){
  banner.hidden=false
  banner.textContent=message+' '
  const button=document.createElement('button')
  button.type='button'
  button.textContent=t('Refresh list','Lista frissítése')
  button.onclick=refresh
  banner.append(button)
 }
 if(member.access_level==='reviewer'&&pending.length)
  notify(t('Awaiting independent review','Független jóváhagyásra vár')+' · '+pending.length)
 const original=new Map(plans.map(p=>[p.id,p.ar_decisions?.outcome]))
 let stopped=false,busy=false
 const timer=setInterval(async()=>{
  if(stopped||busy||!active()||document.hidden)return
  busy=true
  try{
   const rows=await api('ar_plans?select=id,author_id,ar_decisions(outcome)&workspace=eq.'+encodeURIComponent(member.workspace)+'&order=created_at.desc&limit=50')
   if(stopped||!active())return
   let requests=0,decisions=0
   for(const p of rows){
    const d=Array.isArray(p.ar_decisions)?p.ar_decisions[0]:p.ar_decisions
    if(!original.has(p.id)&&!d&&member.access_level==='reviewer'&&member.member_id!==p.author_id)requests++
    if(d&&p.author_id===member.member_id&&!original.get(p.id))decisions++
   }
   if(requests||decisions){
    notify([requests?t('New review requests','Új jóváhagyási kérések')+' · '+requests:'',decisions?t('New decisions on your versions','Új döntések a verzióidról')+' · '+decisions:''].filter(Boolean).join(' / '))
    clearInterval(timer)
   }
  }catch{if(!stopped&&active())notify(t('Update check failed.','Az értesítések ellenőrzése sikertelen.'))}
  finally{busy=false}
 },60000)
 return ()=>{stopped=true;clearInterval(timer);banner.remove()}
}
