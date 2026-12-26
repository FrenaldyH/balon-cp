/** Two segments touch when each one separates the ends of the other. */
import { side, touch, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Segment = [Point, Point]

/** Returns how many of the segments share a point with ab. */
export function* touching([a, b]: Segment, others: Segment[]): Generator<Step, number> {
  const result: boolean[] = []
  const signs = ['kanan', 'di garis', 'kiri']

  /** `values` are the sides that are already known: C and D seen from AB, then A and B seen from CD. */
  const show = (line: string, note: string, now = -1, values: number[] = [], base: 'ab' | 'cd' | '' = ''): Step => {
    const tone = (i: number): Tone | undefined => (i === now ? (base === 'cd' ? 'active' : 'candidate') : i in result ? (result[i] ? 'done' : 'discard') : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Ruas AB dan ruas lain',
          points: [
            { id: 'a', x: a[0], y: a[1], text: 'A', tone: 'active' },
            { id: 'b', x: b[0], y: b[1], text: 'B', tone: 'active' },
            ...others.flatMap(([c, d], i) => [
              { id: `c${i}`, x: c[0], y: c[1], text: i === now ? 'C' : String(i + 1), tone: tone(i) },
              { id: `d${i}`, x: d[0], y: d[1], text: i === now ? 'D' : undefined, tone: tone(i) },
            ]),
          ],
          lines: [{ id: 'ab', from: a, to: b, tone: base === 'cd' ? 'candidate' : 'active' }, ...others.map(([c, d], i) => ({ id: `s${i}`, from: c, to: d, tone: tone(i) }))],
        },
        {
          kind: 'text',
          label: 'Di sisi mana ujungnya?',
          slots: 2,
          rows: [
            { label: 'C, D dari AB', shift: 0, cells: values.slice(0, 2).map((v, i) => ({ id: i, text: '−0+'[v + 1], tone: base === 'ab' ? 'active' : undefined })) },
            { label: 'A, B dari CD', shift: 0, cells: values.slice(2).map((v, i) => ({ id: i, text: '−0+'[v + 1], tone: base === 'cd' ? 'active' : undefined })) },
          ],
        },
      ],
    }
  }

  yield show('first', 'Ruas mana yang menyentuh AB? Tidak perlu mencari titik potongnya, cukup lihat sisi. + berarti kiri, − berarti kanan.')
  for (const [i, [c, d]] of others.entries()) {
    const values = [side(a, b, c), side(a, b, d), side(c, d, a), side(c, d, b)]
    yield show('first', `Ruas ${i + 1}. Dilihat dari AB: C ${signs[values[0] + 1]}, D ${signs[values[1] + 1]}.`, i, values.slice(0, 2), 'ab')
    const hit = touch(a, b, c, d)
    const flat = values.every((v) => v === 0)
    yield {
      ...show('second', `Dilihat dari CD: A ${signs[values[2] + 1]}, B ${signs[values[3] + 1]}.`, i, values, 'cd'),
      ask: ask(
        `Apakah ruas ${i + 1} menyentuh AB?`,
        hit ? 'Ya' : 'Tidak',
        ['Ya', 'Tidak', 'Belum bisa dipastikan'],
        flat
          ? `Semuanya segaris, jadi yang menentukan apakah rentangnya bertumpuk. Di sini ${hit ? 'bertumpuk' : 'terpisah'}.`
          : hit
            ? 'Kedua pasangan ujung terpisah oleh garis lawannya, atau tepat menempel di garisnya.'
            : `${values[0] * values[1] > 0 ? 'C dan D ada di sisi yang sama dari AB' : 'A dan B ada di sisi yang sama dari CD'}, jadi keduanya tidak bertemu.`,
      ),
    }
    result[i] = hit
    yield show(flat ? 'line' : 'cross', flat ? `Semua nol: keempat titik segaris. Rentangnya ${hit ? 'bertumpuk' : 'tidak bertumpuk'}.` : `Ruas ${i + 1} ${hit ? 'menyentuh AB' : 'tidak menyentuh AB'}.`, -1, values)
  }
  const count = result.filter(Boolean).length
  yield show('cross', `Selesai: ${count} dari ${others.length} ruas menyentuh AB.`)
  return count
}
