/** Kosaraju: one search for the finishing order, then one on the reversed graph for the components. */
import type { Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Directed graph with nodes 1..n. Returns the component of each node, numbered from 1 in topological order. */
export function* scc(n: number, edges: Edge[]): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const to = (u: number) => edges.filter(([a]) => a === u).map(([, b]) => b).sort((a, b) => a - b)
  const back = (u: number) => edges.filter(([, b]) => b === u).map(([a]) => a).sort((a, b) => a - b)
  const seen = new Set<number>()
  const stack: number[] = []
  const order: number[] = []
  const comp = new Map<number, number>()
  let turned = false

  const show = (line: string, note: string, at: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (at.includes(v) ? 'active' : comp.has(v) ? 'done' : stack.includes(v) ? 'candidate' : !turned && order.includes(v) ? 'discard' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          directed: true,
          label: turned ? 'Semua panah dibalik. Angka kecil = kelompok' : 'Garis putus = sudah selesai',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v), sub: comp.get(v)?.toString() })),
          edges: edges.map(([a, b]) => ({ from: turned ? b : a, to: turned ? a : b, tone: comp.has(a) && comp.get(a) === comp.get(b) ? (at.includes(a) ? 'active' : 'done') : undefined })),
        },
        { kind: 'array', label: 'Urutan selesai', slots: n, cells: order.map((v) => ({ id: v, text: v, tone: tone(v) })) },
      ],
    }
  }

  /** First search. A node is written down when everything behind it is finished. */
  function* first(u: number): Generator<Step> {
    seen.add(u)
    stack.push(u)
    const fresh = to(u).filter((v) => !seen.has(v))
    yield show('enter', fresh.length ? `Masuk ke ${u}. Dari sini masih bisa ke ${fresh.join(' atau ')}.` : `Masuk ke ${u}. Tidak ada tujuan baru dari sini.`, [u])
    for (const v of to(u)) if (!seen.has(v)) yield* first(v)
    stack.pop()
    order.push(u)
    yield show('finish', `Semua yang terjangkau dari ${u} sudah selesai. Catat ${u}.`, [u])
  }
  for (const u of ids) if (!seen.has(u)) yield* first(u)

  turned = true
  yield show('turn', 'Sekarang balik semua panah, lalu baca catatan tadi dari kanan ke kiri.')
  let count = 0
  for (const u of [...order].reverse()) {
    if (comp.has(u)) continue
    count++
    // Nodes that reach u in the original graph and are not taken yet.
    const group = [u]
    for (const v of group) for (const w of back(v)) if (!comp.has(w) && !group.includes(w)) group.push(w)
    const rest = ids.filter((v) => !comp.has(v))
    const text = (list: number[]) => [...list].sort((a, b) => a - b).join(', ')
    yield {
      ...show('take', `${u} adalah yang paling kanan dan belum punya kelompok. Siapa saja yang terjangkau dari ${u} lewat panah terbalik?`, [u]),
      ask: ask(
        `Lewat panah yang sudah dibalik, siapa saja yang masuk kelompok ${count} bersama ${u}?`,
        text(group),
        [text([u]), text(rest), text([u, ...to(u).filter((v) => !comp.has(v))])],
        group.length > 1 ? `Dari ${u} panah terbalik mencapai ${text(group.slice(1))}. Yang sudah punya kelompok tidak dihitung.` : `Tidak ada panah terbalik dari ${u} ke simpul yang masih bebas, jadi ${u} sendirian.`,
      ),
    }
    for (const v of group) comp.set(v, count)
    yield show('collect', group.length > 1 ? `Kelompok ${count}: ${text(group)}. Semuanya bisa saling mencapai.` : `Kelompok ${count} hanya berisi ${u}.`, group)
  }
  yield show('end', `Ada ${count} kelompok. Kalau tiap kelompok dianggap satu simpul, tidak ada siklus lagi, dan nomornya sudah berupa urutan topologis.`)
  return ids.map((v) => comp.get(v)!)
}
