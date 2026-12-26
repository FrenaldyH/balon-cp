/** Euler tour: the order of a DFS turns every subtree into one block of an array. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2, `w[i]` the value of node i + 1. Returns the sum of the subtree of q. */
export function* eulerTour(parents: number[], w: number[], q: number): Generator<Step, number> {
  const n = w.length
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const row: number[] = []
  const start = new Map<number, number>()
  const end = new Map<number, number>()
  const path: number[] = []
  const block = (v: number) => (end.get(v)! - 1 === start.get(v) ? `${start.get(v)}` : `${start.get(v)}..${end.get(v)! - 1}`)

  /** `lit` are the nodes to stress. Without it the current path is yellow. */
  const show = (line: string, note: string, now = -1, lit: number[] = path, tone: Tone = 'candidate'): Step => {
    const color = (v: number): Tone | undefined => (v === now ? 'active' : lit.includes(v) ? tone : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'tree',
          label: 'Di bawah simpul: blok yang ditempati subtree-nya',
          nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, sub: end.has(v) ? block(v) : start.has(v) ? `${start.get(v)}..` : ' ', tone: color(v) })),
        },
        { kind: 'array', label: 'Barisan: nomor simpul menurut urutan DFS', slots: n, cells: row.map((v, i) => ({ id: v, text: v, sub: i, tone: color(v) })) },
        { kind: 'array', label: 'Nilainya, dalam urutan yang sama', slots: n, cells: row.map((v, i) => ({ id: v, text: w[v - 1], sub: i, tone: color(v) })) },
      ],
    }
  }

  yield show('start', 'Jalankan DFS dari akar. Tiap simpul dicatat di barisan saat pertama kali dimasuki.')

  function* visit(u: number): Generator<Step> {
    start.set(u, row.length)
    row.push(u)
    path.push(u)
    yield show('enter', `Masuk ke simpul ${u}: tempatnya di indeks ${start.get(u)}.`, u)
    for (const v of ids.filter((x) => up(x) === u)) yield* visit(v)
    const from = start.get(u)!
    const last = row.length - 1
    const below = row.slice(from)
    const text = (a: number, b: number) => (a === b ? `Indeks ${a} saja` : `Indeks ${a} sampai ${b}`)
    if (below.length > 1) {
      yield {
        ...show('leave', `Semua anak ${u} selesai. Sekarang keluar dari ${u}.`, u),
        ask: ask(`Subtree simpul ${u} menempati bagian mana dari barisan?`, text(from, last), [text(from + 1, last), text(0, last), text(from, from), text(from, last - 1)], `${u} masuk di indeks ${from}, dan sejak itu hanya keturunannya yang dicatat, sampai indeks ${last}.`),
      }
    }
    end.set(u, row.length)
    path.pop()
    yield show('leave', `Keluar dari ${u}. Subtree-nya menempati ${block(u)}.`, u, below)
  }
  yield* visit(1)

  const inside = row.slice(start.get(q), end.get(q))
  const sum = inside.reduce((s, v) => s + w[v - 1], 0)
  yield show('block', `Jumlah subtree ${q} = jumlah rentang ${block(q)}: ${inside.map((v) => w[v - 1]).join(' + ')}${inside.length > 1 ? ` = ${sum}` : ''}.`, -1, inside, 'done')
  return sum
}
