/** The second group of the fourth level: strings, counting, games, and one circle. Same idea as lanjut.test.ts. */
import { expect, test } from 'vitest'
import type { Point } from '../src/engine/geometry.ts'
import { collect, rand, word } from '../src/engine/run.ts'
import type { ArrayPanel, GridPanel, Step, TablePanel, TreePanel } from '../src/engine/types.ts'
import { ahoCorasick } from '../src/topics/aho-corasick/steps.ts'
import { catalan } from '../src/topics/catalan/steps.ts'
import { stones } from '../src/topics/game-theory/steps.ts'
import { manacher } from '../src/topics/manacher/steps.ts'
import { minCircle, onEdge, throughThree, throughTwo, type Circle } from '../src/topics/min-circle/steps.ts'
import { minRotation } from '../src/topics/minimal-rotation/steps.ts'
import { palindromicTree } from '../src/topics/palindromic-tree/steps.ts'
import { suffixArray } from '../src/topics/suffix-array/steps.ts'
import { distinct, suffixAutomaton } from '../src/topics/suffix-automaton/steps.ts'
import { phi } from '../src/topics/totient/steps.ts'
import { trie } from '../src/topics/trie/steps.ts'
import { xorBasis } from '../src/topics/xor-basis/steps.ts'
import { zFunction } from '../src/topics/z-function/steps.ts'
import { list, panel, quizzes, ROUNDS, toned } from './helpers.ts'

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const substrings = (s: string) => [...new Set(upTo(s.length).flatMap((len) => upTo(s.length - len + 1).map((i) => s.slice(i - 1, i - 1 + len))))]
const reversed = (s: string) => [...s].reverse().join('')
const palindromes = (s: string) => substrings(s).filter((w) => w === reversed(w))
const last = (steps: Step[]) => steps[steps.length - 1]
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

test('z-function: letter by letter', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const s = word(rand(2, 12))
    const { steps, value } = collect(zFunction(s))
    expect(value).toEqual(
      Array.from(s, (_, i) => {
        let same = 0
        while (i && i + same < s.length && s[same] === s[i + same]) same++
        return same
      }),
    )
    quizzes(steps, (right, now, [next]) => {
      const i = Number(/Posisi (\d+)/.exec(now.note)![1])
      expect(Number(right)).toBeLessThanOrEqual(value[i])
      // What was free is really not compared again.
      expect(next.note.startsWith(`Dapat ${right} `)).toBe(right !== '0')
    })
  }
})

test('manacher: every substring', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const s = word(rand(1, 8))
    const { steps, value } = collect(manacher(s))
    const best = Math.max(...palindromes(s).map((w) => w.length))
    expect(value.length).toBe(best)
    expect(s.indexOf(value)).toBe(Math.min(...palindromes(s).filter((w) => w.length === best).map((w) => s.indexOf(w))))
    // The second row holds the length for every centre.
    const len = panel<ArrayPanel>(last(steps), 1).cells.map((c) => Number(c.text))
    len.forEach((p, i) => {
      const w = s.slice((i - p) / 2, (i + p) / 2)
      expect(w).toBe(reversed(w))
      const [a, b] = [(i - p) / 2 - 1, (i + p) / 2]
      expect(a < 0 || b >= s.length || s[a] !== s[b]).toBe(true)
    })
    quizzes(steps, (right, now) => expect(Number(right)).toBeLessThanOrEqual(len[Number(/Pusat (\d+)/.exec(now.note)![1])]))
  }
})

test('trie: startsWith, and one node for every prefix', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const words = Array.from({ length: rand(1, 6) }, () => word(rand(1, 5), 'abc'))
    const q = word(rand(1, 3), 'abc')
    const { steps, value } = collect(trie(words, q))
    expect(value).toBe(words.filter((w) => w.startsWith(q)).length)
    const size = (s: Step) => panel<TreePanel>(s, 1).nodes.length
    expect(size(last(steps))).toBe(1 + new Set(words.flatMap((w) => upTo(w.length).map((n) => w.slice(0, n)))).size)
    quizzes(steps, (right, now, after) => expect(Number(right)).toBe(size(after.find((s) => s.line === 'stop')!) - size(now)))
  }
})

