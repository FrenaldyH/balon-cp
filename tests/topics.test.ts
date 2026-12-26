/**
 * Compares every step generator with brute force, and every quiz answer with what really happens
 * in the steps that follow. The second part matters: a wrong answer key teaches the wrong thing.
 */
import { describe, expect, test } from 'vitest'
import type { Point } from '../src/engine/geometry.ts'
import { randomRing, type WeightedEdge } from '../src/engine/graph.ts'
import { collect, rand } from '../src/engine/run.ts'
import { list, panel, quizzes, ROUNDS, toned } from './helpers.ts'
import type { ArrayPanel, GraphPanel, GridPanel, PlanePanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { gridBfs } from '../src/topics/bfs/steps.ts'
import { lowerBound } from '../src/topics/binary-search/steps.ts'
import { convexHull } from '../src/topics/convex-hull/steps.ts'
import { dijkstra } from '../src/topics/dijkstra/steps.ts'
import { unionFind } from '../src/topics/dsu/steps.ts'
import { kmp } from '../src/topics/kmp/steps.ts'
import { knapsack, type Item } from '../src/topics/knapsack/steps.ts'
import { lca } from '../src/topics/lca/steps.ts'
import { maxFlow } from '../src/topics/max-flow/steps.ts'
import { previousSmaller } from '../src/topics/monotonic-stack/steps.ts'
import { segmentTree } from '../src/topics/segment-tree/steps.ts'
import { sieve } from '../src/topics/sieve/steps.ts'

describe('monotonic stack', () => {
  const brute = (a: number[]) => a.map((v, i) => a.slice(0, i).findLastIndex((x) => x < v))
  test.each([[[5]], [[4, 4, 4]], [[1, 2, 3]], [[3, 2, 1]]])('edge %j', (a) => expect(collect(previousSmaller(a)).value).toEqual(brute(a)))
  test('random', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(1, 12), 1, 9)
      const { steps, value } = collect(previousSmaller(a))
      expect(value).toEqual(brute(a))
      quizzes(steps, (right, _, after) => {
        const next = after.findIndex((s) => s.line !== 'pop')
        expect(Number(right)).toBe(next)
      })
    }
  })
})

describe('binary search', () => {
  const brute = (a: number[], x: number) => a.filter((v) => v < x).length
  test.each([[[5], 5], [[5], 6], [[5], 4], [[2, 2, 2], 2], [[2, 2, 2], 3]] as [number[], number][])('edge %j %i', (a, x) =>
    expect(collect(lowerBound(a, x)).value).toBe(brute(a, x)),
  )
  test('random', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(1, 16), 0, 30).sort((p, q) => p - q)
      const x = rand(0, 31)
      const { steps, value } = collect(lowerBound(a, x))
      expect(value).toBe(brute(a, x))
      quizzes(steps, (right, now, after) => {
        const find = (s: Step, label: string) => panel<ArrayPanel>(s, 0).pointers!.find((p) => p.label === label)!.at
        expect(find(after[0], right[0])).toBe(find(now, 'm'))
      })
    }
  })
})

describe('bfs', () => {
  /** Relaxes all cells until nothing changes. */
  const brute = (g: string[]) => {
    const cols = g[0].length
    const flat = g.join('')
    const d: number[] = [...flat].map((c) => (c === 'S' ? 0 : Infinity))
    for (let changed = true; changed; ) {
      changed = false
      d.forEach((_, c) => {
        if (flat[c] === '#') return
        const near = [c - cols, c + cols, ...(c % cols ? [c - 1] : []), ...((c + 1) % cols ? [c + 1] : [])]
        const best = Math.min(...near.map((v) => d[v] ?? Infinity)) + 1
        if (best < d[c]) [d[c], changed] = [best, true]
      })
    }
    const goal = d[flat.indexOf('T')]
    return goal === Infinity ? -1 : goal
  }
  const maze = () => {
    const [r, c] = [rand(1, 7), rand(2, 9)]
    const cells: string[] = list(r * c, 0, 9).map((v) => (v < 4 ? '#' : '.'))
    const s = rand(0, r * c - 1)
    cells[s] = 'S'
    cells[(s + rand(1, r * c - 1)) % (r * c)] = 'T'
    return Array.from({ length: r }, (_, i) => cells.slice(i * c, i * c + c).join(''))
  }
  test('random, including blocked mazes', () => {
    let blocked = 0
    for (let k = 0; k < ROUNDS; k++) {
      const g = maze()
      const { steps, value } = collect(gridBfs(g))
      expect(value).toBe(brute(g))
      if (value < 0) blocked++
      quizzes(steps, (right, _, after) => {
        const c = Number(toned(panel<GridPanel>(after[0], 0).cells, 'active')[0])
        expect(right).toBe(`(${Math.floor(c / g[0].length)},${c % g[0].length})`)
      })
    }
    expect(blocked).toBeGreaterThan(5)
  })
})

