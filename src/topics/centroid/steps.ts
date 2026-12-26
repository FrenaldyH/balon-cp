/** Centroid decomposition: remove the balance point, then repeat inside every piece that is left. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns the centroids in order, with their level (1 = first). */
export function* centroids(parents: number[]): Generator<Step, { node: number; level: number; above: number }[]> {
  const n = parents.length + 1
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const adj = neighbours(n, parents.map((p, i): Edge => [p, i + 2]))
  const found: { node: number; level: number; above: number }[] = []
  const gone = (v: number) => found.some((f) => f.node === v)
  const size = new Map<number, number>()

  const show = (line: string, note: string, piece: number[] = [], now = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Di bawah simpul: ukuran di potongan ini, atau tingkat (tk) kalau sudah diambil',
        nodes: ids.map((v) => ({
          id: v,
          parent: v === 1 ? null : parents[v - 2],
          text: v,
          sub: gone(v) ? `tk ${found.find((f) => f.node === v)!.level}` : piece.includes(v) ? String(size.get(v)) : ' ',
          tone: (v === now ? 'active' : gone(v) ? 'done' : piece.includes(v) ? 'candidate' : undefined) as Tone | undefined,
        })),
      },
      {
        kind: 'array',
        label: 'Centroid menurut urutan diambil. Di bawahnya: induk di centroid tree',
        slots: n,
        cells: found.map((f) => ({ id: f.node, text: f.node, sub: f.above || 'akar', tone: f.node === now ? 'active' : 'done' })),
      },
    ],
  })

  /** Fills size[] for the piece that contains v, seen from v. Returns its nodes. */
  const measure = (v: number, from: number): number[] => {
    const below = adj[v].filter((w) => w !== from && !gone(w)).flatMap((w) => measure(w, v))
    size.set(v, below.length + 1)
    return [v, ...below]
  }

  function* split(start: number, above: number, level: number): Generator<Step> {
    const piece = measure(start, 0)
    const total = piece.length
    /** Largest part that is left of the piece when v is removed. */
    const worst = (v: number) => {
      const parts = adj[v].filter((w) => piece.includes(w)).map((w) => (size.get(w)! < size.get(v)! ? size.get(w)! : total - size.get(v)!))
      return Math.max(0, ...parts)
    }
    let c = start
    const route = [start]
    for (let next: number | undefined = start; next; ) {
      c = next
      next = adj[c].find((w) => piece.includes(w) && size.get(w)! < size.get(c)! && 2 * size.get(w)! > total)
      if (next) route.push(next)
    }
    if (total > 1) {
      yield {
        ...show('size', `Potongan berisi ${total} simpul. Hitung ukuran semuanya, dilihat dari ${start}.`, piece, start),
        ask: ask(
          `Simpul mana yang kalau dibuang menyisakan potongan berukuran paling besar ${Math.floor(total / 2)}?`,
          c,
          piece.filter((v) => 2 * worst(v) > total).sort((x, y) => worst(x) - worst(y)).slice(0, 3),
          `Membuang ${c} menyisakan potongan terbesar berukuran ${worst(c)}, tidak lebih dari setengah dari ${total}.`,
        ),
      }
      for (const v of route.slice(1)) yield show('walk', `Cabang ke ${v} berisi ${size.get(v)}, lebih dari setengah dari ${total}. Pindah ke ${v}.`, piece, v)
    }
    found.push({ node: c, level, above })
    const rest = piece.filter((v) => v !== c)
    yield show('remove', total === 1 ? `Tinggal simpul ${c} sendirian: ia centroid di tingkat ${level}.` : `${c} adalah centroid. Hitung semua jalur yang lewat ${c}, lalu buang ${c}.`, rest, c)
    for (const w of adj[c]) if (!gone(w)) yield* split(w, c, level + 1)
  }
  yield show('size', 'Cari titik keseimbangan tree: simpul yang kalau dibuang, semua potongannya paling banyak setengah.')
  yield* split(1, 0, 1)
  const levels = Math.max(...found.map((f) => f.level))
  yield show('split', `Selesai dalam ${levels} tingkat. Tiap tingkat paling banyak setengah ukuran tingkat sebelumnya.`)
  return found
}
