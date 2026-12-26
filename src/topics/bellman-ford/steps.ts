/** Bellman-Ford: goes through all edges, round after round, until nothing gets shorter. */
import type { WeightedEdge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Negative numbers with a real minus sign. */
const num = (v: number | undefined) => (v === undefined ? '∞' : String(v).replace('-', '−'))

/** Directed graph with nodes 1..n, start 1. Returns the distances (undefined = unreachable), or null after a negative cycle. */
export function* bellmanFord(n: number, edges: WeightedEdge[]): Generator<Step, (number | undefined)[] | null> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const d = new Map<number, number>([[1, 0]])
  const from = new Map<number, number>()

  /** `hot` is the edge being used, `cycle` the nodes of a negative cycle in order. */
  const show = (line: string, note: string, hot: number[] = [], cycle: number[] = []): Step => {
    const inCycle = (a: number, b: number) => cycle.some((v, i) => v === a && cycle[(i + 1) % cycle.length] === b)
    const tone = (v: number): Tone | undefined => (cycle.includes(v) || v === hot[1] ? 'active' : v === hot[0] ? 'candidate' : line === 'calm' && d.has(v) ? 'done' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          directed: true,
          label: 'Bobot boleh negatif. Biru = sisi yang menentukan jarak',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v) })),
          edges: edges.map(([a, b, w]) => ({ from: a, to: b, text: num(w), tone: (a === hot[0] && b === hot[1]) || inCycle(a, b) ? 'active' : from.get(b) === a ? 'done' : undefined })),
        },
        { kind: 'array', label: 'Jarak dari simpul 1', cells: ids.map((v) => ({ id: v, text: num(d.get(v)), sub: v, tone: tone(v) })) },
      ],
    }
  }
  /** The first edge in the list that makes something shorter now. */
  const useful = () => edges.find(([a, b, w]) => d.has(a) && d.get(a)! + w < (d.get(b) ?? Infinity))

  yield show('init', 'Jarak ke simpul 1 adalah 0, yang lain belum diketahui. Dijkstra tidak bisa dipakai kalau ada bobot negatif, karena jalan yang mahal di depan bisa menjadi murah di belakang.')
  for (let round = 1; round <= n; round++) {
    const next = useful()
    const text = `Babak ${round}: periksa semua sisi menurut urutan di daftar.`
    yield {
      ...show('round', round === n && next ? `Babak ${n}. Jalan tanpa putaran paling banyak ${n - 1} sisi, jadi seharusnya tidak ada yang berubah lagi.` : text),
      ask: next && question(next, d),
    }
    let last = 0
    for (const [u, v, w] of edges) {
      const old = d.get(v)
      if (!d.has(u) || d.get(u)! + w >= (old ?? Infinity)) continue
      d.set(v, d.get(u)! + w)
      from.set(v, u)
      last = v
      yield show('relax', `Lewat ${u}: ${num(d.get(u))} ${w < 0 ? '−' : '+'} ${Math.abs(w)} = ${num(d.get(v))}, lebih kecil dari ${num(old)}. Jarak ke ${v} diperbarui.`, [u, v])
    }
    if (!last) {
      yield show('calm', round === 1 ? 'Tidak ada sisi yang memperbaiki apa pun. Selesai.' : `Satu babak penuh tanpa perubahan. Babak berikutnya pasti sama, jadi berhenti.`)
      return ids.map((v) => d.get(v))
    }
    if (round < n) continue
    // As in the code: n steps back are enough to stand on the cycle.
    for (let i = 0; i < n; i++) last = from.get(last)!
    const cycle = [last]
    for (let v = from.get(last)!; v !== last; v = from.get(v)!) cycle.unshift(v)
    const total = cycle.map((v, i) => edges.find(([a, b]) => a === v && b === cycle[(i + 1) % cycle.length])![2]).reduce((a, b) => a + b, 0)
    yield show('cycle', `Masih ada yang mengecil di babak ${n}: ada siklus negatif. Tiap putaran ${[...cycle, cycle[0]].join(' → ')} mengurangi jarak sebesar ${-total}, jadi jarak terpendek tidak ada.`, [], cycle)
  }
  return null
}

/** Asks for the new distance at the end of an edge that is about to help. */
function question([u, v, w]: WeightedEdge, d: Map<number, number>) {
  const [a, old] = [d.get(u)!, d.get(v)]
  return ask(
    `Sisi ${u} → ${v} berbobot ${num(w)}. Jarak ke ${u} = ${num(a)}, jarak ke ${v} = ${num(old)}. Berapa jarak ke ${v} setelah sisi ini diperiksa?`,
    num(a + w),
    [num(old), num(a - w), num(w)],
    `${num(a)} ${w < 0 ? '−' : '+'} ${Math.abs(w)} = ${num(a + w)}, dan itu lebih kecil dari ${num(old)}.`,
  )
}
