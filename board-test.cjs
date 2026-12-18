const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
async function run(hu){
 const html=fs.readFileSync('public/enterprise'+(hu?'-hu':'')+'.html','utf8')
 .replace('<script src="./workspace.js"></script>',()=>'<script>'+fs.readFileSync('public/workspace.js','utf8')+'</script>')
 .replace("endpoint:'',publishableKey:''","endpoint:'https://mock.invalid',publishableKey:'mock'")
 let data=[],role='editor'
 const {window:w}=new JSDOM(html,{url:'https://mock.invalid/',runScripts:'dangerously',beforeParse(w){
  Object.assign(w,{structuredClone,TextEncoder,TextDecoder,fetch:async url=>{
   const path=new URL(url).pathname
   const response={'/auth/token':{token:'test'},'/rest/ar_members':[{workspace:'A',access_level:role,member_id:'writer'}],'/rest/ar_plans':data}
   return {ok:true,json:async()=>response[path]||{}}
  }})
 }})
 const el=id=>w.document.getElementById(id)
 const plan=w.read()
 data=[{id:'one',author_id:'writer',created_at:'2026-12-18T10:00Z',plan:{...plan,rate:36}},
 {id:'two',author_id:'writer',created_at:'2026-12-18T09:00Z',plan:{...plan,rate:35,title:'<img src=x>'},
 ar_decisions:[{outcome:'approved',reason:'<img src=y>',reviewer_id:'independent',decided_at:'2026-12-18T11:00Z'}]}]
 await el('login').onclick()
 const board=el('board')
 assert.deepEqual([...board.querySelectorAll('.counts:first-of-type strong')].map(e=>e.textContent),['1','1','0'])
 assert(board.textContent.replace(/[^0-9+]/g,'').includes('+25000'))
 assert(board.textContent.includes(hu?'Éves kitettség':'Annual exposure'))
 assert.equal(board.querySelectorAll('li').length,3)
 assert(!board.querySelector('img'))
 await el('openPlan').onclick()
 assert(el('review').hidden)
 el('versions').selectedIndex=1
 el('versions').onchange()
 assert(board.textContent.includes('<img src=y>'))
 await el('logout').onclick()
 assert.equal(board.textContent,'')
 role='reviewer'
 await el('login').onclick()
 await el('openPlan').onclick()
 assert(el('review').hidden)
 assert(el('pushPlan').disabled)
 w.close()
}
Promise.all([run(true),run(false)]).then(()=>console.log('HU/EN dashboard, comparison, audit, logout passed'))
