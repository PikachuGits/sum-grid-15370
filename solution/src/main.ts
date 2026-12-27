namespace Dial {
  const STEP=1000/60
  const d:Display={state:initial(),tick:0,hover:'',focus:'',sound:true,flash:'',flashAt:-500,
    swapAt:-500,pair:'',hit:'',pausedAt:0}
  const queue:string[]=[]
  let ctx:AudioContext|undefined
  // Short, non-musical mechanical clicks, ratchets and glass impacts.
  function unlock(){
    if(!d.sound)return
    try {
      ctx??=new AudioContext()
      if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
    }catch{ /* Silent operation is supported. */ }
  }
  function effect(kind:'tap'|'slide'|'lock'|'stop'|'slip'){
    if(!ctx||!d.sound)return
    const audio=ctx, duration={tap:.064,slide:.13,lock:.39,stop:.21,slip:.095}[kind]
    const base={tap:755,slide:340,lock:884,stop:148,slip:210}[kind]
    for(const ratio of [1,1.73,2.57]){
      const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
      osc.type=kind==='lock'?'sine':'triangle'
      osc.frequency.setValueAtTime(base*ratio,now)
      osc.frequency.exponentialRampToValueAtTime(base*ratio*(kind==='lock'?.992:.39),now+duration)
      gain.gain.setValueAtTime(.0001,now)
      gain.gain.exponentialRampToValueAtTime(.066/ratio,now+.004)
      gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
      osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+duration+.01)
    }
  }
  function locate(e:PointerEvent){
    const r=canvas.getBoundingClientRect(), x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*800/r.height
    for(let i=0;i<9;i++){
      const a=pos(i)
      if(Math.abs(x-a.x)<=66&&Math.abs(y-a.y)<=66)return cells[i]
    }
    if(terminal(d.state)&&Math.abs(x-303)<=160&&Math.abs(y-639)<=28)return action(d.state)
    return controls.find(c=>Math.abs(x-c.x)<=c.w/2&&Math.abs(y-741)<=21)?.key||''
  }
  canvas.addEventListener('pointermove',e=>{
    d.hover=locate(e)
    canvas.style.cursor=d.hover?'pointer':'default'
  })
  canvas.addEventListener('pointerleave',()=>{d.hover=''})
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    unlock();d.focus=''
    const k=locate(e)
    if(k)queue.push(k)
  })
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    const k=({Space:'Space',KeyR:'R',KeyM:'M'} as Record<string,string>)[e.code]||e.key
    if(!['Space','Enter','Escape','M','R','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return
    e.preventDefault()
    if(e.repeat)return
    unlock();queue.push(k)
  })
  function dispatch(input:string){
    const s=d.state
    if(input==='M'){d.sound=!d.sound;unlock();effect('tap');return}
    if(input.startsWith('Arrow')){
      if(s.phase!=='play')return
      const i=cells.indexOf(d.focus||s.selected||'E')
      let x=i%3,y=Math.floor(i/3)
      if(input==='ArrowUp')y--
      if(input==='ArrowDown')y++
      if(input==='ArrowLeft')x--
      if(input==='ArrowRight')x++
      d.focus=cells[Math.max(0,Math.min(2,x))+Math.max(0,Math.min(2,y))*3]
      return
    }
    if(input==='Space'&&!d.focus)d.focus='E'
    const key=input==='Space'?d.focus:input
    const next=update(s,key)
    d.state=next
    if(key==='R'||s.level!==next.level){
      d.focus='';d.hit='';d.pair='';d.flash='';effect('slide')
    }else if(s.phase!==next.phase && key==='Escape'){
      d.pausedAt=d.tick;d.pair='';d.flash='';effect('tap')
    }else if(s.phase==='play'&&/^[A-I]$/.test(key)){
      d.hit=s.selected+key;d.flash=''
      if(next.steps!==s.steps){
        d.swapAt=d.tick;d.pair=d.hit
        effect(next.phase==='fail'?'stop':next.phase==='play'?'slide':'lock')
      }else if(s.selected){
        d.flashAt=d.tick
        d.flash=(key===s.selected?'同格已取消':'只能'+(hint(s)==='横'?'左右':'上下')+'相邻交换')+' · 未计步'
        effect('slip')
      }else effect('tap')
    }
  }
  const readout=document.getElementById('readout')!
  function render(){
    const s=d.state
    draw(d)
    // JSON is observational only. Input processing never reads the DOM snapshot.
    canvas.dataset.state=JSON.stringify({...s,board:formatted(s.board),rows:rows(s.board),columns:columns(s.board),
      hint:hint(s),frame:d.tick,focus:d.focus,sound:d.sound})
    const msg=[s.level,banner(s),s.steps,formatted(s.board),s.selected].join(' ')
    if(readout.textContent!==msg)readout.textContent=msg
  }
  let last:number|undefined,lag=0
  function frame(now:number){
    lag+=Math.max(0,Math.min(150,now-(last??now)));last=now
    if(lag+.00001>=STEP){
      while(lag+.00001>=STEP){
        lag-=STEP;d.tick++
        while(queue.length)dispatch(queue.shift()!)
      }
      render()
    }
    requestAnimationFrame(frame)
  }
  render();requestAnimationFrame(frame)
}
