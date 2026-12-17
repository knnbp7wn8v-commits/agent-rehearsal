const {JSDOM}=require('jsdom')
const assert=require('node:assert/strict')
async function test(lang){
 const html=require('fs').readFileSync('public/enterprise'+lang+'.html','utf8').replace("endpoint:'',publishableKey:''","endpoint:'https://mock.invalid',publishableKey:'mock'")
 let calls=[]
 const {window:w}=new JSDOM(html,{url:'https://test.invalid/enterprise'+lang+'.html?token=sample',runScripts:'dangerously',beforeParse(w){
 Object.assign(w,{structuredClone,TextEncoder,TextDecoder,fetch:async(url,opt)=>{calls.push([url,JSON.parse(opt.body)]);return {ok:true,json:async()=>({})}}})
 }})
 const el=id=>w.document.getElementById(id)
 assert(!w.location.search&&!el('newCredentials').hidden)
 const submit=()=>el('newCredentials').onsubmit({preventDefault(){}})
 el('newPass').value='example-only-123'
 await submit()
 assert.equal(calls.length,0)
 el('repeatPass').value=el('newPass').value
 await submit()
 assert.equal(calls[0][1].token,'sample')
 assert(el('newCredentials').hidden&&!el('newPass').value)
 el('email').value='sample@example.invalid'
 await el('requestReset').onclick()
 assert.equal(calls[1][1].redirectTo,w.location.href)
 w.close()
}
Promise.all(['','-hu'].map(test)).then(()=>console.log('Password setup passed in both languages'))
