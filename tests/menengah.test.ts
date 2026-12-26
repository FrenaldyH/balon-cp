/** Step generators of the second level (Menengah) against brute force. Same idea as topics.test.ts. */
import { describe, expect, test } from 'vitest'
import { randomParents, randomRing, type Edge, type WeightedEdge } from '../src/engine/graph.ts'
import { collect, rand } from '../src/engine/run.ts'
import type { ArrayPanel, GridPanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { assignJobs } from '../src/topics/bitmask-dp/steps.ts'
import { necklaces } from '../src/topics/burnside/steps.ts'
import { choose } from '../src/topics/combinatorics/steps.ts'
import { crt, type Rule } from '../src/topics/crt/steps.ts'
import { countMultiples } from '../src/topics/digit-dp/steps.ts'
import { discreteLog } from '../src/topics/discrete-log/steps.ts'
import { frog } from '../src/topics/dp-intro/steps.ts'
import { extgcd } from '../src/topics/euclid/steps.ts'
import { eulerTour } from '../src/topics/euler-tour/steps.ts'
import { countDivisors } from '../src/topics/factorization/steps.ts'
import { fenwick } from '../src/topics/fenwick/steps.ts'
import { floydWarshall } from '../src/topics/floyd-warshall/steps.ts'
import { solve } from '../src/topics/gauss/steps.ts'
import { countPaths } from '../src/topics/grid-paths/steps.ts'
import { sameSubstring } from '../src/topics/hashing/steps.ts'
import { mergeCost } from '../src/topics/interval-dp/steps.ts'
import { lcs } from '../src/topics/lcs/steps.ts'
import { lis } from '../src/topics/lis/steps.ts'
import { countSubsets } from '../src/topics/meet-in-the-middle/steps.ts'
import { countBelow } from '../src/topics/merge-sort-tree/steps.ts'
import { inverseTable } from '../src/topics/mod-inverse/steps.ts'
import { fastPower } from '../src/topics/modular/steps.ts'
import { kruskal } from '../src/topics/mst/steps.ts'
import { headCount } from '../src/topics/probability/steps.ts'
import { pruferCode } from '../src/topics/prufer/steps.ts'
import { allRoots } from '../src/topics/rerooting/steps.ts'
import { windowMax } from '../src/topics/sliding-window/steps.ts'
import { sparseMin } from '../src/topics/sparse-table/steps.ts'
import { meetingPoint } from '../src/topics/ternary-search/steps.ts'
import { topoOrder } from '../src/topics/toposort/steps.ts'
import { treeDiameter } from '../src/topics/tree-diameter/steps.ts'
import { bestParty } from '../src/topics/tree-dp/steps.ts'
import { fewestWalls } from '../src/topics/zero-one-bfs/steps.ts'
import { list, panel, quizzes, ROUNDS } from './helpers.ts'

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const subsets = <T>(a: T[]) => Array.from({ length: 1 << a.length }, (_, set) => a.filter((__, i) => (set >> i) & 1))
/** Text of the only orange cell in a table. */
const hot = (s: Step, i: number) => String(panel<TablePanel>(s, i).rows.flatMap((r) => r.cells).find((c) => c.tone === 'active')?.text)
const grows = (a: number[]) => a.every((v, i) => !i || a[i - 1] < v)

test('dp-intro: every sequence of jumps', () => {
  const brute = (h: number[], i = 0): number => (i === h.length - 1 ? 0 : Math.min(...[i + 1, i + 2].filter((j) => j < h.length).map((j) => Math.abs(h[i] - h[j]) + brute(h, j))))
  for (let k = 0; k < ROUNDS; k++) {
    const h = list(rand(2, 10), 0, 60)
    const { steps, value } = collect(frog(h))
    expect(value).toBe(brute(h))
    quizzes(steps, (right, _, after) => expect(String(panel<ArrayPanel>(after[0], 1).cells.find((c) => c.tone === 'active')!.text)).toBe(right))
    // The route that is shown at the end really costs that much.
    const route = panel<ArrayPanel>(steps[steps.length - 1], 0).cells.filter((c) => c.tone === 'done').map((c) => Number(c.text))
    expect(sum(route.slice(1).map((v, i) => Math.abs(v - route[i])))).toBe(value)
  }
})

test('grid-paths: walking every path', () => {
  const brute = (g: string[], i = 0, j = 0): number => (g[i]?.[j] !== '.' ? 0 : i === g.length - 1 && j === g[0].length - 1 ? 1 : brute(g, i + 1, j) + brute(g, i, j + 1))
  for (let k = 0; k < ROUNDS; k++) {
    const m = rand(1, 7)
    const g = Array.from({ length: rand(1, 5) }, () => list(m, 0, 4).map((v) => (v ? '.' : '#')).join(''))
    const { steps, value } = collect(countPaths(g))
    expect(value).toBe(brute(g))
    quizzes(steps, (right, _, after) => expect(String(panel<GridPanel>(after[0], 0).cells.find((c) => c.tone === 'active')!.text)).toBe(right))
  }
})

test('lis: all subsequences', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(1, 9), 0, 12)
    const { steps, value } = collect(lis(a))
    expect(value).toBe(Math.max(...subsets(a).filter(grows).map((s) => s.length)))
    quizzes(steps, (right, now, after) => {
      const tails = (s: Step) => panel<ArrayPanel>(s, 1).cells
      const at = tails(after[0]).findIndex((c) => c.tone === 'done')
      expect(right).toBe(at === tails(now).length ? `Ditambahkan sebagai panjang ${at + 1}` : `Mengganti ${tails(now)[at].text}`)
    })
  }
})

