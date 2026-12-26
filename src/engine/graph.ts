/** Input for graph topics: parsing and random graphs that stay easy to read. */
import { parseRows } from './input.ts'
import { rand } from './run.ts'

export type Edge = [from: number, to: number]
export type WeightedEdge = [from: number, to: number, weight: number]

/** Rejects loops and repeated edges, which the drawing cannot show. */
function checkEdges(rows: number[][], n: number, directed: boolean) {
  const seen = new Set<string>()
  rows.forEach(([a, b], i) => {
    if (a > n || b > n) throw new Error(`Sisi, baris ${i + 1}: simpul harus 1 sampai ${n}.`)
    if (a === b) throw new Error(`Sisi, baris ${i + 1}: simpul ${a} terhubung ke dirinya sendiri.`)
    const key = directed ? `${a} ${b}` : `${Math.min(a, b)} ${Math.max(a, b)}`
    if (seen.has(key)) throw new Error(`Sisi, baris ${i + 1}: ${a} dan ${b} sudah dihubungkan sebelumnya.`)
    seen.add(key)
  })
}

/** Lines of "u v w". */
export function parseEdges(text: string | undefined, n: number, max: number, directed: boolean): WeightedEdge[] {
  const rows = parseRows(text, { name: 'Sisi', min: 1, max: 99 }, 3, 1, max) as WeightedEdge[]
  checkEdges(rows, n, directed)
  return rows
}

/** Lines of "u v", without weights or directions. */
export function parsePairs(text: string | undefined, n: number, max: number): Edge[] {
  const rows = parseRows(text, { name: 'Sisi', min: 1, max: 99 }, 2, 1, max) as Edge[]
  checkEdges(rows, n, false)
  return rows
}

/** Neighbours of nodes 1..n, smallest first. */
export function neighbours(n: number, edges: Edge[]): number[][] {
  const adj: number[][] = Array.from({ length: n + 1 }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  for (const list of adj) list.sort((x, y) => x - y)
  return adj
}

/** Connects neighbours on the ring, plus a few short chords. Always connected. */
export function randomRing(n: number, chords: number, maxWeight: number): WeightedEdge[] {
  const at = (i: number) => (i % n) + 1
  const edges: WeightedEdge[] = Array.from({ length: n }, (_, i) => [at(i), at(i + 1), rand(1, maxWeight)])
  const starts = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5)
  for (const i of starts.slice(0, chords)) edges.push([at(i), at(i + 2), rand(1, maxWeight)])
  return edges
}

/** Some of the edges of a ring with chords, so the graph may fall apart. Needs n >= 5. */
export const randomPairs = (n: number, m: number): Edge[] =>
  randomRing(n, Math.floor(n / 2), 1)
    .sort(() => Math.random() - 0.5)
    .slice(0, m)
    .map(([a, b]) => [a, b])

export const edgeText = (edges: number[][]) => edges.map((e) => e.join(' ')).join('\n')
