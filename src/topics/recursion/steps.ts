/** Backtracking for the queens problem: choose, go deeper, undo. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export function* queens(g: string[]): Generator<Step, number> {
  const n = g.length
  const at: number[] = []
  let ways = 0
  const attacked = (r: number, c: number) => at.some((qc, qr) => qc === c || Math.abs(qc - c) === Math.abs(qr - r))
  const safe = (r: number) => (r === n ? [] : [...g[r]].flatMap((ch, c) => (ch === '#' || attacked(r, c) ? [] : c)))

  /** `won` paints the finished board. */
  const show = (line: string, note: string, won = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: `Papan: garis putus = diserang. Cara ditemukan: ${ways}`,
        cols: n,
        cells: g.flatMap((row, r) =>
          [...row].map((ch, c) => {
            const queen = at[r] === c
            return {
              id: r * n + c,
              wall: ch === '#',
              text: queen ? '♛' : '',
              tone: queen ? (won ? ('done' as const) : r === at.length - 1 ? ('active' as const) : ('candidate' as const)) : ch !== '#' && attacked(r, c) ? ('discard' as const) : undefined,
            }
          }),
        ),
      },
      {
        kind: 'array',
        label: 'Panggilan yang belum selesai: baris dan kolom ratunya',
        slots: n,
        cells: at.map((c, r) => ({ id: r, text: c, sub: `b${r}`, tone: won ? 'done' : r === at.length - 1 ? 'active' : 'candidate' })),
      },
    ],
  })

  const countAsk = (r: number) => {
    const k = safe(r).length
    return r < n ? ask(`Berapa petak aman di baris ${r}?`, k, [k + 1, k ? k - 1 : 2, n], k ? `Ada ${k} petak yang tidak diserang dan tidak terlarang. Semuanya akan dicoba, satu per satu.` : 'Tidak ada. Panggilan ini langsung kembali, dan pilihan sebelumnya dibatalkan.') : undefined
  }

  function* place(r: number): Generator<Step, void> {
    if (r === n) {
      ways++
      yield show('base', `Semua baris terisi. Ini cara ke-${ways}. Catat, lalu kembali.`, true)
      return
    }
    const options = safe(r)
    if (!options.length) yield show('try', `Baris ${r}: tidak ada petak aman. Jalan buntu, jadi kembali.`)
    for (const c of options) {
      at.push(c)
      yield { ...show('choose', `Pasang ratu di baris ${r}, kolom ${c}, lalu panggil place(${r + 1}).`), ask: countAsk(r + 1) }
      yield* place(r + 1)
      at.pop()
      yield show('undo', `Kembali ke baris ${r}: angkat ratu dari kolom ${c}, lalu coba kolom berikutnya.`)
    }
  }

  yield { ...show('try', 'Satu ratu per baris, dan tidak boleh ada yang saling menyerang. Mulai dari baris 0.'), ask: countAsk(0) }
  yield* place(0)
  yield show('back', `Semua pilihan di baris 0 sudah dicoba. Ada ${ways} cara.`)
  return ways
}
