const assert=require('node:assert/strict')
const fs=require('node:fs')
const {JSDOM}=require('jsdom')
async function test(page,suffix=''){
 const enterprise=page.startsWith('enterprise'),hu=page.endsWith('-hu')
 const html=fs.readFileSync('public/'+page+'.html','utf8')
 assert(html.includes('src="./guide.js"'))
 const {window:w}=new JSDOM(html,{url:'https://test.invalid/'+page+'.html'+suffix,runScripts:'dangerously',beforeParse(w){
  Object.assign(w,{structuredClone,TextEncoder,TextDecoder,scrollBy(){},scrollTo(){}})
  Object.assign(w.HTMLDialogElement.prototype,{showModal(){this.open=true},close(){this.open=false}})
 }})
 const q=s=>w.document.querySelector(s)
 w.eval(fs.readFileSync('public/guide.js','utf8'))
 const dialog=q('#arGuide')
 if(suffix){
  assert(!dialog.open)
  q('#arHelp').click();assert(dialog.open);w.close();return
 }
 for(let i=1;i<=(enterprise?8:5);i++){
  assert(dialog.open);assert(dialog.querySelector('.step').textContent.includes((hu?'Bemutató':'Guide')+'   '+i+' /'))
  dialog.querySelector('.forward').click()
 }
 assert(!dialog.open)
 q('#arHelp').click();assert(dialog.open)
 dialog.dispatchEvent(new w.Event('cancel'));assert(!dialog.open)
 if(enterprise){
  function read(i){
   const buttons=w.document.querySelectorAll('.arFormula')
   assert.equal(buttons.length,7)
   buttons[i].click()
   const value=q('#arGuide .formula').textContent.split(' = ').at(-1).replace(/[^0-9]/g,'')
   q('#arGuide button').click()
   return value
  }
  assert.deepEqual(Array.from({length:7},(_,i)=>read(i)),['5455','875000','125','88','100','291666667','750000'])
  w.document.querySelectorAll('.arFormula')[1].click()
  q('#arGuide .bar:last-of-type button').click()
  assert.equal(w.document.activeElement.id,'rate')
  assert(!dialog.open)
  q('#rate').value=40;q('#rate').dispatchEvent(new w.Event('input',{bubbles:true}))
  await Promise.resolve()
  assert.equal(read(1),'1000000')
 }
 w.close()
}
Promise.all(['index','index-hu','enterprise','enterprise-hu'].flatMap(page=>[test(page),...page.startsWith('enterprise')?['?token=sample','#invite=sample','#plan=sample'].map(s=>test(page,s)):[]])).then(()=>console.log('Tour and calculation checks passed'))
