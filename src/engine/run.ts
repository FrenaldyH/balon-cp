/** Helpers for step generators: collect steps, build questions, draw random numbers. */
import type { ArrayPanel, Cell, Play, Question, Step, TreePanel } from './types.ts'

/** A run may stop to ask at most this many times. More would feel like an exam. */
const MAX_ASKS = 4

/** Runs a generator to the end. Its return value becomes the result. */
export function collect<R>(gen: Generator<Step, R>): { steps: Step[]; value: R } {
  const steps: Step[] = []
  let next = gen.next()
  while (!next.done) {
    steps.push(next.value)
    next = gen.next()
  }
  return { steps, value: next.value }
}

/** Gives each tree panel the height of its deepest tree in the whole run. */
function fitTrees(steps: Step[]) {
  const depth = ({ nodes }: TreePanel) => {
    const parent = new Map(nodes.map((n) => [n.id, n.parent]))
    const up = (id: number | null | undefined): number => (id === null || id === undefined ? 0 : 1 + up(parent.get(id)))
    return Math.max(...nodes.map((n) => up(n.id)))
  }
  steps[0].panels.forEach((_, i) => {
    const trees = steps.map((s) => s.panels[i]).filter((p): p is TreePanel => p.kind === 'tree')
    const levels = Math.max(0, ...trees.map(depth))
    for (const t of trees) t.levels = levels
  })
}

/** Decides once per run whether a row needs room for small text, so its height never changes. */
function fitRows(steps: Step[]) {
  steps[0].panels.forEach((_, i) => {
    const rows = steps.map((s) => s.panels[i]).filter((p): p is ArrayPanel => p.kind === 'array')
    const subs = rows.some((p) => p.cells.some((c) => c.sub !== undefined))
    for (const p of rows) p.subs = subs
  })
}

/** Same as collect, but with a text result and with questions thinned out evenly. */
export function toPlay<R>(gen: Generator<Step, R>, format: (value: R) => string): Play {
  const { steps, value } = collect(gen)
  fitTrees(steps)
  fitRows(steps)
  const asking = steps.filter((s) => s.ask)
  const keep = new Set(
    asking.length <= MAX_ASKS
      ? asking
      : Array.from({ length: MAX_ASKS }, (_, i) => asking[Math.round((i * (asking.length - 1)) / (MAX_ASKS - 1))]),
  )
  return { steps: steps.map((s) => (keep.has(s) ? s : { ...s, ask: undefined })), result: format(value) }
}

/**
 * Builds a question. Wrong options equal to the right one are dropped, so exactly one is correct.
 * The order depends only on the text: the same step always shows the same order.
 */
export function ask(prompt: string, right: string | number, wrong: (string | number)[], why: string): Question | undefined {
  const answer = String(right)
  const options = [answer, ...new Set(wrong.map(String).filter((w) => w !== answer))].slice(0, 4)
  if (options.length < 2) return undefined
  const hash = (s: string) => [...(prompt + s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1_000_003, 7)
  options.sort((a, b) => hash(a) - hash(b) || a.localeCompare(b))
  return { prompt, options, answer: options.indexOf(answer), why }
}

/** First cells of a long queue. When some are left out, the last cell says how many. */
export function shorten(cells: Cell[], max: number): Cell[] {
  if (cells.length <= max) return cells
  return [...cells.slice(0, max - 1), { id: 'more', text: `+${cells.length - max + 1}` }]
}

/** Random integer in [lo, hi]. */
export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))

/** Random word. A small alphabet gives many repeats, which is where string algorithms get interesting. */
export const word = (n: number, letters = 'ab') => Array.from({ length: n }, () => letters[rand(0, letters.length - 1)]).join('')
