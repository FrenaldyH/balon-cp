/**
 * Shared types
 *
 * An algorithm is a generator that yields steps. A step holds everything the page needs:
 * what to draw (panels), what to say (note), and which marked line of code.cpp is running (line).
 * Stages only draw a step. They never compute the algorithm, so going back is just "show step i - 1".
 */

/** Meaning of a colour. It is the same in every topic. */
export type Tone = 'active' | 'candidate' | 'done' | 'discard'

export interface Cell {
  id: string | number
  text: string | number
  tone?: Tone
  /** Small text next to the cell, usually its index. */
  sub?: string | number
}

/** A row of cells. `slots` keeps the width fixed while cells come and go. */
export interface ArrayPanel {
  kind: 'array'
  label: string
  cells: Cell[]
  slots?: number
  /** Keeps room for small text in every step, even while the row is empty. Filled in by toPlay. */
  subs?: boolean
  bars?: boolean
  pointers?: { at: number; label: string }[]
}

export interface GraphPanel {
  kind: 'graph'
  label: string
  directed?: boolean
  nodes: { id: number; x: number; y: number; text: string; sub?: string; tone?: Tone }[]
  edges: { from: number; to: number; text?: string; tone?: Tone }[]
}

/** A forest. The layout is computed from `parent`, so a topic never deals with coordinates. */
export interface TreePanel {
  kind: 'tree'
  label: string
  /** Number of levels to reserve, so the height does not jump between steps. Filled in by toPlay. */
  levels?: number
  slots?: number
  /** `edge` colours the line to the parent. */
  nodes: { id: number; parent: number | null; text: string | number; sub?: string; tone?: Tone; edge?: Tone }[]
  jumps?: { from: number; to: number; text: string }[]
}

export interface GridPanel {
  kind: 'grid'
  label: string
  cols: number
  cells: (Cell & { wall?: boolean })[]
}

export interface PlanePanel {
  kind: 'plane'
  label: string
  /** Highest y that is drawn, a multiple of 5. Default 20. */
  top?: number
  points: { id: string; x: number; y: number; text?: string; tone?: Tone }[]
  lines: { id: string; from: [number, number]; to: [number, number]; tone?: Tone }[]
  circle?: { x: number; y: number; r: number; tone?: Tone }
}

/** Rows of characters. `shift` slides a whole row by that many cells. */
export interface TextPanel {
  kind: 'text'
  label: string
  slots: number
  rows: { label: string; shift: number; cells: Cell[] }[]
}

export interface TablePanel {
  kind: 'table'
  label: string
  corner: string
  columns: string[]
  rows: { head: string; cells: Cell[] }[]
}

export type Panel = ArrayPanel | GraphPanel | TreePanel | GridPanel | PlanePanel | TextPanel | TablePanel

/** Asked after a step is shown, about what happens next. */
export interface Question {
  prompt: string
  options: string[]
  answer: number
  why: string
}

export interface Step {
  panels: Panel[]
  note: string
  /** Name of a `// @name` marker in the topic's code.cpp. */
  line: string
  ask?: Question
}

/** Input exactly as typed: field name to text. */
export type Raw = Record<string, string>

export interface Field {
  name: string
  label: string
  hint: string
  multiline?: boolean
}

export interface Play {
  steps: Step[]
  result: string
}

export interface Topic {
  /** One sentence under the title. */
  hook: string
  idea: string[]
  cost: { time: string; space: string; why: string }
  when: string[]
  pitfalls: { title: string; body: string }[]
  sources: { label: string; url: string }[]
  code: string
  fields: Field[]
  sample: Raw
  /** Smaller input for narrow screens. */
  sampleSmall?: Raw
  random: () => Raw
  /** Parses the input and runs the algorithm. Throws an Error with a readable message. */
  play: (raw: Raw) => Play
  /** Question of the warm-up. Its answer is `play(raw).result`. */
  quiz: string
}

export interface Problem {
  name: string
  url: string
  judge: string
  /** 1 first try, 2 variation, 3 combined, 4 hard, 5 ICPC regional, 6 ICPC World Finals. */
  level: 1 | 2 | 3 | 4 | 5 | 6
  rating?: number
  note: string
  /** The page that says this problem uses this topic. */
  via: { label: string; url: string }
}
