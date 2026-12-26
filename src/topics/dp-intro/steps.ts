/** The frog that jumps one or two stones: the smallest problem that shows every part of a DP. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the lowest total cost from the first stone to the last. */
export function* frog(h: number[]): Generator<Step, number> {
  const n = h.length
  const dp = [0]
  /** Stone before i on the cheapest route. */
  const from = [-1]

  const show = (line: string, note: string, tone: (i: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Tinggi batu', bars: true, slots: n, cells: h.map((v, i) => ({ id: i, text: v, sub: i, tone: tone(i) })) },
      { kind: 'array', label: 'dp: biaya termurah untuk sampai di tiap batu', slots: n, cells: h.map((_, i) => ({ id: i, text: dp[i] ?? '', sub: i, tone: tone(i) })) },
    ],
  })

  yield show('init', 'Kita mulai di batu 0, jadi biayanya 0. Batu lain belum diketahui.', (i) => (i === 0 ? 'active' : undefined))
  for (let i = 1; i < n; i++) {
    const cost = (j: number) => dp[j] + Math.abs(h[i] - h[j])
    const looking = (k: number): Tone | undefined => (k === i ? 'active' : k === i - 1 || k === i - 2 ? 'candidate' : undefined)
    const [one, two] = [cost(i - 1), i >= 2 ? cost(i - 2) : Infinity]
    if (i >= 2) {
      yield {
        ...show('look', `Batu ${i} hanya bisa dicapai dari batu ${i - 1} atau ${i - 2}, dan biaya keduanya sudah diketahui.`, looking),
        ask: ask(
          `Tinggi batu ${i} adalah ${h[i]}. Berapa biaya termurah untuk sampai di sana?`,
          Math.min(one, two),
          [Math.max(one, two), Math.min(dp[i - 1], dp[i - 2]), dp[i - 1] + dp[i - 2]],
          `Dari ${i - 1}: ${dp[i - 1]} + |${h[i]} − ${h[i - 1]}| = ${one}. Dari ${i - 2}: ${dp[i - 2]} + |${h[i]} − ${h[i - 2]}| = ${two}. Ambil yang terkecil.`,
        ),
      }
    }
    dp.push(Math.min(one, two))
    from.push(one <= two ? i - 1 : i - 2)
    yield i === 1
      ? show('look', `Batu 1 hanya bisa dari batu 0: 0 + |${h[1]} − ${h[0]}| = ${one}.`, looking)
      : show('best', `dp[${i}] = min(${one}, ${two}) = ${dp[i]}, lewat batu ${from[i]}.`, looking)
  }
  const route: number[] = []
  for (let i = n - 1; i >= 0; i = from[i]) route.unshift(i)
  yield show('end', `Biaya termurah ${dp[n - 1]}, lewat batu ${route.join(' → ')}. Tiap batu dihitung sekali saja.`, (i) => (route.includes(i) ? 'done' : undefined))
  return dp[n - 1]
}
