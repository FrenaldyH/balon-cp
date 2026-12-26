/** Kruskal: take edges from cheap to expensive, unless they close a cycle. */
import type { WeightedEdge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Undirected graph with nodes 1..n. Returns the total weight, or -1 if it is not connected. */
export function* kruskal(n: number, edges: WeightedEdge[]): Generator<Step, number> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const sorted = [...edges].sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1])
  /** Group of each node, named after its smallest member. */
  let group = new Map(ids.map((v) => [v, v]))
  const state = new Map<WeightedEdge, Tone>()
  let total = 0

  const show = (line: string, note: string, now?: WeightedEdge, order = sorted): Step => {
    const tone = (e: WeightedEdge): Tone | undefined => (e === now ? 'active' : state.get(e))
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: `Biru = terpilih. Angka di luar simpul = kelompoknya. Total sejauh ini ${total}`,
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), sub: String(group.get(v)), tone: now && (v === now[0] || v === now[1]) ? 'candidate' : undefined })),
          edges: edges.map((e) => ({ from: e[0], to: e[1], text: String(e[2]), tone: tone(e) })),
        },
        { kind: 'array', label: 'Sisi menurut bobot (di bawahnya: kedua ujung)', cells: order.map((e) => ({ id: `${e[0]}-${e[1]}`, text: e[2], sub: `${e[0]}-${e[1]}`, tone: tone(e) })) },
      ],
    }
  }

  yield show('sort', 'Urutkan sisi dari yang paling murah. Awalnya tiap simpul adalah kelompok sendiri.')
  for (const e of sorted) {
    const [u, v, w] = e
    const [a, b] = [group.get(u)!, group.get(v)!]
    yield {
      ...show('find', `Sisi ${u}-${v} berbobot ${w}. Periksa kelompok kedua ujungnya.`, e),
      ask: ask(
        `Sisi ${u}-${v} (bobot ${w}): dipakai atau dilewati?`,
        a === b ? 'Dilewati' : 'Dipakai',
        ['Dipakai', 'Dilewati'],
        a === b ? `${u} dan ${v} sudah sekelompok (${a}). Sisi ini hanya membentuk siklus.` : `${u} di kelompok ${a}, ${v} di kelompok ${b}. Ini cara termurah untuk menyambung keduanya.`,
      ),
    }
    if (a === b) {
      state.set(e, 'discard')
      yield show('skip', `Lewati: ${u} dan ${v} sudah terhubung lewat sisi yang lebih murah.`)
      continue
    }
    state.set(e, 'done')
    total += w
    group = new Map([...group].map(([x, g]) => [x, g === a || g === b ? Math.min(a, b) : g]))
    yield show('join', `Dipakai: kelompok ${a} dan ${b} bergabung. Total menjadi ${total}.`)
  }
  const whole = new Set(group.values()).size === 1
  yield show('end', whole ? `Semua simpul sekelompok dengan ${n - 1} sisi. Total terkecilnya ${total}.` : `Masih ada ${new Set(group.values()).size} kelompok terpisah, jadi tidak ada pohon yang menghubungkan semuanya.`)
  return whole ? total : -1
}
