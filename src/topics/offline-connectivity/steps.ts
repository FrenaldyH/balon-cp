/** Offline dynamic connectivity: a segment tree over time, walked with a DSU that can undo. */
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Every edge with the first and last moment at which it exists. Toggles are pairs with a < b. */
export function lifetimes(toggles: number[][]): { a: number; b: number; from: number; to: number }[] {
  const since = new Map<string, number>()
  const out: { a: number; b: number; from: number; to: number }[] = []
  toggles.forEach(([a, b], i) => {
    const key = `${a}-${b}`
    const from = since.get(key)
    if (from === undefined) since.set(key, i)
    else {
      out.push({ a, b, from, to: i - 1 })
      since.delete(key)
    }
  })
  for (const [key, from] of since) {
    const [a, b] = key.split('-').map(Number)
    out.push({ a, b, from, to: toggles.length - 1 })
  }
  return out
}

/** Returns the number of components of nodes 1..n after each toggle. */
export function* offline(n: number, toggles: number[][]): Generator<Step, number[]> {
  const T = toggles.length
  const spans = new Map<number, [number, number]>()
  const build = (v: number, lo: number, hi: number) => {
    spans.set(v, [lo, hi])
    if (lo === hi) return
    const mid = (lo + hi) >> 1
    build(2 * v, lo, mid)
    build(2 * v + 1, mid + 1, hi)
  }
  build(1, 0, T - 1)
  const name = (v: number) => {
    const [lo, hi] = spans.get(v)!
    return lo === hi ? `${lo + 1}` : `${lo + 1}..${hi + 1}`
  }
  const owned = new Map<number, [number, number][]>([...spans.keys()].map((v) => [v, []]))
  const answers: (number | null)[] = Array(T).fill(null)
  const places = ellipse(Array.from({ length: n }, (_, i) => i + 1))
  /** Edges that hold right now. `joins` tells whether the edge really connected two components. */
  let alive: { a: number; b: number; joins: boolean }[] = []
  const root = (v: number): number => {
    const seen = new Set([v])
    for (let grew = true; grew; ) {
      grew = false
      for (const { a, b } of alive) {
        if (seen.has(a) === seen.has(b)) continue
        seen.add(a).add(b)
        grew = true
      }
    }
    return Math.min(...seen)
  }
  const parts = () => n - alive.filter((e) => e.joins).length
  const finished = new Set<number>()

  const show = (line: string, note: string, now: number[] = [], path: number[] = [], fresh: string[] = [], leaf = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Tree atas waktu. Di simpul: berapa sisi yang dititipkan',
        slots: T,
        nodes: [...spans.keys()].sort((a, b) => a - b).map((v) => ({ id: v, parent: v === 1 ? null : v >> 1, text: owned.get(v)!.length || '·', sub: name(v), tone: (now.includes(v) ? 'active' : path.includes(v) ? 'candidate' : finished.has(v) ? 'done' : undefined) as Tone | undefined })),
      },
      {
        kind: 'graph',
        label: 'Sisi yang sedang terpasang',
        nodes: [...places].map(([id, p]) => ({ id, ...p, text: String(id) })),
        edges: alive.map((e) => ({ from: e.a, to: e.b, tone: fresh.includes(`${e.a}-${e.b}`) ? ('active' as const) : e.joins ? ('done' as const) : undefined })),
      },
      { kind: 'array', label: 'Banyak komponen setelah tiap perubahan', cells: answers.map((x, i) => ({ id: i, text: x ?? '', sub: i + 1, tone: i === leaf ? 'active' : x === null ? undefined : 'done' })) },
    ],
  })

  yield show('place', `Ada ${T} perubahan: sisi yang belum ada dipasang, yang sudah ada dicabut. Baca semuanya dulu, supaya masa hidup tiap sisi diketahui.`)
  for (const { a, b, from, to } of lifetimes(toggles)) {
    const taken: number[] = []
    const place = (v: number) => {
      const [lo, hi] = spans.get(v)!
      if (to < lo || hi < from) return
      if (from <= lo && hi <= to) {
        owned.get(v)!.push([a, b])
        taken.push(v)
        return
      }
      place(2 * v)
      place(2 * v + 1)
    }
    place(1)
    yield show(to === T - 1 ? 'rest' : 'place', `Sisi ${a}-${b} hidup dari waktu ${from + 1} sampai ${to + 1}. Titipkan ke simpul ${taken.map(name).join(' dan ')}.`, taken)
  }

  const path: number[] = []
  function* walk(v: number): Generator<Step> {
    const [lo, hi] = spans.get(v)!
    const before = alive
    const mine = owned.get(v)!
    for (const [a, b] of mine) alive = [...alive, { a, b, joins: root(a) !== root(b) }]
    const added = mine.map(([a, b]) => `${a}-${b}`)
    const what = added.length ? `pasang ${added.join(' dan ')}` : 'tidak ada sisi titipan'
    const leaf = lo === hi
    yield {
      ...show(leaf || added.length ? 'unite' : 'walk', `Masuk ke waktu ${name(v)}: ${what}.${leaf ? ' Ini daun, jadi semua sisi yang hidup saat itu sudah terpasang.' : ''}`, [v], path, added),
      ask: leaf
        ? ask(`Waktu ${lo + 1}, ${n} simpul. Ada berapa komponen?`, parts(), [parts() + 1, parts() - 1 || n, n - alive.length, n], `${alive.filter((e) => e.joins).length} sisi benar-benar menyatukan dua komponen: ${n} − ${n - parts()} = ${parts()}.`)
        : undefined,
    }
    if (leaf) {
      answers[lo] = parts()
      yield show('answer', `Setelah perubahan ke-${lo + 1}: ${parts()} komponen.`, [v], path, [], lo)
    } else {
      path.push(v)
      yield* walk(2 * v)
      yield* walk(2 * v + 1)
      path.pop()
    }
    alive = before
    finished.add(v)
    if (added.length) yield show('undo', `Keluar dari waktu ${name(v)}: batalkan ${added.join(' dan ')}. Keadaannya persis seperti sebelum masuk.`, [], path)
  }
  yield* walk(1)
  yield show('undo', `Selesai: ${answers.join(' ')}. Tidak pernah ada sisi yang dicabut dari tengah, hanya pembatalan yang terakhir.`)
  return answers as number[]
}
