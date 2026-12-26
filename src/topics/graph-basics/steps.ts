/** Turns a list of edges into neighbour lists, one entry at a time. */
import type { Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the largest number of neighbours. */
export function* buildGraph(n: number, edges: Edge[]): Generator<Step, number> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj: number[][] = Array.from({ length: n + 1 }, () => [])
  const width = Math.max(...ids.map((v) => edges.flat().filter((x) => x === v).length))

  /** `now` is the edge being read. `to` marks the column whose last entry is new. */
  const show = (line: string, note: string, now = -1, to = 0, best: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (best.includes(v) ? 'done' : v === to ? 'active' : now >= 0 && edges[now].includes(v) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: `Graf dengan ${n} simpul dan ${edges.length} sisi`,
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v) })),
          edges: edges.map(([from, to], i) => ({ from, to, tone: i === now ? 'active' : i < now || line === 'end' ? 'done' : undefined })),
        },
        {
          kind: 'table',
          label: 'Kolom v = isi adj[v], daftar tetangga simpul v',
          corner: 'v',
          columns: ids.map(String),
          rows: Array.from({ length: width }, (_, i) => ({
            head: `[${i}]`,
            cells: ids.map((v) => ({
              id: v,
              text: adj[v][i] ?? '',
              tone: best.includes(v) && i < adj[v].length ? 'done' : v === to && i === adj[v].length - 1 ? 'active' : undefined,
            })),
          })),
        },
      ],
    }
  }

  yield show('init', 'Siapkan satu daftar kosong untuk tiap simpul.')
  for (const [i, [u, v]] of edges.entries()) {
    adj[u].push(v)
    yield {
      ...show('there', `Sisi ${u}-${v}: tulis ${v} di daftar milik ${u}.`, i, u),
      ask: ask(
        `Sisi ${u}-${v} tidak berarah. Apa lagi yang harus dicatat?`,
        `${u} di daftar ${v}`,
        [`${v} di daftar ${v}`, 'Tidak ada'],
        `Dari ${v} kita juga harus bisa berjalan ke ${u}. Tanpa catatan ini, sisinya menjadi jalan satu arah.`,
      ),
    }
    adj[v].push(u)
    yield show('back', `Dan ${u} di daftar milik ${v}, karena jalannya dua arah.`, i, v)
  }
  const best = ids.filter((v) => adj[v].length === width)
  yield show('end', `Selesai: ${edges.length} sisi menjadi ${2 * edges.length} catatan. Tetangga terbanyak ${width}, dimiliki simpul ${best.join(', ')}.`, -1, 0, best)
  return width
}
