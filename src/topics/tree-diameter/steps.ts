/** Longest path of a tree with two searches: from anywhere, then from the farthest node. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns the number of edges on the longest path. */
export function* treeDiameter(parents: number[]): Generator<Step, number> {
  const n = parents.length + 1
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const near = (v: number) => ids.filter((u) => up(u) === v || up(v) === u)
  let dist = new Map<number, number>()

  const show = (line: string, note: string, tone: (v: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Angka di bawah simpul = jarak dari titik awal',
        nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, sub: dist.has(v) ? String(dist.get(v)) : ' ', tone: tone(v) })),
      },
    ],
  })

  /** Breadth-first search, one step per distance. Returns the first of the farthest nodes. */
  function* search(start: number, why: string): Generator<Step, number> {
    dist = new Map([[start, 0]])
    yield show('begin', why, (v) => (v === start ? 'active' : undefined))
    let layer = [start]
    let far = start
    for (let d = 1; ; d++) {
      const next = layer.flatMap(near).filter((v) => !dist.has(v))
      if (!next.length) return far
      for (const v of next) dist.set(v, d)
      far = next[0]
      layer = next
      yield show('spread', `Berjarak ${d}: simpul ${next.join(', ')}.`, (v) => (v === start ? 'active' : next.includes(v) ? 'candidate' : dist.has(v) ? 'done' : undefined))
    }
  }

  const a = yield* search(1, 'Pencarian pertama boleh mulai dari mana saja, misalnya simpul 1.')
  const most = dist.get(a)!
  yield {
    ...show('far', 'Semua jarak dari simpul 1 sudah diketahui.', () => undefined),
    // Only nodes that are not equally far may appear as wrong options.
    ask: ask(
      'Simpul mana yang pasti menjadi salah satu ujung jalur terpanjang?',
      `Simpul ${a}`,
      ids.filter((v) => dist.get(v)! < most).sort((x, y) => dist.get(y)! - dist.get(x)!).map((v) => `Simpul ${v}`),
      `Simpul ${a}, yang terjauh dari simpul 1 (jarak ${most}). Jalur terpanjang mana pun bisa ditukar ujungnya ke sana tanpa menjadi lebih pendek.`,
    ),
  }
  yield show('first', `Yang terjauh adalah simpul ${a}. Ia pasti ujung dari salah satu jalur terpanjang.`, (v) => (v === a ? 'active' : undefined))
  const b = yield* search(a, `Pencarian kedua: mulai dari simpul ${a}.`)
  const length = dist.get(b)!
  const route = [b]
  while (route[0] !== a) route.unshift(near(route[0]).find((v) => dist.get(v) === dist.get(route[0])! - 1)!)
  yield show('second', `Yang terjauh dari ${a} adalah ${b}, dengan jarak ${length}. Itulah diameternya: ${route.join(' → ')}.`, (v) => (route.includes(v) ? 'done' : undefined))
  return length
}