describe('dsu', () => {
  test('random, including repeated and self pairs', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 10)
      const pairs = Array.from({ length: rand(1, 12) }, (): [number, number] => [rand(1, n), rand(1, n)])
      const group = Array.from({ length: n + 1 }, (_, i) => i)
      for (const [a, b] of pairs) {
        const [from, to] = [group[b], group[a]]
        group.forEach((g, i) => g === from && (group[i] = to))
      }
      const { steps, value } = collect(unionFind(n, pairs))
      expect(value).toBe(new Set(group.slice(1)).size)
      const nodes = panel<TreePanel>(steps[steps.length - 1], 0).nodes
      const rootOf = (v: number): number => {
        const up = nodes[v - 1].parent
        return up === null ? v : rootOf(up)
      }
      for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) expect(rootOf(a) === rootOf(b)).toBe(group[a] === group[b])
      quizzes(steps, (right, _, after) => {
        const end = after.find((s) => s.line === 'link' || s.line === 'same')!
        const root = toned(panel<TreePanel>(end, 0).nodes, 'done')[0]
        expect(right).toBe(end.line === 'same' ? 'Tidak ada yang berubah' : `${root} menjadi akar bersama`)
      })
    }
  })
})

describe('dijkstra', () => {
  const brute = (n: number, edges: WeightedEdge[]) => {
    const d = [0, ...Array.from({ length: n - 1 }, () => Infinity)]
    for (let k = 0; k < n; k++)
      for (const [a, b, w] of edges) {
        d[b - 1] = Math.min(d[b - 1], d[a - 1] + w)
        d[a - 1] = Math.min(d[a - 1], d[b - 1] + w)
      }
    return d
  }
  test('random, including unreachable nodes', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(3, 8)
      const edges = randomRing(n, n >= 5 ? rand(0, 3) : 0, 9).filter(() => Math.random() < 0.8)
      const { steps, value } = collect(dijkstra(n, edges))
      expect(value).toEqual(brute(n, edges))
      quizzes(steps, (right, _, after) => expect(right).toBe(`Simpul ${toned(panel<GraphPanel>(after[0], 0).nodes, 'active')[0]}`))
    }
  })
})

