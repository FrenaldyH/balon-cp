/** Dinic's maximum flow: levels, then paths that go exactly one level deeper each time. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Edge = [from: number, to: number, capacity: number]

/** Directed graph with nodes 1..n, source 1, sink n. Returns the value of the maximum flow. */
export function* maxFlow(n: number, edges: Edge[]): Generator<Step, number> {
  // Source at the far left and sink at the far right: odd nodes along the top, even ones below.
  const inner = Array.from({ length: n - 2 }, (_, i) => i + 2)
  const top = inner.filter((v) => v % 2 === 0)
  const bottom = inner.filter((v) => v % 2 === 1)
  const pos = new Map([
    [1, { x: 50, y: 170 }],
    [n, { x: 530, y: 170 }],
    ...top.map((v, i) => [v, arc(i, top.length, -1)] as const),
    ...bottom.map((v, i) => [v, arc(i, bottom.length, 1)] as const),
  ])
  const ids = [...pos.keys()].sort((a, b) => a - b)

  const cap = edges.flatMap(([, , c]) => [c, 0])
  const to = edges.flatMap(([a, b]) => [b, a])
  const g = new Map<number, number[]>(ids.map((v) => [v, []]))
  edges.forEach(([a, b], i) => {
    g.get(a)!.push(2 * i)
    g.get(b)!.push(2 * i + 1)
  })
  let level = new Map<number, number>()
  let flow = 0

  const show = (line: string, note: string, path: number[] = [], nodeTone?: (v: number) => Tone | undefined, cut?: Set<number>): Step => {
    const onPath = new Set(path.flatMap((i) => [to[i], to[i ^ 1]]))
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          directed: true,
          label: `Tiap sisi = aliran/kapasitas. Angka di luar simpul = tingkat. Total aliran ${flow}`,
          nodes: ids.map((v) => ({
            id: v,
            ...pos.get(v)!,
            text: v === 1 ? 's' : v === n ? 't' : String(v),
            sub: level.has(v) ? String(level.get(v)) : undefined,
            tone: nodeTone ? nodeTone(v) : onPath.has(v) ? 'active' : undefined,
          })),
          edges: edges.map(([a, b, c], i) => {
            const used = c - cap[2 * i]
            const back = path.includes(2 * i + 1)
            return {
              // An edge used backwards is drawn backwards while it is on the path.
              from: back ? b : a,
              to: back ? a : b,
              text: `${used}/${c}`,
              tone: cut
                ? cut.has(a) && !cut.has(b)
                  ? 'done'
                  : undefined
                : back || path.includes(2 * i)
                  ? 'active'
                  : used === c
                    ? 'discard'
                    : undefined,
            }
          }),
        },
      ],
    }
  }

  yield show('phase', 'Kirim air sebanyak mungkin dari s ke t tanpa melebihi kapasitas pipa.')
  while (true) {
    level = new Map([[1, 0]])
    const q = [1]
    for (const u of q)
      for (const i of g.get(u)!)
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
      const list = g.get(u)!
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
      const route = ['s', ...path.map((i) => (to[i] === n ? 't' : to[i]))].join(' → ')
      const back = path.filter((i) => i % 2 === 1)
      yield {
        ...show('find', `Jalur ${route}. Sisa kapasitas di sepanjang jalur: ${room.join(', ')}.`, path),
        ask: ask(
          `Sisa kapasitas di jalur ini ${room.join(', ')}. Berapa yang bisa dikirim?`,
          got,
          [Math.max(...room), room.reduce((a, b) => a + b, 0), got + 1],
          `Dibatasi pipa tersempit: ${got}.`,
        ),
      }
      for (const i of path) {
        cap[i] -= got
        cap[i ^ 1] += got
      }
      flow += got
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

/** Position number i of `count` on the upper (dir -1) or lower (dir 1) half of an ellipse. */
function arc(i: number, count: number, dir: -1 | 1) {
  const angle = Math.PI * (1 - (i + 1) / (count + 1))
  return { x: Math.round(290 + 240 * Math.cos(angle)), y: Math.round(170 + dir * 128 * Math.sin(angle)) }
}
