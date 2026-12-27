namespace Dial {
  export const canvas=document.querySelector<HTMLCanvasElement>('#dial')!
  export const scale=Math.min(2,Math.max(1,window.devicePixelRatio))
  canvas.width=1280*scale
  canvas.height=800*scale
  export let g=canvas.getContext('2d')!
  g.scale(scale,scale)
  export const PI=Math.PI, tau=2*PI
  export const gold='#edc783', bright='#fff0c4', ink='#102e36', aqua='#76f4d9', red='#ff9673'
  export const serif='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
  export const sans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  type Paint=string|CanvasGradient
  export function grad(x:number,y:number,X:number,Y:number,...colors:string[]){
    const a=g.createLinearGradient(x,y,X,Y)
    colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v))
    return a
  }
  export function halo(x:number,y:number,r:number,color:string){
    const a=g.createRadialGradient(x,y,0,x,y,r)
    a.addColorStop(0,color);a.addColorStop(1,'transparent')
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function finish(fill?:Paint,stroke?:Paint,w=1,p?:Path2D){
    if(fill){g.fillStyle=fill;p?g.fill(p):g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;p?g.stroke(p):g.stroke()}
  }
  export function path(d:string,f?:Paint,s?:Paint,w=1){finish(f,s,w,new Path2D(d))}
  export function box(x:number,y:number,w:number,h:number,r:number,f?:Paint,s?:Paint,b=1){
    g.beginPath();g.roundRect(x,y,w,h,r);finish(f,s,b)
  }
  export function circle(x:number,y:number,r:number,f?:Paint,s?:Paint,w=1){
    g.beginPath();g.arc(x,y,r,0,tau);finish(f,s,w)
  }
  export function line(x:number,y:number,X:number,Y:number,col:Paint,w=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);finish(undefined,col,w)
  }
  export function label(t:string,x:number,y:number,z:number,col:Paint=bright,font=sans,weight=600,align:CanvasTextAlign='center'){
    g.fillStyle=col;g.font=weight+' '+z+'px '+font;g.textAlign=align;g.textBaseline='middle'
    g.fillText(t,x,y)
  }
  export function star(x:number,y:number,r:number,col:Paint){
    g.save();g.translate(x,y);g.scale(r/10,r/10)
    path('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12',col);g.restore()
  }
  export function brass(y:number,h:number){
    return grad(0,y,0,y+h,'#ffedb3','#b88648','#875031','#f7d591','#794023','#e3b773','#895535')
  }
  export function random(seed:number){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  }
  export function rivet(x:number,y:number,r=7){
    g.save();g.translate(x,y)
    circle(0,1,r+2,'#061417','#bb8c52')
    circle(0,0,r,grad(-r,-r,r,r,'#fffadb','#e0ad65','#683920','#f9d489'))
    g.rotate(x*y%13)
    line(-r*.68,1,r*.68,1,'#f6e7b192',1.4);line(-r*.68,0,r*.68,0,'#472915',1.7);g.restore()
  }
  export function makeLayer(w:number,h:number,draw:()=>void){
    const layer=document.createElement('canvas'),outer=g
    layer.width=w*scale;layer.height=h*scale
    g=layer.getContext('2d')!;g.scale(scale,scale);draw();g=outer
    return layer
  }
  function compass(x:number,y:number,r:number){
    g.save();g.translate(x,y)
    for(const v of [.36,.47,.65,.9,.97,1])circle(0,0,r*v,undefined,'#8cb99b',1)
    for(let i=0;i<120;i++){
      g.rotate(tau/120)
      line(0,-r,0,-r*(i%5===0?.91:.96),'#a8c1a2',1.2)
    }
    for(let i=0;i<16;i++){
      g.rotate(tau/16)
      line(0,0,0,-1800,'#9abb98',.75)
      const l=i%4===3?1.23:i%2===1?.86:.55
      path('M0 0 L-9 -22 L0 '+(-r*l)+'Z','#7ea19a')
      path('M0 0 L9 -22 L0 '+(-r*l)+'Z',undefined,'#94ae9b',1)
    }
    g.restore()
  }
  // Copperplate map with procedural shoals and a rhumb grid.
  function paper(){
    const rand=random(15370)
    box(0,0,1280,800,0,grad(0,0,850,850,'#08232d','#0c3642','#041821'))
    halo(316,245,440,'#156777ab')
    g.save();g.globalAlpha=.082
    for(let i=-10;i<32;i++){
      line(i*54,0,i*54-200,800,'#92d8d5')
      line(0,i*54,1280,i*54+320,'#92d8d5')
    }
    g.globalAlpha=.18;compass(43,615,139);compass(1213,107,176)
    for(const [x,y,r] of [[-65,33,180],[1300,654,148],[478,842,107],[723,-70,130]]){
      g.save();g.translate(x,y);g.rotate(rand()*3)
      for(let j=0;j<5;j++){
        g.beginPath()
        for(let k=0;k<=700;k++){
          const a=k*tau/700
          const len=r*(1+Math.cos(4*a)*.15+Math.sin(7*a)*.09+Math.sin(23*a)*.036+Math.sin(55*a)*.014)+rand()*3+j*6
          g.lineTo(Math.cos(a)*len*1.32,Math.sin(a)*len)
        }
        finish(j===0?'#4d8880':undefined,'#b3c89d',j===0?2:1)
      }
      g.restore()
    }
    g.restore()
    for(let i=0;i<65000;i++){
      g.fillStyle=rand()<.5?'#fff8cf0c':'#00000012';g.fillRect(rand()*1280,rand()*800,1.2,1.4)
    }
    for(let i=0;i<86;i++){
      const x=rand()*1280,y=rand()*800
      if(x>109 && x<510 && y>52 && y<680)continue
      star(x,y,1+rand()*3.7,'#f2e7b263')
    }
    box(20,20,1240,760,13,undefined,'#b994586e',1.4)
    box(25,25,1230,750,10,undefined,'#daba7f49')
    for(const a of [1,-1])for(const b of [1,-1]){
      g.save();g.translate(a>0?20:1260,b>0?20:780);g.scale(a,b)
      path('M0 94 Q0 63 13 54 Q34 37 40 40 Q37 34 54 13 Q63 0 94 0 M6 61 Q8 36 30 30 Q36 8 61 6',undefined,'#d6a861',1.4)
      star(17,17,8,gold);circle(42,42,3,gold);g.restore()
    }
  }
  function porthole(){
    g.save();g.translate(303,262)
    g.shadowBlur=27;g.shadowColor='#000b';g.shadowOffsetY=9
    circle(0,0,139,'#02111b')
    g.shadowBlur=0;g.shadowOffsetY=0
    circle(0,0,137,brass(-137,274),'#ffe8b3',1.2)
    circle(0,0,131,'#12363d','#522c1a',2)
    for(let i=0;i<120;i++){
      g.rotate(tau/120)
      line(0,-130,0,i%5===0?-121:-126,i%5===0?'#ffd99c':'#a08250',i%5===0?2:1)
    }
    circle(0,0,120,brass(-120,240),'#ffe0a2',1.2)
    circle(0,0,115,'#0c1928')
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4
      rivet(Math.cos(a)*129,Math.sin(a)*129,4)
    }
    g.restore()
  }
  // The illuminated headland is drawn in local coordinates, behind the bezel.
  export function coast(t:number,level:number,beacon:boolean){
    g.save();g.translate(303,262)
    circle(0,0,113,'#132d4c');g.clip()
    const dawn=beacon || level===3
    box(-114,-114,228,151,0,grad(0,-114,0,40,'#071733',level===2?'#323966':'#106481',dawn?'#ffc07b':'#69c9c2'))
    const rand=random(1150)
    for(let i=0;i<42;i++){
      const x=rand()*210-105,y=rand()*114-108
      star(x,y,1.1+rand()*1.9+Math.sin(t*.04+i)*.86,'#fff2c7')
    }
    halo(-49,-48,46,'#ffe8a269')
    path('M-35 -37 A19 19 0 1 1 -52 -67 A19 19 0 0 0 -35 -37','#fff2c5')
    path('M-117 15 Q-91 15 -87 9 Q-75 9 -71 5 Q-67 1 -60 3 Q-55 -7 -40 -6 Q-36 1 -25 0 Q-12 6 -3 6L7 9L-116 21Z','#b4ece040')
    path('M50 -12 Q80 -20 86 -24 Q90 -29 100 -28 L116 -34 V-14Z','#fff2cb52')
    path('M-120 43L-119 23L-105 21L-95 16L-92 16L-81 27L-68 24L-57 29L-41 27L-20 37L80 27L95 16L107 15L121 6V42Z','#205168')
    path('M-120 41L-112 30L-95 27L-86 32L-77 30L-68 33L-58 34L-40 40Z','#173e55')
    box(-120,38,240,80,0,grad(0,40,0,113,'#2d999c','#105173','#051a35'))
    for(let i=0;i<118;i++){
      const y=41+rand()*67,x=rand()*230-115
      line(x+4*Math.cos(t*.033+y),y,x+rand()*18,y,Math.abs(x+50)<16+rand()*14?'#ffefaeaf':'#97f8e358',rand()*1.5)
    }
    for(let i=0;i<3;i++){
      g.save();g.translate(-75+i*16,1-i*9+5*Math.cos(i*4+t*.014))
      g.scale(1-i*.12,.85+Math.sin(t*.085+i)*.3)
      path('M-7 -2 Q-1 -2 0 1Q2 -4 7 -4',undefined,'#072a3b',1.7)
      g.restore()
    }
    // Sweep the lantern across the bay.
    g.save();g.translate(22,-42);g.rotate(-.09+.19*Math.sin(t*.016))
    path('M0 0L-155 -35V36Z',grad(0,0,-155,0,'#fff2a8ef','#ffe18d69','#ffeb9005'))
    path('M0 0L130 -23V23Z',grad(0,0,125,0,'#fff0abb9','#f6cc8030','#ffd67c00'));g.restore()
    path('M-28 62L-14 51L-11 43L0 42L5 30L26 28L39 20L76 24L78 30L94 35L111 44L128 69Z','#142d3b')
    path('M-16 54L4 33L48 23L65 24L27 38L14 38L7 48Z','#457671')
    path('M1 56L20 42L36 39L19 51L11 52Z M61 58L53 41L56 36L77 51L74 45L96 52L103 59Z','#071c31')
    path('M42 29V12H66V31Z','#f0c88c','#152338',2)
    path('M36 14L47 2H61L71 14Z','#be5130','#322131',2)
    box(51,18,6,9,0,'#783728');box(52,19,4,6,0,'#ffeb8f')
    path('M5 34L13 -31H31L39 34Z','#ffe5b2','#193446',2)
    path('M10 -12L33 -19L35 -6L8 2Z M7 16L36 6L37 19L5 30Z','#d5533b')
    path('M23 -31H31L39 34H29Z','#311d2890')
    box(16,22,8,12,3,'#1d3240')
    box(18,-6,4,8,1,'#263340');box(18,-23,4,6,1,'#263340')
    box(12,-51,20,18,1,'#ffdc6b','#1c2a35',2)
    path('M6 -51L22 -64L38 -51Z','#aa3d2a','#1b2a3a',2)
    line(22,-72,22,-64,ink,2);circle(22,-70,2,gold)
    box(6,-34,32,4,1,'#122836')
    for(let i=0;i<=6;i++)line(7+i*5,-34,7+i*5,-40,ink,1)
    line(6,-40,38,-40,ink,1)
    halo(22,-43,beacon?61:31+Math.sin(t*.04)*5,'#ffcb47ed');star(22,-43,10,'#fffec6')
    if(beacon){
      g.save();g.translate(-52+8*Math.sin(t*.013),61+2*Math.cos(t*.04))
      g.rotate(.065*Math.sin(t*.035))
      path('M-35 -10 Q-3 -4 32 -11L21 1H-23Z','#162434','#fee394',1.6)
      line(-5,-10,-5,-67,'#392d2d',2)
      path('M-4 -61L-4 -16Q10 -21 27 -15Q18 -25 -4 -61Z','#ffefbe','#644335')
      path('M-8 -54L-9 -16L-30 -16Q-27 -35 -8 -54Z','#f6ac54','#644335')
      path('M-4 -66L-23 -62L-4 -58Z','#f96336')
      for(let i=0;i<4;i++)circle(-15+10*i,-4,1.5,'#ffbc57')
      g.restore()
      for(let j=0;j<3;j++){
        const life=((t+41*j)%109)/109
        g.save();g.globalAlpha=1-life
        for(let k=0;k<12;k++){
          const a=k*PI/6,r=31*Math.sqrt(life)
          star([-18,64,-73][j]+r*Math.cos(a),[-66,-33,-6][j]+r*Math.sin(a)+12*life*life,3.8-life*2.2,bright)
        }
        g.restore()
      }
    }
    for(let i=0;i<4;i++){
      g.save();g.translate(-144+12*Math.sin(t*.021+i)-i*21,62+13*i)
      const wave='M0 2 q17 7 36 1t32 -2q11 5 28 1t38 -1q24 6 40 -2t34 1q17 6 38 -1t48 1'
      path(wave+'v55h-300Z',['#166584','#104e6a','#093351','#081f3c'][i])
      path(wave,undefined,['#e2e5bd','#8de7d2','#78ccbd','#489ca7'][i],1.9)
      g.restore()
    }
    g.restore()
    circle(303,262,113,undefined,'#36261e',2)
  }
  export function backdrop(){
    paper();porthole()
    g.save()
    g.shadowBlur=2;g.shadowColor='#030f19';g.shadowOffsetY=4
    label('方格密码盘',303,80,55,grad(0,52,0,107,'#fff8dc','#ffe6ae','#e4ad60'),serif,900)
    g.restore()
    for(const sign of [-1,1]){
      star(303+sign*160,79,9,gold)
      line(303+sign*172,79,303+sign*191,79,'#997845')
      line(303+sign*114,441,303+sign*177,441,'#b99050')
      star(303+sign*110,441,5,gold)
    }
    // Cast housing, inner recess, engraved index marks.
    g.save();g.shadowBlur=30;g.shadowColor='#000b';g.shadowOffsetY=14
    box(524,54,642,627,46,'#130f11')
    g.restore()
    box(524,54,642,627,46,brass(54,627),'#432a16',2)
    box(527,56,636,617,43,undefined,'#ffe7a7',2)
    box(534,64,622,602,37,'#281911','#824728',3)
    box(537,67,616,596,34,grad(529,62,900,715,'#306269','#0e343f','#08242f','#17414a'),'#d9b179',2)
    box(547,77,596,576,26,undefined,'#af915c',1.4)
    box(551,81,588,568,23,undefined,'#9d7b4666')
    for(const x of [559,1131])for(const y of [89,641])rivet(x,y,8)
    box(568,143,450,450,23,'#071318','#b38955',2.5)
    box(571,146,444,444,20,undefined,'#000',3)
    for(const y of [221,365,509]){
      line(1018,y,1047,y,'#c59551',3)
      line(1018,y+4,1047,y+4,'#7a6038')
      circle(1080,y+3,46,'#040e12','#705031',2)
      circle(1080,y,44,brass(y-44,88),'#ffdb99')
      circle(1080,y,39,'#081b23','#62381d',2)
      for(let i=0;i<32;i++){
        const a=tau*i/32
        line(1080+Math.cos(a)*35,y+Math.sin(a)*35,1080+Math.cos(a)*38,y+Math.sin(a)*38,'#bf965d',1.1)
      }
    }
    for(const x of [649,793,937]){
      line(x,593,x,604,'#c3995b',2)
      box(x-35,605,70,34,16,'#071e2a','#8d754f',1.3)
    }
    for(const s of [1,-1]){
      line(793+s*144,112,793+s*208,112,'#af874b')
      star(793+s*135,112,6,gold)
    }
    label('每行之和为',770,111,26,bright,serif,800)
    label('15',873,111,37,gold,'Georgia, serif',700)
    label('行和',1080,112,20,gold)
    label('列和不限',1080,620,17,'#a9c7c0',sans,500)
    line(117,702,1165,702,'#aa854f89',1.25)
    star(640,702,7,gold)
  }
}
