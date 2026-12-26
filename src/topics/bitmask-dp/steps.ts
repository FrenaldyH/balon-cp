/** Assigns jobs to workers, with one table cell for every set of taken jobs. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the lowest total price. `cost` is square, with 2 to 4 rows. */
export function* assignJobs(cost: number[][]): Generator<Step, number> {
  const n = cost.length
  const jobs = cost.map((_, j) => j)
  const dp = [0]
  const set = (mask: number) => jobs.filter((j) => (mask >> j) & 1).map((j) => j + 1)
  const name = (mask: number) => `{${set(mask).join(', ')}}`
  const bits = (mask: number) => mask.toString(2).padStart(n, '0')
  // The table is folded: jobs 1 and 2 choose the column, jobs 3 and 4 the row.
  const head = (mask: number) => set(mask).join(' ') || '∅'

  /** Cell `mask` is being filled from the cells in `from`; worker `i` takes the last job. */
  const show = (line: string, note: string, mask: number, i = -1, from: number[] = [], done = false): Step => ({
    line,
    note,
    panels: [
      table('Harga tiap orang (baris) untuk tiap pekerjaan (kolom)', '', jobs.map((j) => j + 1), jobs.map((w) => `orang ${w + 1}`), (w, j) => cost[w][j], (w, j) =>
        w === i && (mask >> j) & 1 ? 'candidate' : undefined,
      ),
      table(
        'dp: harga termurah untuk tiap himpunan pekerjaan (kepala baris + kepala kolom)',
        '',
        [0, 1, 2, 3].map(head),
        Array.from({ length: 1 << (n - 2) }, (_, r) => head(r * 4)),
        (r, c) => dp[r * 4 + c] ?? '',
        (r, c) => (r * 4 + c === mask ? (done ? 'done' : 'active') : from.includes(r * 4 + c) ? 'candidate' : undefined),
      ),
    ],
  })

  const full = (1 << n) - 1
  yield show('init', 'Belum ada pekerjaan yang diambil: harganya 0.', 0)
  for (let mask = 1; mask <= full; mask++) {
    const i = set(mask).length - 1
    const last = set(mask).map((j) => j - 1)
    const price = (j: number) => dp[mask ^ (1 << j)] + cost[i][j]
    const best = Math.min(...last.map(price))
    const from = last.map((j) => mask ^ (1 << j))
    if (last.length > 1) {
      yield {
        ...show('mask', `${bits(mask)} = ${name(mask)}: ${last.length} pekerjaan, jadi yang terakhir memilih adalah orang ${i + 1}. Pekerjaan mana miliknya?`, mask, i, from),
        ask: ask(
          `Orang ${i + 1} memilih terakhir dari ${name(mask)}. Berapa harga termurahnya?`,
          best,
          [Math.max(...last.map(price)), Math.min(...from.map((m) => dp[m])), Math.min(...last.map((j) => cost[i][j]))],
          `${last.map((j) => `Pekerjaan ${j + 1}: ${dp[mask ^ (1 << j)]} + ${cost[i][j]} = ${price(j)}`).join('. ')}. Ambil yang terkecil.`,
        ),
      }
    }
    dp[mask] = best
    yield show('best', last.length > 1 ? `min(${last.map(price).join(', ')}) = ${best}.` : `${bits(mask)} = ${name(mask)}: hanya orang 1, harganya ${best}.`, mask, i, from)
  }
  yield show('end', `Semua pekerjaan terambil: harga termurah ${dp[full]}.`, full, -1, [], true)
  return dp[full]
}
