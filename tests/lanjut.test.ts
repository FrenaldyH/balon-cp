/** Step generators of the fourth level (Lanjut) against brute force. Same idea as menengah.test.ts. */
import { expect, test } from 'vitest'
import { neighbours, randomPairs, type Edge, type WeightedEdge } from '../src/engine/graph.ts'
import { collect, rand } from '../src/engine/run.ts'
import type { ArrayPanel, GraphPanel, GridPanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { bellmanFord } from '../src/topics/bellman-ford/steps.ts'
import bipartite from '../src/topics/bipartite-matching/index.ts'
import { matching } from '../src/topics/bipartite-matching/steps.ts'
import { mustPass } from '../src/topics/block-cut-tree/steps.ts'
import { lowLink } from '../src/topics/bridges/steps.ts'
import { countTilings } from '../src/topics/broken-profile/steps.ts'
import { eulerPath } from '../src/topics/euler-path/steps.ts'
import { boundedFlow } from '../src/topics/flow-lower-bound/steps.ts'
import { hungarian } from '../src/topics/hungarian/steps.ts'
import { findHidden } from '../src/topics/interactive/steps.ts'
import { minCostFlow } from '../src/topics/min-cost-flow/steps.ts'
import { minCut } from '../src/topics/min-cut/steps.ts'
import { scc } from '../src/topics/scc/steps.ts'
import { twoSat } from '../src/topics/two-sat/steps.ts'
import { list, panel, quizzes, ROUNDS, toned } from './helpers.ts'

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const shuffled = <T>(a: T[]) => a.toSorted(() => Math.random() - 0.5)
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number)
/** Random directed edges without repeats. */
const arrows = (n: number, m: number): Edge[] => shuffled(upTo(n).flatMap((a) => upTo(n).filter((b) => b !== a).map((b): Edge => [a, b]))).slice(0, m)
/** Nodes reached from `s` through the given directed edges. */
function reach(s: number, edges: number[][]) {
  const seen = new Set([s])
  for (const u of seen) for (const [a, b] of edges) if (a === u) seen.add(b)
  return seen
}
const twoWay = (edges: number[][]) => edges.flatMap(([a, b]) => [[a, b], [b, a]])
/** Every order of the items. */
const orders = <T>(a: T[]): T[][] => (a.length ? a.flatMap((x, i) => orders(a.toSpliced(i, 1)).map((rest) => [x, ...rest])) : [[]])
/** Calls `check` with every whole flow within the limits [least, most], and the balance of each node. */
function everyFlow(n: number, limits: number[][], check: (flow: number[], balance: number[]) => void) {
  const flow: number[] = []
  const balance = Array<number>(n + 1).fill(0)
  const next = (k: number) => {
    if (k === limits.length) return check(flow, balance)
    const [a, b, lo, hi] = limits[k]
    for (let f = lo; f <= hi; f++) {
      flow[k] = f
      balance[a] -= f
      balance[b] += f
      next(k + 1)
      balance[a] += f
      balance[b] -= f
    }
  }
  next(0)
}
const settled = (n: number, balance: number[]) => upTo(n).every((v) => v === 1 || v === n || !balance[v])

test('interactive: the answer matches, and the hidden numbers stay hidden', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = shuffled(upTo(rand(2, 8)))
    const { steps, value } = collect(findHidden(a))
    const order = panel<ArrayPanel>(steps[steps.length - 1], 2).cells.map((c) => Number(c.text))
    expect(order.map((p) => a[p - 1])).toEqual(upTo(a.length))
    expect(value).toBeLessThanOrEqual(upTo(a.length).reduce((sum, i) => sum + Math.ceil(Math.log2(i)), 0))
    expect(steps.filter((s) => s.line === 'ask').length).toBe(value)
    for (const s of steps.slice(0, -1)) expect(panel<ArrayPanel>(s, 0).cells.every((c) => c.text === '?')).toBe(true)
    // Every reply in the conversation is true.
    for (const r of panel<TablePanel>(steps[steps.length - 1], 1).rows) {
      if (!r.cells[0].text) continue
      const [i, j] = numbers(String(r.cells[0].text))
      expect(r.cells[1].text).toBe(a[i - 1] < a[j - 1] ? 'YES' : 'NO')
    }
    quizzes(steps, (right, _, next) => expect(toned(panel<ArrayPanel>(next[0], 0).cells, 'candidate').map((id) => `Posisi ${Number(id) + 1}`)).toEqual([right]))
  }
})

