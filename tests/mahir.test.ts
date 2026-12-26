/** Step generators of the third level (Mahir) against brute force. Same idea as menengah.test.ts. */
import { expect, test } from 'vitest'
import { randomParents, randomRing } from '../src/engine/graph.ts'
import { collect, rand } from '../src/engine/run.ts'
import type { ArrayPanel, GridPanel, Step, TablePanel, TextPanel, TreePanel } from '../src/engine/types.ts'
import { countSums } from '../src/topics/bitset/steps.ts'
import { centroids } from '../src/topics/centroid/steps.ts'
import { SIZE, sparseSum } from '../src/topics/dynamic-segtree/steps.ts'
import { pathSum } from '../src/topics/hld/steps.ts'
import { divisibleByAny } from '../src/topics/inclusion-exclusion/steps.ts'
import { reachable } from '../src/topics/kruskal-tree/steps.ts'
import { lazyAdd } from '../src/topics/lazy-segtree/steps.ts'
import { fibonacci } from '../src/topics/matrix-exp/steps.ts'
import { distinctByMo } from '../src/topics/mo/steps.ts'
import { distinctBySweep } from '../src/topics/offline-sweep/steps.ts'
import { rectangleSum } from '../src/topics/range-2d/steps.ts'
import { coloursBelow } from '../src/topics/small-to-large/steps.ts'
import { subsetSums } from '../src/topics/sos-dp/steps.ts'
import { blockSum } from '../src/topics/sqrt/steps.ts'
import { list, panel, quizzes, ROUNDS } from './helpers.ts'

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const range = (n: number) => {
  const l = rand(0, n - 1)
  return [l, rand(l, n - 1)]
}
/** Text of the only orange node in a tree. */
const hotNode = (s: Step) => String(panel<TreePanel>(s, 0).nodes.find((v) => v.tone === 'active')?.text)

test('lazy-segtree: a plain array', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = 2 ** rand(1, 3)
    const a = list(n, 0, 20)
    const [[l, r], [from, to], x] = [range(n), range(n), rand(1, 9)]
    const { steps, value } = collect(lazyAdd(a, [l, r, x], [from, to]))
    const after = a.map((v, i) => (i >= l && i <= r ? v + x : v))
    expect(value).toBe(sum(after.slice(from, to + 1)))
    quizzes(steps, (right, _, next) => expect(hotNode(next[0])).toBe(right))
    // The root is right at any time after the update, and leaves plus open promises give the new array.
    const nodes = panel<TreePanel>(steps[steps.length - 1], 0).nodes
    expect(nodes[0].text).toBe(sum(after))
    const owed = (id: number): number => (id > 1 ? Number(/\+(\d+)$/.exec(nodes[(id >> 1) - 1].sub!)?.[1] ?? 0) + owed(id >> 1) : 0)
    expect(nodes.slice(n - 1).map((v) => Number(v.text) + owed(v.id))).toEqual(after)
  }
})

test('sqrt: a plain array', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(4, 12), 0, 20)
    const [p, x] = [rand(0, a.length - 1), rand(0, 20)]
    const [l, r] = range(a.length)
    const { steps, value } = collect(blockSum(a, [p, x], [l, r]))
    a[p] = x
    expect(value).toBe(sum(a.slice(l, r + 1)))
    quizzes(steps, (right, _, next) => expect(next[0].line).toBe(right.includes('blok') ? 'block' : 'single'))
  }
})

test('mo and offline-sweep: the values of every query', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(3, 9), 1, 5)
    const q = upTo(rand(1, 4)).map(() => range(a.length))
    const want = q.map(([l, r]) => new Set(a.slice(l, r + 1)).size)
    const mo = collect(distinctByMo(a, q))
    expect(mo.value).toEqual(want)
    // The announced walk is the number of moves until the next answer.
    quizzes(mo.steps, (right, _, next) => expect(next.findIndex((s) => s.line === 'answer')).toBe(Number(right)))
    const sweep = collect(distinctBySweep(a, q))
    expect(sweep.value).toEqual(want)
    quizzes(sweep.steps, (right, now) => {
      const row = panel<TablePanel>(now, 2).rows.find((r) => r.cells[0].tone === 'active')!
      expect(Number(right)).toBe(want[Number(row.head.slice(1)) - 1])
    })
  }
})