test('lcs: all subsequences of the first word', () => {
  const inside = (x: string[], s: string) => {
    let at = 0
    for (const ch of s) if (x[at] === ch) at++
    return at === x.length
  }
  for (let k = 0; k < ROUNDS; k++) {
    const word = () => list(rand(1, 7), 0, 2).map((v) => 'ABC'[v]).join('')
    const [s, t] = [word(), word()]
    const { steps, value } = collect(lcs(s, t))
    expect(value.length).toBe(Math.max(...subsets([...s]).filter((x) => inside(x, t)).map((x) => x.length)))
    expect(inside([...value], s) && inside([...value], t)).toBe(true)
    quizzes(steps, (right, _, after) => expect(hot(after[0], 0)).toBe(right))
  }
})

test('interval-dp: every merging order', () => {
  const brute = (a: number[]): number => (a.length < 2 ? 0 : Math.min(...a.slice(1).map((v, i) => v + a[i] + brute([...a.slice(0, i), a[i] + v, ...a.slice(i + 2)]))))
  for (let k = 0; k < ROUNDS / 3; k++) {
    const a = list(rand(2, 6), 1, 20)
    const { steps, value } = collect(mergeCost(a))
    expect(value).toBe(brute(a))
    quizzes(steps, (right, _, after) => expect(hot(after[0], 1)).toBe(right))
  }
})

test('bitmask-dp: every assignment', () => {
  const brute = (cost: number[][], used: number[] = []): number =>
    used.length === cost.length ? 0 : Math.min(...cost.map((_, j) => j).filter((j) => !used.includes(j)).map((j) => cost[used.length][j] + brute(cost, [...used, j])))
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 4)
    const cost = Array.from({ length: n }, () => list(n, 1, 30))
    const { steps, value } = collect(assignJobs(cost))
    expect(value).toBe(brute(cost))
    quizzes(steps, (right, _, after) => expect(hot(after[0], 1)).toBe(right))
  }
})

test('digit-dp: every number up to N', () => {
  const digits = (x: number) => sum([...String(x)].map(Number))
  for (let k = 0; k < ROUNDS; k++) {
    const [N, D] = [rand(1, k % 5 ? 999 : 20000), rand(2, 7)]
    const { steps, value } = collect(countMultiples(String(N), D))
    expect(value).toBe(Array.from({ length: N }, (_, i) => i + 1).filter((x) => digits(x) % D === 0).length)
    // The number of smaller choices is exactly how many prefixes move into the table.
    const filled = (s: Step) => panel<TablePanel>(s, 1).rows.map((r) => sum(r.cells.map((c) => Number(c.text))))
    quizzes(steps, (right, now, after) => expect(sum(filled(after[0])) - sum(filled(now))).toBe(Number(right)))
  }
})