test('bellman-ford: all walks of n - 1 edges, and one more round for cycles', () => {
  let cycles = 0
  for (let k = 0; k < ROUNDS * 2; k++) {
    const n = rand(2, 6)
    const edges = arrows(n, rand(1, 10)).map(([a, b]): WeightedEdge => [a, b, rand(-3, 9)])
    const { steps, value } = collect(bellmanFord(n, edges))
    let d = [0, 0, ...Array<number>(n - 1).fill(Infinity)]
    const round = () => d.map((x, v) => Math.min(x, ...edges.filter(([, b]) => b === v).map(([a, , w]) => d[a] + w)))
    for (let i = 1; i < n; i++) d = round()
    const bad = round().some((x, v) => x < d[v])
    expect(value).toEqual(bad ? null : d.slice(1).map((x) => (x === Infinity ? undefined : x)))
    if (bad) {
      cycles++
      const hot = panel<GraphPanel>(steps[steps.length - 1], 0).edges.filter((e) => e.tone === 'active')
      expect(hot.reduce((sum, e) => sum + edges.find(([a, b]) => a === e.from && b === e.to)![2], 0)).toBeLessThan(0)
      expect(new Set(hot.map((e) => e.from))).toEqual(new Set(hot.map((e) => e.to)))
    }
    quizzes(steps, (right, _, next) => expect(toned(panel<ArrayPanel>(next[0], 1).cells, 'active').map((id) => String(panel<ArrayPanel>(next[0], 1).cells.find((c) => c.id === id)!.text))).toEqual([right]))
  }
  expect(cycles).toBeGreaterThan(10)
})

test('scc: reachability both ways, numbered in topological order', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 8)
    const edges = arrows(n, rand(1, 14))
    const { steps, value } = collect(scc(n, edges))
    const can = [new Set<number>(), ...upTo(n).map((v) => reach(v, edges))]
    for (const u of upTo(n)) for (const v of upTo(n)) expect(value[u - 1] === value[v - 1]).toBe(can[u].has(v) && can[v].has(u))
    for (const [a, b] of edges) expect(value[a - 1]).toBeLessThanOrEqual(value[b - 1])
    quizzes(steps, (right, _, next) => expect(toned(panel<GraphPanel>(next[0], 0).nodes, 'active')).toEqual(numbers(right)))
  }
})

test('two-sat: every choice of values', () => {
  let possible = 0
  for (let k = 0; k < ROUNDS * 2; k++) {
    const n = rand(2, 4)
    const lit = () => rand(1, n) * (rand(0, 1) || -1)
    const clauses = list(rand(1, 7), 0, 0).map(() => [lit(), lit()]).filter(([x, y]) => x !== -y)
    if (!clauses.length) continue
    const fits = (values: boolean[]) => clauses.every((c) => c.some((x) => values[Math.abs(x) - 1] === x > 0))
    const any = Array.from({ length: 1 << n }, (_, mask) => fits(upTo(n).map((v) => ((mask >> (v - 1)) & 1) === 1))).some(Boolean)
    const { steps, value } = collect(twoSat(n, clauses))
    expect(value !== null).toBe(any)
    if (value) expect(fits(value)).toBe(true)
    possible += Number(any)
    quizzes(steps, (right, _, next) => {
      const { nodes, edges } = panel<GraphPanel>(next[0], 0)
      const name = (id: number) => nodes.find((v) => v.id === id)!.text
      expect(new Set(edges.filter((e) => e.tone === 'active').map((e) => `${name(e.from)} → ${name(e.to)}`))).toEqual(new Set(right.split(' dan ')))
    })
  }
  expect(possible).toBeGreaterThan(20)
  expect(possible).toBeLessThan(ROUNDS * 2 - 20)
})

test('bridges: removing every edge and every node', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(5, 8)
    const edges = randomPairs(n, rand(n - 2, n + 3))
    const { steps, value } = collect(lowLink(n, edges))
    const parts = (nodes: number[], es: Edge[]) => new Set(nodes.map((v) => Math.min(...reach(v, twoWay(es))))).size
    const whole = parts(upTo(n), edges)
    const key = ([a, b]: Edge) => `${Math.min(a, b)}-${Math.max(a, b)}`
    expect(new Set(value.bridges.map(key))).toEqual(new Set(edges.filter((e) => parts(upTo(n), edges.filter((x) => x !== e)) > whole).map(key)))
    expect(value.cuts).toEqual(upTo(n).filter((v) => parts(upTo(n).filter((x) => x !== v), edges.filter((e) => !e.includes(v))) > whole))
    quizzes(steps, (right, _, next) => expect(next[0].note.includes('bukan jembatan')).toBe(right === 'Bukan jembatan'))
  }
})

