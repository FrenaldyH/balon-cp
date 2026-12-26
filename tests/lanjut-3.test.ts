/** The last group of the fourth level: heavy data structures, optimisation tricks and number theory. Same idea as lanjut.test.ts. */
import { expect, test } from 'vitest'
import { collect, rand, word } from '../src/engine/run.ts'
import type { ArrayPanel, GraphPanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { aliens } from '../src/topics/aliens/steps.ts'
import { convolve } from '../src/topics/fft/steps.ts'
import { linkCut, problem, type Op } from '../src/topics/link-cut/steps.ts'
import { coprime, mu } from '../src/topics/mobius/steps.ts'
import { offline } from '../src/topics/offline-connectivity/steps.ts'
import { persistent, SIZE } from '../src/topics/persistent-segtree/steps.ts'
import { pollard, primesOf, squares } from '../src/topics/pollard/steps.ts'
import { majority, shuffled } from '../src/topics/randomization/steps.ts'
import { beats } from '../src/topics/segtree-beats/steps.ts'
import { slopeTrick } from '../src/topics/slope-trick/steps.ts'
import { cutAndPaste } from '../src/topics/treap/steps.ts'
import { kthSmallest } from '../src/topics/wavelet/steps.ts'
import { list, panel, quizzes, ROUNDS, toned } from './helpers.ts'

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const last = (steps: Step[]) => steps[steps.length - 1]
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Every set of cells, and how many runs of neighbours it has. */
function bestRuns(a: number[], k: number): number {
  let best = 0
  for (let mask = 0; mask < 1 << a.length; mask++) {
    const taken = a.map((_, i) => (mask >> i) & 1)
    const runs = taken.filter((t, i) => t && !taken[i - 1]).length
    if (runs <= k) best = Math.max(best, sum(a.filter((_, i) => taken[i])))
  }
  return best
}

test('aliens: every choice of cells', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const a = list(rand(1, 8), -9, 9)
    const k = rand(1, 4)
    const { steps, value } = collect(aliens(a, k))
    expect(value).toBe(bestRuns(a, k))
    // The blue cells of the last picture are worth that much, in at most k runs.
    const blue = new Set(toned(panel<ArrayPanel>(last(steps), 0).cells, 'done').map(Number))
    expect(sum(a.filter((_, j) => blue.has(j)))).toBe(value)
    expect([...blue].filter((j) => !blue.has(j - 1)).length).toBeLessThanOrEqual(k)
    // The first row of the table is what the real code never computes.
    const row = panel<TablePanel>(steps[0], 1).rows[0].cells
    row.forEach((c, j) => expect(c.text).toBe(bestRuns(a, j)))
    quizzes(steps, (right, now, after) => {
      const fee = (s: Step) => Number(/Pajak (\d+)/.exec(s.note)![1])
      const count = Number(/dengan (\d+) segmen/.exec(now.note)![1])
      expect(right === 'Coba pajak lebih murah').toBe(count <= k)
      const next = after.find((s) => s.line === 'try')
      if (next) expect(fee(next) < fee(now)).toBe(right === 'Coba pajak lebih murah')
    })
  }
})

test('slope-trick: DP over every value', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const a = list(rand(1, 7), 0, 20)
    const { steps, value } = collect(slopeTrick(a))
    let f: number[] = Array(21).fill(0)
    for (const x of a) {
      let low = Infinity
      f = f.map((c, y) => (low = Math.min(low, c)) + Math.abs(x - y))
    }
    expect(value).toBe(Math.min(...f))
    const b = panel<ArrayPanel>(last(steps), 0).cells.map((c) => Number(c.text))
    expect(sum(b.map((y, j) => Math.abs(y - a[j])))).toBe(value)
    expect(b.every((y, j) => !j || b[j - 1] <= y)).toBe(true)
    const paid = (s: Step) => Number(/sejauh ini: (\d+)/.exec(s.panels[2].label)![1])
    quizzes(steps, (right, now, [next]) => expect(Number(right)).toBe(paid(next) - paid(now)))
  }
})

