/** 0/1 knapsack. The code keeps one row; the stage draws all of them so the source is visible. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export type Item = [weight: number, value: number]

export function* knapsack(items: Item[], W: number): Generator<Step, number> {
  const rows: number[][] = [Array.from({ length: W + 1 }, () => 0)]
  const heads = ['tanpa barang', ...items.map(([w, v]) => `berat ${w}, nilai ${v}`)]

  /** `from` holds the cells the current one is computed from. */
  const show = (line: string, note: string, now?: [number, number], from: [number, number][] = [], done = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'table',
        label: 'Nilai terbaik untuk tiap kapasitas',
        corner: 'Barang',
        columns: Array.from({ length: W + 1 }, (_, c) => String(c)),
        rows: heads.map((head, i) => ({
          head,
          cells: Array.from({ length: W + 1 }, (_, c) => ({
            id: c,
            text: rows[i]?.[c] ?? '',
            tone:
              now?.[0] === i && now[1] === c
                ? done
                  ? 'done'
                  : 'active'
                : from.some(([a, b]) => a === i && b === c)
                  ? 'candidate'
                  : undefined,
          })),
        })),
      },
    ],
  })

  yield show('init', 'Tanpa barang, nilai terbaik di semua kapasitas adalah 0.')
  for (let i = 1; i <= items.length; i++) {
    const [w, v] = items[i - 1]
    const prev = rows[i - 1]
    rows.push([...prev])
    yield show('item', `Barang berat ${w} nilai ${v}. Kapasitas di bawah ${w} tidak cukup, jadi nilainya disalin dari baris atas.`)
    for (let c = W; c >= w; c--) {
      const [skip, take] = [prev[c], prev[c - w] + v]
      const best = Math.max(skip, take)
      const from: [number, number][] = [
        [i - 1, c],
        [i - 1, c - w],
      ]
      const before = show('cap', `Kapasitas ${c}: bandingkan melewati barang ini dengan mengambilnya.`, [i, c], from)
      if (skip > 0) {
        yield {
          ...before,
          ask: ask(
            `Kapasitas ${c}: lewati memberi ${skip}. Ambil memberi ${prev[c - w]} + ${v}. Berapa isi sel ini?`,
            best,
            [Math.min(skip, take), skip + v, prev[c - w]],
            `Ambil: sisa kapasitas ${c} − ${w} = ${c - w} bernilai ${prev[c - w]}, ditambah ${v} menjadi ${take}. Lewati: ${skip}. Pilih yang terbesar.`,
          ),
        }
      }
      rows[i][c] = best
      yield show(
        'best',
        take > skip
          ? `Ambil: ${prev[c - w]} + ${v} = ${take}, lebih baik dari ${skip}.`
          : `Ambil hanya memberi ${prev[c - w]} + ${v} = ${take}. Lewati, tetap ${skip}.`,
        [i, c],
        from,
      )
    }
  }
  const best = rows[items.length][W]
  yield show('end', `Jawabannya di pojok kanan bawah: ${best}.`, [items.length, W], [], true)
  return best
}
