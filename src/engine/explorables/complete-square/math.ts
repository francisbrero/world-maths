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

/** True when n has at most `decimals` decimals, so it can be printed without "≈". */
export function isExact(n: number, decimals = 2): boolean {
  const f = 10 ** decimals
  return Math.abs(n - Math.round(n * f) / f) < 1e-9
}

/** At most `decimals` decimals (2 by default), trailing zeros dropped, a true minus sign. */
export function formatNumber(n: number, decimals = 2): string {
  const f = 10 ** decimals
  const rounded = Math.round(n * f) / f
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
  // The square of a 2-decimal half needs up to 4 decimals; past that, say ≈.
  const exactSquares = isExact(corner, 4) && isExact(total, 4)
  const sq = (n: number) => formatNumber(n, 4)
  const eq = exactSquares ? '=' : '≈'
  const rootLine = isExact(side)
    ? `x + ${h} = ${formatNumber(side)}`
    : `x + ${h} = √${sq(total)} ≈ ${formatNumber(side)}`
  const rootValue = isExact(side) && isExact(x) ? `x = ${formatNumber(x)}` : `x ≈ ${formatNumber(x)}`
  return {
    start: `x² + ${times(b, 'x')} = ${formatNumber(c)}`,
    split: `x² + ${times(half, 'x')} + ${times(half, 'x')} = ${formatNumber(c)}`,
    complete: [
      `x² + ${times(b, 'x')} + ${sq(corner)} = ${formatNumber(c)} + ${sq(corner)}`,
      `(x + ${h})² ${eq} ${sq(total)}`,
      rootLine,
      rootValue,
    ],
  }
}
