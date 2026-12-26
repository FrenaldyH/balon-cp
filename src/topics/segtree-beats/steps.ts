/** Segment tree beats: lower whole ranges to at most x, and stop as soon as only the maximum changes. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

interface Node {
  lo: number
  hi: number
  most: number
  second: number
  count: number
  sum: number
}

/** Applies each [l, r, x] (positions from 0), then returns the sum of everything. */
export function* beats(a: number[], updates: number[][]): Generator<Step, number> {
  const now = [...a]
  const t = new Map<number, Node>()
  const join = (v: number) => {
    const [p, q] = [t.get(2 * v)!, t.get(2 * v + 1)!]
    const most = Math.max(p.most, q.most)
    const second = Math.max(p.second, q.second, ...[p.most, q.most].filter((m) => m < most))
    t.set(v, { lo: p.lo, hi: q.hi, most, second, count: (p.most === most ? p.count : 0) + (q.most === most ? q.count : 0), sum: p.sum + q.sum })
  }
  const build = (v: number, lo: number, hi: number) => {
    if (lo === hi) return void t.set(v, { lo, hi, most: a[lo], second: -1, count: 1, sum: a[lo] })
    const mid = (lo + hi) >> 1
    build(2 * v, lo, mid)
    build(2 * v + 1, mid + 1, hi)
    join(v)
  }
  build(1, 0, a.length - 1)
  const range = ({ lo, hi }: Node) => (lo === hi ? `Posisi ${lo}` : `Simpul ${lo}..${hi}`)
  const lower = (v: number, x: number) => {
    const n = t.get(v)!
    if (n.most <= x) return
    n.sum -= (n.most - x) * n.count
    n.most = x
  }

  const show = (line: string, note: string, tone: (v: number) => Tone | undefined = () => undefined, cells: (i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Isi sebenarnya. Jumlah menurut akar: ${t.get(1)!.sum}`, cells: now.map((x, i) => ({ id: i, text: x, sub: i, tone: cells(i) })) },
      {
        kind: 'tree',
        label: 'Terbesar × banyaknya. Di bawahnya: terbesar kedua',
        slots: a.length,
        nodes: [...t.entries()].sort(([p], [q]) => p - q).map(([v, n]) => ({ id: v, parent: v === 1 ? null : v >> 1, text: `${n.most}×${n.count}`, sub: n.second < 0 ? '−' : String(n.second), tone: tone(v) })),
      },
    ],
  })

  yield show('start', 'Tiap simpul menyimpan nilai terbesar, banyaknya, dan nilai terbesar kedua. Tanda − berarti tidak ada nilai kedua.')
  for (const [l, r, x] of updates) {
    const path = new Set<number>()
    const settled = new Set<number>()
    const inside = (i: number): Tone | undefined => (l <= i && i <= r ? 'candidate' : undefined)
    const tone = (v: number) => (w: number): Tone | undefined => (w === v ? 'active' : settled.has(w) ? 'done' : path.has(w) ? 'candidate' : undefined)
    function* visit(v: number): Generator<Step> {
      const n = t.get(v)!
      if (r < n.lo || n.hi < l) return
      const whole = l <= n.lo && n.hi <= r
      const head = `Posisi ${l}..${r} dibatasi ${x}. ${range(n)}: terbesar ${n.most}${n.second < 0 ? '' : `, kedua ${n.second}`}.`
      const options = ['Berhenti, tidak ada yang berubah', 'Cukup ubah simpul ini', 'Harus turun ke anaknya']
      const kind = n.most <= x ? 0 : whole && n.second < x ? 1 : 2
      const why = [
        `Yang terbesar pun sudah ≤ ${x}.`,
        `Hanya yang bernilai ${n.most} yang melebihi ${x}, dan banyaknya sudah diketahui: ${n.count}.`,
        whole ? `Nilai kedua ${n.second} ≥ ${x}: yang terkena mungkin lebih dari satu macam nilai.` : 'Simpul ini hanya sebagian di dalam rentang.',
      ][kind]
      yield { ...show(['skip', 'lower', 'down'][kind], head, tone(v), inside), ask: ask(`${range(n)}, batas ${x}. Apa yang dilakukan?`, options[kind], options, why) }
      if (kind === 0) {
        settled.add(v)
        return
      }
      if (kind === 1) {
        const [cut, count] = [n.most - x, n.count]
        for (let i = n.lo; i <= n.hi; i++) now[i] = Math.min(now[i], x)
        lower(v, x)
        settled.add(v)
        yield show('lower', `${why} Jumlahnya turun ${cut} × ${count} = ${cut * count}, dan anak-anaknya belum diberi tahu.`, tone(v), inside)
        return
      }
      path.add(v)
      lower(2 * v, n.most)
      lower(2 * v + 1, n.most)
      yield show('down', `${why} Sampaikan dulu batas ${n.most} ke kedua anak, lalu periksa keduanya.`, tone(v), inside)
      yield* visit(2 * v)
      yield* visit(2 * v + 1)
      join(v)
      path.delete(v)
      settled.add(v)
      yield show('join', `Gabungkan lagi ${range(n)[0].toLowerCase()}${range(n).slice(1)} dari kedua anaknya: jumlahnya ${t.get(v)!.sum}.`, tone(v), inside)
    }
    yield* visit(1)
  }
  const total = t.get(1)!.sum
  yield show('end', `Selesai. Jumlah semuanya ${total}, dibaca langsung dari akar.`, (v) => (v === 1 ? 'done' : undefined))
  return total
}
