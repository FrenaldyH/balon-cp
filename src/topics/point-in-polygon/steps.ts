/** Ray casting: every side the ray crosses switches between outside and inside. */
import { cross, side, sides, touch, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Place = 'dalam' | 'tepi' | 'luar'

/** Returns for each point whether it is inside, on a side, or outside. */
export function* locate(p: Point[], queries: Point[]): Generator<Step, Place[]> {
  const n = p.length
  const found: Place[] = []
  const names: Tone[] = ['done', 'candidate', 'discard']
  const toneOf = (place: Place) => names[['dalam', 'tepi', 'luar'].indexOf(place)]

  const show = (line: string, note: string, now = -1, crossed: number[] = [], looked = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'plane',
        label: 'Sinar dari titik, lurus ke kanan',
        points: [
          ...p.map((q, i) => ({ id: `${i}`, x: q[0], y: q[1], text: String(i + 1) })),
          ...queries.map((q, i) => ({ id: `q${i}`, x: q[0], y: q[1], text: 'PQR'[i], tone: i === now ? ('active' as const) : i in found ? toneOf(found[i]) : undefined })),
        ],
        lines: [
          ...sides(p, (i) => (i === looked ? 'active' : crossed.includes(i) ? 'done' : undefined)),
          ...(now >= 0 ? [{ id: 'ray', from: queries[now], to: [20, queries[now][1]] as [number, number], tone: 'candidate' as const }] : []),
        ],
      },
      { kind: 'array', label: 'Sisi yang dipotong sinar', slots: n, cells: crossed.map((i) => ({ id: i, text: `${i + 1}-${((i + 1) % n) + 1}`, tone: 'done' })) },
    ],
  })

  for (const [k, q] of queries.entries()) {
    const name = 'PQR'[k]
    const crossed: number[] = []
    yield show('start', `Titik ${name}. Tarik sinar ke kanan sampai jauh di luar, dan hitung sisi yang dipotong.`, k)
    let onEdge = false
    for (let i = 0; i < n; i++) {
      let [a, b] = [p[i], p[(i + 1) % n]]
      const label = `Sisi ${i + 1}-${((i + 1) % n) + 1}`
      if (touch(a, b, q, q)) {
        found[k] = 'tepi'
        onEdge = true
        yield show('edge', `${name} tepat ada di sisi ${i + 1}-${((i + 1) % n) + 1}, jadi jawabannya di tepi.`, k, [...crossed], i)
        break
      }
      if (a[1] > b[1]) [a, b] = [b, a]
      const level = a[1] <= q[1] && q[1] < b[1]
      if (!level) {
        const why = q[1] === b[1] && a[1] !== b[1] ? 'sinar hanya menyentuh ujung atasnya, yang tidak dihitung' : 'seluruhnya di atas atau di bawah sinar'
        yield show('level', `${label}: ${a[1] === b[1] && a[1] === q[1] ? 'mendatar, sejajar dengan sinar' : why}. Lewati.`, k, [...crossed], i)
        continue
      }
      const hit = side(a, b, q) > 0
      yield {
        ...show('level', `${label} melewati ketinggian ${name}. Apakah letaknya di kanan ${name}?`, k, [...crossed], i),
        ask: ask(
          `Apakah sinar dari ${name} memotong sisi ${i + 1}-${((i + 1) % n) + 1}?`,
          hit ? 'Ya' : 'Tidak, sisinya di kiri',
          ['Ya', 'Tidak, sisinya di kiri'],
          `Dari ujung bawah ke ujung atas, cross product-nya ${String(cross(a, b, q)).replace('-', '−')}: ${name} ada di ${hit ? 'kiri sisi itu, jadi sinar ke kanan mengenainya' : 'kanan sisi itu, jadi sinar ke kanan menjauh darinya'}.`,
        ),
      }
      if (hit) crossed.push(i)
      yield show('flip', hit ? `Terpotong. Sudah ${crossed.length} kali, jadi sementara ${crossed.length % 2 ? 'di dalam' : 'di luar'}.` : 'Tidak terpotong. Keadaannya tetap.', k, [...crossed], i)
    }
    if (onEdge) continue
    found[k] = crossed.length % 2 ? 'dalam' : 'luar'
    yield show('end', `${name} memotong ${crossed.length} sisi: ${crossed.length % 2 ? 'ganjil, jadi di dalam' : 'genap, jadi di luar'}.`, -1, crossed)
  }
  return found
}
