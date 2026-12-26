/** Bridges and articulation points with visiting times and low links. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Undirected graph with nodes 1..n. Returns the bridges and the articulation points. */
export function* lowLink(n: number, edges: Edge[]): Generator<Step, { bridges: Edge[]; cuts: number[] }> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj = neighbours(n, edges)
  const tin = new Map<number, number>()
  const low = new Map<number, number>()
  const parent = new Map<number, number>()
  const stack: number[] = []
  const bridges: Edge[] = []
  const cuts = new Set<number>()

  /** `at` is the node being handled, `other` the end of the edge being looked at. */
  const show = (line: string, note: string, at = 0, other = 0): Step => {
    const over = line === 'end'
    const tone = (v: number): Tone | undefined => (v === at ? 'active' : over ? (cuts.has(v) ? 'active' : undefined) : stack.includes(v) ? 'candidate' : tin.has(v) ? 'done' : undefined)
    const same = (a: number, b: number, [x, y]: Edge) => (a === x && b === y) || (a === y && b === x)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: over ? 'Oranye = jembatan dan titik rawan' : 'Angka kecil = waktu masuk / low',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v), sub: tin.has(v) ? `${tin.get(v)}/${low.get(v)}` : undefined })),
          edges: edges.map((e) => {
            const bridge = bridges.some((b) => same(b[0], b[1], e))
            const tree = parent.get(e[0]) === e[1] || parent.get(e[1]) === e[0]
            return { from: e[0], to: e[1], tone: bridge ? (over ? 'active' : 'discard') : over ? undefined : other && same(at, other, e) ? 'active' : tree ? 'done' : undefined }
          }),
        },
        { kind: 'array', label: 'Titik rawan yang sudah ditemukan', slots: n, cells: [...cuts].map((v) => ({ id: v, text: v, tone: 'active' })) },
      ],
    }
  }

  function* visit(u: number): Generator<Step> {
    const up = parent.get(u)
    tin.set(u, tin.size + 1)
    low.set(u, tin.get(u)!)
    stack.push(u)
    yield show('enter', up === undefined ? `Mulai di ${u}. Waktu masuk dan low-nya ${tin.get(u)}.` : `Masuk ke ${u}, waktu ${tin.get(u)}. Untuk sementara low = waktu masuknya sendiri.`, u, up)
    let children = 0
    for (const v of adj[u]) {
      if (v === up) continue
      if (tin.has(v)) {
        // Seen from the lower end only. From above this edge says nothing new.
        if (tin.get(v)! > tin.get(u)!) continue
        const old = low.get(u)!
        const now = Math.min(old, tin.get(v)!)
        low.set(u, now)
        yield show('back', `Sisi ${u}-${v} kembali ke atas: ${v} dimasuki pada waktu ${tin.get(v)}. ${now < old ? `Low ${u} turun menjadi ${now}.` : `Low ${u} tetap ${now}.`}`, u, v)
        continue
      }
      children++
      parent.set(v, u)
      yield* visit(v)
      const [mine, below] = [tin.get(u)!, low.get(v)!]
      const step = show('up', `Kembali ke ${u} dari ${v}. Bandingkan low ${v} = ${below} dengan waktu masuk ${u} = ${mine}.`, u, v)
      yield {
        ...step,
        ask: ask(
          `Low ${v} = ${below}, waktu masuk ${u} = ${mine}. Apakah sisi ${u}-${v} jembatan?`,
          below > mine ? 'Ya, jembatan' : 'Bukan jembatan',
          ['Ya, jembatan', 'Bukan jembatan'],
          below > mine ? `Dari ${v} ke bawah tidak ada jalan lain ke ${u} atau ke atasnya. Tanpa sisi ini, graf putus.` : `Dari ${v} ke bawah ada jalan lain yang mencapai waktu ${below}, jadi sisi ini boleh hilang.`,
        ),
      }
      low.set(u, Math.min(low.get(u)!, below))
      const splits = up !== undefined && below >= mine
      const fresh = splits && !cuts.has(u)
      if (below > mine) bridges.push([u, v])
      if (splits) cuts.add(u)
      const verdict = below > mine ? `${below} > ${mine}: sisi ${u}-${v} jembatan (garis putus).` : `${below} ≤ ${mine}: sisi ${u}-${v} bukan jembatan.`
      yield show('up', `${verdict} ${fresh ? `Karena ${below} ≥ ${mine}, simpul ${u} titik rawan.` : `Low ${u} sekarang ${low.get(u)}.`}`, u, v)
    }
    if (up === undefined && children > 1) {
      cuts.add(u)
      yield show('root', `${u} adalah titik awal dengan ${children} cabang yang tidak saling terhubung, jadi ${u} juga titik rawan.`, u)
    }
    stack.pop()
  }

  for (const u of ids) if (!tin.has(u)) yield* visit(u)
  const points = [...cuts].sort((a, b) => a - b)
  yield show('end', `${bridges.length ? `Jembatan: ${bridges.map((e) => e.join('-')).join(', ')}.` : 'Tidak ada jembatan.'} ${points.length ? `Titik rawan: ${points.join(', ')}.` : 'Tidak ada titik rawan.'}`)
  return { bridges, cuts: points }
}
