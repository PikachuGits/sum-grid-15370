namespace Dial {
  export let workshopHit=''
  export const cells='ABCDEFGHI'
  export const levels=[
    {start:'492317856', hints:'竖', name:'初潮'},
    {start:'136857492', hints:'横竖', name:'月湾'},
    {start:'916837452', hints:'竖横竖', name:'远航'}
  ]
  export type Phase='play'|'paused'|'clear'|'win'|'fail'
  export interface State {
    level:number
    board:string
    steps:number
    selected:string
    phase:Phase
  }
  export function initial(level=1):State {
    return {level,board:levels[level-1].start,steps:0,selected:'',phase:'play'}
  }
  export function rows(board:string) {
    return [0,3,6].map(i=>+board[i] + +board[i+1] + +board[i+2])
  }
  export function columns(board:string) {
    return [0,1,2].map(i=>+board[i] + +board[i+3] + +board[i+6])
  }
  export const hint=(state:State)=>levels[state.level-1].hints[state.steps]||''
  export const formatted=(board:string)=>board.slice(0,3)+'/'+board.slice(3,6)+'/'+board.slice(6)
  export const status={play:'解密中',paused:'已暂停',clear:'本关通过',fail:'步数用尽',win:'三关全胜'}
}
