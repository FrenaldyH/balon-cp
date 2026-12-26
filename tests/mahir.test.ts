/** Step generators of the third level (Mahir) against brute force. Same idea as menengah.test.ts. */
import { expect, test } from 'vitest'
import { hull, parsePolygon, pointText, randomPolygon, type Point } from '../src/engine/geometry.ts'
import { randomParents, randomRing } from '../src/engine/graph.ts'
import { collect, rand } from '../src/engine/run.ts'
import type { ArrayPanel, GridPanel, PlanePanel, Step, TablePanel, TextPanel, TreePanel } from '../src/engine/types.ts'
import { countSums } from '../src/topics/bitset/steps.ts'
import { farthestPair } from '../src/topics/calipers/steps.ts'
import { growingPairs, type Person } from '../src/topics/cdq/steps.ts'
import { centroids } from '../src/topics/centroid/steps.ts'
import { lowestAt, type Line } from '../src/topics/cht/steps.ts'
import { closestPair } from '../src/topics/closest-pair/steps.ts'
import { splitSquares } from '../src/topics/dc-dp/steps.ts'
import { SIZE, sparseSum } from '../src/topics/dynamic-segtree/steps.ts'
import { commonArea } from '../src/topics/half-plane/steps.ts'
import { pathSum } from '../src/topics/hld/steps.ts'
import { divisibleByAny } from '../src/topics/inclusion-exclusion/steps.ts'
import { reachable } from '../src/topics/kruskal-tree/steps.ts'
import { lazyAdd } from '../src/topics/lazy-segtree/steps.ts'
import { fibonacci } from '../src/topics/matrix-exp/steps.ts'
import { minkowski } from '../src/topics/minkowski/steps.ts'
import { distinctByMo } from '../src/topics/mo/steps.ts'
import { distinctBySweep } from '../src/topics/offline-sweep/steps.ts'
import { sidesOfLine } from '../src/topics/orientation/steps.ts'
import { locate } from '../src/topics/point-in-polygon/steps.ts'
import { areaAndPoints } from '../src/topics/polygon-area/steps.ts'
import { rectangleSum } from '../src/topics/range-2d/steps.ts'
import { touching } from '../src/topics/segment-intersection/steps.ts'
import { coloursBelow } from '../src/topics/small-to-large/steps.ts'
import { subsetSums } from '../src/topics/sos-dp/steps.ts'
import { blockSum } from '../src/topics/sqrt/steps.ts'
import { findTouching } from '../src/topics/sweep-line/steps.ts'
import { virtualTree } from '../src/topics/virtual-tree/steps.ts'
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

/** Points on a small grid, where equal points and three on a line are common. */
const points = (n: number, size: number) => Array.from({ length: n }, (): Point => [rand(0, size), rand(0, size)])
const pairsOf = <T>(a: T[]) => a.flatMap((x, i) => a.slice(0, i).map((y): [T, T] => [y, x]))
const far = (a: Point, b: Point) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
/** A segment with two different ends. */
const segment = (size: number): [Point, Point] => {
  const [a, b] = points(2, size)
  return far(a, b) ? [a, b] : segment(size)
}
/** Is r on segment pq? A point in between makes the two parts exactly as long as the whole. */
const on = (p: Point, q: Point, r: Point) => Math.abs(Math.sqrt(far(p, r)) + Math.sqrt(far(r, q)) - Math.sqrt(far(p, q))) < 1e-9
/** Do two segments meet? Solves for the crossing point itself, unlike the topic. */
function meets([a, b]: [Point, Point], [c, d]: [Point, Point]) {
  if (on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b)) return true
  const [rx, ry, sx, sy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]]
  const det = rx * sy - ry * sx
  if (!det) return false
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / det
  const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / det
  return t > 0 && t < 1 && u > 0 && u < 1
}
/** Place of a point by adding up the angles to all corners. */
function winding(p: Point[], q: Point) {
  const next = (i: number) => p[(i + 1) % p.length]
  if (p.some((a, i) => on(a, next(i), q))) return 'tepi'
  const angle = (a: Point) => Math.atan2(a[1] - q[1], a[0] - q[0])
  const turn = sum(p.map((a, i) => Math.atan2(Math.sin(angle(next(i)) - angle(a)), Math.cos(angle(next(i)) - angle(a)))))
  return Math.abs(turn) > 1 ? 'dalam' : 'luar'
}

