import { readFileSync,readdirSync,existsSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const json=name=>JSON.parse(readFileSync(name,'utf8'))
const allow={typescript:'5.8.3',playwright:'1.66.0','playwright-core':'1.66.0'}
const names=Object.keys(allow)
const checked=new Set()
let count=0
for(const project of ['starter','solution']){
  const root='../'+project
  const manifest=json(root+'/package.json'),lock=json(root+'/package-lock.json').packages
  const expected=project==='starter'?['typescript']:names
  assert.deepEqual(Object.keys(lock).sort(),['',...expected.map(n=>'node_modules/'+n)].sort())
  assert.deepEqual(manifest.devDependencies,lock[''].devDependencies)
  assert.deepEqual(Object.keys(manifest.devDependencies).sort(),expected.filter(n=>n!=='playwright-core').sort())
  for(const name of expected){
    const record=lock['node_modules/'+name]
    const p=json('node_modules/'+name+'/package.json')
    assert.equal(p.name,name)
    assert.equal(p.version,allow[name])
    assert.equal(record.version,p.version)
    assert.equal(p.license,'Apache-2.0')
    assert.equal(record.license,p.license)
    assert.equal(record.resolved,'https://registry.npmjs.org/'+name+'/-/'+name+'-'+p.version+'.tgz')
    assert.match(record.integrity,/^sha512-[A-Za-z0-9+/]+=*$/)
    if(name==='playwright')assert.equal(record.dependencies['playwright-core'],allow['playwright-core'])
    const kind=manifest.devDependencies[name]?'direct':'indirect'
    if(kind==='direct')assert.equal(manifest.devDependencies[name],p.version)
    console.log(project,kind,name,p.version,p.license)
    if(checked.has(name))continue
    checked.add(name)
    const dir='node_modules/'+name,legal='../licenses/'+name
    for(const f of readdirSync(dir,{recursive:true}).filter(n=>/(^|[\\/])(LICENSE(\.txt)?|NOTICE|ThirdPartyNotices?\w*\.txt)$|\.LICENSE$/.test(n)).sort()){
      assert.ok(existsSync(join(legal,f)),f)
      assert.ok(readFileSync(join(dir,f)).equals(readFileSync(join(legal,f))),f)
      count++
    }
  }
}
assert.equal(count,14)
console.log('PASS two locks, '+checked.size+' unique tools, '+count+' identical license/notice files')