test('persistent-segtree: a full copy of every version', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const a = list(SIZE, 0, 99)
    const versions = [a]
    const updates = upTo(rand(1, 3)).map((born) => {
      const [from, p, x] = [rand(0, born - 1), rand(0, SIZE - 1), rand(0, 99)]
      versions.push(versions[from].map((y, j) => (j === p ? y + x : y)))
      return [from, p, x]
    })
    const [v, l] = [rand(0, updates.length), rand(0, SIZE - 1)]
    const r = rand(l, SIZE - 1)
    const { steps, value } = collect(persistent(a, updates, [v, l, r]))
    expect(value).toBe(sum(versions[v].slice(l, r + 1)))
    // Every root of the drawing still leads to its own version.
    const g = panel<GraphPanel>(last(steps), 0)
    const kids = (id: number) => g.edges.filter((e) => e.from === id).map((e) => e.to).sort((p, q) => g.nodes.find((n) => n.id === p)!.x - g.nodes.find((n) => n.id === q)!.x)
    const total = (id: number): number => (kids(id).length ? sum(kids(id).map(total)) : Number(g.nodes.find((n) => n.id === id)!.text))
    versions.forEach((copy, born) => {
      const root = g.nodes.find((n) => n.sub === `v${born}`)!
      expect(Number(root.text)).toBe(sum(copy))
      expect(total(root.id)).toBe(sum(copy))
    })
    expect(g.nodes.length).toBe(2 * SIZE - 1 + 3 * updates.length)
    quizzes(steps, (right, now) => {
      const p = Number(/di posisi (\d)/.exec(now.note)![1])
      expect(right).toBe(p < 2 ? '2..3' : '0..1')
    })
  }
})

test('treap: slicing the word, and the drawing stays a treap', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const s = word(rand(2, 7), 'abcdefg')
    const pris = shuffled(1, 99, rand(1, 999)).slice(0, s.length)
    const l = rand(1, s.length)
    const r = rand(l, s.length)
    const { steps, value } = collect(cutAndPaste(s, pris, l, r))
    expect(value).toBe((s.slice(0, l - 1) + s.slice(r) + s.slice(l - 1, r)).toUpperCase())
    for (const step of steps) {
      const g = panel<GraphPanel>(step, 0)
      const pri = (id: number) => Number(g.nodes.find((n) => n.id === id)!.sub)
      expect(g.edges.every((e) => pri(e.from) > pri(e.to))).toBe(true)
      expect(new Set(g.edges.map((e) => e.to)).size).toBe(g.edges.length)
    }
    expect(panel<GraphPanel>(last(steps), 0).edges.length).toBe(s.length - 1)
    quizzes(steps, (right, now) => {
      const shown = [...now.note.matchAll(/\((\d+)\)/g)].map((m) => Number(m[1]))
      expect(right.endsWith(`(${Math.max(...shown)})`)).toBe(true)
    })
  }
})

test('segtree-beats: min on a plain array', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const top0 = [4, 99][i % 2] // small values give many ties
    const a = list(rand(2, 8), 0, top0)
    const updates = upTo(rand(1, 3)).map(() => {
      const l = rand(0, a.length - 1)
      return [l, rand(l, a.length - 1), rand(0, top0)]
    })
    const { steps, value } = collect(beats(a, updates))
    const now = [...a]
    for (const [l, r, x] of updates) for (let j = l; j <= r; j++) now[j] = Math.min(now[j], x)
    expect(value).toBe(sum(now))
    expect(panel<ArrayPanel>(last(steps), 0).cells.map((c) => c.text)).toEqual(now)
    // The root always knows the true maximum and how often it occurs.
    const top = Math.max(...now)
    expect(panel<TreePanel>(last(steps), 1).nodes[0].text).toBe(`${top}×${now.filter((x) => x === top).length}`)
    quizzes(steps, (right, before, [next]) => {
      const cells = (s: Step) => panel<ArrayPanel>(s, 0).cells.map((c) => c.text).join()
      if (right.startsWith('Cukup')) expect(cells(next)).not.toBe(cells(before))
      expect(next.line === 'lower' && next.note.startsWith('Hanya')).toBe(right.startsWith('Cukup'))
    })
  }
})

