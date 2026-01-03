import { Difficulty } from './Difficulty.js'
import {
  bit,
  bitCount,
  bitsToDigits,
  bitToDigit,
  boxOf,
  colOf,
  lowBit,
  peers,
  rowOf,
  shuffle,
} from './Utilities.js'

export class Grid {
  cells = new Uint8Array(81) // 9x9 grid

  rowMask = new Uint16Array(9)
  colMask = new Uint16Array(9)
  boxMask = new Uint16Array(9)

  static from(grid: Grid) {
    const g = new Grid()
    g.cells.set(grid.cells)
    g.rowMask.set(grid.rowMask)
    g.colMask.set(grid.colMask)
    g.boxMask.set(grid.boxMask)
    return g
  }

  clone() {
    return Grid.from(this)
  }

  setCell(index: number, digit: number) {
    const b = bit(digit)
    const row = rowOf(index)
    const col = colOf(index)
    const box = boxOf(index)

    if (this.rowMask[row]! & b || this.colMask[col]! & b || this.boxMask[box]! & b) return false

    this.cells[index] = digit
    this.rowMask[row]! |= b
    this.colMask[col]! |= b
    this.boxMask[box]! |= b

    return true
  }

  candidatesFor(index: number) {
    if (this.cells[index]! !== 0) return 0
    return (
      0b111111111 &
      ~(this.rowMask[rowOf(index)]! | this.colMask[colOf(index)]! | this.boxMask[boxOf(index)]!)
    )
  }

  static generateSolvedGrid() {
    const grid = new Grid()

    const fill = () => {
      const result = grid.findBestCell()
      if (result == null) return false
      const [i, mask] = result
      if (i === -1) return true

      let options = bitsToDigits(mask)
      shuffle(options)

      for (const d of options) {
        const snapshot = grid.clone()
        if (grid.setCell(i, d) && fill()) return true
        Object.assign(grid, snapshot)
      }

      return false
    }

    fill()

    return grid
  }

  countSolutions(limit = 2) {
    let count = 0

    const solve = (g: Grid) => {
      if (count >= limit) return

      const result = g.findBestCell()
      if (result == null) return
      const [i, mask] = result

      if (i === -1) {
        count++
        return
      }

      if (mask === 0) return

      let m = mask
      while (m) {
        const d = lowBit(m)
        m &= m - 1
        const next = g.clone()
        if (next.setCell(i, d)) solve(next)
      }
    }

    solve(this.clone())
    return count
  }

  findBestCell(): [best: number, mask: number] | null {
    let best = -1
    let bestMask = 0
    let min = 10

    for (let i = 0; i < 81; i++) {
      if (this.cells[i] !== 0) continue
      const mask = this.candidatesFor(i)
      const bc = bitCount(mask)
      if (bc === 0) return null
      if (bc >= min) continue
      min = bc
      best = i
      bestMask = mask
      if (bc === 1) break
    }

    return best === -1 ? [-1, 0] : [best, bestMask]
  }

  clearCell(index: number) {
    const d = this.cells[index]!
    if (d === 0) return
    const b = bit(d)
    this.cells[index] = 0
    this.rowMask[rowOf(index)]! &= ~b
    this.colMask[colOf(index)]! &= ~b
    this.boxMask[boxOf(index)]! &= ~b
  }

  logicalSolve(): Difficulty | null {
    let changed = true
    let hardest = Difficulty.EASY

    while (changed) {
      changed = false

      // Naked singles
      for (let i = 0; i < 81; i++) {
        if (this.cells[i] !== 0) continue
        const mask = this.candidatesFor(i)
        if (bitCount(mask) !== 1) continue
        if (!this.setCell(i, lowBit(mask))) return null
        changed = true
      }

      // Hidden singles
      const hidden = this.applyHiddenSingles()
      if (hidden === false) return null
      if (hidden) changed = true
    }

    return this.cells.includes(0) ? null : hardest
  }

  static generate(target: Difficulty) {
    const full = this.generateSolvedGrid()
    const puzzle = full.clone()

    const cells = shuffle([...new Array(81).keys()])

    for (const i of cells) {
      const saved = puzzle.cells[i]!
      puzzle.clearCell(i)

      const test = puzzle.clone()

      const solutions = test.countSolutions()
      const difficulty = test.logicalSolve()

      if (solutions !== 1 || difficulty !== target) {
        puzzle.setCell(i, saved)
      }
    }

    return puzzle
  }

  toString() {
    let str = ''
    for (let i = 0; i < 81; i++) {
      str += this.cells[i] || '-'
      const c = colOf(i)
      const r = rowOf(i)

      if (c === 8) {
        str += '\n'
        if (r !== 8 && r % 3 === 2) str += '──────┼───────┼──────\n'
      } else if (c % 3 === 2) str += ' │ '
      else str += ' '
    }
    return str
  }

  applyHiddenSingles() {
    let changed = false

    const scanUnit = (indices: number[]) => {
      const seen = new Int8Array(10).fill(-1)

      for (const i of indices) {
        if (this.cells[i] !== 0) continue
        let mask = this.candidatesFor(i)

        while (mask) {
          const b = lowBit(mask)
          mask &= mask - 1

          const d = bitToDigit(b)

          if (seen[d] === -1) seen[d] = i
          else seen[d] = -2
        }
      }

      for (let d = 1; d <= 9; d++) {
        const idx = seen[d]!
        if (idx >= 0) {
          if (!this.setCell(idx, d)) return false
          changed = true
        }
      }

      return true
    }

    for (let r = 0; r < 9; r++) {
      const cells = []
      for (let c = 0; c < 9; c++) cells.push(r * 9 + c)
      if (!scanUnit(cells)) return false
    }

    for (let c = 0; c < 9; c++) {
      const cells = []
      for (let r = 0; r < 9; r++) cells.push(r * 9 + c)
      if (!scanUnit(cells)) return false
    }

    for (let b = 0; b < 9; b++) {
      const cells = []
      const br = Math.floor(b / 3) * 3
      const bc = (b % 3) * 3
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push((br + r) * 9 + (bc + c))
      if (!scanUnit(cells)) return false
    }

    return changed
  }
}
