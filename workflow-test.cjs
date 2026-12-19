const {PGlite}=require('@electric-sql/pglite')
const {JSDOM}=require('jsdom')
const fs=require('node:fs'),assert=require('node:assert/strict')
async function run(){
 const db=new PGlite()
 await db.exec(`create role anon;create role authenticated;create schema auth;
 create function auth.email() returns text language sql stable as $$ select current_setting('app.uid',true)||'@example.org' $$;
 create function auth.uid() returns text language sql stable as $$ select current_setting('app.uid',true) $$;
 grant usage on schema auth to authenticated;`)
 for(const f of fs.readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync('migrations/'+f,'utf8'))
 const wid=(await db.query("select id from ar_organizations where name='Mestero'")).rows[0].id
 await db.query("insert into ar_members values ($1,'writer','editor'),($1,'reader','viewer')",[wid])
 function client(user,file){
  const html=fs.readFileSync('public/'+file,'utf8').replace('<script src="./workspace.js"></script>',()=>'<script>'+fs.readFileSync('public/workspace.js','utf8')+'</script>').replace("endpoint:'',publishableKey:''","endpoint:'https://test.invalid',publishableKey:'mock'")
  async function fetch(url,opt){
   const path=new URL(url).pathname
   const body=JSON.parse(opt.body||'{}')
   const result=await db.transaction(async tx=>{
    await tx.exec('set local role authenticated')
    await tx.query("select set_config('app.uid',$1,true)",[user])
    if(path==='/auth/token')return {token:'mock'}
    if(path==='/auth/sign-in/email')return {}
    const rows=async(sql,args=[])=> (await tx.query(sql,args)).rows
    if(path==='/rest/ar_members')return rows('select * from ar_members')
    if(path==='/rest/rpc/ar_member_directory')return rows('select * from ar_member_directory($1)',[body.target])
    if(path==='/rest/rpc/ar_roster')return rows('select * from ar_roster($1)',[body.target])
    if(path==='/rest/ar_decisions')return rows('insert into ar_decisions(plan_id,outcome,reason) values ($1,$2,$3) returning *',[body.plan_id,body.outcome,body.reason])
    assert.equal(path,'/rest/ar_plans')
    if(opt.method==='POST')return rows('insert into ar_plans(workspace,plan) values ($1,$2) returning *',[body.workspace,JSON.stringify(body.plan)])
    return rows('select p.*,to_jsonb(d) ar_decisions from ar_plans p left join ar_decisions d on p.id=d.plan_id')
   })
   return {ok:true,json:async()=>result}
  }
  const {window:w}=new JSDOM(html,{url:'https://test.invalid/',runScripts:'dangerously',beforeParse(w){
   Object.assign(w,{fetch,structuredClone,TextEncoder,TextDecoder,confirm:()=>true})
  }})
  return id=>w.document.getElementById(id)
 }
 const a=client('writer','enterprise-hu.html'),b=client('reader','enterprise.html')
 await a('login').onclick()
 await a('pushPlan').onclick()
 assert.equal(a('versions').length,1)
 await b('login').onclick()
 assert(b('pushPlan').disabled)
 await b('openPlan').onclick()
 assert(b('review').hidden)
 await db.query("update ar_members set access_level='reviewer' where member_id='reader'")
 await b('reloadPlans').onclick()
 await b('openPlan').onclick()
 assert(!b('review').hidden)
 b('reason').value='Independent test'
 await b('approve').onclick()
 await db.query("update ar_members set access_level='viewer' where member_id='reader'")
 await b('reloadPlans').onclick()
 assert.match(b('teams').textContent,/viewer/i)
 assert(b('review').hidden)
 await a('reloadPlans').onclick()
 assert.match(a('history').textContent,/jóváhagyva/)
 assert.match(a('board').textContent,/Independent test/)
 assert.deepEqual((await db.query('select author_id,reviewer_id from ar_plans join ar_decisions on plan_id=id')).rows,[{author_id:'writer',reviewer_id:'reader'}])
 a('board').ownerDocument.defaultView.close()
 b('board').ownerDocument.defaultView.close()
 await db.close()
 console.log('HU editor → EN reviewer → HU audit passed with PostgreSQL RLS and mock transport')
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
