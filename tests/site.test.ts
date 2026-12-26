/** Checks that hold for every topic, so a new one is covered as soon as its folder exists. */
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { appearances, CONTESTS, FREQUENCIES, frequencyOf } from '../src/contests.ts'
import { CURRICULUM, entry, levelOf } from '../src/curriculum.ts'
import { parseCode } from '../src/engine/code.ts'
import type { Problem, Step, Topic } from '../src/engine/types.ts'

const topics = import.meta.glob<Topic>('../src/topics/*/index.ts', { eager: true, import: 'default' })
const problems = import.meta.glob<Problem[]>('../src/topics/*/problems.json', { eager: true, import: 'default' })

test('the theme is set by rules in the stylesheet, because the build cannot see it in a script', () => {
  const read = (file: string) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8')
  for (const theme of ['light', 'dark']) expect(read('index.css')).toMatch(new RegExp(`\\[data-theme='${theme}'\\] \\{\\s*color-scheme: ${theme};`))
  expect(read('App.tsx')).toContain('dataset.theme')
  expect(read('App.tsx')).not.toContain('colorScheme')
})

describe('curriculum', () => {
  test('ids are unique and prerequisites exist', () => {
    expect(new Set(CURRICULUM.map((e) => e.id)).size).toBe(CURRICULUM.length)
    for (const e of CURRICULUM) for (const n of e.needs) expect(entry(n), `${e.id} needs ${n}`).toBeDefined()
  })
  test('prerequisites never form a cycle, and never sit on a higher level', () => {
    const visit = (id: string, path: string[]): void => {
      expect(path, `${[...path, id].join(' > ')}`).not.toContain(id)
      for (const n of entry(id)!.needs) visit(n, [...path, id])
    }
    for (const e of CURRICULUM) {
      visit(e.id, [])
      for (const n of e.needs) expect(levelOf(n)).toBeLessThanOrEqual(levelOf(e.id))
    }
  })
})

describe.each(Object.entries(topics))('%s', (path, topic) => {
  const id = path.split('/')[3]
  const marks = parseCode(topic.code).flatMap((l) => l.mark ?? [])

  /** What must be true for any run. */
  const checkSteps = (steps: Step[]) => {
    expect(steps.length).toBeGreaterThan(1)
    expect(steps.length).toBeLessThan(260)
    expect(steps.filter((s) => s.ask).length).toBeLessThanOrEqual(4)
    for (const s of steps) {
      expect(marks, `marker @${s.line}`).toContain(s.line)
      expect(s.note).toMatch(/\S/)
      expect(s.note).not.toMatch(/undefined|NaN|\[object|Infinity/)
      expect(s.panels.length).toBe(steps[0].panels.length)
      for (const p of s.panels) if ('cells' in p) expect(new Set(p.cells.map((c) => c.id)).size, p.label).toBe(p.cells.length)
    }
  }

  test('is in the curriculum, and each marker is used once', () => {
    expect(entry(id)).toBeDefined()
    expect(new Set(marks).size).toBe(marks.length)
    expect(parseCode(topic.code).map((l) => l.text).join('\n')).not.toMatch(/\/\/ @/)
  })
  test('samples and random inputs run', () => {
    checkSteps(topic.play(topic.sample).steps)
    if (topic.sampleSmall) checkSteps(topic.play(topic.sampleSmall).steps)
    for (let k = 0; k < 100; k++) checkSteps(topic.play(topic.random()).steps)
  })
  test('the sample asks at least one question', () => {
    expect(topic.play(topic.sample).steps.some((s) => s.ask)).toBe(true)
  })
  test('bad input gives a readable message', () => {
    // Words of digits are fine for a text topic, so only the first three apply there.
    const numeric = !/^[a-z]+$/.test(Object.values(topic.sample).join(''))
    for (const f of topic.fields)
      for (const bad of ['', '   ', 'x!', ...(numeric ? ['1e9', '999999999999'] : []), '-5', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22'])
        expect(() => topic.play({ ...topic.sample, [f.name]: bad }), `${f.name}=${bad}`).toThrow(/^\p{Lu}.*[.:]/u)
  })
  test('problems are complete, ordered by level, and never repeated', () => {
    const list = problems[path.replace('index.ts', 'problems.json')]
    expect(list.length).toBeGreaterThanOrEqual(5)
    expect(list.map((p) => p.level)).toEqual(list.map((p) => p.level).toSorted())
    expect(new Set(list.map((p) => p.url)).size).toBe(list.length)
    for (const p of list) {
      expect(p.name && p.judge && p.note && p.via.label).toBeTruthy()
      // POJ has no https.
      for (const url of [p.url, p.via.url]) expect(url).toMatch(/^(https:\/\/|http:\/\/poj\.org\/)/)
    }
  })
})

describe('contest frequency', () => {
  test('contests only name topics that exist, once per problem', () => {
    for (const c of CONTESTS)
      for (const [letter, text] of Object.entries(c.problems)) {
        const ids = text.split(' ').filter(Boolean)
        for (const id of ids) expect(entry(id), `${c.name} ${letter}: ${id}`).toBeDefined()
        expect(new Set(ids).size).toBe(ids.length)
      }
  })
  test('every practice problem from a listed contest is counted for its topic', () => {
    for (const [path, list] of Object.entries(problems)) {
      const id = path.split('/').at(-2)!
      if (id === 'complexity') continue
      for (const p of list) {
        const contest = CONTESTS.find((c) => p.judge.startsWith(c.name))
        if (contest) expect(appearances(id).map((c) => c.name), `${id}: ${p.name}`).toContain(contest.name)
      }
    }
  })
  test('the label follows the number of contests', () => {
    const at = (id: string) => [appearances(id).length, FREQUENCIES[frequencyOf(id)]]
    expect(at('greedy')[1]).toBe('Sangat sering')
    expect(at('wavelet')).toEqual([0, 'Tidak tercatat'])
    expect(at('hld')).toEqual([1, 'Jarang'])
    const sorted = CURRICULUM.filter((e) => e.id !== 'complexity').toSorted((a, b) => appearances(a.id).length - appearances(b.id).length)
    expect(sorted.map((e) => frequencyOf(e.id))).toEqual(sorted.map((e) => frequencyOf(e.id)).toSorted())
  })
})