describe('tree-dp', () => {
  test('all sets without neighbours', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 9)
      const parents = Array.from({ length: n - 1 }, (_, i) => rand(1, i + 1))
      const w = list(n, 1, 20)
      const { steps, value } = collect(bestParty(parents, w))
      const total = (set: number[]) => sum(set.map((v) => w[v - 1]))
      const fine = (set: number[]) => set.every((v) => v === 1 || !set.includes(parents[v - 2]))
      expect(value).toBe(Math.max(...subsets(w.map((_, i) => i + 1)).filter(fine).map(total)))
      const nodes = (s: Step) => panel<TreePanel>(s, 0).nodes
      const chosen = nodes(steps[steps.length - 1]).filter((v) => v.tone === 'done').map((v) => v.id)
      expect(fine(chosen) && total(chosen) === value).toBe(true)
      quizzes(steps, (right, _, after) => expect(nodes(after[0]).find((v) => v.tone === 'active')!.sub!.split(' | ')[0]).toBe(right))
    }
  })
})

/** All shortest distances by trying single edges until nothing improves. Index 0 is unused. */
function distances(n: number, edges: WeightedEdge[]) {
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (__, j) => (i === j ? 0 : Infinity)))
  for (let round = 0; round < n; round++)
    for (const row of d)
      for (const [a, b, w] of edges) {
        row[b] = Math.min(row[b], row[a] + w)
        row[a] = Math.min(row[a], row[b] + w)
      }
  return d
}
const treeEdges = (parents: number[]) => parents.map((p, i): WeightedEdge => [p, i + 2, 1])

test('sliding-window: every window', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(2, 12), 0, 9)
    const len = rand(1, a.length)
    const { steps, value } = collect(windowMax(a, len))
    expect(value).toEqual(a.slice(len - 1).map((_, i) => Math.max(...a.slice(i, i + len))))
    // The deque loses the dropped candidates and gains one.
    const size = (s: Step) => panel<ArrayPanel>(s, 1).cells.length
    quizzes(steps, (right, now, after) => expect(size(now) + 1 - size(after[0])).toBe(Number(right)))
  }
})

test('toposort: every edge points forward, and a cycle leaves nodes behind', () => {
  let stuck = 0
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 7)
    const all = Array.from({ length: n * n }, (_, i): Edge => [1 + Math.floor(i / n), 1 + (i % n)]).filter(([a, b]) => a !== b)
    const edges = all.sort(() => Math.random() - 0.5).slice(0, rand(1, n + 1))
    const { steps, value } = collect(topoOrder(n, edges))
    // Nodes that can be ordered are the ones no cycle leads to.
    let left = Array.from({ length: n }, (_, i) => i + 1)
    for (let old = -1; old !== left.length; ) {
      old = left.length
      left = left.filter((v) => edges.some(([a, b]) => b === v && left.includes(a)))
    }
    if (left.length) stuck++
    expect([...value, ...left].sort()).toEqual(Array.from({ length: n }, (_, i) => i + 1))
    for (const [a, b] of edges) if (value.includes(b)) expect(value.indexOf(a) >= 0 && value.indexOf(a) < value.indexOf(b)).toBe(true)
    const waiting = (s: Step) => panel<ArrayPanel>(s, 1).cells.map((c) => c.id)
    quizzes(steps, (right, now, after) => {
      const fresh = waiting(after[0]).filter((v) => !waiting(now).includes(v))
      expect(right).toBe(fresh.length ? `Simpul ${fresh.join(' dan ')}` : 'Tidak ada')
    })
  }
  expect(stuck).toBeGreaterThan(5)
})

