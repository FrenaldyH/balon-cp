/** Dijkstra with a priority queue that keeps stale entries, exactly like the C++ code. */
import { ellipse } from '../../engine/layout.ts'
import { ask, shorten } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Edge = [from: number, to: number, weight: number]

/** Undirected graph with nodes 1..n, source 1. Returns distances, Infinity if unreachable. */
export function* dijkstra(n: number, edges: Edge[]): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj = new Map<number, [number, number][]>(ids.map((v) => [v, []]))
  for (const [a, b, w] of edges) {
    adj.get(a)!.push([b, w])
    adj.get(b)!.push([a, w])
  }
  const dist = new Map(ids.map((v) => [v, Infinity]))
  const from = new Map<number, number>()
  const done = new Set<number>()
  let pq: { d: number; v: number; id: number }[] = []
  let made = 0
  /** Adds an entry and keeps the list sorted, smallest first, like the order a heap would give. */
  const push = (d: number, v: number) => {
    pq = [...pq, { d, v, id: made++ }].sort((a, b) => a.d - b.d || a.v - b.v)
  }
  const text = (d: number) => (d === Infinity ? '∞' : String(d))

  const show = (line: string, note: string, now = -1, edge?: [number, number], pick?: number): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'graph',
        label: 'Graf: angka di luar simpul = jarak sementara dari simpul 1',
        nodes: ids.map((v) => ({
          id: v,
          ...pos.get(v)!,
          text: String(v),
          sub: text(dist.get(v)!),
          tone: (v === now || v === pick ? 'active' : done.has(v) ? 'done' : dist.get(v)! < Infinity ? 'candidate' : undefined) as Tone | undefined,
        })),
        edges: edges.map(([a, b, w]) => {
          const isNow = edge && ((a === edge[0] && b === edge[1]) || (a === edge[1] && b === edge[0]))
          const inTree = from.get(a) === b || from.get(b) === a
          return { from: a, to: b, text: String(w), tone: isNow ? 'active' : inTree ? 'done' : undefined }
        }),
      },
      {
        kind: 'array',
        label: 'Priority queue: simpul, dan jaraknya di bawah (kiri = terkecil)',
        slots: 6,
        cells: shorten(
          pq.map((e) => ({ id: e.id, text: e.v, sub: e.d, tone: e.d > dist.get(e.v)! ? 'discard' : 'candidate' })),
          6,
        ),
      },
    ],
  })

  dist.set(1, 0)
  push(0, 1)
  yield show('start', 'Jarak ke simpul 1 adalah 0, yang lain belum diketahui.')
  while (pq.length) {
    const { d, v: u } = pq[0]
    const live = [...new Set(pq.filter((e) => e.d === dist.get(e.v)).map((e) => e.v))]
    const stale = d > dist.get(u)!
    if (!stale && live.length > 1) {
      yield {
        ...show('pop', 'Ambil simpul dengan jarak sementara terkecil.'),
        ask: ask(
          'Simpul mana yang jaraknya sekarang sudah pasti?',
          `Simpul ${u}`,
          live.slice(1).map((v) => `Simpul ${v}`),
          `Simpul ${u}, dengan jarak ${d}. Jalur lain ke sana harus lewat simpul yang lebih jauh, dan bobot tidak pernah negatif.`,
        ),
      }
    }
    pq = pq.slice(1)
    if (stale) {
      yield show('stale', `Catatan lama: simpul ${u} dengan jarak ${d}, padahal sudah ada ${dist.get(u)}. Lewati.`, u)
      continue
    }
    yield show('pop', `Simpul ${u} diambil dengan jarak ${d}. Jarak ini sudah pasti.`, u)
    for (const [v, w] of adj.get(u)!) {
      if (done.has(v)) continue
      const old = dist.get(v)!
      if (d + w < old) {
        dist.set(v, d + w)
        from.set(v, u)
        push(d + w, v)
        yield show('relax', `Lewat ${u}: ${d} + ${w} = ${d + w}, lebih kecil dari ${text(old)}. Perbarui simpul ${v}.`, u, [u, v])
      } else {
        yield show('check', `Lewat ${u}: ${d} + ${w} = ${d + w}, tidak lebih kecil dari ${old}. Simpul ${v} tetap.`, u, [u, v])
      }
    }
    done.add(u)
  }
  yield show('end', 'Selesai. Sisi biru membentuk pohon lintasan terpendek dari simpul 1.')
  return ids.map((v) => dist.get(v)!)
}
