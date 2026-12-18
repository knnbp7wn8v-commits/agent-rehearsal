const assert=require('node:assert/strict')
const {JSDOM}=require('jsdom')
async function run(lang){
 const {window:w}=new JSDOM('<html lang="'+lang+'"><main></main></html>',{runScripts:'outside-only'})
 w.eval(require('node:fs').readFileSync('public/workspace.js','utf8'))
 const root=w.document.querySelector('main')
 let role='viewer',active=true
 w.confirm=()=>true
 const api=async(path,args)=>{
  assert.equal(args.target,'test')
  if(path==='rpc/ar_pending')return []
  if(path==='rpc/ar_issue'){
   assert.equal(args.address,'member@example.org')
   assert.equal(args.requested,'viewer')
   return 'a'.repeat(64)
  }
  if(path==='rpc/ar_member_directory')return [{uid:'manager',protected:true,role_name:'viewer'},{uid:'subject',address:'member@example.org',protected:false,role_name:role}]
  assert.equal(path,'rpc/ar_change_member')
  assert.equal(args.subject_id,'subject')
  assert.equal(args.previous_role,role)
  role=args.next_role
  return true
 }
 await w.workspaceAdmin(root,'test',api,()=>active)
 assert.equal(root.querySelectorAll('fieldset select').length,1)
 assert.match(root.querySelector('fieldset').textContent,/member@example.org/)
 root.querySelector('details details').open=true
 root.querySelector('input').value='member@example.org'
 await root.querySelector('details details button').onclick()
 assert.equal(root.querySelector('output').textContent,'a'.repeat(64))
 assert.equal(root.querySelectorAll('details details button').length,1)
 let sent
 api.sendInvite=async data=>{sent=data}
 await w.workspaceAdmin(root,'test',api,()=>active)
 root.querySelector('details details').open=true
 root.querySelector('input').value='member@example.org'
 await root.querySelectorAll('details details button')[1].onclick()
 assert.equal(sent.address,'member@example.org')
 assert.equal(root.querySelector('output').textContent,'')
 assert.match(root.textContent,/átvette|accepted for sending/)
 const select=root.querySelector('fieldset select')
 select.value='reviewer'
 select.onchange()
 await root.querySelector('fieldset button').onclick()
 assert.equal(role,'reviewer')
 assert.equal(root.querySelector('fieldset select').value,role)
 active=false
 root.replaceChildren()
 await w.workspaceAdmin(root,'test',api,()=>active)
 assert.equal(root.textContent,'')
 w.close()
}
Promise.all(['hu','en'].map(run)).then(()=>console.log('Roster passed'))
