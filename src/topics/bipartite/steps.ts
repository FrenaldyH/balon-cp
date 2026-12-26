/** Two-colouring by depth first search. When it succeeds, the nodes move into two rows. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const LETTER = ['A', 'B']

/** Returns the size of the largest group that a valid split can have, or -1. */
export function* twoColors(n: number, edges: Edge[]): Generator<Step, number> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  let pos = ellipse(ids)
  const adj = neighbours(n, edges)
  const color = new Map<number, number>()
  const parent = new Map<number, number>()
  /** How many nodes of each colour the components have, one pair per component. */
  const parts: [number, number][] = []

  /** `hot` lists the nodes whose edges among each other are being looked at. */
  const show = (line: string, note: string, at = 0, hot: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (v === at || (line === 'clash' && hot.includes(v)) ? 'active' : hot.includes(v) ? 'candidate' : color.has(v) ? 'done' : undefined)
    /** Consecutive nodes of `hot` form the path, and its ends are joined as well. */
    const onPath = (a: number, b: number) => {
      const [i, j] = [hot.indexOf(a), hot.indexOf(b)]
      return i >= 0 && j >= 0 && (Math.abs(i - j) === 1 || Math.abs(i - j) === hot.length - 1)
    }
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Huruf kecil = kelompoknya',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v), sub: color.has(v) ? LETTER[color.get(v)!] : undefined })),
          edges: edges.map(([from, to]) => ({ from, to, tone: onPath(from, to) ? 'active' : color.has(from) && color.has(to) && line !== 'clash' ? 'done' : undefined })),
        },
      ],
    }
  }

  /** Asks about the next neighbour that will be looked at. */
  const question = (u: number) => {
    const v = adj[u].find((w) => w !== parent.get(u))
    if (v === undefined) return undefined
    const [mine, other] = [LETTER[color.get(u)!], LETTER[1 - color.get(u)!]]
    const free = !color.has(v)
    return ask(
      `Berikutnya sisi ${u}-${v}. ${free ? `${v} belum punya kelompok.` : `${v} sudah di ${LETTER[color.get(v)!]}.`} Apa yang terjadi?`,
      free ? `${v} masuk ${other}` : color.get(v) === color.get(u) ? 'Bentrok, graf ini tidak bipartit' : 'Aman, lanjut',
      free ? [`${v} masuk ${mine}`, 'Bebas memilih'] : ['Bentrok, graf ini tidak bipartit', 'Aman, lanjut'],
      free ? `${u} di ${mine}, jadi tetangganya wajib di ${other}. Tidak ada pilihan lain.` : `${u} di ${mine} dan ${v} di ${LETTER[color.get(v)!]}: ${color.get(v) === color.get(u) ? 'sama, padahal bertetangga.' : 'berbeda, sesuai aturan.'}`,
    )
  }

  /** Returns false after a clash. */
  function* paint(u: number, c: number): Generator<Step, boolean> {
    color.set(u, c)
    parts[parts.length - 1][c]++
    const up = parent.get(u)
    yield {
      ...(up === undefined
        ? show('start', `Simpul ${u} belum punya kelompok. Masukkan ke A; untuk simpul pertama, pilihannya bebas.`, u)
        : show('paint', `${u} bertetangga dengan ${up} yang di ${LETTER[1 - c]}, jadi ${u} harus di ${LETTER[c]}.`, u, [up, u])),
      ask: question(u),
    }
    for (const v of adj[u]) {
      if (v === up) continue
      if (!color.has(v)) {
        parent.set(v, u)
        if (!(yield* paint(v, 1 - c))) return false
      } else if (color.get(v) !== c) {
        // Seen from the deeper end only. The other end would repeat the same check.
        if (!isBelow(v, u)) yield show('check', `Sisi ${u}-${v}: ${LETTER[c]} dan ${LETTER[1 - c]}, berbeda. Aman.`, u, [u, v])
      } else {
        const cycle = [u]
        while (cycle[cycle.length - 1] !== v) cycle.push(parent.get(cycle[cycle.length - 1])!)
        yield show('clash', `${u} dan ${v} bertetangga tetapi sama-sama di ${LETTER[c]}. Siklus ${[...cycle, u].join('-')} panjangnya ${cycle.length}, ganjil, jadi tidak mungkin dua kelompok.`, u, cycle)
        return false
      }
    }
    return true
  }
  /** Whether v was reached through u. */
  const isBelow = (v: number, u: number): boolean => {
    const up = parent.get(v)
    return up !== undefined && (up === u || isBelow(up, u))
  }

  yield show('start', 'Bagi simpul menjadi dua kelompok, A dan B, supaya tiap sisi menghubungkan dua kelompok yang berbeda.')
  for (const s of ids) {
    if (color.has(s)) continue
    parts.push([0, 0])
    if (!(yield* paint(s, 0))) return -1
  }
  const largest = parts.reduce((sum, [a, b]) => sum + Math.max(a, b), 0)
  // Two rows as wide and as high as the ellipse, so the drawing keeps its size.
  const [xs, ys] = [[...pos.values()].map((p) => p.x), [...pos.values()].map((p) => p.y)]
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  pos = new Map(
    [0, 1].flatMap((c) => {
      const row = ids.filter((v) => color.get(v) === c)
      return row.map((v, i) => [v, { x: Math.round(row.length === 1 ? (left + right) / 2 : left + ((right - left) * i) / (row.length - 1)), y: c ? Math.max(...ys) : Math.min(...ys) }] as const)
    }),
  )
  yield show('end', `Berhasil: A di atas, B di bawah, dan semua sisi menyeberang. ${parts.length > 1 ? `Tiap komponen boleh dibalik sendiri, jadi kelompok terbesar bisa berisi ${largest} simpul.` : `Kelompok terbesar berisi ${largest} simpul.`}`)
  return largest
}
