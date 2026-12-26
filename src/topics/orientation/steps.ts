/** Orientation: the sign of one cross product says on which side of a line a point is. */
import { cross, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Cell, Step, Tone } from '../../engine/types.ts'

/** Returns how many points are on the left, on the right, and on the line through a and b. */
export function* sidesOfLine(a: Point, b: Point, points: Point[]): Generator<Step, [number, number, number]> {
  const count: [number, number, number] = [0, 0, 0]
  const tones: Tone[] = ['done', 'candidate', 'discard']
  const seen: number[] = []
  const num = (v: number) => String(v).replace('-', '−')

  const show = (line: string, note: string, now = -1, cells: Cell[] = []): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'plane',
        label: 'Berjalan dari A ke B',
        points: [
          { id: 'a', x: a[0], y: a[1], text: 'A', tone: 'active' },
          { id: 'b', x: b[0], y: b[1], text: 'B', tone: 'active' },
          ...points.map((p, i) => ({ id: `p${i}`, x: p[0], y: p[1], text: String(i + 1), tone: i === now ? ('active' as const) : i in seen ? tones[seen[i]] : undefined })),
        ],
        lines: [
          { id: 'ab', from: a, to: b, tone: 'done' },
          ...(now >= 0 ? [{ id: 'ap', from: a, to: points[now], tone: 'active' as const }] : []),
        ],
      },
      { kind: 'array', label: 'Kanan(AB)·naik(AP), naik(AB)·kanan(AP), selisih', slots: 3, cells },
      { kind: 'array', label: 'Banyak titik di kiri, di kanan, segaris', slots: 3, cells: count.map((v, i) => ({ id: i, text: v, tone: tones[i] })) },
    ],
  })

  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  yield show('first', `Dari A ke B: ${num(dx)} ke kanan dan ${num(dy)} ke atas. Tiap titik lain ada di kiri, di kanan, atau di garis itu.`)
  for (const [i, p] of points.entries()) {
    const [px, py] = [p[0] - a[0], p[1] - a[1]]
    const [first, second, value] = [dx * py, dy * px, cross(a, b, p)]
    const cells: Cell[] = [{ id: 'first', text: num(first), tone: 'active' }]
    yield show('first', `Titik ${i + 1}: dari A, ${num(px)} ke kanan dan ${num(py)} ke atas. Perkalian pertama: ${num(dx)} × ${num(py)} = ${num(first)}.`, i, cells)
    cells.push({ id: 'second', text: num(second), tone: 'active' })
    const kind = value > 0 ? 0 : value < 0 ? 1 : 2
    yield {
      ...show('second', `Perkalian kedua: ${num(dy)} × ${num(px)} = ${num(second)}.`, i, [...cells]),
      ask: ask(
        `${num(first)} dikurangi ${num(second)}. Di mana titik ${i + 1}?`,
        ['Di kiri', 'Di kanan', 'Di garis'][kind],
        ['Di kiri', 'Di kanan', 'Di garis'],
        `Selisihnya ${num(value)}. ${value > 0 ? 'Positif berarti arah AP lebih condong ke kiri daripada AB.' : value < 0 ? 'Negatif berarti arah AP lebih condong ke kanan daripada AB.' : 'Nol berarti kemiringannya sama.'}`,
      ),
    }
    seen[i] = kind
    count[kind]++
    cells.push({ id: 'value', text: num(value), tone: 'done' })
    yield show('sign', `${num(first)} − ${second < 0 ? `(${num(second)})` : second} = ${num(value)}, jadi titik ${i + 1} ${['di kiri', 'di kanan', 'segaris'][kind]}.`, -1, [...cells])
  }
  yield show('sign', `Selesai: ${count[0]} di kiri, ${count[1]} di kanan, ${count[2]} segaris.`)
  return count
}