test('mst: every set of n - 1 edges', () => {
  for (let k = 0; k < ROUNDS / 3; k++) {
    const n = rand(3, 5)
    const edges = randomRing(n, n > 4 ? 2 : 0, 9).slice(rand(0, 2))
    const { steps, value } = collect(kruskal(n, edges))
    const joins = (set: WeightedEdge[]) => distances(n, set)[1].slice(1).every((d) => d < Infinity)
    const totals = subsets(edges).filter((set) => set.length === n - 1 && joins(set)).map((set) => sum(set.map((e) => e[2])))
    expect(value).toBe(totals.length ? Math.min(...totals) : -1)
    quizzes(steps, (right, _, after) => expect(right).toBe(after[0].line === 'join' ? 'Dipakai' : 'Dilewati'))
  }
})

test('zero-one-bfs: repeated relaxation, and the route breaks that many walls', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const [n, m] = [rand(1, 5), rand(1, 6)]
    const g = Array.from({ length: n }, () => list(m, 0, 1).map((v) => '.#'[v]).join(''))
    const cost = (c: number) => (g.join('')[c] === '#' ? 1 : 0)
    const d = Array.from({ length: n * m }, (_, c) => (c ? Infinity : cost(0)))
    const next = (a: number, b: number) => (Math.abs(a - b) === m || (Math.abs(a - b) === 1 && Math.floor(a / m) === Math.floor(b / m)))
    for (let round = 0; round < n * m; round++) for (const a of d.keys()) for (const b of d.keys()) if (next(a, b)) d[b] = Math.min(d[b], d[a] + cost(b))
    const { steps, value } = collect(fewestWalls(g))
    expect(value).toBe(d[n * m - 1])
    const route = panel<GridPanel>(steps[steps.length - 1], 0).cells.filter((c) => c.tone === 'done').map((c) => Number(c.id))
    expect(route.includes(0) && route.includes(n * m - 1)).toBe(true)
    expect(sum(route.map(cost))).toBe(value)
    // The row in the deque stays sorted, which is what the method relies on.
    for (const s of steps) {
      const row = panel<ArrayPanel>(s, 1).cells.filter((c) => c.id !== 'more').map((c) => Number(c.text))
      expect(row).toEqual([...row].sort((a, b) => a - b))
    }
  }
})

test('floyd-warshall: repeated relaxation', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(3, 7)
    const edges = randomRing(n, n > 4 ? 2 : 0, 20).slice(rand(0, 3))
    if (!edges.length) continue
    const { steps, value } = collect(floydWarshall(n, edges))
    expect(value).toEqual(distances(n, edges).slice(1).map((r) => r.slice(1)))
    quizzes(steps, (right, _, after) => expect(hot(after[0], 1)).toBe(right))
  }
})

test('fenwick: plain sums', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(4, 12), 0, 20)
    const [q, p, x] = [rand(1, a.length), rand(1, a.length), rand(1, 9)]
    const { steps, value } = collect(fenwick(a, q, [p, x]))
    const total = sum(a.slice(0, q))
    expect(value).toEqual([total, total + (p <= q ? x : 0)])
    quizzes(steps, (right, _, after) => expect(`t[${Number(panel<ArrayPanel>(after[0], 1).cells.find((c) => c.tone === 'active')!.id) + 1}]`).toBe(right))
  }
})

test('sparse-table: the smallest of the range', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(2, 10), 0, 30)
    const l = rand(0, a.length - 1)
    const r = rand(l, a.length - 1)
    const { steps, value } = collect(sparseMin(a, [l, r]))
    expect(value).toBe(Math.min(...a.slice(l, r + 1)))
    quizzes(steps, (right, now) => {
      if (now.line === 'level') {
        const yellow = panel<ArrayPanel>(now, 0).cells.filter((c) => c.tone === 'candidate').map((c) => Number(c.text))
        expect(Number(right)).toBe(Math.min(...yellow))
      } else expect(Number(right) <= r - l + 1 && 2 * Number(right) > r - l + 1).toBe(true)
    })
  }
})