test('dynamic-segtree: a plain array', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const points = upTo(rand(1, 5)).map(() => [rand(0, SIZE - 1), rand(1, 9)])
    const [l, r] = range(SIZE)
    const { steps, value } = collect(sparseSum(points, [l, r]))
    expect(value).toBe(sum(points.filter(([p]) => p >= l && p <= r).map(([, x]) => x)))
    const size = (s: Step) => panel<TreePanel>(s, 0).nodes.length
    // The tree grows by exactly as many nodes as the answer says.
    quizzes(steps, (right, now, next) => {
      const end = next.findIndex((s) => s.line !== 'create' && s.line !== 'down')
      expect(size(next[end - 1]) - size(now)).toBe(Number(right))
    })
    for (const s of steps) {
      const known = new Set(panel<TreePanel>(s, 0).nodes.map((v) => v.id))
      for (const v of panel<TreePanel>(s, 0).nodes) expect(v.parent === null || known.has(v.parent)).toBe(true)
    }
  }
})

test('range-2d: a plain grid', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const g = upTo(4).map(() => list(4, 0, 9))
    const [r, c, x] = [rand(1, 4), rand(1, 4), rand(1, 9)]
    const [[r1, r2], [c1, c2]] = [range(4), range(4)].map((p) => p.map((v) => v + 1))
    const { steps, value } = collect(rectangleSum(g, [r, c, x], [r1, c1, r2, c2]))
    g[r - 1][c - 1] += x
    expect(value).toBe(sum(g.slice(r1 - 1, r2).flatMap((row) => row.slice(c1 - 1, c2))))
    const cells = (s: Step, i: number) => panel<TablePanel>(s, i).rows.flatMap((row) => row.cells)
    quizzes(steps, (right, _, next) => expect(cells(next[0], 1).filter((v) => v.tone === 'active').length).toBe(Number(right)))
    // The orange block of the grid really adds up to the orange cell of the tree.
    for (const s of steps.filter((v) => v.line === 'prefix')) {
      const [block, node] = [0, 1].map((i) => sum(cells(s, i).filter((v) => v.tone === 'active').map((v) => Number(v.text))))
      expect(block).toBe(node)
    }
  }
})

test('bitset: all subsets', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const w = list(rand(1, 5), 1, 5)
    const { steps, value } = collect(countSums(w))
    const sums = new Set(Array.from({ length: 1 << w.length }, (_, pick) => sum(w.filter((__, i) => (pick >> i) & 1))))
    expect(value).toBe(sums.size)
    const bits = (s: Step) => panel<TextPanel>(s, 0).rows[0].cells.map((c) => Number(c.text))
    expect(bits(steps[steps.length - 1]).flatMap((v, i) => (v ? [i] : []))).toEqual([...sums].sort((a, b) => a - b))
    quizzes(steps, (right, _, next) => expect(sum(bits(next[0]))).toBe(Number(right)))
  }
})

test('small-to-large: walking up from every node', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(2, 10), rand(1, 9))
    const colour = list(parents.length + 1, 1, 5)
    const below = colour.map(() => new Set<number>())
    colour.forEach((c, i) => {
      for (let v = i + 1; v; v = v === 1 ? 0 : parents[v - 2]) below[v - 1].add(c)
    })
    const { steps, value } = collect(coloursBelow(parents, colour))
    expect(value.answers).toEqual(below.map((s) => s.size))
    const cells = (s: Step, i: number) => panel<ArrayPanel>(s, i).cells.length
    for (const s of steps.filter((v) => v.line === 'swap')) expect(cells(s, 1)).toBeGreaterThanOrEqual(cells(s, 2))
    expect(value.moves).toBe(sum(steps.filter((v) => v.line === 'swap').map((s) => cells(s, 2))))
    quizzes(steps, (right, _, next) => expect(cells(next[0], 1)).toBe(Number(right)))
  }
})

test('hld: walking the path', () => {
  for (let k = 0; k < ROUNDS * 2; k++) {
    const parents = randomParents(rand(2, 11), rand(1, 10))
    const n = parents.length + 1
    const w = list(n, 1, 20)
    const [a, b] = list(2, 1, n)
    const path: number[] = []
    // The larger number is never an ancestor of the smaller one, so it can move up safely.
    let [x, y] = [a, b]
    while (x !== y) {
      if (x < y) [x, y] = [y, x]
      path.push(x)
      x = parents[x - 2]
    }
    path.push(x)
    const { steps, value } = collect(pathSum(parents, w, a, b))
    expect(value).toBe(sum(path.map((v) => w[v - 1])))
    const done = panel<TreePanel>(steps[steps.length - 1], 0).nodes.filter((v) => v.tone === 'done')
    expect(done.map((v) => v.id)).toEqual(path.sort((p, q) => p - q))
    quizzes(steps, (right, now, next) => {
      const hot = panel<TreePanel>(next[0], 0).nodes.filter((v) => v.tone === 'active').map((v) => String(v.id))
      expect(hot).toContain(right)
      if (now.line === 'choose') expect(hot[hot.length - 1]).toBe(right)
    })
  }
})

