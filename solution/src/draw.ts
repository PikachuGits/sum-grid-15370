namespace Dial {
  // Engraved figures on a 60 × 80 master. The reversing counters use even-odd fill.
  const glyph=[
    '',
    'M8 77V72Q24 72 24 64V17L10 20V16L37 2H40V64Q40 72 54 72V77Z',
    'M5 77V71Q20 55 32 41C49 19 26 -5 10 24L5 22C13 -12 59 -2 53 25Q51 37 34 50L17 64H42Q49 64 52 54H57L52 77Z',
    'M6 19C13 -4 51 -6 52 15Q53 29 35 36C69 40 58 79 28 79Q7 79 5 67C4 56 17 56 19 66C21 78 39 76 39 56Q39 39 20 41V36C44 32 39 8 26 10Q16 10 10 22Z',
    'M35 2H46V49H56V58H46V68Q46 72 54 72V77H20V72Q31 72 31 68V58H3V51Z M31 19L12 49H31Z',
    'M13 3H52L48 17H17L15 31C41 25 57 37 54 56C50 82 13 86 6 70C2 59 16 56 20 68C26 81 43 69 38 51Q35 37 9 39Z',
    'M49 1L50 6Q23 13 21 35C34 22 58 31 55 54C53 86 6 89 5 49Q4 8 49 1Z M20 44Q19 75 32 74C46 72 42 25 20 44Z',
    'M9 3H56V9Q33 51 32 75Q23 81 16 76Q23 53 47 18H20Q13 18 10 29H5Z',
    'M19 39C-6 22 11 1 31 1C54 1 61 24 42 34C72 53 51 79 29 79C0 79 -3 51 19 39Z M36 31C50 15 34 0 23 9Q11 20 36 31Z M24 43C13 54 16 76 32 74C46 72 49 56 24 43Z',
    'M11 79L10 74Q37 67 39 45C26 58 2 49 5 26C7 -6 54 -9 55 31Q56 72 11 79Z M40 36Q41 5 28 6C14 8 18 55 40 36Z'
  ].map(d=>new Path2D(d))
  export const pos=(i:number)=>({x:649+i%3*144,y:221+Math.floor(i/3)*144})
  const back=makeLayer(1280,800,backdrop)
  function ivory(active:boolean){
    return makeLayer(144,144,()=>{
      g.translate(72,72)
      box(-67,-64,134,134,17,'#000d')
      box(-66,-65,132,132,16,active?'#328b80':'#815531','#190f09',2)
      box(-65,-66,130,130,15,grad(-60,-64,50,67,...(active?['#c3ffeb','#68e4d2','#31af9e']:['#fff4d5','#e7ca94','#ae7941'])),'#e1bb73',1.2)
      box(-64,-66,128,125,14,grad(-62,-66,56,67,...(active?['#c1fff4','#64e9d6','#28bcad']:['#fff6dc','#f8e8c2','#edcd97'])),active?'#caffed':'#fff8df',2)
      const tint=active?'#166d69':'#9e662a'
      const rand=random(963)
      for(let i=0;i<1140;i++){
        g.fillStyle=rand()>.4?'#9b512010':'#fffaf52d';g.fillRect(rand()*116-58,rand()*102-54,1,1)
      }
      box(-57,-59,114,111,9,undefined,active?'#216a6c85':'#be874fa0')
      for(const a of [-1,1])for(const b of [-1,1]){
        if(a<0 && b<0)continue
        g.save();g.translate(47*a,-3+45*b);g.scale(a,b)
        path('M-13 6H0Q6 6 6 0V-13',undefined,tint,1.25)
        star(-1,-1,4,tint);g.restore()
      }
    })
  }
  const ivoryFace=ivory(false),mintFace=ivory(true)
  export interface Display {
    state:State; tick:number; hover:string; focus:string; sound:boolean; flash:string; flashAt:number;
    swapAt:number; pair:string; hit:string; pausedAt:number
  }
  function tile(i:number,d:Display,move:number) {
    const k=cells[i],{x,y}=pos(i), s=d.state
    const active=k===s.selected,over=d.hover===k&&s.phase==='play',selected=s.selected?cells.indexOf(s.selected):-1
    const guide=selected!==-1&&s.phase==='play'&&(hint(s)==='横'?
      Math.floor(i/3)===Math.floor(selected/3)&&Math.abs(i-selected)===1:Math.abs(i-selected)===3)
    const wrong=d.flash && d.hit.includes(k)&&d.tick-d.flashAt<19
    const lift=active?4:over?2:0
    g.save()
    g.translate(x+(wrong?Math.sin((d.tick-d.flashAt)*1.2)*3:0),y-lift)
    if(guide||active||over){
      g.shadowColor=active||guide?aqua:'#ffefab';g.shadowBlur=active?20:10
      box(-65,-65,130,130,14,'#71ffe1')
      g.shadowBlur=0
    }
    g.drawImage(active?mintFace:ivoryFace,-72,-72,144,144)
    if(over||guide||d.focus===k||wrong||active){
      box(-66,-67,132,133,15,undefined,wrong?red:active||guide?'#70ffe2':d.focus===k?'#ffad39':'#fff6bf',3.6)
    }
    label(k,-43,-42,16,active?'#125452':'#88582d','Georgia, serif',700)
    g.restore()
    if(move<=0||!d.pair.includes(k)) figure(+s.board[i],x,y-lift)
  }
  function figure(n:number,x:number,y:number){
    g.save();g.translate(x-30,y-42)
    g.translate(0,1.6);g.fillStyle='#ffffe8';g.fill(glyph[n],'evenodd')
    g.translate(0,-1.6);g.fillStyle=grad(0,0,0,79,'#183f46','#092531','#153744')
    g.fill(glyph[n],'evenodd');g.restore()
  }
  function board(d:Display){
    const {state:s,tick}=d,totals=rows(s.board),cols=columns(s.board),age=tick-d.swapAt
    const move=age<12 && d.pair? (1+Math.cos(age*PI/12))/2:0
    for(let i=0;i<9;i++)tile(i,d,move)
    if(move){
      for(const [j,k] of [...d.pair].entries()){
        const index=cells.indexOf(k),a=pos(index),b=pos(cells.indexOf(d.pair[1-j]))
        const arc=Math.sin(move*PI)*(j===0?22:-22)
        figure(+s.board[index],a.x+(b.x-a.x)*move+(a.x===b.x?arc:0),a.y+(b.y-a.y)*move+(a.y===b.y?arc:0))
      }
    }
    for(let i=0;i<3;i++){
      const y=221+144*i,ok=totals[i]===15
      if(ok){
        halo(1080,y,61,'#04ecc665')
        circle(1080,y,32,grad(0,y-32,0,y+32,'#1c776b','#063741'),aqua,1.6)
        path('M1074 '+(y+17)+' l4 4 l8 -8',undefined,aqua,2.6)
        circle(1026,y,4,aqua)
      }else{
        circle(1080,y,32,'#0b252e','#bc9558')
        circle(1026,y,3,'#ab7941')
      }
      label(String(totals[i]),1080,y+(ok?-4:0),31,ok?'#bbfff1':'#ffde9b','Georgia, serif',700)
      label(String(cols[i]),649+i*144,622,21,'#c2d5cb','Georgia, serif',600)
    }
    if(age<32 && d.pair){
      for(let n=0;n<2;n++){
        const {x,y}=pos(cells.indexOf(d.pair[n]))
        for(let j=0;j<8;j++){
          const a=j*PI/4+.3,r=27+age*(1.8+j%3)
          star(x+r*Math.cos(a),y+r*Math.sin(a),5*(1-age/32),'#fff9cc')
        }
      }
    }
  }
  export const banner=(s:State)=>s.phase==='play' ? hint(s)+'向交换' : status[s.phase]
  export const controls=[
    {x:227,w:212,name:'选格',key:'Space',text:'方向键 + 空格'},
    {x:516,w:144,name:'暂停',key:'Escape',text:'Esc'},
    {x:757,w:152,name:'重开本关',key:'R',text:'R'},
    {x:1010,w:160,name:'音效',key:'M',text:'M'}
  ]
  export const terminal=(s:State)=>s.phase!=='play'
  export const action=(s:State)=>s.phase==='clear'?'Enter':s.phase==='paused'?'Escape':'R'
  function instructions(d:Display){
    const {state:s,tick}=d,lv=levels[s.level-1],lost=s.phase==='fail',won=s.phase==='clear'||s.phase==='win'
    label('第 '+s.level+' / 3 关  ·  '+lv.name,303,441,22,gold,serif,700)
    const hue=lost?red:won?aqua:bright
    if(won)halo(303,497,106,'#56ffe42a')
    label(banner(s),303,496,40,hue,serif,900)
    const x0=303-(lv.hints.length-1)*48-59
    for(let i=0;i<lv.hints.length;i++){
      const x=x0+i*96, now=i===s.steps,done=i<s.steps,col=now?aqua:done?'#8bb9af':'#e6cda2'
      if(i>0) {
        line(x-59,566,x-37,566,'#b08851',1.7)
        star(x-48,566,4,gold)
      }
      if(now)halo(x,566,54,'#00fdce3d')
      box(x-36,543,72,46,11,now?'#0c524e':'#09232b',now?aqua:done?'#4f7973':'#89744d',now?2:1.4)
      g.save();g.translate(x-13,566)
      if(lv.hints[i]==='竖')g.rotate(PI/2)
      if(done){g.rotate(lv.hints[i]==='竖'?-PI/2:0);path('M-9 0L-2 7L10 -7',undefined,col,3)}
      else path('M-12 0H12 M-6 -6L-12 0L-6 6M6 -6L12 0L6 6',undefined,col,2.5)
      g.restore()
      label(lv.hints[i],x+14,566,20,col)
    }
    line(303+(lv.hints.length-1)*48-4,550,303+(lv.hints.length-1)*48-4,582,'#ba9866')
    label('步数 '+s.steps+' / '+lv.hints.length,303+(lv.hints.length-1)*48+59,567,19,bright)
    const x=303,y=639
    const key=action(s)
    if(terminal(s)){
      const color=lost?'#ffc397':won?'#80f5d4':bright
      const over=d.hover===key
      box(x-160,y-27,320,56,28,over?'#fff3c7':grad(0,y-28,0,y+26,'#fff2c9',color),gold,2)
      const message={clear:'Enter   前往下一关',fail:'R   重试本关',win:'归航成功  ·  R 重玩本关',paused:'Esc   继续解密',play:''}
      label(message[s.phase],x,y,21,ink)
    }else{
      const axis=hint(s)==='竖'?'上下':'左右'
      const info=s.selected?'已选 '+s.selected+'，再点'+axis+'相邻格':'依次点击'+axis+'相邻的两格'
      const notice=workshopHit?'定位到 '+workshopHit+'  ·  等待实现规则':d.flash&&tick-d.flashAt<105?d.flash:info
      label(notice,x,y,21,workshopHit||s.selected?aqua:notice===info?'#d1e4db':red,sans,500)
    }
    if(won)for(let j=0;j<21;j++){
      const a=(tick*.008+j*2.4),r=150+Math.sin(a*5)*18
      star(303+Math.cos(a)*r,262+Math.sin(a)*r,3+Math.sin(tick*.1+j)*2,'#ffe7a0')
    }
  }
  function footer(d:Display) {
    const s=d.state
    for(const {x,w,name,key,text} of controls){
      const disabled=key==='Escape' && !(s.phase==='play'||s.phase==='paused')
      const size=key==='Space'?151:key==='Escape'?54:37
      const start=x-w/2,over=d.hover===key
      g.save()
      if(disabled)g.globalAlpha=.45
      box(start,724,size,34,7,over?'#25525c':'#102f37',over?aqua:'#b69763',1.2)
      label(text,start+size/2,741,17,over?aqua:gold)
      const offset=start+size+14
      const text2=key==='Escape' && s.phase==='paused'?'继续':key==='M'?'音效 '+(d.sound?'开':'关'):name
      label(text2,offset,741,18,over?aqua:'#dfe4ce',sans,500,'left')
      if(key==='M'){
        g.translate(x+64,741)
        path('M-12 -4H-7L0 -10V10L-7 4H-12Z',gold)
        path(d.sound?'M4 -5Q9 0 4 5M8 -9Q17 0 8 9':'M4 -5L14 5M14 -5L4 5',undefined,gold,2)
      }
      g.restore()
    }
  }
  export function draw(d:Display){
    g.lineJoin='round';g.lineCap='round'
    g.drawImage(back,0,0,1280,800)
    coast(d.state.phase==='paused'?d.pausedAt:d.tick,d.state.level,d.state.phase==='win')
    board(d);instructions(d);footer(d)
    if(d.state.phase==='paused'){
      box(565,142,456,450,20,'#05171ccb')
      box(769,311,16,56,5,gold);box(801,311,16,56,5,gold)
      label('按 Esc 继续',793,419,24)
    }
  }
}