test('merge-sort-tree: counting one by one', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(k % 2 ? 8 : 4, 0, 12)
    const l = rand(0, a.length - 1)
    const r = rand(l, a.length - 1)
    const x = rand(0, 13)
    const { steps, value } = collect(countBelow(a, [l, r], x))
    expect(value).toBe(a.slice(l, r + 1).filter((v) => v < x).length)
    quizzes(steps, (right, now) => {
      const block = panel<TablePanel>(now, 1).rows.flatMap((row) => row.cells).filter((c) => c.tone === 'active').map((c) => Number(c.text))
      expect(Number(right)).toBe(block.filter((v) => v < x).length)
    })
  }
})

test('tree-diameter, rerooting: all pairs of nodes', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(3, 11), rand(1, 6))
    const d = distances(parents.length + 1, treeEdges(parents)).slice(1).map((r) => r.slice(1))
    const ends = collect(treeDiameter(parents))
    expect(ends.value).toBe(Math.max(...d.flat()))
    // The promised node is an end of a longest path, and no wrong option is as far from node 1.
    quizzes(ends.steps, (right, now) => {
      const far = (option: string) => Number(option.replace('Simpul ', '')) - 1
      expect(Math.max(...d[far(right)])).toBe(ends.value)
      for (const o of now.ask!.options) if (o !== right) expect(d[0][far(o)]).toBeLessThan(d[0][far(right)])
    })
    const all = collect(allRoots(parents))
    expect(all.value).toEqual(d.map(sum))
    quizzes(all.steps, (right, _, after) => expect(panel<TreePanel>(after[0], 0).nodes.find((v) => v.tone === 'active')!.sub!.split(' | ')[1]).toBe(right))
  }
})

test('euler-tour: climbing from every node', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(2, 10), rand(1, 6))
    const n = parents.length + 1
    const w = list(n, 1, 20)
    const q = rand(1, n)
    const under = (v: number): boolean => v === q || (v > 1 && under(parents[v - 2]))
    const { steps, value } = collect(eulerTour(parents, w, q))
    expect(value).toBe(sum(w.filter((_, i) => under(i + 1))))
    quizzes(steps, (right, _, after) => {
      const at = panel<ArrayPanel>(after[0], 1).cells.flatMap((c, i) => (c.tone ? [i] : []))
      expect(right).toBe(`Indeks ${at[0]} sampai ${at[at.length - 1]}`)
    })
  }
})

test('ternary-search: every meeting point', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const houses = list(rand(2, 8), 0, 15)
    const f = (x: number) => sum(houses.map((h) => Math.abs(h - x)))
    const { steps, value } = collect(meetingPoint(houses))
    expect(value).toBe(Math.min(...Array.from({ length: 16 }, (_, x) => f(x))))
    quizzes(steps, (right, _, after) => expect(right.startsWith(after[0].line === 'right' ? 'Kanan' : 'Kiri')).toBe(true))
  }
})

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i)

test('meet-in-the-middle: all subsets', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(2, 6), 0, 9)
    const x = rand(0, 25)
    const { steps, value } = collect(countSubsets(a, x))
    expect(value).toBe(subsets(a).filter((s) => sum(s) === x).length)
    quizzes(steps, (right, now) => expect(Number(panel<ArrayPanel>(now, 1).cells.find((c) => c.tone === 'active')!.text) + Number(right)).toBe(x))
  }
})

test('euclid: the largest common divisor, and only one right option', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const [a, b] = [rand(1, 200), rand(1, 200)]
    const { steps, value } = collect(extgcd(a, b))
    const [g, x, y] = value
    expect(g).toBe(Math.max(...upTo(201).filter((d) => d && a % d === 0 && b % d === 0)))
    expect(a * x + b * y).toBe(g)
    quizzes(steps, (right, now, after) => {
      if (now.line === 'back') return expect(String(panel<TablePanel>(after[0], 0).rows.flatMap((r) => r.cells).filter((c) => c.tone === 'active')[5].text)).toBe(right)
      for (const o of now.ask!.options) {
        const [p, q] = o.split(' dan ').map(Number)
        expect(gcd(p, q) === g).toBe(o === right)
      }
    })
  }
})

