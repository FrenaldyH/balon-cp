/** Extended Euclid: down with remainders, back up with the two coefficients. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Returns [g, x, y] with a*x + b*y = g. */
export function* extgcd(a: number, b: number): Generator<Step, [number, number, number]> {
  const pairs = [[a, b]]
  for (let [p, q] = pairs[0]; q; ) {
    ;[p, q] = [q, p % q]
    pairs.push([p, q])
  }
  /** Rows shown so far, and the coefficients that are known. */
  let shown = 1
  const coef = new Map<number, [number, number]>()

  const show = (line: string, note: string, now: number, source = -1): Step => ({
    line,
    note,
    panels: [
      table(
        'Tiap baris satu panggilan. Di baris mana pun, a·x + b·y = gcd',
        '',
        ['a', 'b', 'a / b', 'sisa', 'x', 'y'],
        pairs.map((_, i) => i + 1),
        (r, c) => {
          if (r >= shown) return ''
          const [p, q] = pairs[r]
          if (c < 2) return pairs[r][c]
          if (c < 4) return q ? (c === 2 ? Math.floor(p / q) : p % q) : ''
          return coef.get(r)?.[c - 4] ?? ''
        },
        (r) => (r === now ? 'active' : r === source ? 'candidate' : coef.has(r) ? 'done' : undefined),
      ),
    ],
  })

  yield show('start', `Cari FPB dari ${a} dan ${b}. Yang membagi keduanya juga membagi sisanya.`, 0)
  for (let i = 0; i + 1 < pairs.length; i++) {
    const [p, q] = pairs[i]
    const r = p % q
    // Pairs that happen to have the same gcd would be right as well, so they are never offered.
    yield {
      ...show('divide', `${p} = ${Math.floor(p / q)} × ${q} + ${r}.`, i),
      ask: ask(`FPB dari ${p} dan ${q} sama dengan FPB dari pasangan mana?`, `${q} dan ${r}`, [[p, r], [q, Math.floor(p / q)], [r, Math.floor(p / q)], [p, Math.floor(p / q)]].filter(([x, y]) => gcd(x, y) !== gcd(p, q)).map((o) => o.join(' dan ')), `Ganti ${p} dengan sisanya: ${p} mod ${q} = ${r}.`),
    }
    shown = i + 2
    yield show('divide', r ? `Lanjut dengan ${q} dan ${r}.` : `Sisanya 0, jadi FPB-nya ${q}.`, i + 1)
  }
  const last = pairs.length - 1
  const g = pairs[last][0]
  coef.set(last, [1, 0])
  yield show('base', `Dasar rekursi: ${g} × 1 + 0 × 0 = ${g}. Sekarang kembali ke atas.`, last)
  for (let i = last - 1; i >= 0; i--) {
    const [p, q] = pairs[i]
    const [u, v] = coef.get(i + 1)!
    const [x, y] = [v, u - Math.floor(p / q) * v]
    yield {
      ...show('back', `Baris di bawahnya sudah punya x = ${u} dan y = ${v}.`, i, i + 1),
      ask: ask(`Di baris bawah x = ${u}, y = ${v}, dan ${p} / ${q} = ${Math.floor(p / q)}. Berapa y di baris ini?`, y, [u, v, u + Math.floor(p / q) * v, v - Math.floor(p / q) * u], `y = ${u} − ${Math.floor(p / q)} × (${v}) = ${y}, dan x = ${v}.`),
    }
    coef.set(i, [x, y])
    yield show('back', `x = ${x}, y = ${y}. Periksa: ${p} × (${x}) + ${q} × (${y}) = ${g}.`, i, i + 1)
  }
  const [x, y] = coef.get(0)!
  yield show('end', `FPB = ${g}, dan ${a} × (${x}) + ${b} × (${y}) = ${g}.`, 0)
  return [g, x, y]
}
