/** Lowest common ancestor by jumps of 1, 2, 4, 8, ... levels. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Nodes 1..n, root 1; parents[i] is the parent of node i + 2. Returns the LCA of a and b. */
export function* lca(parents: number[], a: number, b: number): Generator<Step, number> {
  const n = parents.length + 1
  const LOG = Math.floor(Math.log2(n)) + 1
  const up: number[][] = [[0, 1, ...parents]]
  for (let k = 1; k < LOG; k++) up.push(up[k - 1].map((v) => up[k - 1][v]))
  const depth = [0, 0]
  for (let v = 2; v <= n; v++) depth[v] = depth[up[0][v]] + 1
  const ids = Array.from({ length: n }, (_, i) => i + 1)

  let [u, v] = depth[a] >= depth[b] ? [a, b] : [b, a]

  interface Extra {
    k?: number
    jumps?: { from: number; to: number; text: string }[]
    done?: number
  }
  const show = (line: string, note: string, { k, jumps, done }: Extra = {}): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: `Cari leluhur bersama terdekat dari ${a} dan ${b}`,
        jumps,
        nodes: ids.map((x) => ({
          id: x,
          text: x,
          parent: x === 1 ? null : up[0][x],
          tone: (x === done ? 'done' : x === u || x === v ? 'active' : undefined) as Tone | undefined,
        })),
      },
      {
        kind: 'table',
        label: 'Tabel up: leluhur sejauh 1, 2, 4, …',
        corner: 'Simpul',
        columns: up.map((_, i) => `+${2 ** i}`),
        // The space keeps the two row names different when both nodes are the same.
        rows: [u, v].map((x, row) => ({
          head: `${x}${row ? ' ' : ''}`,
          cells: up.map((r, i) => ({ id: i, text: r[x], tone: i === k ? 'active' : undefined })),
        })),
      },
    ],
  })

  yield show('table', `Tabel up disiapkan sekali: lompatan 2^k = dua lompatan 2^(k−1). Kedalaman ${u} adalah ${depth[u]}, kedalaman ${v} adalah ${depth[v]}.`)
  const diff = depth[u] - depth[v]
  for (let k = 0; k < LOG; k++) {
    if (!((diff >> k) & 1)) continue
    const from = u
    u = up[k][u]
    yield show('level', `Selisih kedalaman ${diff}. Angkat ${from} sejauh ${2 ** k} ke ${u}.`, { k, jumps: [{ from, to: u, text: `+${2 ** k}` }] })
  }
  if (u === v) {
    yield show('same', `Keduanya bertemu di ${u}: simpul yang satu adalah leluhur yang lain.`, { done: u })
    return u
  }
  yield show('level', `${u} dan ${v} sekarang sama dalam. Naikkan keduanya bersama, dari lompatan terbesar.`)
  for (let k = LOG - 1; k >= 0; k--) {
    const [x, y] = [up[k][u], up[k][v]]
    const jump = x !== y
    yield {
      ...show('jump', `Coba lompat ${2 ** k}: ${u} menuju ${x}, ${v} menuju ${y}.`, { k }),
      ask: ask(
        `Lompatan ${2 ** k} membawa keduanya ke ${x} dan ${y}. Lompat atau tidak?`,
        jump ? 'Lompat' : 'Jangan lompat',
        [jump ? 'Jangan lompat' : 'Lompat', 'Selesai, ini jawabannya'],
        jump
          ? 'Tujuannya masih berbeda, jadi leluhur bersama ada di atasnya. Lompat tidak akan melewatinya.'
          : `Tujuannya sama. ${x} memang leluhur bersama, tetapi mungkin bukan yang terdekat. Coba lompatan lebih kecil.`,
      ),
    }
    if (!jump) continue
    const jumps = [
      { from: u, to: x, text: `+${2 ** k}` },
      { from: v, to: y, text: `+${2 ** k}` },
    ]
    ;[u, v] = [x, y]
    yield show('jump', `Tujuannya berbeda, jadi aman. Sekarang di ${u} dan ${v}.`, { k, jumps })
  }
  const answer = up[0][u]
  yield show('end', `${u} dan ${v} berhenti tepat di bawah titik temu. Jawabannya induk mereka: ${answer}.`, { done: answer })
  return answer
}
