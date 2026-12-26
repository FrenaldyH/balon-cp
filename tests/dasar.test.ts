/** Step generators of the first level (Dasar) against brute force. Same idea as topics.test.ts. */
import { describe, expect, test } from 'vitest'
import { collect, rand } from '../src/engine/run.ts'
import type { Edge } from '../src/engine/graph.ts'
import type { ArrayPanel, GraphPanel, GridPanel, PlanePanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { smallestLimit } from '../src/topics/binary-search-answer/steps.ts'
import { twoColors } from '../src/topics/bipartite/steps.ts'
import { combine } from '../src/topics/bitwise/steps.ts'
import { farthest } from '../src/topics/complete-search/steps.ts'
import { countLoops } from '../src/topics/complexity/steps.ts'
import { twoGroups } from '../src/topics/constructive/steps.ts'
import { compress } from '../src/topics/coordinate-compression/steps.ts'
import { dfs } from '../src/topics/dfs/steps.ts'
import { applyAll, type Update } from '../src/topics/difference-array/steps.ts'
import { inversions } from '../src/topics/divide-conquer/steps.ts'
import { mostGuests, type Guest } from '../src/topics/event-sweep/steps.ts'
import { countRooms } from '../src/topics/flood-fill/steps.ts'
import { findCycles } from '../src/topics/functional-graph/steps.ts'
import { buildGraph } from '../src/topics/graph-basics/steps.ts'
import { mostMovies, type Movie } from '../src/topics/greedy/steps.ts'
import { prefixSum } from '../src/topics/prefix-sum/steps.ts'
import { prefixSum2D } from '../src/topics/prefix-sum-2d/steps.ts'
import { heap } from '../src/topics/priority-queue/steps.ts'
import { queens } from '../src/topics/recursion/steps.ts'
import { findPair } from '../src/topics/set-map/steps.ts'
import { walk } from '../src/topics/simulation/steps.ts'
import { bubbleSort } from '../src/topics/sorting/steps.ts'
import { countPairs } from '../src/topics/two-pointers/steps.ts'
import { list, panel, quizzes, ROUNDS, toned } from './helpers.ts'

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const values = (p: ArrayPanel) => p.cells.map((c) => Number(c.text))
const subsets = <T>(a: T[]) => Array.from({ length: 1 << a.length }, (_, set) => a.filter((__, i) => (set >> i) & 1))

describe('complexity', () => {
  test('counts really are the number of loop rounds, and both ways agree', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(2, 10), -9, 9)
      const { steps, value } = collect(countLoops(a))
      const ranges = a.flatMap((_, l) => a.slice(l).map((__, i) => sum(a.slice(l, l + i + 1))))
      expect(value).toEqual([ranges.length, a.length])
      const best = Math.max(...ranges)
      expect(steps.find((s) => s.line === 'slow')!.note).toContain(`jawabannya ${best}.`)
      expect(steps[steps.length - 1].note).toContain(`sama, ${best},`)
      const inner = (s: Step) => Number(panel<TablePanel>(s, 1).rows[0].cells[0].text)
      quizzes(steps, (right, now, after) => (now.line === 'slow' ? expect(right).toBe('100 kali') : expect(inner(after[0]) - inner(now)).toBe(Number(right))))
    }
  })
})

describe('simulation', () => {
  /** Turns by rotating a vector instead of using direction tables. */
  const brute = (g: string[], commands: string) => {
    let [r, c] = [0, 0]
    g.forEach((row, i) => row.includes('S') && ([r, c] = [i, row.indexOf('S')]))
    let [dr, dc] = [0, 1]
    for (const ch of commands) {
      if (ch === 'R') [dr, dc] = [dc, -dr]
      if (ch === 'L') [dr, dc] = [-dc, dr]
      if (ch === 'F' && (g[r + dr]?.[c + dc] ?? '#') !== '#') [r, c] = [r + dr, c + dc]
    }
    return [r + 0, c + 0]
  }
  test('random boards', () => {
    for (let k = 0; k < ROUNDS * 2; k++) {
      const [rows, cols] = [rand(1, 5), rand(1, 6)]
      const cells: string[] = list(rows * cols, 0, 9).map((v) => (v < 3 ? '#' : '.'))
      cells[rand(0, rows * cols - 1)] = 'S'
      const g = Array.from({ length: rows }, (_, i) => cells.slice(i * cols, (i + 1) * cols).join(''))
      const commands = list(rand(1, 12), 0, 4).map((v) => 'FFFLR'[v]).join('')
      const { steps, value } = collect(walk(g, commands))
      expect(value).toEqual(brute(g, commands))
      quizzes(steps, (right, now, after) => {
        const where = (s: Step) => Number(toned(panel<GridPanel>(s, 0).cells, 'active')[0])
        const at = where(after[0])
        expect(right).toBe(at === where(now) ? 'Tetap di tempat' : `Pindah ke (${Math.floor(at / cols)}, ${at % cols})`)
      })
    }
  })
})

