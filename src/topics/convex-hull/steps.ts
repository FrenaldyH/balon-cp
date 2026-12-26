/** Convex hull with Andrew's monotone chain. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Point = [x: number, y: number]

const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

/** Returns the corners counter-clockwise from the leftmost point. */
export function* convexHull(input: Point[]): Generator<Step, Point[]> {
  const key = (q: Point) => `${q[0]},${q[1]}`
  let p = [...new Map(input.map((q) => [key(q), q])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const order = new Map(p.map((q, i) => [key(q), i + 1]))
  const name = (q: Point) => order.get(key(q))
  const hull: Point[] = []

  const show = (line: string, note: string, now?: Point, popped?: Point, end = false): Step => {
    const inHull = new Set(hull.map(key))
    const tone = (q: Point): Tone | undefined =>
      now && key(q) === key(now) ? 'active' : popped && key(q) === key(popped) ? 'discard' : inHull.has(key(q)) ? (end ? 'done' : 'candidate') : undefined
    const chain = end ? [...hull, hull[0]] : now && !popped && hull[hull.length - 1] !== now ? [...hull, now] : hull
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Titik diberi nomor menurut urutan x',
          points: p.map((q) => ({ id: key(q), x: q[0], y: q[1], text: String(name(q)), tone: tone(q) })),
          lines: chain.slice(1).map((q, i) => ({
            id: `${i}`,
            from: chain[i],
            to: q,
            tone: end ? 'done' : now && q === now ? 'active' : popped && q === popped ? 'discard' : 'candidate',
          })),
        },
      ],
    }
  }

  yield show('sort', 'Urutkan titik dari kiri ke kanan. Selubungnya dibuat dalam dua bagian: bawah, lalu atas.')
  if (p.length <= 2) {
    hull.push(...p)
    yield show('end', 'Kurang dari tiga titik berbeda: semuanya menjadi jawaban.', undefined, undefined, true)
    return hull
  }
  for (const half of ['bawah', 'atas']) {
    const start = hull.length
    yield show('half', half === 'bawah' ? 'Bagian bawah: berjalan ke kanan, dan hanya boleh berbelok ke kiri.' : 'Bagian atas: berjalan balik ke kiri, dengan aturan yang sama.')
    for (const q of p) {
      while (hull.length >= start + 2) {
        const [o, a] = [hull[hull.length - 2], hull[hull.length - 1]]
        const c = cross(o, a, q)
        const left = c > 0
        yield {
          ...show('pop', `Dari ${name(o)} ke ${name(a)}, lalu ke ${name(q)}: periksa arah beloknya.`, q),
          ask: ask(
            `Jalur ${name(o)} → ${name(a)} → ${name(q)}. Titik ${name(a)} dipertahankan?`,
            left ? 'Ya, beloknya ke kiri' : c === 0 ? 'Tidak, ketiganya segaris' : 'Tidak, beloknya ke kanan',
            ['Ya, beloknya ke kiri', 'Tidak, beloknya ke kanan', 'Tidak, ketiganya segaris'],
            left
              ? `Cross product ${c} > 0: belok kiri, bentuknya masih cembung.`
              : `Cross product ${c} ≤ 0: garis ${name(o)} → ${name(q)} sudah melewati bagian luar titik ${name(a)}, jadi ia bukan sudut.`,
          ),
        }
        if (left) break
        yield show('pop', `Cross product ${c} ≤ 0: titik ${name(a)} bukan sudut selubung. Buang.`, q, a)
        hull.pop()
      }
      hull.push(q)
      yield show('push', `Titik ${name(q)} masuk ke rantai ${half}.`, q)
    }
    hull.pop()
    yield show('join', half === 'bawah' ? 'Titik terakhir akan menjadi awal bagian atas, jadi dilepas dulu supaya tidak dobel.' : 'Titik terakhir sama dengan titik pertama. Lepas.')
    p = [...p].reverse()
  }
  yield show('end', `Selesai: ${hull.length} titik sudut membungkus semua titik.`, undefined, undefined, true)
  return hull
}