test('offline-connectivity: recount after every toggle', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const n = rand(2, 6)
    const toggles = upTo(rand(1, 7)).map(() => {
      const a = rand(1, n - 1)
      return [a, rand(a + 1, n)]
    })
    const { steps, value } = collect(offline(n, toggles))
    const now = new Set<string>()
    const counts = toggles.map((e) => {
      if (!now.delete(e.join())) now.add(e.join())
      let names = upTo(n)
      for (const pair of [...now, ...now, ...now, ...now, ...now]) {
        const [a, b] = pair.split(',').map(Number)
        names = names.map((x) => (x === names[a - 1] ? names[b - 1] : x))
      }
      return new Set(names).size
    })
    expect(value).toEqual(counts)
    expect(panel<GraphPanel>(last(steps), 1).edges.length).toBe(0)
    quizzes(steps, (right, step) => expect(Number(right)).toBe(counts[Number(/^Masuk ke waktu (\d+):/.exec(step.note)![1]) - 1]))
  }
})

test('wavelet: sorting the range', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const a = list(rand(1, 8), 0, 7)
    const l = rand(0, a.length - 1)
    const r = rand(l, a.length - 1)
    const k = rand(1, r - l + 1)
    const { steps, value } = collect(kthSmallest(a, l, r, k))
    expect(value).toBe(a.slice(l, r + 1).sort((x, y) => x - y)[k - 1])
    let bits = 0
    quizzes(steps, (right) => (bits = 2 * bits + (right === 'Bit 1' ? 1 : 0)))
    expect(bits).toBe(value)
  }
})

test('link-cut: walking up to the root', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const n = rand(3, 8)
    const parent = [0, 0, ...upTo(n - 1).map((v) => rand(1, v))]
    const value = [0, ...list(n, 0, 99)]
    const now = [...parent]
    const expected: number[] = []
    const ops: Op[] = []
    const up = (v: number): number[] => (v ? [v, ...up(now[v])] : [])
    while (ops.length < 5) {
      const v = rand(1, n)
      const op: Op = [{ kind: 'jumlah' as const, v }, { kind: 'potong' as const, v }, { kind: 'pasang' as const, v, p: rand(1, n) }][rand(0, 2)]
      const loops = op.kind === 'pasang' && up(op.p).includes(v)
      const legal = op.kind === 'jumlah' || (op.kind === 'potong' ? now[v] !== 0 : now[v] === 0 && !loops)
      expect(problem(now, op) === null).toBe(legal)
      if (!legal) continue
      ops.push(op)
      if (op.kind === 'jumlah') expected.push(sum(up(v).map((u) => value[u])))
      if (op.kind === 'potong') now[v] = 0
      if (op.kind === 'pasang') now[v] = op.p
    }
    const { steps, value: answers } = collect(linkCut(parent, value, ops))
    expect(answers).toEqual(expected)
    for (const s of steps) {
      const { nodes } = panel<TreePanel>(s, 0)
      // At most one preferred child for each node.
      const chosen = nodes.filter((v) => v.edge).map((v) => v.parent)
      expect(new Set(chosen).size).toBe(chosen.length)
    }
    expect(panel<TreePanel>(last(steps), 0).nodes.map((v) => v.parent ?? 0)).toEqual(now.slice(1))
    // The number of jumps is the number of thin lines on the way up.
    quizzes(steps, (right, step) => {
      const { nodes } = panel<TreePanel>(step, 0)
      let thin = 0
      let at = nodes.find((v) => v.tone === 'active')!
      while (at.parent) {
        if (!at.edge) thin++
        at = nodes.find((v) => v.id === at.parent)!
      }
      expect(Number(right)).toBe(thin)
    })
  }
})

