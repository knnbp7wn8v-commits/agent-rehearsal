const assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
async function run(lang){
 const {window:w}=new JSDOM('<html lang="'+lang+'"><main></main></html>',{pretendToBeVisual:true,runScripts:'outside-only'})
 w.eval(require('fs').readFileSync('public/workspace.js','utf8'))
 const root=w.document.querySelector('main')
 let tick,csv
 w.setInterval=fn=>{tick=fn;return 1}
 w.Blob=Blob
 w.URL.createObjectURL=x=>{csv=x;return 'blob:test'}
 w.HTMLAnchorElement.prototype.click=()=>{}
 const plan={id:'a',author_id:'writer',created_at:'2025-01-01T10:00Z',plan:{title:'=SUM(A1)'}}
 const reviewed={...plan,ar_decisions:{outcome:'approved',reason:' +danger;"test"',decided_at:'2025-01-01T12:00Z',reviewer_id:'r'}}
 const stop=w.watchDecisions(root,[plan],{workspace:'w',member_id:'writer',access_level:'editor'},async()=>[reviewed],()=>true,()=>{})
 await tick()
 assert.match(w.document.querySelector('aside').textContent,/New decisions|Új döntések/)
 stop()
 assert(!w.document.querySelector('aside'))
 const finish=w.watchDecisions(root,[],{workspace:'w',member_id:'r',access_level:'reviewer'},async()=>[plan],()=>true,()=>{})
 await tick()
 assert.match(w.document.querySelector('aside').textContent,/New review requests|Új jóváhagyási/)
 finish()
 w.workspaceBoard(root,[reviewed],0)
 assert.deepEqual([...root.querySelectorAll('.counts')[1].querySelectorAll('strong')].map(e=>e.textContent),['0','100%','2'])
 root.querySelector('details button').click()
 const text=await csv.text()
 assert(text.includes("'=SUM(A1)")&&text.includes("' +danger;")&&text.includes('""test""'))
 w.close()
}
Promise.all(['hu','en'].map(run)).then(()=>console.log('Notification and audit tests passed'))
