namespace Dial {
  // Return the next State. Input is a single cell A..I, Escape, Enter or R.
  // The shell maps pointer and keyboard controls to the same keys.
  export function update(state:State,key:string):State {
    workshopHit=/^[A-I]$/.test(key)?key:'' // Replace this locator feedback with the game rules.
    // TODO implement selection, adjacency, swap, scoring and phase transitions.
    return state
  }
}
