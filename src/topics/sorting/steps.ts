/** Bubble sort. Every swap removes exactly one inversion, which is the idea worth remembering. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export function* bubbleSort(input: number[]): Generator<Step, number> {
  const a = input.map((v, id) => ({ id, v }))
  const n = a.length
  let swaps = 0

  /** Cells after `end` are final. `i` and i + 1 are being compared. */
  const show = (line: string, note: string, end: number, i = -2): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: `Sudah ditukar ${swaps} kali`,
        bars: true,
        cells: a.map((x, k) => ({ id: x.id, text: x.v, sub: k, tone: k > end ? 'done' : k === i || k === i + 1 ? 'active' : undefined })),
      },
    ],
  })

  yield show('pass', 'Bandingkan tetangga dari kiri ke kanan. Kalau yang kiri lebih besar, tukar.', n - 1)
  for (let end = n - 1; end > 0; end--) {
    const part = a.slice(0, end + 1).map((x) => x.v)
    const top = Math.max(...part)
    yield {
      ...show('pass', `Putaran baru: indeks 0 sampai ${end} belum pasti.`, end),
      ask: ask(
        `Setelah putaran ini, nilai apa yang ada di indeks ${end}?`,
        top,
        [part[end], part[0], Math.min(...part)],
        `Nilai terbesar, ${top}, selalu menang di setiap perbandingan, jadi ia terbawa sampai ujung.`,
      ),
    }
    for (let i = 0; i < end; i++) {
      const [x, y] = [a[i].v, a[i + 1].v]
      if (x <= y) {
        yield show('compare', `${x} ≤ ${y}: urutannya sudah benar, biarkan.`, end, i)
        continue
      }
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
      swaps++
      yield show('swap', `${x} > ${y}: tukar. Satu pasangan yang terbalik hilang.`, end, i)
    }
  }
  yield show('end', `Urut setelah ${swaps} pertukaran, sama dengan banyak pasangan yang terbalik di awal.`, -1)
  return swaps
}
