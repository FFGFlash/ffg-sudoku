import type { Difficulty } from './Difficulty.js'
import { Grid } from './Grid.js'

export { Grid } from './Grid.js'
export { Difficulty } from './Difficulty.js'

export default function generateSudoku(target: Difficulty) {
  return Grid.generate(target)
}