describe('complete search', () => {
  test('random, including equal points', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const p = Array.from({ length: rand(2, 7) }, (): [number, number] => [rand(0, 8), rand(0, 8)])
      const { steps, value } = collect(farthest(p))
      expect(value).toBe(Math.max(...p.flatMap((a) => p.map((b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2))))
      quizzes(steps, (right, now, after) => {
        if (now.line === 'start') return expect(Number(right)).toBe(after.filter((s) => s.line === 'pair').length)
        expect(right).toBe(toned(panel<PlanePanel>(after[0], 0).points, 'active').join(' dan '))
      })
    }
  })
})

describe('recursion', () => {
  /** Checks every way to choose one column per row. */
  const brute = (g: string[]) => {
    const n = g.length
    let ways = 0
    for (let code = 0; code < n ** n; code++) {
      const q = g.map((_, r) => Math.floor(code / n ** r) % n)
      if (q.every((c, r) => g[r][c] !== '#' && q.every((d, s) => s === r || (d !== c && Math.abs(d - c) !== Math.abs(s - r))))) ways++
    }
    return ways
  }
  test('all empty boards, and random forbidden cells', () => {
    const boards = [1, 2, 3, 4, 5].map((n) => Array.from({ length: n }, () => '.'.repeat(n)))
    for (let k = 0; k < 40; k++) {
      const n = rand(1, 5)
      boards.push(Array.from({ length: n }, () => list(n, 0, 9).map((v) => (v < 2 ? '#' : '.')).join('')))
    }
    for (const g of boards) {
      const { steps, value } = collect(queens(g))
      expect(value).toBe(brute(g))
      expect(steps.filter((s) => s.line === 'choose').length).toBe(steps.filter((s) => s.line === 'undo').length)
      const depth = (s: Step) => panel<ArrayPanel>(s, 1).cells.length
      quizzes(steps, (right, now, after) => {
        const end = after.findIndex((s) => depth(s) < depth(now))
        const inside = end < 0 ? after : after.slice(0, end)
        expect(Number(right)).toBe(inside.filter((s) => s.line === 'choose' && depth(s) === depth(now) + 1).length)
      })
    }
  })
})

describe('sorting', () => {
  test('swaps equal inversions, and the result is sorted', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(2, 9), 1, 12)
      const { steps, value } = collect(bubbleSort(a))
      expect(value).toBe(sum(a.map((v, i) => a.slice(i + 1).filter((w) => w < v).length)))
      expect(values(panel<ArrayPanel>(steps[steps.length - 1], 0))).toEqual(a.toSorted((p, q) => p - q))
      quizzes(steps, (right, now, after) => {
        const end = Number(now.note.match(/sampai (\d+)/)![1])
        const done = after.find((s) => s.line === 'pass' || s.line === 'end')!
        expect(values(panel<ArrayPanel>(done, 0))[end]).toBe(Number(right))
      })
    }
  })
})

describe('greedy', () => {
  test('random movies against all subsets', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const movies = Array.from({ length: rand(1, 8) }, (): Movie => {
        const s = rand(0, 18)
        return [s, rand(s + 1, 20)]
      })
      const fits = (m: Movie[]) => m.every(([s, e], i) => m.every(([t, f], j) => i === j || e <= t || f <= s))
      const { steps, value } = collect(mostMovies(movies))
      expect(value).toBe(Math.max(...subsets(movies).filter(fits).map((m) => m.length)))
      quizzes(steps, (right, _, after) => expect(right).toBe(after[0].line === 'take' ? 'Tonton' : 'Lewati'))
    }
  })
})

