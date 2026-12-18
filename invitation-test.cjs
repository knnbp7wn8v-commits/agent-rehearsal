const {JSDOM}=require('jsdom')
const assert=require('node:assert/strict')
async function run(lang,code){
 const html=require('fs').readFileSync('public/enterprise'+lang+'.html','utf8').replace("endpoint:'',publishableKey:''","endpoint:'https://mock.invalid',publishableKey:'mock'")
 const calls=[]
 const {window:w}=new JSDOM(html,{url:'https://test.invalid/enterprise'+lang+'.html#invite='+code,runScripts:'dangerously',beforeParse(w){
 Object.assign(w,{structuredClone,TextEncoder,TextDecoder,fetch:async(url,opt)=>{
 calls.push([url,opt.body])
 return {ok:true,json:async()=>url.endsWith('/auth/token')?{token:'mock'}:url.includes('ar_members?')?[]:true}
 }})
 }})
 const el=id=>w.document.getElementById(id)
 assert(!w.location.hash&&el('team').open)
 assert.equal(calls.length,0)
 await el('login').onclick()
 assert(!JSON.stringify(calls.filter(([url])=>!url.endsWith('/ar_accept'))).includes(code))
 assert.equal(w.sessionStorage.length,0)
 if(code.length===64){
 assert.equal(el('inviteHelp').hidden,true)
 assert.equal(calls.filter(([u])=>u.endsWith('/ar_accept')).length,1)
 assert.equal(el('inviteCode').value,'')
 }else assert.equal(calls.filter(([u])=>u.endsWith('/ar_accept')).length,0)
 w.close()
}
Promise.all(['','-hu'].flatMap(l=>['a'.repeat(64),'bogus'].map(c=>run(l,c)))).then(()=>console.log('Invite flow passed'))
