const assert=require('node:assert/strict')
const {JSDOM}=require('jsdom')
function open(file,hash='',draft){
 const {window:w}=new JSDOM(require('fs').readFileSync('public/'+file+'.html','utf8'),{url:'https://test.invalid/'+file+'.html'+hash,runScripts:'dangerously',beforeParse(w){
 Object.assign(w,{structuredClone,TextEncoder,TextDecoder,print(){}})
 if(draft)w.sessionStorage.setItem('ar.language',draft)
 }})
 return w
}
const q=(w,id)=>w.document.getElementById(id)
const hu=open('index-hu','#v2-4-1-4-12-4'),en=open('index','#v2-4-1-4-12-4')
for(let mask=0;mask<32;mask++)for(let i=0;i<4;i++){
 const data=w=>{const {rows,...x}=w.model(mask,q(w,'scope').options[i].value,4);return JSON.stringify(x)}
 assert.equal(data(hu),data(en))
}
assert.equal(hu.location.hash,en.location.hash)
const a=open('enterprise-hu')
for(let i=0;i<4;i++){
 a.example(i)
 for(const goal of ['cost','risk','total','loss']){
 q(a,'goal').value=goal;a.refresh()
 assert(q(a,'note').textContent.includes('óra/nap'),q(a,'note').textContent)
 assert(q(a,'brief').textContent.length)
 }
}
q(a,'title').value='Tűz • Finance'
q(a,'langSwitch').onclick({currentTarget:q(a,'langSwitch')})
const b=open('enterprise','#language',a.sessionStorage.getItem('ar.language'))
assert.equal(JSON.stringify(a.read()),JSON.stringify(b.read()))
assert.equal(q(b,'title').value,'Tűz • Finance')
console.log(q(a,'brief').textContent)
q(a,'print').click()
assert(q(a,'cover').textContent.includes('VEZETŐI'))
for(const w of [a,b,en,hu])w.close()
console.log('Language parity and handover passed')
const src=open('enterprise')
q(src,'budget').value='67.5'
q(src,'langSwitch').onclick({currentTarget:q(src,'langSwitch')})
const dest=open('enterprise-hu','#language',src.sessionStorage.getItem('ar.language'))
assert.equal(dest.read().budget,67.5)
assert.equal(dest.read().rows[0][0],'Ügyfélszolgálat')
q(dest,'print').click()
assert(q(dest,'report').textContent.includes('Igen'))
assert(q(dest,'report').textContent.includes('67,5'))
assert(!q(dest,'report').textContent.includes('Yes'))
assert.equal(q(dest,'stress').min,'0')
src.close()
dest.close()
