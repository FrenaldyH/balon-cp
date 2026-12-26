/** Shared by the step tests of all levels. */
import { expect } from 'vitest'
import { rand } from '../src/engine/run.ts'
import type { Step } from '../src/engine/types.ts'

export const ROUNDS = 150
export const list = (n: number, lo: number, hi: number) => Array.from({ length: n }, () => rand(lo, hi))

/** Runs a check for each question: the right option, the step that asks, and all steps after it. */
export function quizzes(steps: Step[], check: (right: string, now: Step, after: Step[]) => void) {
  steps.forEach((s, i) => {
    if (!s.ask) return
    expect(new Set(s.ask.options).size).toBe(s.ask.options.length)
    expect(s.ask.answer).toBeGreaterThanOrEqual(0)
    check(s.ask.options[s.ask.answer], s, steps.slice(i + 1))
  })
}
export const panel = <P>(s: Step, i: number) => s.panels[i] as P
export const toned = (cells: { id: string | number; tone?: string }[], tone: string) => cells.filter((c) => c.tone === tone).map((c) => c.id)
