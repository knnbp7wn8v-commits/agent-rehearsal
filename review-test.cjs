const {PGlite}=require('@electric-sql/pglite')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function run(){
 const db=new PGlite()
 const exec=sql=>db.exec(sql)
 await exec(`create role anon;create role authenticated;create schema auth;
 create function auth.uid() returns text language sql stable as $$ select current_setting('app.uid') $$;
 grant usage on schema auth to authenticated;`)
 const migrations=fs.readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort()
 assert.equal(migrations.length,4)
 const apply=i=>exec('begin;\n'+fs.readFileSync('migrations/'+migrations[i],'utf8')+'\ncommit;')
 await apply(0)
 await apply(1)
 const w='00000000-0000-0000-0000-000000000001'
 await exec(`insert into ar_members values ('${w}','a','editor'),('${w}','b','reviewer'),('${w}','c','viewer'),(gen_random_uuid(),'d','reviewer'); set role authenticated`)
 await exec("reset role")
 await apply(2)
 await apply(3)
 assert.equal((await db.query("select id from ar_organizations where name='Mestero'")).rows.length,1)
 await exec("set role authenticated")
 const user=id=>exec("set app.uid='"+id+"'")
 await user('a')
 const id=(await db.query(`insert into ar_plans(workspace,plan) values ('${w}','{}') returning id`)).rows[0].id
 const decide=(reason='ok')=>exec(`insert into ar_decisions(plan_id,outcome,reason) values ('${id}','approved','${reason}')`)
 const denied=e=>e.code==='42501'
 for(const actor of ['a','c','d']){await user(actor);await assert.rejects(decide(),denied)}
 await exec("reset role;update ar_members set access_level='reviewer' where member_id='a';set role authenticated")
 await user('a');await assert.rejects(decide(),denied)
 await user('b');await assert.rejects(decide('   '),e=>e.code==='23514')
 await decide();await assert.rejects(decide(),e=>e.code==='23505')
 await assert.rejects(exec('delete from ar_decisions'),denied)
 await assert.rejects(exec("update ar_decisions set reason='changed'"),denied)
 for(const actor of ['c','d']){
 await user(actor)
 assert.equal((await db.query('select * from ar_decisions')).rows.length,actor==='c'?1:0)
 }
 await user('c')
 assert.equal((await db.query('select * from ar_organizations')).rows.length,1)
 await assert.rejects(exec('select * from ar_membership_history'),denied)
 await assert.rejects(exec("update ar_members set access_level='editor'"),denied)
 await exec("reset role;delete from ar_members where member_id='c';set role authenticated")
 assert.equal((await db.query('select * from ar_plans')).rows.length,0)
 await exec("reset role")
 const result=await db.query('select old_role,new_role from ar_membership_history order by id')
 assert.deepEqual(result.rows,[{old_role:'editor',new_role:'reviewer'},{old_role:'viewer',new_role:null}])
 await db.close()
 console.log('Independent decisions, access boundaries and immutable history passed')
}
run().catch(e=>{console.error(e.message,e.code);process.exitCode=1})