test('dc-dp: every way to cut', () => {
  const slow = (a: number[], k: number): number => (k === 1 ? sum(a) ** 2 : Math.min(...a.slice(k - 1).map((_, i) => slow(a.slice(0, i + k - 1), k - 1) + sum(a.slice(i + k - 1)) ** 2)))
  for (let r = 0; r < ROUNDS; r++) {
    const a = list(rand(2, 8), 1, r % 2 ? 3 : 20)
    const k = rand(1, Math.min(4, a.length))
    const { steps, value } = collect(splitSquares(a, k))
    expect(value).toBe(slow(a, k))
    quizzes(steps, (right, _, next) => {
      const tried = next.slice(0, next.findIndex((s) => s.line !== 'scan')).map((s) => Number(/\d+/.exec(s.note)![0]))
      expect(right).toBe(tried.length === 1 ? `Hanya ${tried[0]}` : `${tried[0]} sampai ${tried[tried.length - 1]}`)
    })
  }
})

test('cht: every line at x', () => {
  for (let k = 0; k < ROUNDS * 3; k++) {
    const lines = Array.from({ length: rand(1, 6) }, (): Line => [rand(0, 6), rand(0, 20)])
    const x = rand(0, 20)
    const { steps, value } = collect(lowestAt(lines, x))
    expect(value).toBe(Math.min(...lines.map(([m, b]) => m * x + b)))
    quizzes(steps, (right, now, next) => {
      if (now.line === 'pop') expect(next[0].note.includes('Buang')).toBe(right === 'Tidak, buang')
    })
  }
})

test('cdq: every pair', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const p = Array.from({ length: rand(2, 8) }, (): Person => [rand(1, k % 2 ? 9 : 4), rand(1, k % 2 ? 9 : 4)])
    const { steps, value } = collect(growingPairs(p))
    expect(value).toBe(pairsOf(p).filter(([a, b]) => a[0] < b[0] && a[1] < b[1]).length)
    quizzes(steps, (right, now, next) => {
      const total = (s: Step) => Number(panel<ArrayPanel>(s, 2).cells[0].text)
      expect(total(next[0]) - total(now)).toBe(Number(right))
    })
  }
})

test('virtual-tree: LCAs of all pairs, joined to the nearest ancestor', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const parents = randomParents(rand(2, 13), 4)
    const above = (v: number): number[] => (v === 1 ? [1] : [v, ...above(parents[v - 2])])
    const lca = (a: number, b: number) => above(a).find((v) => above(b).includes(v))!
    const chosen = upTo(parents.length + 1).sort(() => Math.random() - 0.5).slice(0, rand(1, 5))
    const want = new Set(chosen.flatMap((a) => chosen.map((b) => lca(a, b))))
    const { steps, value } = collect(virtualTree(parents, chosen))
    const nodes = panel<TreePanel>(steps[steps.length - 1], 2).nodes
    expect(new Set(nodes.map((v) => v.id))).toEqual(want)
    expect(value).toBe(want.size)
    for (const v of nodes) expect(v.parent).toBe(above(v.id).slice(1).find((u) => want.has(u)) ?? null)
    quizzes(steps, (right, now, next) => {
      const added = now.line === 'lca' ? panel<ArrayPanel>(next[0], 1).cells.at(-1)!.text : panel<TreePanel>(next[0], 2).nodes.at(-1)!.parent
      expect(added).toBe(Number(right))
    })
  }
})

