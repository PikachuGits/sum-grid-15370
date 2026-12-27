namespace Dial {
  export function update(state:State,key:string):State {
    if(key==='R') return initial(state.level)
    if(key==='Escape'){
      if(state.phase==='paused') return {...state,phase:'play'}
      if(state.phase==='play') return {...state,phase:'paused'}
    }
    if(key==='Enter' && state.phase==='clear') return initial(state.level+1)
    if(state.phase!=='play' || !/^[A-I]$/.test(key)) return state
    if(!state.selected) return {...state,selected:key}
    const i=cells.indexOf(state.selected), j=cells.indexOf(key)
    const dx=Math.abs(i%3-j%3), dy=Math.abs(Math.floor(i/3)-Math.floor(j/3))
    const legal=hint(state)==='横' ? dx===1 && dy===0 : dx===0 && dy===1
    if(!legal) return {...state,selected:''}
    const a=state.board.split('')
    ;[a[i],a[j]]=[a[j],a[i]]
    const board=a.join(''), steps=state.steps+1
    const solved=rows(board).every(sum=>sum===15)
    const phase=solved ? (state.level===levels.length?'win':'clear')
      : steps===levels[state.level-1].hints.length?'fail':'play'
    return {...state,board,steps,selected:'',phase}
  }
}