test('pollard: every odd number below 1000', () => {
  for (let n = 9; n < 1000; n += 2) {
    const { steps, value } = collect(pollard(n))
    let left = n
    let largest = 0
    for (let p = 2; left > 1; p++) while (left % p === 0) [left, largest] = [left / p, p]
    expect(value).toBe(largest)
    expect(squares(n).prime).toBe(largest === n)
    expect(primesOf(n).reduce((a, b) => a * b, 1)).toBe(n)
    const found = steps.find((s) => s.line === 'found')
    if (found) {
      const [, whole, a, b] = /: (\d+) = (\d+) × (\d+)\./.exec(found.note)!.map(Number)
      expect(whole).toBe(n)
      expect(a * b).toBe(n)
      expect(a > 1 && b > 1).toBe(true)
    }
    expect(steps.length).toBeLessThan(25)
    quizzes(steps, (right) => expect(right === 'Pasti bukan prima' ? largest < n : right.startsWith('Lolos') ? largest === n : right.startsWith('x dan y sama')).toBe(true))
  }
})

test('fft: every pair of coefficients', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const [p, q] = [list(rand(1, 4), 0, 4), list(rand(1, 4), 0, 4)]
    const { steps, value } = collect(convolve(p, q))
    const slow: number[] = Array(p.length + q.length - 1).fill(0)
    p.forEach((x, a) => q.forEach((y, b) => (slow[a + b] += x * y)))
    expect(value).toEqual(slow)
    // Point 0 is z = 1, so its value is the sum of the coefficients.
    const both = steps.find((s) => s.line === 'both')!
    expect(panel<ArrayPanel>(both, 0).cells[0].text).toBe(sum(p))
    expect(panel<ArrayPanel>(both, 1).cells[0].text).toBe(sum(q))
    quizzes(steps, (right, now, [next]) => {
      if (now.line === 'back') return expect(Number(right)).toBe(slow[0])
      const cells = (s: Step, tone: string) => panel<ArrayPanel>(s, 0).cells.filter((c) => c.tone === tone)
      const [first, second] = [cells(now, 'active')[0], cells(now, 'candidate')[0]]
      const after = panel<ArrayPanel>(next, 0).cells
      expect(right).toBe(`${after[Number(first.id)].text} dan ${after[Number(second.id)].text}`)
    })
  }
})

test('mobius: gcd of every pair, for every size', () => {
  for (const n of upTo(8))
    for (const m of upTo(8)) {
      const { steps, value } = collect(coprime(n, m))
      expect(value).toBe(sum(upTo(n).map((x) => upTo(m).filter((y) => gcd(x, y) === 1).length)))
      panel<TablePanel>(last(steps), 1).rows.forEach((row, x) => row.cells.forEach((c, y) => expect(c.text).toBe(gcd(x + 1, y + 1) === 1 ? '+1' : '0')))
      quizzes(steps, (right, now) => expect(right.replace('−', '-')).toBe(((x) => (x > 0 ? `+${x}` : String(x)))(mu(Number(/^d = (\d+)/.exec(now.note)![1])))))
    }
  // The sum of mu over all divisors is 0 for every number above 1.
  for (const n of upTo(200)) expect(sum(upTo(n).filter((d) => n % d === 0).map(mu))).toBe(n === 1 ? 1 : 0)
})

test('randomization: counting the range, for any seed', () => {
  for (let i = 0; i < ROUNDS; i++) {
    const often = rand(1, 9)
    const a = list(rand(1, 9), 1, 9).map((x) => (rand(0, 2) ? often : x))
    const l = rand(0, a.length - 1)
    const r = rand(l, a.length - 1)
    const seed = rand(1, 999)
    const { steps, value } = collect(majority(a, l, r, seed))
    const range = a.slice(l, r + 1)
    const winner = range.find((x) => 2 * range.filter((y) => y === x).length > range.length) ?? 0
    expect(value).toBe(winner)
    expect(shuffled(l, r, seed).sort((x, y) => x - y)).toEqual(range.map((_, j) => l + j))
    quizzes(steps, (right, _, [next]) => expect(next.line === 'check').toBe(right.startsWith('Selesai')))
  }
})
