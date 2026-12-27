import { chromium } from 'playwright'
import { mkdirSync,writeFileSync,appendFileSync,readFileSync,statSync,existsSync } from 'node:fs'
import { resolve, basename } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { centers,start,step,moves,alternate,failure,enumerate,examples } from './oracle.mjs'

const args=process.argv.slice(2),live=args.includes('--live'),all=args.includes('--all')
const target=resolve(args.includes('--target')?args[args.indexOf('--target')+1]||'invalid-target':'.')
const mode=live?'live':all?'exhaustive':'fixed'
const run=mode+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+process.pid
const dir='reports/'+run
mkdirSync(dir,{recursive:true})
console.log('REPORT '+dir)
const file=n=>dir+'/'+n
const save=(name,object)=>writeFileSync(file(name),JSON.stringify(object,null,2)+'\n')
const log=(name,entry)=>appendFileSync(file(name),JSON.stringify(entry)+'\n')
const clean=v=>String(v).replaceAll(target,'<target>').replaceAll(process.cwd(),'<root>').replace(/\/Users\/[^/\s]+/g,'<home>')
const info={mode,target:basename(target),node:process.version,pass:false,firstDiff:null,expected:null,actual:null,actions:0,frames:0,cases:{}}
let page,browser,server,frame=0,id='boot',part='test',errors=[],wanted,action='open',wins=[]
function stop(reason){
  if(!info.error)info.error=clean(reason)
  info.pass=false;process.exitCode=1
  save('summary.json',info)
}
const watchdog=setTimeout(()=>{stop('run timeout');process.exit(1)},all?240000:live?180000:90000)
function install(fixed){
  // Observe the actual Canvas text calls separately from data-state.
  const native=CanvasRenderingContext2D.prototype.fillText
  const markers={}
  CanvasRenderingContext2D.prototype.fillText=function(str,x,y,...rest){
    if(this.canvas.id==='dial'){
      if(x===303&&y===496)markers.title=str
      if(y===567)markers.steps=str
      if(x===1080&&y>180&&y<550)markers['row'+Math.round((y-221)/144)]=str
      if(y===622)markers['col'+Math.round((x-649)/144)]=str
    }
    return native.call(this,str,x,y,...rest)
  }
  let callbacks=[],next=0,now=0
  if(fixed){
    window.requestAnimationFrame=cb=>{callbacks.push([++next,cb]);return next}
    window.cancelAnimationFrame=k=>{callbacks=callbacks.filter(([i])=>i!==k)}
  }
  window.inspectDial=(count=1)=>{
    const surface=document.querySelector('#dial')
    const batch=[]
    for(let k=0;k<count;k++){
      if(fixed){
        if(now>0)for(const key of Object.keys(markers))delete markers[key]
        const todo=callbacks;callbacks=[]
        for(const [,cb] of todo)cb(now*1000/60)
        now++
      }
      const data=surface?.dataset.state
      const s=data?JSON.parse(data):{}
      const r=surface?.getBoundingClientRect()
      const visible=r?.width===1280&&r.height===800&&document.elementFromPoint(303,496)===surface
      batch.push({...s,title:markers.title,
        display:{visible,steps:markers.steps,rows:[markers.row0,markers.row1,markers.row2],columns:[markers.col0,markers.col1,markers.col2]}})
    }
    return batch
  }
}
function mismatch(actual,expected,f){
  const fields={...expected,display:{visible:true,steps:'步数 '+expected.steps+' / '+expected.level,rows:expected.rows.map(String),columns:expected.columns.map(String)}}
  if(!live)fields.frame=f
  for(const [k,v] of Object.entries(fields))if(!isDeepStrictEqual(actual[k],v)){
    return {test:id,part,action,firstDiff:expected.steps,frame:f,field:k,expected:v,actual:actual[k]??null}
  }
  if(!Number.isSafeInteger(actual.frame)||actual.frame<0)return {test:id,part,action,firstDiff:expected.steps,field:'frame',expected:'integer',actual:actual.frame??null}
  return null
}
async function shot(name){
  const png=await page.screenshot({path:file(name+'.png'),timeout:6500})
  assert.ok(png.length>10000,'empty screenshot')
}
async function check(input,expected,{settle=0,point=null}={}){
  action=input;wanted=expected
  const opened=input==='open'
  if(opened){
    frame=0
    await page.goto(server.url,{timeout:8500})
    if(live)await page.waitForFunction(()=>document.querySelector('#dial')?.dataset.state,undefined,{timeout:3500})
  }else{
    const xy=point||centers[input]
    if(xy)await page.mouse.click(...xy)
    else await page.keyboard.press(input)
    if(!live)frame++
  }
  if(live&&!opened){
    const afterInput=await page.evaluate(()=>JSON.parse(document.querySelector('#dial').dataset.state).frame)
    await page.waitForFunction(n=>Number(JSON.parse(document.querySelector('#dial').dataset.state).frame)>=n,afterInput+5+settle,{timeout:3500})
  }
  const batch=await page.evaluate(n=>window.inspectDial(n),live?1:1+settle)
  let diff=null
  for(let n=0;n<batch.length;n++){
    const actual=batch[n],f=live?actual.frame:frame+n
    diff??=mismatch(actual,expected,f)
    log('frames.jsonl',{test:id,part,action:n?'idle':input,frame:actual.frame,board:actual.board,steps:actual.steps,selected:actual.selected,phase:actual.phase,ok:!diff})
    info.frames++
  }
  frame=batch.at(-1).frame
  const actual=batch[0]
  const record={test:id,part,action:input,click:point||centers[input]||null,frame:actual.frame,through:frame,expected,actual,ok:!diff}
  log('steps.jsonl',record);info.actions++
  if(!info.cases[id])info.cases[id]={}
  info.cases[id]={expected,actual,through:frame,ok:!diff}
  if(diff){
    Object.assign(info,diff)
    throw Error('difference '+JSON.stringify(diff))
  }
  if(errors.length)throw Error(errors[0])
}
async function setup(level){
  part='setup'
  await check('open',start(1))
  for(let k=1;k<level;k++){
    await route(k,moves[k-1])
    await check('Enter',start(k+1))
  }
  part='test'
  if(!all&&['T1','T2','T3'].includes(id))await shot(id+'-start')
}
async function route(level,sequence,reverse=false){
  let before=start(level)
  for(const [index,move] of sequence.entries()){
    const [a,b]=reverse?[...move[0]].reverse():move[0]
    const after=step(level,index,move)
    await check(a,{...before,selected:a})
    if(part==='test'&&id==='T1')await shot('T1-picked')
    await check(b,after,{settle:all?0:14})
    before=after
  }
}
async function test(name,level,body){
  id=name
  await setup(level)
  await body()
  await shot(id)
  const {actual}=info.cases[id]
  console.log([id,'PASS',actual.board,'rows='+actual.rows.join('/'),'steps='+actual.steps,actual.phase,'f='+actual.frame].join(' '))
}
async function core(){
  await test('T1',1,()=>route(1,moves[0]))
  await test('T2',2,()=>route(2,moves[1]))
  await test('T3',3,()=>route(3,moves[2]))
  await test('T4',3,()=>route(3,alternate))
  await test('T5',3,()=>route(3,failure))
  await test('T6',3,async()=>{
    for(const pair of ['AB','AE','AG','AA']){
      await check(pair[0],{...start(3),selected:pair[0]})
      await check(pair[1],start(3))
    }
  })
  await test('T7',3,async()=>{
    await route(3,[moves[2][0]])
    const paused={...step(3,0,moves[2][0]),phase:'paused',title:'已暂停'}
    await check('Escape',paused)
    await check('D',paused);await check('E',paused)
    await shot('T7-paused')
    await check('R',start(3))
  })
  await test('reverse',3,()=>route(3,alternate,true))
  await test('replay',3,()=>route(3,moves[2]))
  const sig=key=>{
    const {frame,...logical}=info.cases[key].actual
    return live?logical:info.cases[key].actual
  }
  assert.deepEqual(sig('T3'),sig('replay'))
  assert.deepEqual(sig('T4'),sig('reverse'))
  info.repeat=true
  await test('edges',3,async()=>{
    const begin=start(3),picked={...begin,selected:'B'}
    await check('Enter',begin)
    await check('outside',begin,{point:[100,240]})
    await check('gap',begin,{point:[721,221]})
    await check('B',picked)
    await check('Escape',{...picked,phase:'paused',title:'已暂停'})
    await check('Escape',picked)
    await check('B',begin)
    await check('m',{...begin,sound:false})
    await check('m',begin)
    await route(3,[moves[2][0]])
    const middle=step(3,0,moves[2][0])
    for(const pair of ['CD','DG','DF']){
      await check(pair[0],{...middle,selected:pair[0]});await check(pair[1],middle)
    }
    await check('R',begin)
    await route(3,failure)
    const lost=step(3,2,failure[2])
    for(const k of ['D','G','Enter','Escape'])await check(k,lost)
    await check('R',begin)
    await route(3,alternate)
    await check('D',step(3,2,alternate[2]))
    await check('R',begin)
  })
  await keyboard()
  assert.equal(Object.keys(info.cases).length,11)
}
async function keyboard(){
  // Keyboard-only journey. Space defaults to E on a new level.
  id='keys';await setup(1)
  let current=start(1),cursor='E'
  for(const level of [1,2,3]){
    for(const [index,move] of moves[level-1].entries()){
      for(const [j,k] of [...move[0]].entries()){
        const to=k.charCodeAt(0)-65
        let from=cursor.charCodeAt(0)-65
        while(from!==to){
          const [key,delta]=from%3<to%3?['ArrowRight',1]:from%3>to%3?['ArrowLeft',-1]:from<to?['ArrowDown',3]:['ArrowUp',-3]
          from+=delta;cursor='ABCDEFGHI'[from]
          await check(key,{...current,focus:cursor})
        }
        current=j===0?{...current,selected:k,focus:k}:{...step(level,index,move),focus:k}
        await check('Space',current,{settle:j?14:0})
      }
    }
    if(level!==3){
      current=start(level+1);cursor='E'
      await check('Enter',current)
    }
  }
  await shot('keys');console.log('keys PASS keyboard-only journey')
}
async function exhaustive(routes){
  id='all';await setup(3)
  for(const [i,r] of routes.entries()){
    if(i)await check('R',start(3))
    await route(3,r.expected)
    const {actual}=info.cases.all
    if(actual.phase==='win'){
      wins.push(r.keys);await shot(r.keys)
    }
    log('routes.jsonl',{keys:r.keys,board:actual.board,phase:actual.phase,rows:actual.rows,steps:actual.steps})
  }
  assert.deepEqual(wins,['AD-DE-EH','AD-GH-DG'])
  info.wins=wins;info.routes=routes.length
  console.log('PASS 216 browser routes, 2 wins, 214 failures')
}
function verify(name,count){
  const lines=readFileSync(file(name),'utf8').trim().split('\n')
  assert.equal(lines.length,count,name+' incomplete')
  for(const line of lines)assert.ok(JSON.parse(line).ok!==false,name+' failed')
}
try{
  assert.ok(existsSync(resolve(target,'build/game.js'))&&existsSync(resolve(target,'index.html')),'build target first')
  info.arithmetic=examples()
  const routes=enumerate()
  info.oracle={count:routes.length,winning:routes.filter(r=>r.expected[2][1]==='win').map(r=>r.keys)}
  server=await serve(target)
  browser=await chromium.launch({timeout:18000})
  info.chromium=browser.version()
  page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  await page.addInitScript(install,!live)
  if(all)await exhaustive(routes)
  else await core()
  assert.equal(info.actions,all?1520:190,'missing actions')
  assert.equal(info.frames,live?190:all?1520:988,'missing observations')
  verify('steps.jsonl',info.actions)
  verify('frames.jsonl',info.frames)
  if(all)verify('routes.jsonl',216)
  for(const name of all?wins:[...Object.keys(info.cases),'T7-paused','T1-picked','T1-start','T2-start','T3-start'])assert.ok(statSync(file(name+'.png')).size>10000)
  assert.equal(errors.length,0)
  info.pass=true
  save('summary.json',info)
  console.log('PASS actions='+info.actions+' observations='+info.frames+' firstDiff=null')
}catch(e){
  if(!info.test)Object.assign(info,{test:id,part,action,expected:wanted??'complete run',actual:'missing or invalid record',firstDiff:wanted?.steps??0})
  stop(e.message)
  if(page)await shot(id).catch(()=>{})
  console.error('FAIL',info.error)
}finally{
  await browser?.close().catch(()=>{})
  server?.close();clearTimeout(watchdog)
}
