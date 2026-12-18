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
  if(path==='rpc/ar_roster')return [{uid:'manager',protected:true,role_name:'viewer'},{uid:'subject',protected:false,role_name:role}]
  assert.equal(path,'rpc/ar_change_member')
  assert.equal(args.subject_id,'subject')
  assert.equal(args.previous_role,role)
  role=args.next_role
  return true
 }
 await w.workspaceAdmin(root,'test',api,()=>active)
 assert.equal(root.querySelectorAll('select').length,1)
 const select=root.querySelector('select')
 select.value='reviewer'
 select.onchange()
 await root.querySelector('button').onclick()
 assert.equal(role,'reviewer')
 assert.equal(root.querySelector('select').value,role)
 active=false
 root.replaceChildren()
 await w.workspaceAdmin(root,'test',api,()=>active)
 assert.equal(root.textContent,'')
 w.close()
}
Promise.all(['hu','en'].map(run)).then(()=>console.log('Roster passed'))
