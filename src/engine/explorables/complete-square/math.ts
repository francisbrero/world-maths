// Completing the square for x² + bx = c with b, c > 0:
// halve b, square the half, add it to both sides, take the root, subtract the half.

export interface SquareSolution {
  /** b / 2: the width of each of the two rectangles. */
  half: number
  /** (b / 2)²: the corner that completes the square. */
  corner: number
  /** c + (b / 2)²: the area of the completed square. */
  total: number
  /** √total = x + b / 2: the side of the completed square. */
  side: number
  /** The positive root. */
  x: number
}

export function completeSquare(b: number, c: number): SquareSolution {
  const half = b / 2
  const corner = half * half
  const total = c + corner
  const side = Math.sqrt(total)
  return { half, corner, total, side, x: side - half }
}

/** True when n has at most 2 decimals, so it can be printed without "≈". */
export function isExact(n: number): boolean {
  return Math.abs(n - Math.round(n * 100) / 100) < 1e-9
}

/** At most 2 decimals, trailing zeros dropped, a true minus sign. */
export function formatNumber(n: number): string {
  const rounded = Math.round(n * 100) / 100
  const text = String(Object.is(rounded, -0) ? 0 : rounded)
  return text.replace('-', '−')
}

function times(coefficient: number, variable: string): string {
  return coefficient === 1 ? variable : `${formatNumber(coefficient)}${variable}`
}

export interface SquareSteps {
  /** The equation as given. */
  start: string
  /** With bx split into two rectangles of (b/2)x. */
  split: string
  /** From adding the corner to the value of x, one line per step. */
  complete: string[]
}

export function squareSteps(b: number, c: number): SquareSteps {
  const { half, corner, total, side, x } = completeSquare(b, c)
  const h = formatNumber(half)
  const rootLine = isExact(side)
    ? `x + ${h} = ${formatNumber(side)}`
    : `x + ${h} = √${formatNumber(total)} ≈ ${formatNumber(side)}`
  const rootValue = isExact(side) && isExact(x) ? `x = ${formatNumber(x)}` : `x ≈ ${formatNumber(x)}`
  return {
    start: `x² + ${times(b, 'x')} = ${formatNumber(c)}`,
    split: `x² + ${times(half, 'x')} + ${times(half, 'x')} = ${formatNumber(c)}`,
    complete: [
      `x² + ${times(b, 'x')} + ${formatNumber(corner)} = ${formatNumber(c)} + ${formatNumber(corner)}`,
      `(x + ${h})² = ${formatNumber(total)}`,
      rootLine,
      rootValue,
    ],
  }
}
