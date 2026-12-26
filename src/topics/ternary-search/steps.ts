/** Ternary search for the best meeting point on a street. The total distance falls, then rises. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Houses at the given positions, meeting point between 0 and the last house. Returns the smallest total distance. */
export function* meetingPoint(houses: number[]): Generator<Step, number> {
  const last = Math.max(...houses)
  const f = Array.from({ length: last + 1 }, (_, x) => houses.reduce((s, h) => s + Math.abs(h - x), 0))
  let [lo, hi] = [0, last]
  /** Points where f was really computed. */
  const seen = new Set<number>()

  const show = (line: string, note: string, marks: { at: number; label: string }[] = [], best = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Total jarak kalau berkumpul di posisi ini (angka kecil)',
        bars: true,
        pointers: marks,
        cells: f.map((v, x) => ({ id: x, text: v, sub: x, tone: x === best ? 'done' : marks.some((m) => m.at === x) ? 'active' : x < lo || x > hi ? 'discard' : seen.has(x) ? 'candidate' : undefined })),
      },
    ],
  })

  yield show('start', `Rumah berada di ${[...houses].sort((a, b) => a - b).join(', ')}. Total jaraknya turun lalu naik. Di soal asli, seluruh batang ini tidak terlihat.`)
  while (hi - lo > 2) {
    const third = Math.floor((hi - lo) / 3)
    const [a, b] = [lo + third, hi - third]
    seen.add(a).add(b)
    const marks = [{ at: a, label: 'a' }, { at: b, label: 'b' }]
    const right = f[a] <= f[b]
    yield {
      ...show('split', `Hitung di dua titik: posisi ${a} memberi ${f[a]}, posisi ${b} memberi ${f[b]}.`, marks),
      // With equal values both ends may be dropped, so there is no single right option.
      ask:
        f[a] === f[b]
          ? undefined
          : ask(
              `Di ${a} nilainya ${f[a]}, di ${b} nilainya ${f[b]}. Bagian mana yang boleh dibuang?`,
              right ? `Kanan dari ${b}` : `Kiri dari ${a}`,
              [`Kanan dari ${b}`, `Kiri dari ${a}`, `Antara ${a} dan ${b}`],
              right ? `Nilainya lebih tinggi di ${b}, jadi di sana grafiknya sudah naik, dan terus naik ke kanan.` : `Nilainya lebih tinggi di ${a}, jadi di sana grafiknya masih turun, dan sebelumnya hanya lebih tinggi lagi.`,
            ),
    }
    if (right) hi = b
    else lo = a
    yield show(right ? 'right' : 'left', right ? `Buang yang di kanan ${b}. Sisa posisi ${lo} sampai ${hi}.` : `Buang yang di kiri ${a}. Sisa posisi ${lo} sampai ${hi}.`)
  }
  const best = Math.min(...f.slice(lo, hi + 1))
  yield show('end', `Tersisa ${hi - lo + 1} posisi, periksa semuanya. Terbaik di ${f.indexOf(best, lo)} dengan total ${best}.`, [], f.indexOf(best, lo))
  return best
}