describe('set and map', () => {
  test('random, with and without an answer', () => {
    let none = 0
    for (let k = 0; k < ROUNDS; k++) {
      const [a, x] = [list(rand(1, 10), 1, 15), rand(1, 32)]
      const { steps, value } = collect(findPair(a, x))
      expect(value).toBe(a.findIndex((v, i) => a.slice(0, i).includes(x - v)))
      if (value < 0) none++
      quizzes(steps, (right, _, after) => expect(after[0].note.replace('−', '-').startsWith(right)).toBe(true))
    }
    expect(none).toBeGreaterThan(5)
  })
})

describe('bitwise', () => {
  test('all pairs', () => {
    for (let a = 0; a < 64; a++)
      for (let b = 0; b < 64; b++) {
        const { steps, value } = collect(combine(a, b))
        expect(value).toEqual([a & b, a | b, a ^ b])
        quizzes(steps, (right, _, after) => expect(after[0].note).toBe(right.replace(/(\d), (\d), (\d)/, 'AND $1, OR $2, XOR $3.')))
        // The result rows, read as binary numbers, are the results.
        const read = (r: number) => parseInt(panel<TablePanel>(steps[steps.length - 1], 0).rows[r].cells.map((c) => c.text).join(''), 2)
        expect([read(2), read(3), read(4)]).toEqual(value)
      }
  })
})

describe('priority queue', () => {
  test('heap rule holds after every push and after the pop', () => {
    const isHeap = (h: number[]) => h.every((v, i) => !i || h[Math.floor((i - 1) / 2)] >= v)
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(2, 10), 1, 20)
      const { steps, value } = collect(heap(a))
      expect(isHeap(value)).toBe(true)
      expect(value.toSorted()).toEqual(a.toSorted())
      steps.forEach((s, i) => {
        const settled = ['add', 'pop', undefined].includes(steps[i + 1]?.line)
        const h = values(panel<ArrayPanel>(s, 1))
        if (settled) expect(isHeap(h)).toBe(true)
        // The tree shows the same heap as the array.
        const nodes = panel<TreePanel>(s, 0).nodes
        nodes.forEach((n, x) => expect(n.parent).toBe(x ? nodes[Math.floor((x - 1) / 2)].id : null))
      })
      const last = values(panel<ArrayPanel>(steps[steps.length - 1], 1))
      expect(last.toSorted()).toEqual(a.toSorted((p, q) => p - q).slice(0, -1).toSorted())
      quizzes(steps, (right, _, after) => expect(after.findIndex((s) => s.line !== 'up')).toBe(Number(right)))
    }
  })
})

describe('prefix sum', () => {
  test('all ranges', () => {
    for (let k = 0; k < 20; k++) {
      const a = list(rand(2, 10), 0, 20)
      for (let l = 0; l < a.length; l++)
        for (let r = l; r < a.length; r++) {
          const { steps, value } = collect(prefixSum(a, l, r))
          expect(value).toBe(sum(a.slice(l, r + 1)))
          quizzes(steps, (right, _, after) => {
            const p = panel<ArrayPanel>(after[0], 1)
            if (after[0].line === 'build') return expect(String(p.cells.find((c) => c.tone === 'active')!.text)).toBe(right)
            const [low, high] = toned(p.cells, 'candidate')
            expect(right).toBe(`p[${high}] − p[${low}]`)
          })
        }
    }
  })
})

describe('difference array', () => {
  test('random updates', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 10)
      const updates = Array.from({ length: rand(1, 5) }, (): Update => {
        const l = rand(0, n - 1)
        return [l, rand(l, n - 1), rand(1, 9)]
      })
      const { steps, value } = collect(applyAll(n, updates))
      expect(value).toEqual(Array.from({ length: n }, (_, i) => sum(updates.map(([l, r, v]) => (l <= i && i <= r ? v : 0)))))
      quizzes(steps, (right, now, after) => {
        const active = toned(panel<ArrayPanel>(after[0], 0).cells, 'active')[0]
        if (now.line === 'open') expect(right).toBe(`d[${active}]`)
        else expect(String(panel<ArrayPanel>(after[0], 1).cells[1].text)).toBe(right)
      })
    }
  })
})