test('euler-path: every edge once, or proof that it cannot be done', () => {
  let found = 0
  for (let k = 0; k < ROUNDS * 2; k++) {
    const n = rand(5, 7)
    const edges = randomPairs(n, rand(3, 7))
    const { steps, value } = collect(eulerPath(n, edges))
    /** Whether a walk from u can use all edges in `left`. */
    const walk = (u: number, left: Edge[]): boolean => !left.length || left.some((e) => e.includes(u) && walk(e[0] === u ? e[1] : e[0], left.filter((x) => x !== e)))
    expect(value.length > 0).toBe(upTo(n).some((v) => walk(v, edges)))
    if (value.length) {
      found++
      const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`
      expect(value.slice(1).map((v, i) => key(value[i], v)).sort()).toEqual(edges.map(([a, b]) => key(a, b)).sort())
      const odd = neighbours(n, edges).map((l) => l.length % 2)
      if (odd.includes(1)) expect(value[0]).toBe(odd.indexOf(1))
    }
    quizzes(steps, (right, now, next) => {
      if (now.line === 'degree') return expect(right === 'Rutenya tidak ada').toBe(next[0].line === 'fail')
      expect(right).toBe(`Tulis ${panel<ArrayPanel>(next[0], 2).cells.at(-1)!.text}, lalu mundur`)
    })
  }
  expect(found).toBeGreaterThan(20)
})

test('min-cut: every split of the nodes', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 7)
    const edges = arrows(n, rand(1, 12)).map(([a, b]): WeightedEdge => [a, b, rand(1, 9)])
    const { steps, value } = collect(minCut(n, edges))
    const price = (mask: number) => edges.reduce((sum, [a, b, c]) => sum + ((mask >> a) & 1 && !((mask >> b) & 1) ? c : 0), 0)
    const best = Math.min(...Array.from({ length: 2 ** Math.max(0, n - 2) }, (_, inner) => price(2 + inner * 4)))
    expect(value.reduce((sum, [, , c]) => sum + c, 0)).toBe(best)
    expect(reach(1, edges.filter((e) => !value.includes(e))).has(n)).toBe(false)
    const last = panel<GraphPanel>(steps[steps.length - 1], 0)
    quizzes(steps, (right, now) => {
      const name = (id: number) => last.nodes.find((v) => v.id === id)!.text
      if (now.line === 'reach') return expect(right.split(', ')).toEqual(toned(last.nodes, 'done').map((id) => name(Number(id))))
      expect(right).toBe(last.edges.filter((e) => e.tone === 'active').map((e) => `${name(e.from)} → ${name(e.to)}`).join(', ') || 'Tidak perlu ada')
    })
  }
})

test('bipartite-matching: the largest input the random button can make is accepted', () => {
  const pairs = upTo(5).flatMap((u) => upTo(3).map((v) => `${u} ${v}`)).join('\n')
  expect(() => bipartite.play({ size: '5 3', pairs })).not.toThrow()
})

test('bipartite-matching: every way to hand out the jobs', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const [left, right] = [rand(1, 5), rand(1, 5)]
    const pairs = shuffled(upTo(left).flatMap((u) => upTo(right).map((v): Edge => [u, v]))).slice(0, rand(1, 12))
    const most = (u: number, taken: number[]): number =>
      u > left ? 0 : Math.max(most(u + 1, taken), ...pairs.filter(([a, b]) => a === u && !taken.includes(b)).map(([, b]) => 1 + most(u + 1, [...taken, b])))
    const { steps, value } = collect(matching(left, right, pairs))
    expect(value).toBe(most(1, []))
    // The blue edges at the end are the pairs themselves.
    const done = panel<GraphPanel>(steps[steps.length - 1], 0).edges.filter((e) => e.tone === 'done')
    expect([done.length, new Set(done.map((e) => e.from)).size, new Set(done.map((e) => e.to)).size]).toEqual([value, value, value])
    quizzes(steps, (answer, now, next) => {
      const count = (s: Step) => numbers(s.panels[0].label).at(-1)!
      expect(count(next.find((s) => s.line === 'gain')!) > count(now)).toBe(answer.startsWith('Bisa'))
    })
  }
})

test('min-cost-flow: every flow', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 5)
    const edges = arrows(n, rand(1, 6)).map(([a, b]) => [a, b, rand(1, 2), rand(1, 9)])
    let best = [0, 0]
    everyFlow(n, edges.map(([a, b, c]) => [a, b, 0, c]), (flow, balance) => {
      const cost = flow.reduce((sum, f, i) => sum + f * edges[i][3], 0)
      if (settled(n, balance) && (balance[n] > best[0] || (balance[n] === best[0] && cost < best[1]))) best = [balance[n], cost]
    })
    const { steps, value } = collect(minCostFlow(n, edges))
    expect([value.flow, value.cost]).toEqual(best)
    const cost = (s: Step) => numbers(s.panels[1].label).at(-1)!
    quizzes(steps, (right, now, next) => expect(cost(next[0]) - cost(now)).toBe(Number(right)))
  }
})

test('block-cut-tree: closing every node', () => {
  let tried = 0
  for (let k = 0; k < ROUNDS * 4; k++) {
    const n = rand(5, 8)
    const edges = randomPairs(n, rand(n - 1, n + 3))
    if (reach(1, twoWay(edges)).size < n) continue
    tried++
    const [a, b] = shuffled(upTo(n))
    const { steps, value } = collect(mustPass(n, edges, a, b))
    expect(value.toSorted()).toEqual(upTo(n).filter((c) => c !== a && c !== b && !reach(a, twoWay(edges.filter((e) => !e.includes(c)))).has(b)))
    // The result really is a tree: one root, and everything hangs below it.
    const { nodes } = panel<TreePanel>(steps[steps.length - 1], 2)
    expect(nodes.filter((v) => v.parent === null).map((v) => v.id)).toEqual([1])
    expect(nodes.filter((v) => v.id <= n).length).toBe(n)
    quizzes(steps, (right, now, next) => {
      if (now.line === 'walk') return expect(numbers(right).sort()).toEqual(value.toSorted())
      expect(toned(panel<GraphPanel>(next[0], 0).nodes, 'active')).toEqual(numbers(right))
    })
  }
  expect(tried).toBeGreaterThan(50)
})

test('flow-lower-bound: every flow within the bounds', () => {
  let impossible = 0
  for (let k = 0; k < ROUNDS * 2; k++) {
    const n = rand(2, 5)
    const edges = arrows(n, rand(1, 6))
      .filter(([a, b]) => a !== n || b !== 1)
      .map(([a, b]) => {
        const lo = rand(0, 2) ? 0 : 1
        return [a, b, lo, lo + rand(0, 2)]
      })
    if (!edges.length) continue
    let best = -1
    everyFlow(n, edges, (_, balance) => {
      if (settled(n, balance)) best = Math.max(best, balance[n])
    })
    const { steps, value } = collect(boundedFlow(n, edges))
    expect(value).toBe(best)
    impossible += Number(best < 0)
    if (best >= 0) {
      // The numbers drawn on the edges are a real flow within the bounds.
      const balance = Array<number>(n + 1).fill(0)
      panel<GraphPanel>(steps[steps.length - 1], 0).edges.forEach((e, i) => {
        const [f, lo, hi] = numbers(e.text!)
        expect([lo, hi]).toEqual(edges[i].slice(2))
        expect(f >= lo && f <= hi).toBe(true)
        balance[e.from] -= f
        balance[e.to] += f
      })
      expect(settled(n, balance)).toBe(true)
      expect(balance[n]).toBe(best)
    }
    quizzes(steps, (right, now) => expect(panel<GraphPanel>(now, 0).nodes.some((v) => v.sub === right)).toBe(true))
  }
  expect(impossible).toBeGreaterThan(20)
})

test('hungarian: every assignment', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const n = rand(2, 4)
    const cost = Array.from({ length: n }, () => list(n, 1, 15))
    const { steps, value } = collect(hungarian(cost))
    expect(value).toBe(Math.min(...orders(upTo(n)).map((p) => p.reduce((sum, j, i) => sum + cost[i][j - 1], 0))))
    // What is left of a price never drops below zero, and the numbers in the headers add up to the total.
    for (const s of steps) for (const r of panel<TablePanel>(s, 1).rows) for (const c of r.cells) expect(String(c.text)).toMatch(/^\d+$/)
    const last = panel<TablePanel>(steps[steps.length - 1], 1)
    const inHead = (h: string) => Number(/\((.*)\)/.exec(h)![1].replace('−', '-'))
    expect([...last.columns, ...last.rows.map((r) => r.head)].reduce((sum, h) => sum + inHead(h), 0)).toBe(value)
    quizzes(steps, (right, now) => expect(panel<TablePanel>(now, 1).rows.flatMap((r) => r.cells).find((c) => c.tone === 'active')!.text).toBe(right))
  }
})

test('broken-profile: filling the board one domino at a time', () => {
  for (let n = 1; n <= 6; n++)
    for (let m = 1; m <= 3; m++) {
      const fill = (free: number[]): number => {
        if (!free.length) return 1
        const [at, ...rest] = free
        const pair = (other: number) => (rest.includes(other) ? fill(rest.filter((x) => x !== other)) : 0)
        return pair(at + m) + ((at + 1) % m ? pair(at + 1) : 0)
      }
      const { steps, value } = collect(countTilings(n, m))
      expect(value).toBe(fill(Array.from({ length: n * m }, (_, i) => i)))
      quizzes(steps, (right, _, next) => expect(panel<TablePanel>(next[0], 1).rows[1].cells.filter((c) => c.tone === 'active').length).toBe(right.includes('atau') ? 2 : 1))
      for (const s of steps) expect(panel<GridPanel>(s, 0).cells.length).toBe(n * m)
    }
})