test('orientation: the height of the line at the same x', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const [a, b] = segment(8)
    const p = points(rand(1, 7), 8)
    const want = [0, 0, 0]
    for (const q of p) {
      // Positive when q is on the left. For a line straight up or down, "left" depends on x only.
      const gap = a[0] === b[0] ? (a[0] - q[0]) * (b[1] - a[1]) : (q[1] - a[1] - ((b[1] - a[1]) / (b[0] - a[0])) * (q[0] - a[0])) * (b[0] - a[0])
      want[gap > 1e-9 ? 0 : gap < -1e-9 ? 1 : 2]++
    }
    const { steps, value } = collect(sidesOfLine(a, b, p))
    expect(value).toEqual(want)
    quizzes(steps, (right, _, next) => expect(next[0].note).toContain(right === 'Di garis' ? 'segaris' : right.toLowerCase()))
  }
})

test('segment-intersection and sweep-line: the crossing point itself', () => {
  for (let k = 0; k < ROUNDS * 4; k++) {
    const size = k % 2 ? 4 : 12
    const ab = segment(size)
    const others = Array.from({ length: rand(1, 6) }, () => segment(size))
    const one = collect(touching(ab, others))
    expect(one.value).toBe(others.filter((s) => meets(ab, s)).length)
    quizzes(one.steps, (right, _, next) => expect(next[0].note.includes('tidak') || next[0].note.includes('terpisah')).toBe(right === 'Tidak'))

    // Short segments, so that often nothing touches.
    const s = Array.from({ length: rand(2, 7) }, (): [Point, Point] => {
      const [x, y] = [rand(0, 17), rand(0, 17)]
      return [[x, y], [x + rand(0, 3), y + rand(1, 3)]]
    })
    const { steps, value } = collect(findTouching(s))
    expect(value !== undefined).toBe(pairsOf(s).some(([a, b]) => meets(a, b)))
    if (value) expect(meets(s[value[0] - 1], s[value[1] - 1])).toBe(true)
    quizzes(steps, (right, now) => {
      const row = panel<ArrayPanel>(now, 1).cells
      const i = row.findIndex((c) => c.tone === 'active')
      const near = [row[i - 1], row[i + 1]].filter(Boolean).map((c) => Number(c.text)).sort((a, b) => a - b)
      expect(right).toBe(near.length ? near.join(' dan ') : 'Tidak ada')
    })
  }
})

test('polygon-area and point-in-polygon: counting points by angles', () => {
  expect(() => parsePolygon('1 1\n9 9\n9 1\n1 9', 'Poligon', 8)).toThrow(/bertabrakan/)
  expect(() => parsePolygon('1 1\n5 5\n9 9', 'Poligon', 8)).toThrow(/bertabrakan/)
  expect(parsePolygon('1 1\n5 1\n9 1\n9 9', 'Poligon', 8)).toHaveLength(4)
  for (let k = 0; k < ROUNDS; k++) {
    const p = randomPolygon(rand(3, 7))
    if (k % 2) p.reverse()
    expect(parsePolygon(pointText(p), 'Poligon', 8)).toEqual(p)
    const { steps, value } = collect(areaAndPoints(p))
    const grid = Array.from({ length: 441 }, (_, i): Point => [i % 21, Math.floor(i / 21)])
    const next = (i: number) => p[(i + 1) % p.length]
    expect(value).toEqual([Math.abs(sum(p.map((a, i) => a[0] * next(i)[1] - a[1] * next(i)[0]))), grid.filter((q) => winding(p, q) === 'dalam').length])
    quizzes(steps, (right, now, after) => {
      const read = (s: Step, at: number) => Number(String(panel<ArrayPanel>(s, 1).cells[at].text).replace('−', '-'))
      const change = (at: number) => read(after[0], at) - read(now, at)
      if (now.line === 'triangle') expect(right).toBe(change(0) > 0 ? 'Ditambah' : change(0) < 0 ? 'Dikurangi' : 'Tidak keduanya, luasnya nol')
      else expect(change(1)).toBe(Number(right))
    })
    const asked = points(3, 20)
    const where = collect(locate(p, asked))
    expect(where.value).toEqual(asked.map((q) => winding(p, q)))
    quizzes(where.steps, (right, now, after) => expect(panel<ArrayPanel>(after[0], 1).cells.length - panel<ArrayPanel>(now, 1).cells.length).toBe(right === 'Ya' ? 1 : 0))
  }
})

