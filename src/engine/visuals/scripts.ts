// Unicode superscripts and subscripts (x², aⁿ, x₀) set as small raised or
// lowered base characters. The fonts' web subsets have ¹ ² ³ but not ⁿ, ⁴ or
// x₀, which fall back to another font and look uneven; drawing every script
// from the base characters keeps them all in the lettering's own font.

/** A run of text on the baseline, raised as a superscript or lowered as a subscript. */
export interface ScriptRun {
  text: string
  shift: 'base' | 'super' | 'sub'
}

/** A script's size, in times the text's size. */
export const SCRIPT_SCALE = 0.68
/** How far a superscript's baseline is raised and a subscript's lowered, in em of the text's size. */
export const SCRIPT_RAISE = 0.4
export const SCRIPT_LOWER = 0.16

const SUPERSCRIPTS: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '−', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁱ': 'i', 'ⁿ': 'n',
  // Modifier letters used as superscript letters (xᵐ, eˣ).
  'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h', 'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵐ': 'm',
  'ᵒ': 'o', 'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z',
}

const SUBSCRIPTS: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '₊': '+', '₋': '−', '₌': '=', '₍': '(', '₎': ')',
  'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't',
}

/** One character as its base character and its shift. */
function scriptOf(ch: string): ScriptRun {
  if (Object.hasOwn(SUPERSCRIPTS, ch)) return { text: SUPERSCRIPTS[ch], shift: 'super' }
  if (Object.hasOwn(SUBSCRIPTS, ch)) return { text: SUBSCRIPTS[ch], shift: 'sub' }
  return { text: ch, shift: 'base' }
}

/** Splits text into runs on the baseline, raised and lowered, with each script written as its base characters. */
export function scriptRuns(text: string): ScriptRun[] {
  const runs: ScriptRun[] = []
  for (const ch of text) {
    const next = scriptOf(ch)
    const last = runs[runs.length - 1]
    if (last && last.shift === next.shift) last.text += next.text
    else runs.push(next)
  }
  return runs
}
