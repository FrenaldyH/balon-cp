/** Floyd-Warshall on an undirected graph. Both halves of the table change together. */
import type { WeightedEdge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

/** Nodes 1..n. Returns the table of distances, Infinity where there is no path. */
export function* floydWarshall(n: number, edges: WeightedEdge[]): Generator<Step, number[][]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const d = ids.map((i) => ids.map((j) => (i === j ? 0 : (edges.find(([a, b]) => (a === i && b === j) || (a === j && b === i))?.[2] ?? Infinity))))
  const at = (i: number, j: number) => d[i - 1][j - 1]
  const text = (x: number) => (x === Infinity ? '∞' : String(x))

  /** `k` is the new stopover, `pair` the distance that is being changed. */
  const show = (line: string, note: string, k = 0, pair: [number, number] = [0, 0]): Step => {
    const [i, j] = pair
    const same = (a: number, b: number, x: number, y: number) => (a === x && b === y) || (a === y && b === x)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: k ? `Merah = simpul singgah ${k}, biru = sudah boleh disinggahi` : 'Graf',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: v === k ? 'active' : pair.includes(v) ? 'candidate' : v < k || line === 'end' ? 'done' : undefined })),
          edges: edges.map(([a, b, w]) => ({ from: a, to: b, text: String(w) })),
        },
        table('Jarak terpendek sejauh ini', '', ids, ids, (r, c) => text(d[r][c]), (r, c) =>
          i && same(r + 1, c + 1, i, j) ? 'active' : i && (same(r + 1, c + 1, i, k) || same(r + 1, c + 1, k, j)) ? 'candidate' : k && !i && r !== c && (r + 1 === k || c + 1 === k) ? 'candidate' : undefined,
        ),
      ],
    }
  }

  yield show('start', 'Isi awal tabel: bobot sisi langsung, 0 di diagonal, dan ∞ jika tidak ada sisi.')
  for (const k of ids) {
    const better = ids.flatMap((i) => ids.filter((j) => i < j && at(i, k) + at(k, j) < at(i, j)).map((j): [number, number] => [i, j]))
    yield show('middle', better.length ? `Sekarang boleh singgah di ${k}. Coba semua pasangan: lewat ${k}, atau tetap seperti sebelumnya?` : `Sekarang boleh singgah di ${k}, tetapi tidak ada pasangan yang menjadi lebih dekat.`, k)
    for (const [i, j] of better) {
      const [old, x, y] = [at(i, j), at(i, k), at(k, j)]
      yield {
        ...show('relax', `Pasangan ${i} dan ${j}, sekarang ${text(old)}. Coba singgah di ${k}.`, k, [i, j]),
        ask: ask(`Setelah boleh singgah di ${k}, berapa jarak ${i} ke ${j}?`, x + y, [text(old), Math.max(x, y), x, y], `Dari ${i} ke ${k} berjarak ${x}, lalu ${k} ke ${j} berjarak ${y}. Jumlahnya ${x + y}, lebih kecil dari ${text(old)}.`),
      }
      d[i - 1][j - 1] = d[j - 1][i - 1] = x + y
      yield show('relax', `${x} + ${y} = ${x + y}, lebih kecil dari ${text(old)}.`, k, [i, j])
    }
  }
  yield show('end', 'Semua simpul sudah boleh disinggahi, jadi seluruh tabel sudah berisi jarak terpendek.')
  return d
}
