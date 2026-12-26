/** Depth first search from node 1, with the recursion stack made visible. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the nodes in the order they were first visited. */
export function* dfs(n: number, edges: Edge[]): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj = neighbours(n, edges)
  const order: number[] = []
  const stack: number[] = []
  const parent = new Map<number, number>()

  /** `at` is the node being handled, `other` a neighbour that is only looked at. */
  const show = (line: string, note: string, at: number, other = 0): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'graph',
        label: 'Angka kecil = urutan kunjungan',
        nodes: ids.map((v) => {
          const tone: Tone | undefined = v === at ? 'active' : stack.includes(v) ? 'candidate' : order.includes(v) ? 'done' : undefined
          return { id: v, ...pos.get(v)!, text: String(v), tone, sub: order.includes(v) ? String(order.indexOf(v) + 1) : undefined }
        }),
        edges: edges.map(([from, to]) => {
          const tree = parent.get(from) === to || parent.get(to) === from
          return { from, to, tone: [from, to].includes(at) && [from, to].includes(other) ? 'active' : tree ? 'done' : undefined }
        }),
      },
      {
        kind: 'array',
        label: 'Tumpukan rekursi (kanan = paling dalam)',
        slots: Math.min(n, 7),
        cells: stack.map((v) => ({ id: v, text: v, tone: v === at ? 'active' : 'candidate' })),
      },
    ],
  })

  /** Asks where the search goes after node u. Nodes waiting elsewhere are the tempting wrong answers. */
  const question = (u: number) => {
    const fresh = (v: number) => !order.includes(v)
    const go = adj[u].find(fresh)
    const up = parent.get(u)
    const back = up === undefined ? 'Selesai' : `Kembali ke ${up}`
    return ask(
      `Sekarang di ${u}. Ke mana berikutnya?`,
      go === undefined ? back : `Masuk ke ${go}`,
      [...[...stack].reverse().flatMap((v) => adj[v].filter(fresh)).map((v) => `Masuk ke ${v}`), back],
      go === undefined ? `Semua tetangga ${u} sudah dikunjungi, jadi mundur satu langkah.` : `DFS selalu maju selama masih ada tetangga yang belum dikunjungi, dan memilih nomor terkecil: ${go}.`,
    )
  }

  function* visit(u: number): Generator<Step> {
    order.push(u)
    stack.push(u)
    const up = parent.get(u)
    yield { ...show('enter', up === undefined ? `Mulai di ${u}. Tandai sudah dikunjungi.` : `Dari ${up}, masuk ke ${u}. Tandai sudah dikunjungi.`, u, up), ask: question(u) }
    for (const v of adj[u]) {
      if (order.includes(v)) {
        // The way we came from is skipped as well, but showing it every time would be noise.
        if (v !== up && stack.includes(v)) yield show('skip', `Tetangga ${v} sudah pernah dikunjungi. Lewati, supaya tidak berputar-putar.`, u, v)
        continue
      }
      parent.set(v, u)
      yield* visit(v)
      if (adj[u].some((w) => !order.includes(w))) yield { ...show('back', `Kembali di ${u}. Masih ada tetangga yang belum dikunjungi.`, u), ask: question(u) }
    }
    if (up !== undefined) yield show('back', `Semua tetangga ${u} sudah diperiksa. Mundur ke ${up}.`, u)
    stack.pop()
  }

  yield* visit(1)
  const missed = ids.filter((v) => !order.includes(v))
  yield show(
    'back',
    missed.length ? `Selesai. Simpul ${missed.join(', ')} tidak tercapai: tidak ada jalan ke sana dari 1.` : `Selesai. Semua ${n} simpul tercapai, masing-masing dimasuki sekali.`,
    0,
  )
  return order
}