describe('two pointers', () => {
  test('random against all pairs', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const [a, x] = [list(rand(2, 10), 1, 15), rand(1, 32)]
      const { steps, value } = collect(countPairs(a, x))
      expect(value).toBe(sum(a.map((v, i) => a.slice(i + 1).filter((w) => v + w <= x).length)))
      const total = (s: Step) => Number(s.panels[0].label.match(/(\d+)$/)![1])
      quizzes(steps, (right, now, after) => {
        const gain = total(after[0]) - total(now)
        expect(right).toBe(after[0].line === 'left' ? `Tambah ${gain} pasangan, l maju` : 'r mundur, tidak ada yang dihitung')
      })
    }
  })
})

/** Random edges between nodes 1..n, in random order. Never empty. */
const randomEdges = (n: number, chance: number): Edge[] => {
  const all = Array.from({ length: n * n }, (_, k): Edge => [Math.floor(k / n) + 1, (k % n) + 1]).filter(([a, b]) => a < b)
  const some = all.filter(() => Math.random() < chance).sort(() => Math.random() - 0.5)
  return some.length ? some : [all[0]]
}
const nodes = (s: Step) => panel<GraphPanel>(s, 0).nodes
const last = (steps: Step[]) => steps[steps.length - 1]
/** First number that follows some words in the label of a panel. */
const labelled = (s: Step, i: number, words: RegExp) => Number(s.panels[i].label.match(words)![1])

describe('divide and conquer', () => {
  test('inversions and sorted result, with equal values', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(2, 10), 1, 9)
      const { steps, value } = collect(inversions(a))
      expect(value).toBe(sum(a.map((v, i) => a.slice(i + 1).filter((w) => w < v).length)))
      expect(values(panel<ArrayPanel>(last(steps), 0))).toEqual(a.toSorted((p, q) => p - q))
      const count = (s: Step) => labelled(s, 0, /sejauh ini: (\d+)/)
      quizzes(steps, (right, now, after) => expect(Number(right)).toBe(count(after[0]) - count(now)))
    }
  })
})

describe('constructive', () => {
  test('every n: possible exactly when some subset has half of the total', () => {
    for (let n = 1; n <= 12; n++) {
      const all = Array.from({ length: n }, (_, i) => i + 1)
      const half = sum(all) / 2
      const { steps, value } = collect(twoGroups(n))
      expect(value).toBe(subsets(all).some((s) => sum(s) === half) ? half : -1)
      const group = (s: Step, i: number) => values(panel<ArrayPanel>(s, i))
      if (value > 0) {
        expect([sum(group(last(steps), 1)), sum(group(last(steps), 2))]).toEqual([half, half])
        expect([...group(last(steps), 1), ...group(last(steps), 2)].sort((p, q) => p - q)).toEqual(all)
      }
      quizzes(steps, (right, now, after) => {
        if (now.line === 'total') return expect(right === 'Mustahil').toBe(value === -1)
        const k = toned(panel<ArrayPanel>(now, 0).cells, 'candidate')[0]
        expect(group(after[0], right === 'Kelompok A' ? 1 : 2)).toContain(k)
      })
    }
  })
})

describe('prefix sum 2D', () => {
  test('random rectangles, touching the sides or not', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const [rows, cols] = [rand(2, 4), rand(2, 6)]
      const a = Array.from({ length: rows }, () => list(cols, 0, 9))
      const [r1, c1] = [rand(0, rows - 1), rand(0, cols - 1)]
      const [r2, c2] = [rand(r1, rows - 1), rand(c1, cols - 1)]
      const area = (i: number, j: number, x: number, y: number) => sum(a.slice(i, x + 1).flatMap((row) => row.slice(j, y + 1)))
      const { steps, value } = collect(prefixSum2D(a, { r1, c1, r2, c2 }))
      expect(value).toBe(area(r1, c1, r2, c2))
      for (const c of panel<GridPanel>(last(steps), 1).cells) {
        const [i, j] = String(c.id).split(',').map(Number)
        expect(c.text).toBe(i && j ? area(0, 0, i - 1, j - 1) : 0)
      }
      expect(toned(panel<GridPanel>(last(steps), 0).cells, 'done').length).toBe((r2 - r1 + 1) * (c2 - c1 + 1))
      quizzes(steps, (right, now) => expect(Number(right)).toBe(now.line === 'build' ? area(0, 0, 1, 1) : value))
    }
  })
})

