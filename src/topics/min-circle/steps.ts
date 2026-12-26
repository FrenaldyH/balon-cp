/** Smallest enclosing circle, adding the points one by one. */
import type { Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export interface Circle {
  x: number
  y: number
  r: number
}

const gap = (o: Circle, p: Point) => Math.hypot(p[0] - o.x, p[1] - o.y) - o.r
const inside = (o: Circle, p: Point) => gap(o, p) <= 1e-9
/** Is p on the edge? */
export const onEdge = (o: Circle, p: Point) => Math.abs(gap(o, p)) <= 1e-9

export const throughTwo = (a: Point, b: Point): Circle => ({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 })
/** The three points must not be on one line. */
export function throughThree(a: Point, b: Point, c: Point): Circle {
  const [bx, by, cx, cy] = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]]
  const d = 2 * (bx * cy - by * cx)
  const [bb, cc] = [bx * bx + by * by, cx * cx + cy * cy]
  const [x, y] = [(cy * bb - by * cc) / d, (bx * cc - cx * bb) / d]
  return { x: a[0] + x, y: a[1] + y, r: Math.hypot(x, y) }
}

/** Takes the points in the given order. Returns the smallest circle around them. */
export function* minCircle(p: Point[]): Generator<Step, Circle> {
  let o: Circle = { x: p[0][0], y: p[0][1], r: 0 }
  /** `seen` points were handled already, `edge` must be on the circle, `out` is the point that was just tested. */
  const show = (line: string, note: string, seen: number, edge: number[] = [], out = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'plane',
        label: 'Titik diberi nomor menurut urutan masuk',
        points: p.map(([x, y], i) => ({ id: String(i), x, y, text: String(i + 1), tone: i === out ? 'active' : line === 'end' ? (onEdge(o, p[i]) ? 'done' : undefined) : edge.includes(i) ? 'candidate' : i >= seen ? 'discard' : undefined })),
        lines: [],
        circle: { ...o, tone: line === 'end' ? 'done' : 'candidate' },
      },
    ],
  })

  yield show('shuffle', 'Urutan titik diacak dulu. Lingkaran pertama hanya memuat titik 1. Yang bergaris putus belum masuk.', 1)
  for (let i = 1; i < p.length; i++) {
    const fits = inside(o, p[i])
    yield {
      ...show('check', `Tambah titik ${i + 1}. Apakah ia sudah ada di dalam lingkaran?`, i, [], i),
      ask: ask(`Titik ${i + 1} masuk. Apa yang terjadi dengan lingkaran?`, fits ? 'Tetap' : `Berubah, dan titik ${i + 1} pasti di tepinya`, ['Tetap', `Berubah, dan titik ${i + 1} pasti di tepinya`, `Berubah, tetapi titik ${i + 1} bisa di dalam`], fits ? 'Titiknya sudah tertutup, jadi lingkaran terkecil tidak berubah.' : `Jika titik ${i + 1} tidak di tepi lingkaran baru, lingkaran itu bisa dikecilkan sampai menjadi yang lama, padahal yang lama tidak memuatnya.`),
    }
    if (fits) {
      yield show('check', `Di dalam. Lingkaran tetap.`, i + 1)
      continue
    }
    o = { x: p[i][0], y: p[i][1], r: 0 }
    yield show('one', `Di luar. Titik ${i + 1} pasti ada di tepi. Mulai lagi dari lingkaran sebesar titik itu, lalu masukkan titik lama satu per satu.`, i + 1, [i])
    for (let j = 0; j < i; j++) {
      if (inside(o, p[j])) continue
      o = throughTwo(p[i], p[j])
      yield show('two', `Titik ${j + 1} di luar, jadi ia juga di tepi. Lingkaran terkecil lewat ${i + 1} dan ${j + 1}: keduanya menjadi ujung diameter.`, i + 1, [i, j])
      for (let k = 0; k < j; k++) {
        if (inside(o, p[k])) continue
        o = throughThree(p[i], p[j], p[k])
        yield show('three', `Titik ${k + 1} masih di luar. Lewat tiga titik ${i + 1}, ${j + 1}, dan ${k + 1} hanya ada satu lingkaran.`, i + 1, [i, j, k])
      }
    }
  }
  const edge = p.flatMap((q, i) => (onEdge(o, q) ? [i + 1] : []))
  yield show('end', `Jari-jarinya ${o.r.toFixed(2).replace('.', ',')}. Lingkaran ini ditahan oleh titik di tepinya: ${edge.join(', ')}.`, p.length)
  return o
}
