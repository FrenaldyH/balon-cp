/** Kruskal reconstruction tree: each merge becomes a node, and its weight says when the merge happened. */
import type { WeightedEdge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns how many nodes `start` can reach with edges of weight at most `limit`. Nodes are 1..n. */
export function* reachable(n: number, edges: WeightedEdge[], start: number, limit: number): Generator<Step, number> {
  const order = [...edges].sort((x, y) => x[2] - y[2] || Math.min(x[0], x[1]) - Math.min(y[0], y[1]) || Math.max(x[0], x[1]) - Math.max(y[0], y[1]))
  const nodes = Array.from({ length: n }, (_, i) => ({ id: i + 1, weight: 0 }))
  const up = new Map<number, number>()
  const top = (v: number): number => (up.has(v) ? top(up.get(v)!) : v)
  const below = (v: number): number[] => (v <= n ? [v] : nodes.filter((x) => up.get(x.id) === v).flatMap((x) => below(x.id)))
  const pos = ellipse(nodes.map((x) => x.id))
  const used = new Set<WeightedEdge>()
  const skipped = new Set<WeightedEdge>()

  const show = (line: string, note: string, edge?: WeightedEdge, now: number[] = [], done: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (now.includes(v) ? 'active' : done.includes(v) ? 'done' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Graf asli',
          nodes: Array.from({ length: n }, (_, i) => ({ id: i + 1, ...pos.get(i + 1)!, text: String(i + 1), tone: tone(i + 1) })),
          edges: edges.map((e) => ({ from: e[0], to: e[1], text: String(e[2]), tone: e === edge ? 'active' : skipped.has(e) ? 'discard' : used.has(e) ? 'done' : undefined })),
        },
        {
          kind: 'tree',
          label: 'Pohon penggabungan. Simpul ≤w dibuat oleh sisi berbobot w',
          slots: n,
          nodes: [...nodes].reverse().map((x) => ({ id: x.id, parent: up.get(x.id) ?? null, text: x.id <= n ? x.id : `≤${x.weight}`, tone: tone(x.id) })),
        },
      ],
    }
  }

  yield show('sort', 'Urutkan sisi dari yang paling ringan, seperti Kruskal. Tiap simpul asli menjadi daun.')
  for (const e of order) {
    const [a, b, w] = e
    const [x, y] = [top(a), top(b)]
    const joins = x !== y
    yield {
      ...show(joins ? 'merge' : 'skip', `Sisi ${a}-${b}, bobot ${w}.`, e, [a, b]),
      ask: ask(
        `Sisi ${a}-${b} berbobot ${w}. Apa yang terjadi di pohon?`,
        joins ? `Simpul baru ≤${w} di atas dua kelompok` : 'Tidak ada, keduanya sudah sekelompok',
        [`Simpul baru ≤${w} di atas dua kelompok`, 'Tidak ada, keduanya sudah sekelompok', `${a} menjadi induk dari ${b}`],
        joins ? `${a} dan ${b} masih di kelompok berbeda. Simpul baru mencatat bahwa keduanya baru terhubung kalau sisi seberat ${w} boleh dipakai.` : `${a} dan ${b} sudah terhubung lewat sisi yang tidak lebih berat.`,
      ),
    }
    if (!joins) {
      skipped.add(e)
      yield show('skip', `${a} dan ${b} sudah sekelompok. Sisi ini dilewati.`)
      continue
    }
    used.add(e)
    const id = nodes.length + 1
    nodes.push({ id, weight: w })
    up.set(x, id)
    up.set(y, id)
    yield show('merge', `Dua kelompok bergabung. Simpul baru ≤${w} menjadi induk keduanya, dan memuat ${below(id).join(', ')}.`, undefined, [id])
  }

  let u = start
  const weight = (v: number) => nodes[v - 1].weight
  while (up.has(u) && weight(up.get(u)!) <= limit) u = up.get(u)!
  const inside = below(u).sort((p, q) => p - q)
  yield {
    ...show('climb', `Pertanyaan: dari ${start}, simpul mana saja yang terjangkau dengan sisi ≤ ${limit}? Naik dari daun ${start}.`, undefined, [start]),
    ask: ask(
      `Naik dari ${start} selama angkanya ≤ ${limit}. Berapa simpul asli yang akhirnya ada di bawahnya?`,
      inside.length,
      [n, inside.length + 1, Math.max(1, inside.length - 1), 1],
      u === start ? `Induk ${start} sudah melebihi ${limit}, jadi hanya ada ${start} sendiri.` : `Berhenti di simpul ≤${weight(u)}, yang memuat ${inside.join(', ')}.`,
    ),
  }
  for (let v = start; v !== u; ) {
    v = up.get(v)!
    yield show('climb', `Simpul di atasnya ≤${weight(v)}, dan ${weight(v)} ≤ ${limit}. Naik.`, undefined, [v])
  }
  const next = up.get(u)
  yield show('count', `${next ? `Di atasnya ≤${weight(next)}, terlalu berat. Berhenti` : 'Sudah sampai puncak'}. Yang terjangkau: ${inside.join(', ')}, jadi ${inside.length} simpul.`, undefined, [], [u, ...inside])
  return inside.length
}
