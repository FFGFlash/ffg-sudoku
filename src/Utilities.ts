const floor = Math.floor

export function rowOf(index: number) {
  return floor(index / 9)
}

export function colOf(index: number) {
  return index % 9
}

export function boxOf(index: number) {
  const r = rowOf(index)
  const c = colOf(index)
  return floor(r / 3) * 3 + floor(c / 3)
}

export function bit(digit: number) {
  return 1 << (digit - 1)
}

export function peers(index: number) {
  const r = rowOf(index),
    c = colOf(index),
    b = boxOf(index)
  const out: number[] = []

  for (let i = 0; i < 81; i++) {
    if (i !== index && (rowOf(i) === r || colOf(i) === c || boxOf(i) === b)) out.push(i)
  }

  return out
}

export function bitCount(num: number) {
  let c = 0
  while (num) (num &= num - 1), c++
  return c
}

export function bitsToDigits(mask: number) {
  const out = []
  for (let d = 1; d <= 9; d++) if (mask & bit(d)) out.push(d)
  return out
}

export function shuffle<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    ;[arr[i], arr[j]] = [arr[j]!, arr[i]!]
  }
  return arr
}

export function lowBit(mask: number) {
  return Math.log2(mask & -mask) + 1
}

export function bitToDigit(b: number) {
  return Math.log2(b) + 1 // 32 - Math.clz32(b)
}
