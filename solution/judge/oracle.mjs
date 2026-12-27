// Independent answer sheet. No imports from a game or an answer directory.
import assert from 'node:assert/strict'
export const preset=[
  ['play','492/317/856',0,'竖'],
  ['play','136/857/492',0,'横'],
  ['play','916/837/452',0,'竖']
]
export const moves=[
  [['EH','clear','492/357/816','']],
  [['AB','play','316/857/492','竖'],['AD','clear','816/357/492','']],
  [['AD','play','816/937/452','横'],['DE','play','816/397/452','竖'],['EH','win','816/357/492','']]
]
export const alternate=[moves[2][0],['GH','play','816/937/542','竖'],['DG','win','816/537/942','']]
export const failure=[...moves[2].slice(0,2),['DG','fail','816/497/352','']]
export const centers=Object.fromEntries(Array.from('ABCDEFGHI',(k,i)=>[k,[[649,793,937][i%3],[221,365,509][Math.trunc(i/3)]]]))
export function answer(level,phase,board,steps,hint,selected='',focus='',sound=true){
  const groups=board.split('/').map(r=>[...r].map(Number))
  const rows=groups.map(([a,b,c])=>a+b+c)
  const columns=[0,1,2].map(i=>groups[0][i]+groups[1][i]+groups[2][i])
  const title=({play:hint+'向交换',clear:'本关通过',win:'三关全胜',fail:'步数用尽',paused:'已暂停'})[phase]
  return {phase,level,board,steps,rows,columns,selected,hint,focus,sound,title}
}
export function start(level){return answer(level,...preset[level-1])}
export function step(level,index,move){
  return answer(level,move[1],move[2],index+1,move[3])
}
export const vertical=['AD','BE','CF','DG','EH','FI'],horizontal=['AB','BC','DE','EF','GH','HI']
export function enumerate(){
  const routes=[]
  for(const a of vertical)for(const b of horizontal)for(const c of vertical){
    const tiles=[...'916837452']
    const expected=[a,b,c].map((pair,i)=>{
      const m=pair.charCodeAt(0)-65,n=pair.charCodeAt(1)-65
      ;[tiles[m],tiles[n]]=[tiles[n],tiles[m]]
      const board=tiles.join('').match(/.../g).join('/')
      const ok=board.split('/').every(r=>Number(r[0])+Number(r[1])+Number(r[2])===15)
      assert.ok(!ok || i===2,'Unexpected early win')
      return [pair,ok?'win':i===2?'fail':'play',board,['横','竖',''][i]]
    })
    routes.push({keys:[a,b,c].join('-'),expected})
  }
  assert.equal(routes.length,216)
  assert.deepEqual(routes.filter(r=>r.expected[2][1]==='win').map(r=>r.keys),['AD-DE-EH','AD-GH-DG'])
  return routes
}
export function examples(){
  // Earlier two-row arithmetic sanity check, independent of the 3x3 objective.
  const same=a=>new Set(a.map(r=>r.reduce((s,x)=>s+x,0))).size===1
  assert.equal(same([[1,4],[3,2]]),true)
  assert.equal(same([[1,4],[3,1]]),false)
  assert.deepEqual(start(3).rows,[16,18,11])
  assert.deepEqual(step(3,2,alternate[2]).columns,[22,8,15])
  assert.deepEqual(step(3,2,failure[2]).rows,[15,20,10])
  return {equal:true,unequal:false}
}
