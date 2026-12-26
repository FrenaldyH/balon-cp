/** Merging neighbouring piles: ranges from short to long, each tried at every split. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the lowest total cost to merge all piles into one. */
export function* mergeCost(a: number[]): Generator<Step, number> {
  const n = a.length
  const ids = a.map((_, i) => i)
  const dp = ids.map((l) => ids.map((r): number => (l === r ? 0 : -1)))

  /** Range l..r is being filled; `k` is the split that is looked at. */
  const show = (line: string, note: string, l: number, r: number, k = -1, done = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Tumpukan',
        slots: n,
        cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: i < l || i > r ? undefined : done ? 'done' : k < 0 || i <= k ? 'candidate' : 'active' })),
      },
      table('Biaya termurah menggabung tumpukan l sampai r', 'l \\ r', ids, ids, (i, j) => (i > j ? '' : dp[i][j] < 0 ? '' : dp[i][j]), (i, j): Tone | undefined => {
        if (i === l && j === r) return done ? 'done' : 'active'
        return k >= 0 && ((i === l && j === k) || (i === k + 1 && j === r)) ? 'candidate' : undefined
      }),
    ],
  })

  yield show('init', 'Satu tumpukan tidak perlu digabung, jadi diagonalnya 0.', 0, -1)
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len <= n; l++) {
      const r = l + len - 1
      const sum = a.slice(l, r + 1).reduce((s, v) => s + v, 0)
      if (len > 2) yield show('range', `Tumpukan ${l} sampai ${r}. Penggabungan terakhir menyatukan bagian kiri dan kanan; coba semua batasnya.`, l, r)
      const cost = (k: number) => dp[l][k] + dp[k + 1][r]
      const splits = ids.slice(l, r)
      const best = Math.min(...splits.map(cost))
      for (const k of splits) {
        const step = show('split', `Batas setelah ${k}: ${dp[l][k]} + ${dp[k + 1][r]} = ${cost(k)}.`, l, r, k)
        yield k === r - 1 && len > 2
          ? {
              ...step,
              ask: ask(
                `Batas terbaik memberi ${best}, dan jumlah isinya ${sum}. Berapa biaya untuk ${l} sampai ${r}?`,
                best + sum,
                [best, sum, Math.max(...splits.map(cost)) + sum],
                `Biaya membuat dua bagiannya ${best}, lalu penggabungan terakhir membayar seluruh isinya, ${sum}.`,
              ),
            }
          : step
      }
      dp[l][r] = best + sum
      yield show('sum', `Ambil yang termurah, tambah jumlah isinya: ${best} + ${sum} = ${best + sum}.`, l, r)
    }
  }
  yield show('end', `Pojok kanan atas: semua tumpukan menjadi satu dengan biaya ${dp[0][n - 1]}.`, 0, n - 1, -1, true)
  return dp[0][n - 1]
}