test('aho-corasick: every pattern at every position', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const patterns = [...new Set(Array.from({ length: rand(1, 4) }, () => word(rand(1, 4))))]
    const t = word(rand(1, 12))
    const { steps, value } = collect(ahoCorasick(patterns, t))
    expect(value).toBe(patterns.reduce((sum, p) => sum + upTo(t.length).filter((i) => t.startsWith(p, i - 1)).length, 0))
    const prefixes = new Set(patterns.flatMap((p) => upTo(p.length).map((n) => p.slice(0, n))))
    quizzes(steps, (right, now) => {
      const w = /"(\w+)"/.exec(now.note)![1]
      const ends = upTo(w.length - 1).map((n) => w.slice(n)).filter((x) => prefixes.has(x))
      expect(right).toBe(ends[0] ?? 'akar')
    })
  }
})

test('suffix-array: sorted suffixes and their common prefixes', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const s = word(rand(2, 8))
    const { steps, value } = collect(suffixArray(s))
    const suffixes = Array.from(s, (_, i) => s.slice(i))
    expect(value.map((i) => suffixes[i])).toEqual([...suffixes].sort())
    const rows = panel<TablePanel>(last(steps), 0).rows
    const sum = rows.reduce((total, r) => total + Number(r.cells[3].text), 0)
    expect((s.length * (s.length + 1)) / 2 - sum).toBe(substrings(s).length)
    quizzes(steps, (right, _, [next]) => expect(panel<TablePanel>(next, 0).rows[0].cells[0].text).toBe(right))
  }
})

test('suffix-automaton: all substrings and nothing else', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const s = word(rand(1, 6), k % 2 ? 'ab' : 'abc')
    const { steps, value } = collect(suffixAutomaton(s))
    const spelled = new Set<string>()
    const visit = (v: number, w: string) => {
      if (w) spelled.add(w)
      for (const [c, to] of value[v].next) visit(to, w + c)
    }
    visit(0, '')
    expect(spelled).toEqual(new Set(substrings(s)))
    expect(distinct(value)).toBe(spelled.size)
    quizzes(steps, (right, _, [next]) => expect(next.line).toBe(right === 'Bisa' ? 'link' : 'copy'))
  }
})

test('minimal-rotation: all rotations', () => {
  for (let k = 0; k < ROUNDS * 2; k++) {
    const s = word(rand(2, 10))
    const { steps, value } = collect(minRotation(s))
    const turns = Array.from(s, (_, i) => s.slice(i) + s.slice(0, i))
    const best = [...turns].sort()[0]
    expect(value).toBe(turns.indexOf(best))
    // Nothing that is crossed out may be the first best start.
    for (const x of steps) expect(toned(panel<ArrayPanel>(x, 0).cells, 'discard')).not.toContain(value)
    quizzes(steps, (right, now, [next]) => {
      const gone = (x: Step) => toned(panel<ArrayPanel>(x, 0).cells, 'discard').map(Number)
      const [from, to = from] = (right.match(/\d+/g) ?? []).map(Number)
      const block = Array.from({ length: to - from + 1 }, (_, i) => (from + i) % s.length)
      expect(new Set(gone(next))).toEqual(new Set([...gone(now), ...block]))
    })
  }
})

test('palindromic-tree: every different palindrome once', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const s = word(rand(1, 8))
    const { steps, value } = collect(palindromicTree(s))
    expect([...value].sort()).toEqual(palindromes(s).sort())
    const nodes = panel<TreePanel>(last(steps), 1).nodes
    for (const v of nodes) {
      if (v.parent === null) continue
      const up = nodes.find((x) => x.id === v.parent)!
      expect(v.sub).toBe(up.parent !== null ? `${v.text}${up.sub}${v.text}` : up.sub === 'genap' ? `${v.text}${v.text}` : v.text)
    }
    quizzes(steps, (right, now) => {
      const read = s.slice(0, toned(panel<ArrayPanel>(now, 0).cells, 'active').map(Number)[0] + 1)
      expect(right).toBe(palindromes(read).filter((w) => read.endsWith(w)).sort((a, b) => b.length - a.length)[0])
    })
  }
})