test('factorization: divisors counted one by one', () => {
  for (let n = 2; n < 1500; n++) {
    const { steps, value } = collect(countDivisors(n))
    expect(value).toBe(upTo(n + 1).filter((d) => d && n % d === 0).length)
    for (const s of steps) for (const i of [0, 1]) expect(panel<ArrayPanel>(s, i).cells.length).toBeLessThanOrEqual(panel<ArrayPanel>(s, i).slots!)
    const factors = panel<ArrayPanel>(steps[steps.length - 1], 1).cells
    expect(factors.reduce((p, c) => p * Number(c.text) ** Number(c.sub), 1)).toBe(n)
  }
})

test('modular, mod-inverse, combinatorics: plain arithmetic', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const [a, b, m] = [rand(0, 50), rand(1, 200), rand(2, 99)]
    const pow = collect(fastPower(a, b, m))
    expect(pow.value).toBe(Number(BigInt(a) ** BigInt(b) % BigInt(m)))
    // A skipped bit has no step of its own, so the result is read from whatever comes next.
    quizzes(pow.steps, (right, _, after) => expect(String(panel<ArrayPanel>(after[0], 2).cells[0].text)).toBe(right))

    const p = [5, 7, 11, 13][rand(0, 3)]
    const v = rand(1, p - 1)
    const inv = collect(inverseTable(p, v))
    expect((inv.value * v) % p).toBe(1)
    quizzes(inv.steps, (right, now) => {
      const i = Number(panel<ArrayPanel>(now, 0).cells.find((c) => c.tone === 'active')!.text)
      for (const o of now.ask!.options) expect((Number(o) * i) % p === 1).toBe(o === right)
    })

    const n = rand(2, 11)
    const r = rand(0, n)
    const { steps, value } = collect(choose(n, r))
    expect(value).toBe(subsets(upTo(n)).filter((s) => s.length === r).length % 101)
    quizzes(steps, (right, now) => {
      if (now.line === 'ask') expect(right).toBe(`f[${n}] × g[${r}] × g[${n - r}]`)
      else expect(Number(right)).toBe(upTo(panel<ArrayPanel>(now, 0).cells.findIndex((c) => c.tone === 'active') + 1).reduce((f, i) => (f * (i || 1)) % 101, 1))
    })
  }
})

test('crt: every number up to the product', () => {
  let none = 0
  for (let k = 0; k < ROUNDS; k++) {
    const rules = list(rand(2, 3), 2, 12).map((m): Rule => [rand(0, m - 1), m])
    const all = rules.reduce((s, [, m]) => s * m, 1)
    const { steps, value } = collect(crt(rules))
    expect(value).toBe(upTo(all).findIndex((x) => rules.every(([r, m]) => x % m === r)))
    if (value < 0) none++
    for (const s of steps) expect(panel<ArrayPanel>(s, 1).cells.length).toBeLessThanOrEqual(panel<ArrayPanel>(s, 1).slots!)
  }
  expect(none).toBeGreaterThan(5)
})

test('gauss: every assignment modulo 7', () => {
  let single = 0
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 3)
    const a = Array.from({ length: n }, () => list(n + 1, 0, 6))
    const found = upTo(7 ** n).map((c) => upTo(n).map((i) => Math.floor(c / 7 ** i) % 7)).filter((x) => a.every((row) => sum(x.map((v, i) => v * row[i])) % 7 === row[n]))
    const { steps, value } = collect(solve(a))
    if (found.length === 1) single++
    expect(value).toEqual(found.length === 1 ? found[0] : [])
    // The multiplier really turns the stressed coefficient into 1 or 0.
    quizzes(steps, (right, now, after) => {
      const before = panel<TablePanel>(now, 0).rows.flatMap((r, i) => r.cells.flatMap((c, j) => (c.tone === 'active' ? [[i, j]] : [])))[0]
      expect(panel<TablePanel>(after[0], 0).rows[before[0]].cells[before[1]].text).toBe(now.line === 'scale' ? 1 : 0)
      expect(right).toBeTruthy()
    })
  }
  expect(single).toBeGreaterThan(50)
})

