/** Dinic's maximum flow: levels, then paths that go exactly one level deeper each time. */
import { drawFlow, Net, route } from '../../engine/flow.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Edge = [from: number, to: number, capacity: number]

/** Directed graph with nodes 1..n, source 1, sink n. Returns the value of the maximum flow. */
export function* maxFlow(n: number, edges: Edge[]): Generator<Step, number> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const net = new Net(n)
  for (const [a, b, c] of edges) net.add(a, b, c)
  const { to, cap, g } = net
  let level = new Map<number, number>()
  let flow = 0

  const show = (line: string, note: string, path: number[] = [], nodeTone?: (v: number) => Tone | undefined, cut?: Set<number>): Step => ({
    line,
    note,
    panels: [
      drawFlow(`Tiap sisi = aliran/kapasitas. Angka di luar simpul = tingkat. Total aliran ${flow}`, n, edges, net, (k, used) => `${used}/${edges[k][2]}`, {
        path,
        nodeTone,
        sub: (v) => level.get(v)?.toString(),
        edgeTone: cut && ((k) => (cut.has(edges[k][0]) && !cut.has(edges[k][1]) ? 'done' : undefined)),
      }),
    ],
  })

  yield show('phase', 'Kirim air sebanyak mungkin dari s ke t tanpa melebihi kapasitas pipa.')
  while (true) {
    level = new Map([[1, 0]])
    const q = [1]
    for (const u of q)
      for (const i of g[u])
        if (cap[i] > 0 && !level.has(to[i])) {
          level.set(to[i], level.get(u)! + 1)
          q.push(to[i])
        }
    if (!level.has(n)) break
    yield show(
      'level',
      `BFS memberi tingkat. Jalur terpendek ke t sekarang ${level.get(n)} sisi; hanya sisi yang naik satu tingkat yang dipakai.`,
      [],
      (v) => (level.has(v) ? 'candidate' : 'discard'),
    )

    const it = new Map(ids.map((v) => [v, 0]))
    /** Finds one path, skipping edges that are used up, like it[] in the code. */
    const find = (u: number): number[] | null => {
      if (u === n) return []
      const list = g[u]
      for (; it.get(u)! < list.length; it.set(u, it.get(u)! + 1)) {
        const i = list[it.get(u)!]
        if (cap[i] <= 0 || level.get(to[i]) !== level.get(u)! + 1) continue
        const rest = find(to[i])
        if (rest) return [i, ...rest]
      }
      return null
    }
    for (let path = find(1); path; path = find(1)) {
      const room = path.map((i) => cap[i])
      const got = Math.min(...room)
      const back = path.filter((i) => i % 2 === 1)
      yield {
        ...show('find', `Jalur ${route(net, path, n)}. Sisa kapasitas di sepanjang jalur: ${room.join(', ')}.`, path),
        ask: ask(
          `Sisa kapasitas di jalur ini ${room.join(', ')}. Berapa yang bisa dikirim?`,
          got,
          [Math.max(...room), room.reduce((a, b) => a + b, 0), got + 1],
          `Dibatasi pipa tersempit: ${got}.`,
        ),
      }
      flow += net.push(path)
      yield show(
        'push',
        back.length
          ? `Kirim ${got}. Sisi ${back.map((i) => `${to[i]} → ${to[i ^ 1]}`).join(', ')} dilewati terbalik: aliran lamanya dibatalkan ${got} dan dialihkan.`
          : `Kirim ${got}. Total aliran menjadi ${flow}.`,
        path,
      )
    }
    yield show('blocked', 'Tidak ada lagi jalur di susunan tingkat ini. Hitung tingkat dari awal.')
  }
  const side = new Set(level.keys())
  level = new Map()
  yield show(
    'end',
    `t tidak terjangkau lagi. Aliran maksimum ${flow}, sama dengan jumlah kapasitas sisi biru: itulah potongan minimum.`,
    [],
    (v) => (side.has(v) ? 'done' : undefined),
    side,
  )
  return flow
}