describe('binary search on the answer', () => {
  test('against every way to cut the array', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const [a, parts] = [list(rand(2, 8), 1, 12), rand(1, 9)]
      const cuts = subsets(a.slice(1).map((_, i) => i + 1)).filter((c) => c.length < parts)
      const best = Math.min(...cuts.map((c) => Math.max(...[0, ...c].map((from, i) => sum(a.slice(from, c[i] ?? a.length))))))
      const { steps, value } = collect(smallestLimit(a, parts))
      expect(value).toBe(best)
      for (const s of steps) expect(panel<ArrayPanel>(s, 1).cells.length).toBeLessThanOrEqual(panel<ArrayPanel>(s, 1).slots!)
      quizzes(steps, (right, _, after) => {
        const [, lo, hi] = right.match(/(\d+) sampai (\d+)/)!
        expect(after[0].panels[1].label).toContain(`di antara ${lo} dan ${hi}`)
      })
    }
  })
})

describe('coordinate compression', () => {
  test('rank = number of distinct smaller values', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const a = list(rand(2, 9), 0, 7).map((v) => v * 100000)
      const { steps, value } = collect(compress(a))
      expect(value).toEqual(a.map((v) => new Set(a.filter((w) => w < v)).size))
      quizzes(steps, (right, now) => expect(Number(right)).toBe(value[Number(now.ask!.prompt.match(/a\[(\d+)\]/)![1])]))
    }
  })
})

describe('event sweep', () => {
  test('against counting at every half hour', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const guests = Array.from({ length: rand(1, 6) }, (): Guest => {
        const from = rand(0, 9)
        return [from, rand(from + 1, 10)]
      })
      const at = (t: number) => guests.filter(([from, to]) => from <= t && t < to).length
      const { steps, value } = collect(mostGuests(guests))
      expect(value).toBe(Math.max(...Array.from({ length: 21 }, (_, i) => at(i / 2))))
      expect(toned(panel<PlanePanel>(last(steps), 0).points, 'done').length).toBe(value)
      quizzes(steps, (right, _, after) => {
        if (!right.startsWith('Yang')) return expect(Number(right)).toBe(labelled(after[0], 0, /Sekarang (\d+)/))
        const cells = panel<ArrayPanel>(after[0], 1).cells
        cells.slice(1).forEach((c, i) => c.sub === cells[i].sub && expect([cells[i].text, c.text]).not.toEqual(['+1', '−1']))
      })
    }
  })
})

describe('graph basics', () => {
  test('lists hold exactly the neighbours', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 7)
      const edges = randomEdges(n, 0.4)
      const { steps, value } = collect(buildGraph(n, edges))
      const row = (s: Step, v: number) => panel<TablePanel>(s, 1).rows.map((r) => r.cells[v - 1].text).filter((t) => t !== '')
      const want = Array.from({ length: n }, (_, i) => edges.filter((e) => e.includes(i + 1)).map(([a, b]) => a + b - i - 1))
      want.forEach((w, i) => expect(row(last(steps), i + 1)).toEqual(w))
      expect(value).toBe(Math.max(...want.map((w) => w.length)))
      quizzes(steps, (right, now, after) => {
        const [, u, v] = right.match(/(\d+) di daftar (\d+)/)!
        expect(row(now, Number(v))).not.toContain(Number(u))
        expect(row(after[0], Number(v)).at(-1)).toBe(Number(u))
      })
    }
  })
})

describe('dfs', () => {
  test('same order as a search with its own stack', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 8)
      const edges = randomEdges(n, 0.3)
      const { steps, value } = collect(dfs(n, edges))
      const [want, stack] = [[] as number[], [1]]
      while (stack.length) {
        const u = stack.pop()!
        if (want.includes(u)) continue
        want.push(u)
        for (let v = n; v > 0; v--) if (edges.some((e) => e.includes(u) && e.includes(v)) && v !== u) stack.push(v)
      }
      expect(value).toEqual(want)
      // The recursion stack is always a path in the graph, and it is empty at the end.
      const path = (s: Step) => values(panel<ArrayPanel>(s, 1))
      for (const s of steps) path(s).slice(1).forEach((v, i) => expect(edges.some((e) => e.includes(v) && e.includes(path(s)[i]))).toBe(true))
      expect(path(last(steps))).toEqual([])
      const at = (s: Step) => toned(nodes(s), 'active')[0]
      quizzes(steps, (right, now, after) => {
        const next = at(after.find((s) => at(s) !== at(now))!)
        expect(next).toBe(right === 'Selesai' ? undefined : Number(right.match(/\d+/)![0]))
      })
    }
  })
})

