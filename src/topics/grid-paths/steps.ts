/** Counts paths in a grid with walls, cell by cell. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the number of paths from the first cell to the last. */
export function* countPaths(g: string[]): Generator<Step, number> {
  const [n, m] = [g.length, g[0].length]
  const wall = (k: number) => g[Math.floor(k / m)][k % m] === '#'
  const dp: number[] = []
  const above = (k: number) => (k >= m ? dp[k - m] : 0)
  const left = (k: number) => (k % m ? dp[k - 1] : 0)

  const show = (line: string, note: string, now: number, done = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: 'Banyak cara sampai di tiap sel, hanya ke kanan atau ke bawah',
        cols: m,
        cells: Array.from({ length: n * m }, (_, k) => {
          const source = !done && !wall(k) && !wall(now) && ((k === now - m && now >= m) || (k === now - 1 && now % m > 0))
          return { id: k, text: wall(k) ? '' : (dp[k] ?? ''), wall: wall(k), tone: k === now ? (done ? 'done' : wall(k) ? undefined : 'active') : source ? 'candidate' : undefined }
        }),
      },
    ],
  })

  /** Asks for the next cell, but only where two non-empty ways meet. */
  const question = (k: number) => {
    if (k >= n * m || wall(k) || !above(k) || !left(k)) return undefined
    const [a, b] = [above(k), left(k)]
    return ask(
      `Berikutnya sel baris ${Math.floor(k / m)}, kolom ${k % m}. Di atasnya ${a}, di kirinya ${b}. Berapa isinya?`,
      a + b,
      [Math.max(a, b), a * b, a + b + 1],
      `Tiap cara berakhir dengan langkah dari atas (${a} cara) atau dari kiri (${b} cara). Keduanya tidak mungkin sama, jadi dijumlahkan.`,
    )
  }

  for (let k = 0; k < n * m; k++) {
    if (wall(k)) {
      dp.push(0)
      yield { ...show('wall', 'Dinding: tidak ada jalan lewat sini, jadi 0 cara.', k), ask: question(k + 1) }
      continue
    }
    const [a, b] = [above(k), left(k)]
    dp.push(k ? a + b : 1)
    const note = k === 0 ? 'Satu cara untuk berada di sel awal: diam.' : `Dari atas ${a}, dari kiri ${b}: ${a + b} cara.`
    yield { ...show(k ? 'sum' : 'init', note, k), ask: question(k + 1) }
  }
  const total = dp[n * m - 1]
  yield show('end', total ? `Pojok kanan bawah: ada ${total} jalan.` : 'Pojok kanan bawah bernilai 0: tidak ada jalan ke sana.', n * m - 1, true)
  return total
}
