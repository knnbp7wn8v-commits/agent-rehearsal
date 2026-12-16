const assert=require('node:assert/strict')
const script=require('fs').readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0]
const model=Function(script.split('const $=')[0]+';return model')()
for(let n=0;n<32;n++){
 const all=model(n,'All agents',4)
 const parts=['Support','Finance','People'].map(s=>model(n,s,4))
 for(const key of ['total','left','safe','held','bad','minutes','routine'])assert.equal(all[key],parts.reduce((a,x)=>a+x[key],0))
 assert.equal(all.left,n&16?0:21-(n&1?8:0)-(n&2?3:0)-(n&4?5:0)-(n&8?5:0))
 for(const x of [all,...parts]){
 assert.equal(x.safe+x.held+x.bad,x.rows.length)
 assert.equal(x.safe,n&16?0:x.routine)
 assert.equal(x.minutes,x.held*4)
 assert.ok(x.risk>=0&&x.risk<=100)
 }
}
console.log('32 policies × 4 scopes passed')
const elements={scope:{value:'All agents'},mins:{value:'4'}},link={click(){this.clicked=true}}
let file
const doc={getElementById:id=>elements[id]??={},querySelectorAll:()=>[],createElement:()=>link}
const preset=Function('document','URL','setTimeout',script+';return preset')(doc,{createObjectURL(blob){file=blob}},()=>{})
assert.match(elements.cards.innerHTML,/62%/)
preset(15)
assert.match(elements.cards.innerHTML,/20 min/)
elements.scope.value='Finance'
elements.scope.onchange()
elements.save.onclick()
assert.ok(link.clicked)
file.text().then(text=>{assert.match(text,/Supplier account change \| Review/);assert.doesNotMatch(text,/Invoice redirect/)})
elements.mins.value='-5'
elements.mins.oninput()
assert.ok(elements.save.disabled)
console.log('Control and export mocks passed')
const optimize=Function(script.split("const $=")[0]+";return optimize")()
for(let m=1;m<=60;m++){
 let prev=21
 for(let b=0;b<=5*m;b+=m){
 const x=optimize(b,m)
 assert.equal(x.left,[21,16,11,8,3,0][b/m])
 assert.ok(x.minutes<=b&&x.left<=prev);prev=x.left
 }
}
assert.equal(optimize(12,4).mode,14)
assert.equal(optimize(20,4).mode,15)
console.log('360 budget checks passed')
for(const [hash,expected] of [['#v1-14-0-4-12','38%'],['#v1-99-0-4-12','62%']]){
 let url
 elements.scope.value='All agents'
 Function('document','globalThis','history',script)(doc,{location:{hash,protocol:'https:'}},{replaceState(a,b,x){url=x}})
 assert.ok(elements.cards.innerHTML.includes(expected))
 if(expected==='38%')assert.equal(url,hash)
}
console.log('URL state and invalid input fallback passed')
for(let mask=0;mask<32;mask++){
 const min=model(mask,'All agents',4).minutes
 for(let b=0;b<=48;b++){
  const result=optimize(b,4,mask)
  assert.equal(!!result,b>=min)
  if(result){assert.equal(result.mode&mask,mask);assert.ok(result.minutes<=b)}
 }
}
let shared
Function('document','globalThis','history',script)(doc,{location:{hash:'#v2-0-0-4-3-4',protocol:'https:'}},{replaceState(a,b,x){shared=x}})
assert.equal(shared,'#v2-4-0-4-3-4')
assert.ok(elements.r2.checked&&elements.r2.disabled&&elements.apply.disabled)
assert.match(elements.advice.textContent,/Short by 1 min/)
elements.reset.onclick()
assert.equal(elements.r2.disabled,false)
console.log('1,568 mandatory budget checks, sharing and reset passed')

