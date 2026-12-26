/** Minkowski sum: merge the sides of two convex polygons by direction, like merging two sorted lists. */
import { hull, sides, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Q is drawn next to P. Moving a shape only moves the sum, never its form. */
const SHIFT = 10

/** Coordinates are 0..10. Returns how many corners the sum of the two hulls has. */
export function* minkowski(first: Point[], second: Point[]): Generator<Step, number> {
  const [p, q] = [hull(first), hull(second)]
  const [n, m] = [p.length, q.length]
  const vec = (s: Point[], i: number): Point => {
    const [a, b] = [s[i % s.length], s[(i + 1) % s.length]]
    return [b[0] - a[0], b[1] - a[1]]
  }
  const num = (v: number) => String(v).replace('-', '−')
  const text = (v: Point) => v.map(num).join(', ')
  const sum: Point[] = []
  let [i, j] = [0, 0]

  /** `taken` says which sides were just used. */
  const show = (line: string, note: string, taken = '', end = false): Step => {
    const side = (s: string, k: number, at: number): Tone | undefined => (taken.includes(s) && k === at - 1 ? 'active' : k < at ? 'done' : k === at && !end ? 'candidate' : undefined)
    const shifted = q.map(([x, y]): Point => [x + SHIFT, y])
    const last = sum.length - 1
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'P di kiri, Q di kanan (digeser 10)',
          top: 10,
          points: [
            ...p.map((c, k) => ({ id: `p${k}`, x: c[0], y: c[1], text: `P${k + 1}`, tone: k === i % n && !end ? ('candidate' as const) : undefined })),
            ...shifted.map((c, k) => ({ id: `q${k}`, x: c[0], y: c[1], text: `Q${k + 1}`, tone: k === j % m && !end ? ('candidate' as const) : undefined })),
          ],
          lines: [...sides(p, (k) => side('P', k, i), 'p'), ...sides(shifted, (k) => side('Q', k, j), 'q')],
        },
        {
          kind: 'plane',
          label: 'P + Q',
          points: sum.map((c, k) => ({ id: `${k}`, x: c[0], y: c[1], text: String(k + 1), tone: end ? 'done' : k === last ? 'active' : 'candidate' })),
          lines: end ? sides(sum, () => 'done') : sum.slice(1).map((c, k) => ({ id: `side${k}`, from: sum[k], to: c, tone: k === last - 1 ? 'active' : 'candidate' })),
        },
      ],
    }
  }

  yield show('start', 'Mulai dari sudut paling kiri masing-masing. Sisi berikutnya di P dan Q digambar tebal.')
  while (i < n || j < m) {
    const [a, b] = [p[i % n], q[j % m]]
    sum.push([a[0] + b[0], a[1] + b[1]])
    const [u, v] = [vec(p, i), vec(q, j)]
    const turn = i === n ? -1 : j === m ? 1 : u[0] * v[1] - u[1] * v[0]
    const right = turn > 0 ? 'Sisi P' : turn < 0 ? 'Sisi Q' : 'Keduanya sekaligus'
    const step = show('corner', `P${(i % n) + 1} + Q${(j % m) + 1} = (${text(sum[sum.length - 1])}). Ini sudut ke-${sum.length} dari hasilnya.`)
    yield i < n && j < m
      ? {
          ...step,
          ask: ask(
            `Sisi P berikutnya (${text(u)}), sisi Q berikutnya (${text(v)}). Yang mana disambung dulu?`,
            right,
            ['Sisi P', 'Sisi Q', 'Keduanya sekaligus'],
            turn === 0 ? 'Arahnya sama, jadi keduanya menyatu menjadi satu sisi panjang.' : `Ambil yang arahnya lebih dulu saat berputar ke kiri. Cross product-nya ${num(turn)}: ${turn > 0 ? 'Q ada di kiri P, jadi P dulu' : 'Q ada di kanan P, jadi Q dulu'}.`,
          ),
        }
      : step
    const done = i === n ? 'Sisi P sudah habis, jadi ' : j === m ? 'Sisi Q sudah habis, jadi ' : ''
    if (turn >= 0) i++
    if (turn <= 0) j++
    yield show('step', `${done}${done ? 's' : 'S'}ambung dengan sisi ${turn > 0 ? 'P' : turn < 0 ? 'Q' : 'P dan Q sekaligus'}: (${text(turn > 0 ? u : turn < 0 ? v : [u[0] + v[0], u[1] + v[1]])}).`, turn > 0 ? 'P' : turn < 0 ? 'Q' : 'PQ')
  }
  yield show('end', `Semua sisi terpakai dan bentuknya tertutup: ${sum.length} sudut.`, '', true)
  return sum.length
}
