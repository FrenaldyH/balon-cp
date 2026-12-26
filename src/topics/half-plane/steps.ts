/** Half-plane intersection: sort by angle, keep the useful lines in a deque. */
import type { Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const EPS = 1e-9
const SIZE = 20

interface Half {
  name: string
  a: Point
  d: Point
  angle: number
}
const half = (name: string, a: Point, b: Point): Half => ({ name, a, d: [b[0] - a[0], b[1] - a[1]], angle: Math.atan2(b[1] - a[1], b[0] - a[0]) })
const cross = (u: Point, v: Point) => u[0] * v[1] - u[1] * v[0]
const out = (h: Half, q: Point) => cross(h.d, [q[0] - h.a[0], q[1] - h.a[1]]) <= EPS
const meet = (g: Half, h: Half): Point => {
  const t = cross([h.a[0] - g.a[0], h.a[1] - g.a[1]], h.d) / cross(g.d, h.d)
  return [g.a[0] + g.d[0] * t, g.a[1] + g.d[1] * t]
}

/** The part of a line that lies inside the drawing. Every line here has two points inside it. */
function visible(h: Half): [Point, Point] {
  let [from, to] = [-Infinity, Infinity]
  for (const k of [0, 1]) {
    if (h.d[k] === 0) continue
    const ends = [(0 - h.a[k]) / h.d[k], (SIZE - h.a[k]) / h.d[k]].sort((x, y) => x - y)
    from = Math.max(from, ends[0])
    to = Math.min(to, ends[1])
  }
  const at = (t: number): Point => [h.a[0] + h.d[0] * t, h.a[1] + h.d[1] * t]
  return [at(from), at(to)]
}

/** Keeps the left side of each line a -> b inside the box 0..20. Returns the number of corners, 0 when empty. */
export function* commonArea(lines: [Point, Point][]): Generator<Step, number> {
  const box: Point[] = [[0, 0], [SIZE, 0], [SIZE, SIZE], [0, SIZE]]
  const all = [
    ...lines.map(([a, b], i) => half(String(i + 1), a, b)),
    ...['bawah', 'kanan', 'atas', 'kiri'].map((name, i) => half(name, box[i], box[(i + 1) % 4])),
  ]
  const order = [...all].sort((x, y) => x.angle - y.angle)
  const deque: Half[] = []
  const dropped = new Set<Half>()

  /** `end` holds the final corners. */
  const show = (line: string, note: string, now?: Half, looked?: Point, end?: Point[]): Step => {
    const tone = (h: Half): Tone | undefined => (h === now ? 'active' : dropped.has(h) ? 'discard' : deque.includes(h) ? (end ? 'done' : 'candidate') : undefined)
    const corners = end ?? deque.slice(1).map((h, i) => meet(deque[i], h))
    const inside = (q: Point) => q.every((v) => v > -EPS && v < SIZE + EPS)
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Garis pendek menunjuk ke sisi yang disimpan',
          points: [
            ...corners.filter(inside).map((q, i) => ({ id: `c${i}`, x: q[0], y: q[1], tone: looked && q[0] === looked[0] && q[1] === looked[1] ? ('active' as const) : end ? ('done' as const) : ('candidate' as const) })),
          ],
          lines: all.flatMap((h) => {
            const [from, to] = visible(h)
            const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
            const length = Math.hypot(h.d[0], h.d[1])
            const inward: Point = [middle[0] - h.d[1] / length, middle[1] + h.d[0] / length]
            return [
              { id: h.name, from, to, tone: tone(h) },
              { id: `${h.name}-side`, from: middle, to: inward, tone: tone(h) },
            ]
          }),
        },
        { kind: 'array', label: 'Deque, menurut arah garis', slots: all.length, cells: deque.map((h) => ({ id: h.name, text: h.name, tone: tone(h) })) },
      ],
    }
  }
  /** Asks whether a corner survives the new line, then drops line `h` if it does not. */
  function* check(line: string, now: Half, first: Half, second: Half, h: Half): Generator<Step, boolean> {
    const corner = meet(first, second)
    const bad = out(now, corner)
    const names = `${first.name} dan ${second.name}`
    yield {
      ...show(line, `Garis ${now.name}. Periksa pojok pertemuan ${names}: masih di sisi yang disimpan?`, now, corner),
      ask: ask(
        `Pojok ${names} dilihat dari garis ${now.name}. Apa yang terjadi?`,
        bad ? `Di luar: buang ${h.name}` : 'Di dalam: biarkan',
        [`Di luar: buang ${h.name}`, 'Di dalam: biarkan', `Di luar: buang ${h === first ? second.name : first.name}`],
        bad ? `Pojok itu terpotong habis, jadi garis ${h.name} tidak lagi menjadi tepi daerahnya.` : 'Pojoknya selamat, jadi semua garis yang membentuknya masih dibutuhkan.',
      ),
    }
    if (bad) dropped.add(h)
    return bad
  }

  yield show('sort', 'Tambahkan empat sisi kotak supaya daerahnya terbatas, lalu urutkan semua garis menurut arahnya.')
  for (const now of order) {
    while (deque.length > 1) {
      const [a, b] = [deque[deque.length - 2], deque[deque.length - 1]]
      if (!(yield* check('back', now, a, b, b))) break
      deque.pop()
      yield show('back', `Buang ${b.name} dari belakang.`, now)
    }
    while (deque.length > 1) {
      const [a, b] = [deque[0], deque[1]]
      if (!out(now, meet(a, b))) break
      yield* check('front', now, a, b, a)
      deque.shift()
      yield show('front', `Buang ${a.name} dari depan.`, now)
    }
    const last = deque[deque.length - 1]
    if (last && Math.abs(cross(last.d, now.d)) < EPS) {
      if (last.d[0] * now.d[0] + last.d[1] * now.d[1] < 0) {
        yield show('opposite', `${now.name} dan ${last.name} sejajar dan saling membelakangi. Tidak ada daerah yang memenuhi keduanya.`, now)
        return 0
      }
      if (!out(now, last.a)) {
        dropped.add(now)
        yield show('parallel', `${now.name} searah dengan ${last.name}, yang lebih ketat. Lewati.`)
        continue
      }
      dropped.add(last)
      deque.pop()
      yield show('parallel', `${now.name} searah dengan ${last.name} dan lebih ketat. Ganti.`, now)
    }
    deque.push(now)
    yield show('push', `Garis ${now.name} masuk ke deque.`, now)
  }

  while (deque.length > 2 && out(deque[0], meet(deque[deque.length - 2], deque[deque.length - 1]))) {
    const h = deque.pop()!
    dropped.add(h)
    yield show('close', `Ujung bertemu pangkal: pojok terakhir ada di luar garis ${deque[0].name}. Buang ${h.name}.`)
  }
  while (deque.length > 2 && out(deque[deque.length - 1], meet(deque[0], deque[1]))) {
    const h = deque.shift()!
    dropped.add(h)
    yield show('close', `Ujung bertemu pangkal: pojok pertama ada di luar garis ${deque[deque.length - 1].name}. Buang ${h.name}.`)
  }
  if (deque.length < 3) {
    yield show('empty', 'Tersisa kurang dari tiga garis, jadi daerahnya kosong.')
    return 0
  }
  const corners = deque.map((h, i) => meet(h, deque[(i + 1) % deque.length]))
  yield show('end', `Daerah yang memenuhi semuanya punya ${corners.length} pojok.`, undefined, undefined, corners)
  return corners.length
}