describe('max flow', () => {
  /** Minimum cut over all subsets of nodes: independent of any flow algorithm. */
  const brute = (n: number, edges: WeightedEdge[]) => {
    let best = Infinity
    for (let set = 0; set < 1 << (n - 2); set++) {
      const inside = (v: number) => v === 1 || (v !== n && Boolean((set >> (v - 2)) & 1))
      best = Math.min(best, edges.reduce((sum, [a, b, c]) => sum + (inside(a) && !inside(b) ? c : 0), 0))
    }
    return best
  }
  test('random, and the reverse edge is really used', () => {
    let cancelled = 0
    for (let k = 0; k < ROUNDS * 3; k++) {
      // Cancelling is rare in small random networks, so every third one starts from a shape that needs it.
      const shaped = k % 3 === 0
      const n = shaped ? 7 : rand(2, 8)
      const seen = new Map<string, WeightedEdge>()
      if (shaped) for (const [a, b] of [[1, 2], [1, 3], [2, 4], [3, 4], [4, 7], [2, 5], [5, 6], [6, 7]]) seen.set(`${a} ${b}`, [a, b, rand(1, 9)])
      for (let i = rand(1, shaped ? 3 : 14); i > 0; i--) {
        const [a, b] = [rand(1, n), rand(1, n)]
        if (a !== b) seen.set(`${a} ${b}`, [a, b, rand(1, 9)])
      }
      const edges = [...seen.values()]
      const { steps, value } = collect(maxFlow(n, edges))
      expect(value).toBe(brute(n, edges))
      if (steps.some((s) => s.note.includes('dibatalkan'))) cancelled++
      const total = (s: Step) => Number(s.panels[0].label.match(/(\d+)$/)![1])
      quizzes(steps, (right, now, after) => expect(total(after[0]) - total(now)).toBe(Number(right)))
      // Blue edges of the last step are the minimum cut.
      const cut = panel<GraphPanel>(steps[steps.length - 1], 0).edges.filter((e) => e.tone === 'done')
      expect(cut.reduce((sum, e) => sum + Number(e.text!.split('/')[1]), 0)).toBe(value)
    }
    expect(cancelled).toBeGreaterThan(10)
  })
  test('the sample shows a cancelled flow', async () => {
    const { default: topic } = await import('../src/topics/max-flow/index.ts')
    expect(topic.play(topic.sample).steps.some((s) => s.note.includes('dibatalkan'))).toBe(true)
  })
})

describe('knapsack', () => {
  const brute = (items: Item[], W: number) => {
    let best = 0
    for (let set = 0; set < 1 << items.length; set++) {
      const [w, v] = items.reduce(([a, b], [x, y], i) => ((set >> i) & 1 ? [a + x, b + y] : [a, b]), [0, 0])
      if (w <= W) best = Math.max(best, v)
    }
    return best
  }
  test('random, including items that never fit', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const items = Array.from({ length: rand(1, 6) }, (): Item => [rand(1, 13), rand(1, 20)])
      const W = rand(1, 12)
      const { steps, value } = collect(knapsack(items, W))
      expect(value).toBe(brute(items, W))
      quizzes(steps, (right, _, after) => {
        const cell = panel<TablePanel>(after[0], 0).rows.flatMap((r) => r.cells).find((c) => c.tone === 'active')!
        expect(String(cell.text)).toBe(right)
      })
    }
  })
})

describe('segment tree', () => {
  test('all ranges of random arrays', () => {
    for (let k = 0; k < 12; k++) {
      const n = k % 2 ? 4 : 8
      const a = list(n, 0, 20)
      for (let l = 0; l < n; l++)
        for (let r = l + 1; r <= n; r++) {
          const [p, v] = [rand(0, n - 1), rand(0, 20)]
          const sum = (x: number[]) => x.slice(l, r).reduce((s, y) => s + y, 0)
          const { steps, value } = collect(segmentTree([...a], [l, r], [p, v]))
          expect(value).toEqual([sum(a), sum(a.with(p, v))])
          quizzes(steps, (right, now, after) => {
            const first = Number(toned(panel<TreePanel>(now, 0).nodes, 'candidate')[0])
            const row = after.slice(0, after.findIndex((s) => s.line === 'range' || s.line === 'sum') + 1)
            const taken = row.some((s) => toned(panel<TreePanel>(s, 0).nodes, 'done').includes(first))
            expect(right).toBe(taken ? 'Dipakai sekarang' : 'Diwakili induknya')
          })
        }
    }
  })
})

describe('lca', () => {
  test('all pairs of random trees, chains and stars', () => {
    for (let k = 0; k < 40; k++) {
      const n = rand(3, 16)
      const parents = Array.from({ length: n - 1 }, (_, i) => (k === 0 ? i + 1 : k === 1 ? 1 : rand(1, i + 1)))
      const line = (v: number): number[] => (v === 1 ? [1] : [v, ...line(parents[v - 2])])
      for (let a = 1; a <= n; a++)
        for (let b = 1; b <= n; b++) {
          const { steps, value } = collect(lca(parents, a, b))
          expect(value).toBe(line(a).find((x) => line(b).includes(x)))
          quizzes(steps, (right, now, after) => {
            const where = (s: Step) => toned(panel<TreePanel>(s, 0).nodes, 'active').join()
            const moved = after[0].line === 'jump' && where(after[0]) !== where(now)
            expect(right).toBe(moved ? 'Lompat' : 'Jangan lompat')
          })
        }
    }
  })
})