test('centroid: no piece is larger than half', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(3, 11), rand(1, 10))
    const n = parents.length + 1
    const edges = parents.map((p, i) => [p, i + 2])
    /** Nodes connected to v without passing through `cut`. */
    const piece = (v: number, cut: Set<number>) => {
      const seen = new Set([v])
      for (const u of seen) for (const [a, b] of edges) for (const [p, q] of [[a, b], [b, a]]) if (p === u && !cut.has(q)) seen.add(q)
      return seen
    }
    const { steps, value } = collect(centroids(parents))
    expect(value.map((f) => f.node).sort((a, b) => a - b)).toEqual(upTo(n))
    // Two nodes may balance the tree equally well. The page promises the one closer to node 1.
    const balanced = upTo(n).filter((v) => edges.flat().every((w, i, all) => all[i ^ 1] !== v || 2 * piece(w, new Set([v])).size <= n))
    expect(value[0].node).toBe(Math.min(...balanced))
    const cut = new Set<number>()
    for (const { node, above, level } of value) {
      const total = piece(node, cut).size
      cut.add(node)
      for (const [a, b] of edges) for (const [p, q] of [[a, b], [b, a]]) if (p === node && !cut.has(q)) expect(2 * piece(q, cut).size).toBeLessThanOrEqual(total)
      expect(level).toBe(above ? value.find((f) => f.node === above)!.level + 1 : 1)
    }
    quizzes(steps, (right, _, next) => {
      const taken = next.find((s) => s.line === 'remove')!
      expect(hotNode(taken)).toBe(right)
    })
  }
})

test('kruskal-tree: flooding along light edges', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(5, 6)
    const edges = randomRing(n, rand(0, 2), 9).slice(0, rand(2, 8))
    const [start, limit] = [rand(1, n), rand(1, 10)]
    const seen = new Set([start])
    for (const u of seen) for (const [a, b, w] of edges) if (w <= limit) for (const [p, q] of [[a, b], [b, a]]) if (p === u) seen.add(q)
    const { steps, value } = collect(reachable(n, edges, start, limit))
    expect(value).toBe(seen.size)
    const count = (s: Step) => panel<TreePanel>(s, 1).nodes.length
    quizzes(steps, (right, now, next) => {
      if (now.line === 'climb') expect(Number(right)).toBe(seen.size)
      else expect(count(next[0]) - count(now)).toBe(right.startsWith('Simpul baru') ? 1 : 0)
    })
    // Weights never decrease on the way up.
    const nodes = panel<TreePanel>(steps[steps.length - 1], 1).nodes
    const weight = (id: number) => Number(/^≤(\d+)$/.exec(String(nodes.find((v) => v.id === id)!.text))?.[1] ?? 0)
    for (const v of nodes) if (v.parent !== null) expect(weight(v.parent)).toBeGreaterThanOrEqual(weight(v.id))
  }
})

test('matrix-exp: adding one step at a time', () => {
  const f = [0, 1]
  for (let n = 1; n <= 31; n++) {
    f.push(f[n] + f[n - 1])
    const { steps, value } = collect(fibonacci(n))
    expect(value).toBe(f[n])
    quizzes(steps, (right, _, next) => expect(panel<TablePanel>(next[0], 1).rows[0].cells[1].text).toBe(Number(right)))
  }
})

test('sos-dp: every pair of masks', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const f = list(2 ** rand(2, 3), 0, 9)
    const { steps, value } = collect(subsetSums(f))
    expect(value).toEqual(f.map((_, mask) => sum(f.filter((__, sub) => (sub & mask) === sub))))
    quizzes(steps, (right, _, next) => {
      const hot = panel<TablePanel>(next[0], 0).rows.flatMap((r) => r.cells).find((c) => c.tone === 'active')!
      expect(String(hot.text)).toBe(right)
    })
  }
})

test('inclusion-exclusion: trial division', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(6, 30)
    const d = [...new Set(list(3, 2, 15))]
    if (d.length < 2) continue
    const { steps, value } = collect(divisibleByAny(n, d))
    const hit = upTo(n).filter((v) => d.some((x) => v % x === 0))
    expect(value).toBe(hit.length)
    expect(panel<GridPanel>(steps[steps.length - 1], 0).cells.filter((c) => c.tone === 'done').map((c) => c.id)).toEqual(hit)
    quizzes(steps, (right, _, next) => {
      const [word, count] = right.split(' ')
      expect(panel<ArrayPanel>(next[0], 1).cells.at(-1)!.text).toBe(`${word === 'Ditambah' ? '+' : '−'}${count}`)
    })
  }
})