test('probability: every outcome', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const p = list(rand(2, 6), 0, 10).map((v) => v * 10)
    const { steps, value } = collect(headCount(p))
    const chance = (set: number[]) => p.reduce((s, v, i) => (s * (set.includes(i) ? v : 100 - v)) / 100, 1)
    const all = subsets(p.map((_, i) => i))
    expect(value).toBeCloseTo(sum(all.map((s) => s.length * chance(s))), 9)
    const last = panel<TablePanel>(steps[steps.length - 1], 1).rows[p.length].cells
    last.forEach((c, j) => expect(Number(c.text)).toBeCloseTo(sum(all.filter((s) => s.length === j).map(chance)), 2))
    quizzes(steps, (right, _, after) => expect(hot(after[0], 1)).toBe(right))
  }
})

test('burnside: every colouring', () => {
  for (let n = 3; n <= 7; n++)
    for (let c = 1; c <= 3; c++) {
      const all = upTo(c ** n).map((x) => upTo(n).map((i) => Math.floor(x / c ** i) % c).join(''))
      const { steps, value } = collect(necklaces(n, c))
      expect(value).toBe(new Set(all.map((s) => upTo(n).map((r) => s.slice(r) + s.slice(0, r)).sort()[0])).size)
      const fixed = panel<ArrayPanel>(steps[steps.length - 1], 1).cells.map((x) => x.text)
      expect(fixed).toEqual(upTo(n).map((r) => all.filter((s) => s.slice(r) + s.slice(0, r) === s).length))
    }
})

test('discrete-log: every exponent', () => {
  let none = 0
  for (let k = 0; k < ROUNDS * 3; k++) {
    const m = rand(3, 99)
    const a = rand(2, 99)
    if (gcd(a, m) > 1) continue
    const b = rand(1, m - 1)
    const powers = [1 % m]
    while (powers.length < m) powers.push((powers[powers.length - 1] * a) % m)
    const { value } = collect(discreteLog(a, b, m))
    expect(value).toBe(powers.indexOf(b))
    if (value < 0) none++
  }
  expect(none).toBeGreaterThan(20)
})

test('hashing: the pieces themselves', () => {
  let collisions = 0
  for (let k = 0; k < ROUNDS * 4; k++) {
    const s = list(rand(3, 11), 0, 2).map((v) => 'abc'[v]).join('')
    const len = rand(1, Math.min(4, s.length))
    const [i, j] = list(2, 0, s.length - len)
    const { steps, value } = collect(sameSubstring(s, i, j, len))
    expect(value).toBe(s.slice(i, i + len) === s.slice(j, j + len))
    const plain = (w: string) => [...w].reduce((h, ch) => (h * 10 + ch.charCodeAt(0) - 96) % 97, 0)
    quizzes(steps, (right, now) => {
      const cells = panel<ArrayPanel>(now, 0).cells
      const word = cells.filter((c) => c.tone === 'active' || (now.line === 'add' && c.tone === 'candidate')).map((c) => c.text).join('')
      expect(Number(right)).toBe(plain(word))
    })
    if (steps[steps.length - 1].note.includes('tabrakan')) collisions++
  }
  expect(collisions).toBeLessThan(60)
})

test('prufer: the code gives the tree back', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(3, 11), rand(1, 8))
    const n = parents.length + 1
    const { steps, value } = collect(pruferCode(parents))
    expect(value.length).toBe(n - 2)
    const degree = upTo(n + 1).map((v) => 1 + value.filter((x) => x === v).length)
    const edges: string[] = []
    const join = (a: number, b: number) => edges.push(`${Math.min(a, b)}-${Math.max(a, b)}`)
    for (const v of value) {
      const leaf = degree.findIndex((d, u) => u > 0 && d === 1)
      join(leaf, v)
      degree[leaf]--
      degree[v]--
    }
    const [a, b] = degree.flatMap((d, u) => (u && d === 1 ? [u] : []))
    join(a, b)
    expect(edges.sort()).toEqual(parents.map((p, i) => `${p}-${i + 2}`).sort())
    quizzes(steps, (right, _, after) => expect(String(panel<ArrayPanel>(after[0], 1).cells.find((c) => c.tone === 'active')!.text)).toBe(right))
  }
})
