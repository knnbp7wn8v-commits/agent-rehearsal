const fs = require('node:fs')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const path = require('node:path')
process.chdir(__dirname)
const root = process.argv[2]
if (root) {
  const manifest = fs.readFileSync('BUILD-EVIDENCE.md','utf8')
  const rows = [...manifest.matchAll(/^    ([a-f0-9]{40})  \.agents\/skills\/aws-amplify\/(.+)$/gm)]
  assert.equal(new Set(rows.map(r => r[2])).size, 99)
  for (const [, expected, name] of rows) {
    assert(!name.includes('..') && !path.isAbsolute(name))
    const data = fs.readFileSync(path.join(root,name))
    const hash = createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')
    assert.equal(hash, expected, name)
  }
  console.log('aws-amplify: 99/99 Git blobs match the recorded manifest')
}
const config = JSON.parse(fs.readFileSync('amplify.jsonc','utf8'))
assert.equal(config.name,'agent-rehearsal')
assert.deepEqual(config.deploy,{install:'true', build:'node test.cjs && node build.cjs',output_directory:'dist'})
assert(fs.lstatSync('public').isDirectory())
assert.deepEqual(fs.readdirSync('public'),['enterprise-hu.html','enterprise.html','guide.js','index-hu.html','index.html','workspace.js'])
assert(fs.lstatSync('public/index.html').isFile())
assert(fs.lstatSync('public/enterprise.html').isFile())
console.log('Amplify output: replay and enterprise only')
require('node:child_process').execFileSync(process.execPath,['test.cjs'],{stdio:'inherit'})
