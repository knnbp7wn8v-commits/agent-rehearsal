const {JSDOM}=require('jsdom')
const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('public/enterprise.html','utf8').replace("endpoint:'',publishableKey:''","endpoint:'https://mock.invalid',publishableKey:'mock'")
let plan,decision
const {window:w}=new JSDOM(html,{url:'https://mock.invalid/',runScripts:'dangerously',beforeParse(w){
 Object.assign(w,{structuredClone,TextEncoder,TextDecoder,confirm:()=>true,fetch:async(url,opt)=>{
 const path=new URL(url).pathname
 let json={}
 if(path==='/auth/token')json={token:'mock'}
 if(path==='/rest/ar_members')json=[{workspace:'A',access_level:'reviewer'}]
 if(path==='/rest/ar_plans')json=[{id:'one',author_id:'a',created_at:'today',plan,ar_decisions:decision||null}]
 if(path==='/rest/ar_decisions'){decision=JSON.parse(opt.body);json=[decision]}
 return {ok:true,json:async()=>json}
 }})
}})
const el=id=>w.document.getElementById(id)
async function run(){
 plan=w.read()
 await el('login').onclick()
 await el('openPlan').onclick()
 assert.equal(el('review').hidden,false)
 el('budget').value='80'
 el('budget').dispatchEvent(new w.Event('input',{bubbles:true}))
 assert(el('review').hidden)
 await el('openPlan').onclick()
 await el('approve').onclick()
 assert(!decision)
 el('reason').value='Reviewed'
 await el('approve').onclick()
 assert.deepEqual(decision,{plan_id:'one',outcome:'approved',reason:'Reviewed'})
 await el('openPlan').onclick()
 assert(el('history').textContent.includes('approved'))
 assert(el('review').hidden)
 console.log('Review DOM workflow passed')
 w.close()
}
run()
