// Rehearse issuing an isolated starter, then grading the same shell with two rules files.
import { mkdtempSync,mkdirSync,rmSync,cpSync,readFileSync,writeFileSync,copyFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { centers } from './oracle.mjs'

const root=mkdtempSync(join(tmpdir(),'tide-dial-'))
const starter=join(root,'starter'),answer=join(root,'answer')
const run='reports/cross-'+Date.now()
mkdirSync(run,{recursive:true})
console.log('CROSS '+run)
const read=n=>readFileSync(n,'utf8')
const store=(name,data)=>writeFileSync(run+'/'+name,JSON.stringify(data,null,2)+'\n')
const npm=(cwd,...args)=>{
  const r=spawnSync(process.execPath,[process.env.npm_execpath,...args],{cwd,encoding:'utf8',timeout:120000})
  if(r.status!==0)throw Error(r.stderr||r.error)
}
const test=(dir,code)=>{
  const result=spawnSync(process.execPath,['judge/run.mjs','--target',dir],{encoding:'utf8',timeout:100000})
  process.stdout.write(result.stdout)
  if(result.stderr)process.stdout.write(result.stderr)
  assert.equal(result.status,code)
  const path=result.stdout.match(/^REPORT (reports\/[\w.-]+)$/m)[1]
  const summary=JSON.parse(read(path+'/summary.json'))
  return {path,code:result.status,summary}
}
let browser
try{
  for(const item of ['src','index.html','serve.mjs','package.json','package-lock.json','tsconfig.json']){
    cpSync('../starter/'+item,join(starter,item),{recursive:true})
  }
  npm(starter,'ci','--no-audit','--no-fund')
  npm(starter,'run','build')
  browser=await chromium.launch()
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  await page.goto(pathToFileURL(join(starter,'index.html')).href)
  const log=[]
  for(const key of ['open','E','H']){
    if(key!=='open')await page.mouse.click(...centers[key])
    await page.waitForTimeout(100)
    const s=await page.evaluate(()=>JSON.parse(document.querySelector('#dial').dataset.state))
    assert.deepEqual([s.level,s.board,s.steps,s.phase,s.selected],[1,'492/317/856',0,'play',''])
    log.push({key,actual:s})
  }
  store('starter.json',log)
  await page.screenshot({path:run+'/starter.png'})
  console.log('starter PASS isolated file open + EH, 0 moves')
  await browser.close()
  cpSync(starter,answer,{recursive:true,filter:path=>!path.includes('node_modules')})
  const rules=join(answer,'src','rules.ts')
  copyFileSync('src/rules.ts',rules)
  npm(answer,'ci','--no-audit','--no-fund')
  npm(answer,'run','build')
  const good=test(answer,0)
  assert.ok(good.summary.pass&&good.summary.firstDiff===null)
  const original=read(rules)
  const mutant=original.replace('const solved=rows(board).every(sum=>sum===15)',
    "const solved=rows(board).every(sum=>sum===15) && (state.level!==3 || board==='816357492')")
  assert.notEqual(original,mutant)
  writeFileSync(rules,mutant)
  npm(answer,'run','build')
  const bad=test(answer,1)
  const {test:name,firstDiff,field,expected,actual,frame}=bad.summary
  assert.deepEqual({name,firstDiff,field,expected,actual,frame},{name:'T4',firstDiff:3,field:'phase',expected:'win',actual:'fail',frame:84})
  const trace=read(bad.path+'/steps.jsonl').trim().split('\n').map(JSON.parse)
    .filter(r=>r.test==='T4'&&r.part==='test'&&!r.actual.selected).map(r=>r.actual)
  assert.deepEqual(trace.map(r=>r.board),['816/937/452','816/937/542','816/537/942'])
  assert.deepEqual(trace.at(-1).rows,[15,15,15])
  assert.equal(trace.at(-1).title,'步数用尽')
  assert.ok(readFileSync(bad.path+'/T4.png').length>10000)
  store('cross.json',{good:{path:good.path,code:good.code},bad:{path:bad.path,code:bad.code,name,firstDiff,field,expected,actual,frame},trace})
  console.log('PASS correct=0 mutant=1 T4 firstDiff=3 expected=win actual=fail')
}finally{
  await browser?.close()
  rmSync(root,{recursive:true,force:true})
}