describe('sieve', () => {
  test('every n from 10 to 120', () => {
    for (let n = 10; n <= 120; n++) {
      const { steps, value } = collect(sieve(n))
      const prime = (x: number) => x > 1 && !list(0, 0, 0).length && Array.from({ length: x - 2 }, (_, i) => i + 2).every((d) => x % d)
      expect(value).toEqual(Array.from({ length: n }, (_, i) => i + 1).filter(prime))
      for (const s of steps.filter((x) => x.line === 'mark')) {
        const p = Number(toned(panel<GridPanel>(s, 0).cells, 'active')[0])
        expect(s.note).toContain(`: ${Math.floor(n / p) - p + 1} bilangan`)
      }
      quizzes(steps, (right, _, after) => expect(Math.min(...toned(panel<GridPanel>(after[0], 0).cells, 'candidate').map(Number))).toBe(Number(right)))
    }
  })
})

describe('kmp', () => {
  const brute = (t: string, p: string) => Array.from({ length: t.length }, (_, i) => i).filter((i) => t.startsWith(p, i))
  test.each([['aaaa', 'aa'], ['a', 'a'], ['a', 'ab'], ['ababab', 'abab'], ['abc', 'x']])('edge %s %s', (t, p) => expect(collect(kmp(t, p)).value).toEqual(brute(t, p)))
  test('random', () => {
    const word = (n: number) => list(n, 0, 1).map((v) => 'ab'[v]).join('')
    for (let k = 0; k < ROUNDS * 2; k++) {
      const [t, p] = [word(rand(1, 20)), word(rand(1, 8))]
      const { steps, value } = collect(kmp(t, p))
      expect(value).toEqual(brute(t, p))
      quizzes(steps, (right, _, after) => expect(after[0].note).toContain(`: ${right} huruf`))
    }
  })
})

describe('convex hull', () => {
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  /** A point is a corner when it is outside every segment and triangle of the other points. */
  const brute = (input: Point[]) => {
    const p = [...new Map(input.map((q) => [q.join(), q])).values()]
    const covered = (q: Point) => {
      const o = p.filter((x) => x !== q)
      for (const a of o)
        for (const b of o) {
          const between = cross(a, b, q) === 0 && (a[0] - q[0]) * (b[0] - q[0]) + (a[1] - q[1]) * (b[1] - q[1]) < 0
          if (between) return true
          for (const c of o) {
            const s = [cross(a, b, q), cross(b, c, q), cross(c, a, q)]
            if (cross(a, b, c) !== 0 && (s.every((v) => v >= 0) || s.every((v) => v <= 0))) return true
          }
        }
      return false
    }
    return p.filter((q) => !covered(q)).map(String).sort()
  }
  test.each([[[[1, 1]]], [[[1, 1], [1, 1]]], [[[0, 0], [2, 2], [1, 1]]], [[[0, 0], [0, 5], [0, 3], [0, 1]]]] as Point[][][])('edge %j', (p) =>
    expect(collect(convexHull(p)).value.map(String).sort()).toEqual(brute(p)),
  )
  test('random, crowded so that points repeat and line up', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const p = Array.from({ length: rand(1, 14) }, (): Point => [rand(0, k % 2 ? 4 : 20), rand(0, k % 2 ? 4 : 20)])
      const { steps, value } = collect(convexHull(p))
      expect(value.map(String).sort()).toEqual(brute(p))
      for (let i = 0; value.length > 2 && i < value.length; i++) expect(cross(value[i], value[(i + 1) % value.length], value[(i + 2) % value.length])).toBeGreaterThan(0)
      quizzes(steps, (right, now, after) => {
        const dropped = after[0].line === 'pop' && toned(panel<PlanePanel>(after[0], 0).points, 'discard').length > 0
        expect(right.startsWith('Tidak')).toBe(dropped)
        expect(now.line).toBe('pop')
      })
    }
  })
})