describe('flood fill', () => {
  test('rooms and their sizes', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const [rows, cols] = [rand(1, 5), rand(1, 7)]
      const flat = list(rows * cols, 0, 9).map((v) => (v < 4 ? '#' : '.'))
      const g = Array.from({ length: rows }, (_, i) => flat.slice(i * cols, (i + 1) * cols).join(''))
      // Smallest label wins, repeated until nothing changes.
      const id = flat.map((_, c) => c)
      for (let round = 0; round < flat.length; round++)
        flat.forEach((ch, c) => {
          for (const d of [...(c % cols ? [c - 1] : []), ...(c >= cols ? [c - cols] : [])]) if (ch === '.' && flat[d] === '.') id[c] = id[d] = Math.min(id[c], id[d])
        })
      const sizes = [...new Set(id.filter((_, c) => flat[c] === '.'))].sort((a, b) => a - b).map((r) => id.filter((v, c) => v === r && flat[c] === '.').length)
      const { steps, value } = collect(countRooms(g))
      expect(value).toBe(sizes.length)
      expect(values(panel<ArrayPanel>(last(steps), 1))).toEqual(sizes)
      quizzes(steps, (right, now) => expect(Number(right)).toBe(sizes[panel<ArrayPanel>(now, 1).cells.length]))
    }
  })
})

describe('bipartite', () => {
  test('against every way to split the nodes', () => {
    let failures = 0
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(3, 8)
      const edges = randomEdges(n, 0.25)
      const ids = Array.from({ length: n }, (_, i) => i + 1)
      const valid = subsets(ids).filter((s) => edges.every(([a, b]) => s.includes(a) !== s.includes(b)))
      const { steps, value } = collect(twoColors(n, edges))
      expect(value).toBe(valid.length ? Math.max(...valid.map((s) => s.length)) : -1)
      const letter = (s: Step, v: number) => nodes(s)[v - 1].sub
      const size = (s: Step) => [Math.max(...nodes(s).map((v) => v.x)), Math.max(...nodes(s).map((v) => v.y))]
      if (value < 0) {
        failures++
        // An odd cycle was found: every edge of it is painted.
        expect(panel<GraphPanel>(last(steps), 0).edges.filter((e) => e.tone === 'active').length % 2).toBe(1)
      } else {
        for (const [a, b] of edges) expect(letter(last(steps), a)).not.toBe(letter(last(steps), b))
        expect(size(last(steps))).toEqual(size(steps[0]))
      }
      quizzes(steps, (right, _, after) => {
        const free = right.match(/^(\d+) masuk ([AB])$/)
        if (free) return expect(letter(after[0], Number(free[1]))).toBe(free[2])
        expect(after[0].line).toBe(right.startsWith('Bentrok') ? 'clash' : 'check')
      })
    }
    expect(failures).toBeGreaterThan(10)
  })
})

describe('functional graph', () => {
  test('nodes that return to themselves', () => {
    for (let k = 0; k < ROUNDS; k++) {
      const n = rand(2, 8)
      const go = Array.from({ length: n }, (_, i) => ((i + rand(1, n - 1)) % n) + 1)
      const returns = (s: number) => {
        let u = go[s - 1]
        for (let i = 0; i < n && u !== s; i++) u = go[u - 1]
        return u === s
      }
      const { steps, value } = collect(findCycles(go))
      const want = go.map((_, i) => i + 1).filter(returns)
      expect(value).toBe(want.length)
      expect(toned(nodes(last(steps)), 'done')).toEqual(want)
      quizzes(steps, (right, _, after) => expect(after[0].line).toBe(right.startsWith('Lanjut') ? 'walk' : right.startsWith('Ada') ? 'cycle' : 'old'))
    }
  })
})
