import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {enumerate} from './oracle.mjs'
const text=name=>readFileSync('../evidence/'+name,'utf8')
const json=name=>JSON.parse(text(name))
const jsonl=name=>text(name).trim().split('\n').map(s=>JSON.parse(s))
const lines=readFileSync('../SHA256SUMS','utf8').trim().split('\n')
for(const line of lines){
  const [hash,name]=line.split('  ')
  const value=createHash('sha256').update(readFileSync('../'+name)).digest('hex')
  assert.equal(hash,value,name)
}
console.log('PASS original release files '+lines.length)
for(const [name,n,f] of [['fixed',190,988],['correct',190,988],['live',190,190],['all',1520,1520],['mutant',41,265]]){
  const summary=json(name+'/summary.json'),steps=jsonl(name+'/steps.jsonl'),frames=jsonl(name+'/frames.jsonl')
  const good=name!=='mutant'
  assert.deepEqual([summary.pass,summary.actions,summary.frames,steps.length,frames.length],[good,n,f,n,f])
  let at=0
  for(const [i,s] of steps.entries()){
    assert.equal(s.ok,good||i<steps.length-1)
    if(s.ok)for(const k of Object.keys(s.expected))assert.deepEqual(s.actual[k],s.expected[k])
    const a=s.actual,b=a.board.split('/').map(r=>[...r].map(Number))
    assert.equal(b.flat().sort().join(''),'123456789')
    for(let j=0;j<3;j++){
      assert.equal(a.rows[j],b[j][0]+b[j][1]+b[j][2])
      assert.equal(a.columns[j],b[0][j]+b[1][j]+b[2][j])
    }
    for(let t=s.frame;t<=s.through;t++){
      const z=frames[at++]
      assert.deepEqual([z.test,z.frame,z.action,z.board,z.steps,z.phase,z.selected,z.ok],
        [s.test,t,t===s.frame?s.action:'idle',a.board,a.steps,a.phase,a.selected,s.ok])
    }
  }
  assert.equal(at,f)
  if(!good)assert.deepEqual([summary.test,summary.firstDiff,summary.expected,summary.actual,summary.frame],['T4',3,'win','fail',84])
  else assert.equal(summary.firstDiff,null)
  console.log(name,'PASS actions='+n+' observations='+f)
}
const routes=jsonl('all/routes.jsonl')
assert.equal(routes.length,216)
for(const [i,{keys,expected}] of enumerate().entries()){
  const r=routes[i]
  assert.deepEqual([r.keys,r.board,r.phase,r.steps],[keys,expected[2][2],expected[2][1],3])
}
assert.equal(text('correct/steps.jsonl'),text('fixed/steps.jsonl'))
assert.equal(text('correct/frames.jsonl'),text('fixed/frames.jsonl'))
console.log('PASS matching fixed traces and all 216 routes')
