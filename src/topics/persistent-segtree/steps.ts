/** Persistent segment tree over four positions: every update copies one path and shares the rest. */
import { ask } from '../../engine/run.ts'
import type { GraphPanel, Step, Tone } from '../../engine/types.ts'

export const SIZE = 4

interface Node {
  x: number
  y: number
  sum: number
  kids: number[]
  /** Version that created the node. */
  born: number
  lo: number
  hi: number
}

/**
 * Applies each [version, position, amount], then returns the sum of l..r in version v.
 * The start is version 0, and update i creates version i.
 */
export function* persistent(a: number[], updates: number[][], [v, l, r]: number[]): Generator<Step, number> {
  const nodes: Node[] = []
  const put = (node: Node) => nodes.push(node) - 1
  // Coordinates are picked so that no shared line runs through another node.
  const y = (depth: number, born: number, p = 1) => 58 + [Math.max(0, born - 1) * 27, 153 + Math.max(0, born - 1) * 27, p % 2 ? 315 : 270][depth]
  const leaf = (p: number) => put({ x: 45 + 62 * p, y: y(2, 0, p), sum: a[p], kids: [], born: 0, lo: p, hi: p })
  const half = (lo: number) => put({ x: 45 + 62 * (lo + 0.5), y: y(1, 0), sum: a[lo] + a[lo + 1], kids: [leaf(lo), leaf(lo + 1)], born: 0, lo, hi: lo + 1 })
  const roots = [put({ x: 45 + 62 * 1.5, y: y(0, 0), sum: a.reduce((s, x) => s + x, 0), kids: [half(0), half(2)], born: 0, lo: 0, hi: 3 })]
  const range = (n: Node) => (n.lo === n.hi ? `${n.lo}` : `${n.lo}..${n.hi}`)

  const graph = (tone: (i: number) => Tone | undefined): GraphPanel => ({
    kind: 'graph',
    label: 'Isi simpul adalah jumlahnya. Biru: simpul lama yang dipakai bersama',
    nodes: [
      ...nodes.map((n, i) => ({ id: i, x: n.x, y: n.y, text: String(n.sum), sub: roots.includes(i) ? `v${n.born}` : n.kids.length ? undefined : `[${n.lo}]`, tone: tone(i) })),
      // Empty places for later versions, so the drawing never changes size.
      ...updates.flatMap((_, i) => (roots.length > i + 1 ? [] : [{ id: 100 + i, x: 45 + 62 * (4 + i), y: y(0, i + 1), text: '', sub: `v${i + 1}` }])),
    ],
    edges: nodes.flatMap((n, i) => n.kids.map((k) => ({ from: i, to: k, tone: (n.born !== nodes[k].born ? 'done' : undefined) as Tone | undefined }))),
  })
  const show = (line: string, note: string, tone: (i: number) => Tone | undefined = () => undefined): Step => ({ line, note, panels: [graph(tone)] })

  yield show('copy', `Versi 0 dibuat dari ${a.join(', ')}. Tiap perubahan akan membuat versi baru, dan versi lama tidak disentuh.`)
  for (const [i, [from, p, x]] of updates.entries()) {
    const born = i + 1
    let old = roots[from]
    let above = -1
    for (let depth = 0; depth < 3; depth++) {
      const o = nodes[old]
      // Until its child is copied too, the copy shares both old children.
      const now = put({ x: 45 + 62 * (3 + born), y: y(depth, born), sum: o.sum + x, kids: [...o.kids], born, lo: o.lo, hi: o.hi })
      if (above < 0) roots.push(now)
      else nodes[above].kids = nodes[above].kids.map((k) => (k === old ? now : k))
      const right = o.kids.length > 0 && p >= nodes[o.kids[1]].lo
      const [go, stay] = right ? [o.kids[1], o.kids[0]] : [o.kids[0], o.kids[1]]
      const source = old
      yield {
        ...show(
          depth ? 'child' : 'copy',
          depth === 0
            ? `Versi ${born}: dari versi ${from}, tambah ${x} di posisi ${p}. Salin akarnya: ${o.sum} + ${x} = ${o.sum + x}.`
            : depth === 1
              ? `Salin simpul ${range(o)}: ${o.sum} + ${x} = ${o.sum + x}. Anak yang satu lagi tetap milik versi lama.`
              : `Salin daun ${p}: ${o.sum} + ${x} = ${o.sum + x}. Versi ${born} selesai dengan 3 simpul baru, bukan 7.`,
          (n) => (n === now ? 'active' : n === source ? 'candidate' : undefined),
        ),
        ask: depth
          ? undefined
          : ask(
              `Posisi ${p} yang berubah. Anak mana yang tidak perlu disalin?`,
              range(nodes[stay]),
              o.kids.map((k) => range(nodes[k])),
              `Posisi ${p} ada di ${range(nodes[go])}, jadi jumlah di ${range(nodes[stay])} sama persis dengan versi ${from}.`,
            ),
      }
      above = now
      old = go
    }
  }

  let total = 0
  const taken = new Set<number>()
  function* query(i: number): Generator<Step> {
    const n = nodes[i]
    if (r < n.lo || n.hi < l) return
    const whole = l <= n.lo && n.hi <= r
    if (whole) {
      total += n.sum
      taken.add(i)
    }
    yield {
      ...show(
        whole ? 'take' : 'split',
        whole ? `${range(n)} seluruhnya di dalam ${l}..${r}: ambil ${n.sum}. Jumlah sementara ${total}.` : `Baca versi ${v}, posisi ${l}..${r}. Simpul ${range(n)} hanya sebagian di dalam, jadi turun.`,
        (k) => (k === i ? 'active' : taken.has(k) ? 'done' : undefined),
      ),
    }
    if (!whole) for (const k of n.kids) yield* query(k)
  }
  yield* query(roots[v])
  yield show('take', `Jumlah posisi ${l}..${r} di versi ${v} adalah ${total}. Versi lain tetap bisa ditanya kapan saja.`, (k) => (taken.has(k) ? 'done' : undefined))
  return total
}
