/** Table panels for dynamic programming: every cell is described by its row and column. */
import type { TablePanel, Tone } from './types.ts'

export function table(
  label: string,
  corner: string,
  columns: (string | number)[],
  heads: (string | number)[],
  text: (row: number, col: number) => string | number,
  tone: (row: number, col: number) => Tone | undefined,
): TablePanel {
  return {
    kind: 'table',
    label,
    corner,
    columns: columns.map(String),
    rows: heads.map((head, r) => ({ head: String(head), cells: columns.map((_, c) => ({ id: c, text: text(r, c), tone: tone(r, c) })) })),
  }
}