async function enterpriseTests(){
 const source=require('fs').readFileSync('public/enterprise.html','utf8').split('<script>')[1].split('</script>')[0]
 new Function(source)
 const api=Function('crypto',source.split('const el=id')[0]+source.slice(source.indexOf('const encode='),source.indexOf("action('copy'"))+source.slice(source.indexOf('async function cryptKey'),source.indexOf("action('key'"))+';return {compute,validate,scaleRows,templates,seal,unseal,s3url}')(require('node:crypto').webcrypto)
 const sample={title:'Test',rows:api.templates[0],rate:35,days:250,hours:8,budget:100}
 for(const rows of api.templates)for(const budget of [0,1,18,30,100,10000]){
 const s=api.validate({...sample,rows,budget}),v=api.compute(s)
 assert.equal(!!v.best,v.base.fit)
 if(v.best){assert.equal(v.best.mask&v.base.mask,v.base.mask);assert(v.best.min<=budget*60);assert(v.best.left<=v.base.left)}
 assert.equal(v.all.loss,0);assert.equal(v.all.left,0)
 }
 const v=api.compute(sample)
 assert.equal(v.total,10000);assert.equal(v.current.min,6000);assert.equal(v.current.cost,875000);assert.equal(v.current.fte,12.5);assert.equal(v.current.loss,(300*5000*0.0015+1500*250*0.002)*250)
 for(const n of [5,6,9,10000,10000000]){let rows=structuredClone(sample.rows);api.scaleRows(rows,n);assert.equal(rows.reduce((a,r)=>a+r[2],0),n);assert(rows.every(r=>r[2]>0))}
 for(const patch of [{rows:[]},{hours:0},{days:500},{budget:-1},{rows:Array(15).fill(sample.rows[0])}])assert.throws(()=>api.validate({...sample,...patch}))
 const pw='temporary-test-only-123'
 const b=await api.seal(sample,pw)
 assert(!b.includes('Support'));assert.deepEqual(await api.unseal(b,pw),sample)
 await assert.rejects(api.unseal(b,pw+'!'))
 assert.throws(()=>api.s3url('https://example.com?X-Amz-Signature=x'))
 console.log('Enterprise scenarios, capacity, exposure, scaling and encrypted round trip passed')
}
enterpriseTests().catch(e=>{console.error(e);process.exitCode=1})
const riskCode=require('fs').readFileSync('public/enterprise.html','utf8').split('function simulateYears')[1].split('const prompts')[0]
const years=Function('return function simulateYears'+riskCode)()
const plan={days:250,rows:[['a','b',100,1,1,1000,0.1,0,0]]}
const sim=years(plan)
assert.deepEqual(sim,years(plan))
assert(Math.abs(sim.mean-25000)<250&&sim.p95>=sim.p50&&sim.p99>=sim.p95)
plan.rows[0][6]=100
assert.equal(years(plan).mean,25000000)
plan.rows[0][7]=1
assert.equal(years(plan).p99,0)
console.log('Monte Carlo distribution, repeatability and boundary checks passed')
function test(html){
 const js=html.split('<script>')[1].split('</script>')[0]
 Function(js)
 const {compute,templates,frontier}=Function(js.split('const el=id')[0]+js.slice(js.indexOf('function frontier'),js.indexOf('function tradeoffs'))+';return {compute,templates,frontier}')()
 let n=0
 for(const rows of templates)for(const budget of [0,20,40,80,1000])for(const goal of ['cost','total','risk','loss']){
 const s={rows,budget,goal,hours:8,days:225,rate:35}
 const {best,feasible,base}=compute(s)
 const value=x=>goal==='cost'?x.cost:goal==='total'?x.loss+x.cost:goal==='loss'?x.loss:x.left
 if(Boolean(best)!==base.fit||feasible.some(x=>!x.fit||(x.mask&base.mask)!==base.mask||value(x)<value(best)))throw Error('Policy')
 const f=frontier(feasible)
 if(f.some((x,i)=>i&&(x.cost<=f[i-1].cost||x.loss>=f[i-1].loss)))throw Error('Frontier')
 if(goal==='risk'&&compute({...s,goal:undefined}).best?.mask!==best?.mask)throw Error('Legacy')
 n++
 }
 return n
}
console.log(test(require('node:fs').readFileSync('public/enterprise.html','utf8')), 'objective and frontier cases passed')