test('totient: greatest common divisors', () => {
  for (const n of upTo(48)) {
    const { steps, value } = collect(phi(n))
    const good = upTo(n).filter((x) => gcd(x, n) === 1)
    expect(value).toBe(good.length)
    expect(toned(panel<GridPanel>(last(steps), 0).cells, 'done')).toEqual(good)
    quizzes(steps, (right, _, [next]) => expect(panel<GridPanel>(next, 0).cells.filter((c) => !c.tone).length).toBe(Number(right)))
  }
})

test('xor-basis: all subsets', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const a = list(rand(1, 6), 0, 31)
    const { steps, value } = collect(xorBasis(a))
    const all = new Set([0])
    const taken = steps.filter((s) => s.line === 'take')
    a.forEach((v, i) => {
      if (taken[i].ask) expect(taken[i].ask.options[taken[i].ask.answer]).toBe(all.has(v) ? 'Bisa' : 'Tidak')
      for (const x of [...all]) all.add(x ^ v)
    })
    expect(value).toBe(Math.max(...all))
    expect(steps.find((s) => s.line === 'begin')!.note).toContain(`= ${all.size} hasil`)
  }
})

test('game-theory: a full search over all piles', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const moves = upTo(5).filter(() => Math.random() < 0.5)
    if (!moves.length) moves.push(2)
    const piles = list(rand(1, 3), 0, 6)
    const { steps, value } = collect(stones(piles, moves))
    const memo = new Map<string, boolean>()
    const wins = (p: number[]): boolean => {
      const key = p.join()
      if (!memo.has(key)) memo.set(key, p.some((x, i) => moves.some((m) => m <= x && !wins(p.with(i, x - m)))))
      return memo.get(key)!
    }
    expect(value).toBe(wins(piles))
    // The move that is suggested must leave the other player in a lost position.
    const tip = /ambil (\d+) dari tumpukan ke-(\d+)/.exec(last(steps).note)
    expect(Boolean(tip)).toBe(value)
    if (tip) expect(wins(piles.with(Number(tip[2]) - 1, piles[Number(tip[2]) - 1] - Number(tip[1])))).toBe(false)
    const g = panel<ArrayPanel>(last(steps), 0).cells.map((c) => String(c.text))
    quizzes(steps, (right, now) => (now.line === 'seen' ? expect(g[Number(/Dari (\d+)/.exec(now.note)![1])]).toBe(right) : expect(right === 'Pemain pertama').toBe(value)))
  }
})

test('catalan: every row of brackets', () => {
  const fits = (s: string) => {
    let h = 0
    return [...s].every((c) => (h += c === '(' ? 1 : -1) >= 0)
  }
  for (const n of upTo(5)) {
    const rows = Array.from({ length: 4 ** n }, (_, m) => m.toString(2).padStart(2 * n, '0').replaceAll('0', '(').replaceAll('1', ')')).filter((s) => s.split('(').length === n + 1)
    for (const s of rows) {
      const { steps, value } = collect(catalan(s))
      expect(value).toBe(rows.filter(fits).length)
      const end = panel<ArrayPanel>(last(steps), 0).cells.map((c) => c.text).join('')
      expect(end === s).toBe(fits(s))
      if (!fits(s)) expect(end.split('(').length - 1).toBe(n - 1)
      expect(steps.some((x) => x.ask)).toBe(!fits(s))
    }
  }
})

test('min-circle: circles through two or three points', () => {
  for (let k = 0; k < ROUNDS; k++) {
    const p = Array.from({ length: rand(2, 7) }, (): Point => [rand(5, 15), rand(5, 15)])
    const { steps, value } = collect(minCircle(p))
    const fits = (o: Circle) => p.every((q) => Math.hypot(q[0] - o.x, q[1] - o.y) <= o.r + 1e-7)
    const all = p.flatMap((a) => p.flatMap((b) => [throughTwo(a, b), ...p.map((c) => throughThree(a, b, c)).filter((o) => Number.isFinite(o.r))]))
    expect(fits(value)).toBe(true)
    expect(value.r).toBeCloseTo(Math.min(...all.filter(fits).map((o) => o.r)), 6)
    expect(p.filter((q) => onEdge(value, q)).length).toBeGreaterThanOrEqual(1)
    quizzes(steps, (right, _, [next]) => expect(next.line).toBe(right === 'Tetap' ? 'check' : 'one'))
  }
})