test('closest-pair and calipers: every pair', () => {
  for (let k = 0; k < ROUNDS * 2; k++) {
    const p = points(rand(2, 10), k % 2 ? 5 : 20)
    const all = pairsOf(p).map(([a, b]) => far(a, b))
    const near = collect(closestPair(p))
    expect(near.value).toBe(Math.min(...all))
    quizzes(near.steps, (right, _, next) => {
      const measured = next.slice(0, next.findIndex((s) => s.line !== 'measure')).map((s) => Number(/Ke titik (\d+)/.exec(s.note)![1])).sort((a, b) => a - b)
      expect(right).toBe(measured.length ? measured.join(', ') : 'Tidak ada')
    })
    const { steps, value } = collect(farthestPair(p))
    expect(value).toBe(Math.max(...all))
    quizzes(steps, (right, _, next) => expect(next[0].note.startsWith('Maju')).toBe(right.startsWith('Maju')))
  }
})

test('half-plane: meeting points that satisfy every line', () => {
  let empty = 0
  for (let k = 0; k < ROUNDS * 4; k++) {
    const lines = Array.from({ length: rand(1, 6) }, () => segment(k % 2 ? 20 : 5))
    const { steps, value } = collect(commonArea(lines))
    const all: [Point, Point][] = [...lines, [[0, 0], [20, 0]], [[20, 0], [20, 20]], [[20, 20], [0, 20]], [[0, 20], [0, 0]]]
    const left = ([a, b]: [Point, Point], q: Point) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
    const corners: Point[] = []
    for (const [g, h] of pairsOf(all)) {
      const [ca, cb] = [left(g, h[0]), left(g, h[1])]
      if (ca === cb) continue
      const t = ca / (ca - cb)
      const q: Point = [h[0][0] + (h[1][0] - h[0][0]) * t, h[0][1] + (h[1][1] - h[0][1]) * t]
      if (all.every((l) => left(l, q) > -1e-7) && corners.every((c) => far(c, q) > 1e-12)) corners.push(q)
    }
    // One or two corners are a point or a segment: no area.
    expect(value).toBe(corners.length < 3 ? 0 : corners.length)
    if (!value) empty++
    quizzes(steps, (right, _, next) => expect(next[0].note.startsWith('Buang')).toBe(right.startsWith('Di luar')))
  }
  expect(empty).toBeGreaterThan(ROUNDS / 2)
})

test('minkowski: the hull of all sums', () => {
  for (let k = 0; k < ROUNDS * 2; k++) {
    const [p, q] = [points(rand(3, 7), k % 2 ? 3 : 10), points(rand(3, 7), k % 2 ? 3 : 10)]
    if (hull(p).length < 3 || hull(q).length < 3) continue
    const { steps, value } = collect(minkowski(p, q))
    const want = hull(p.flatMap((a) => q.map((b): Point => [a[0] + b[0], a[1] + b[1]])))
    expect(value).toBe(want.length)
    expect(panel<PlanePanel>(steps[steps.length - 1], 1).points.map((c) => [c.x, c.y])).toEqual(want)
    quizzes(steps, (right, _, next) => expect(next[0].note).toContain(right === 'Keduanya sekaligus' ? 'P dan Q sekaligus' : right.toLowerCase().replace(/[pq]$/, (c) => c.toUpperCase())))
  }
})
