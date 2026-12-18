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
  const rows=await api('rpc/ar_roster',{target})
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
  add(group,'legend',t('Member ID and role','Tagazonosító és szerepkör'))
  for(const row of rows){
   const line=add(group,'div','')
   const label=add(line,'label',row.uid+' · '+roles[row.role_name])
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
    if(!confirm(row.uid+'\n'+roles[row.role_name]+' → '+roles[next]+'?'))return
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
 const note=add(box,'p',send?t('Email creates a new code. New accounts require operator setup.','A levélküldés új kódot hoz létre. Új fiókot az üzemeltető hozhat létre.'):t('Send the code privately. No automatic email. New accounts require operator setup.','A kódot külön, biztonságos csatornán add át. Automatikus levél nem indul. Új fiókot az üzemeltető hozhat létre.'))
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
