import { describe, it, expect } from 'vitest'
import { Grid } from './Grid.js'
import { Difficulty } from './Difficulty.js'

describe('Grid', () => {
  it('should be able to make an empty grid', () => {
    const grid = new Grid()
    expect(grid).toBeDefined()
    expect(grid).toBeInstanceOf(Grid)
    const allZeros = grid.cells.every(n => n === 0)
    expect(allZeros, 'Every cell should be zero').toBe(true)
    console.log(grid.toString())
  })

  it('should be able to generate a solved grid', () => {
    const grid = Grid.generateSolvedGrid()
    expect(grid).toBeDefined()
    expect(grid).toBeInstanceOf(Grid)
    expect(grid.cells, 'All cells must be populated').not.toContain(0)
    console.log(grid.toString())
  })

  it('should be able to generate a puzzle grid', () => {
    const grid = Grid.generate(Difficulty.EASY)
    expect(grid).toBeDefined()
    expect(grid).toBeInstanceOf(Grid)
    console.log(grid.toString())
  })
})
