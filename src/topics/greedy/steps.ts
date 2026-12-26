/** Interval scheduling: always take the movie that ends first. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Movie = [start: number, end: number]

export function* mostMovies(input: Movie[]): Generator<Step, number> {
  let list = input.map(([s, e], i) => ({ id: String.fromCharCode(65 + i), s, e }))
  const tone = new Map<string, Tone>()
  let [count, freeAt] = [0, 0]

  /** Each movie is a horizontal line; its height is its place in the order. */
  const show = (line: string, note: string): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'plane',
        label: `Ditonton: ${count} film. Mendatar = waktu, garis tegak = saat penonton kosong lagi`,
        points: list.map((m, i) => ({ id: m.id, x: m.s, y: 2 * (i + 1), text: m.id, tone: tone.get(m.id) })),
        lines: [
          { id: 'free', from: [freeAt, 0], to: [freeAt, 20], tone: 'candidate' },
          ...list.map((m, i) => ({ id: m.id, from: [m.s, 2 * (i + 1)] as Movie, to: [m.e, 2 * (i + 1)] as Movie, tone: tone.get(m.id) })),
        ],
      },
    ],
  })

  yield show('sort', 'Tiap garis adalah satu film. Tonton sebanyak mungkin film, masing-masing sampai habis.')
  list = list.toSorted((x, y) => x.e - y.e)
  yield show('sort', 'Urutkan menurut waktu selesai. Garis paling bawah selesai paling awal.')
  for (const m of list) {
    const ok = m.s >= freeAt
    tone.set(m.id, 'active')
    yield {
      ...show('skip', `Film ${m.id}, pukul ${m.s} sampai ${m.e}. Penonton kosong sejak pukul ${freeAt}.`),
      ask: ask(
        `Apa yang dilakukan dengan film ${m.id}?`,
        ok ? 'Tonton' : 'Lewati',
        [ok ? 'Lewati' : 'Tonton', 'Ganti film sebelumnya dengan ini'],
        ok
          ? `Mulainya (${m.s}) tidak sebelum ${freeAt}, dan di antara film yang tersisa ia selesai paling awal.`
          : `Film ini mulai pukul ${m.s}, saat film sebelumnya belum selesai. Menukarnya tidak berguna: film ini selesai lebih lambat atau bersamaan.`,
      ),
    }
    tone.set(m.id, ok ? 'done' : 'discard')
    if (ok) {
      count++
      freeAt = m.e
      yield show('take', `Tonton ${m.id}. Penonton kosong lagi pukul ${freeAt}.`)
    } else {
      yield show('skip', `${m.id} bentrok, lewati. Keputusan sebelumnya tidak pernah ditarik kembali.`)
    }
  }
  yield show('end', `Selesai: ${count} film. Selesai lebih awal selalu menyisakan waktu paling banyak untuk film berikutnya.`)
  return count
}
