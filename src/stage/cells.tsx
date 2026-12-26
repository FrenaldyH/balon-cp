/** Stages made of square cells: Array, Text and Grid. */
import type { ArrayPanel, Cell, GridPanel, TextPanel } from '../engine/types.ts'
import { at } from '../engine/layout.ts'
import { Drawing, Scroller } from './Scroller.tsx'

const SIZE = 48
const STEP = 51
const PAD = 6

/** One cell. Its position comes from the parent, so moving it is a transform. */
function Box({ cell, x, y, wall }: { cell: Cell; x: number; y: number; wall?: boolean }) {
  return (
    <g className="cell" data-tone={cell.tone} data-wall={wall || undefined} style={at(x, y)}>
      <rect width={SIZE} height={SIZE} rx={2} />
      <text x={SIZE / 2} y={SIZE / 2} className={String(cell.text).length > 4 ? 'tiny' : String(cell.text).length > 3 ? 'small' : undefined}>
        {cell.text}
      </text>
      {cell.sub !== undefined && (
        <text x={SIZE / 2} y={SIZE + 14} className="sub">
          {cell.sub}
        </text>
      )}
    </g>
  )
}

/** Row of cells, optionally with bars above them and named pointers below. */
export function ArrayStage({ panel }: { panel: ArrayPanel }) {
  const { cells, bars, pointers } = panel
  // One place alone is too narrow for the word "kosong".
  const slots = panel.slots === 1 ? 2 : Math.max(panel.slots ?? cells.length, 1)
  const top = bars ? 116 : PAD
  const max = Math.max(1, ...cells.map((c) => Number(c.text) || 0))
  const h = top + SIZE + (panel.subs ? 22 : PAD) + (pointers ? 26 : 0)
  // Pointers on the same cell share one label, otherwise they would overlap.
  const labels = new Map<number, string[]>()
  for (const p of pointers ?? []) labels.set(p.at, [...(labels.get(p.at) ?? []), p.label])
  // Pointers may stand one place outside the array. That room is always there, so the scale never changes.
  const from = pointers ? 1 : 0
  const to = pointers ? 1 : 0
  const x = (i: number) => PAD + (i + from) * STEP
  return (
    <Scroller label={panel.label}>
      <Drawing w={(slots + from + to) * STEP + PAD * 2 - (STEP - SIZE)} h={h} label={panel.label}>
        {!cells.length && (
          <text x={PAD + 4} y={top + SIZE / 2} className="empty">
            kosong
          </text>
        )}
        {bars &&
          cells.map((c, i) => (
            <g key={c.id} className="bar" data-tone={c.tone} style={at(x(i), 104)}>
              <rect x={4} y={-96} width={SIZE - 8} height={96} style={{ transform: `scaleY(${(Number(c.text) || 0) / max})` }} />
            </g>
          ))}
        {cells.map((c, i) => (
          <Box key={c.id} cell={c} x={x(i)} y={top} />
        ))}
        {[...labels].map(([i, names]) => (
          <text key={i} x={x(i) + SIZE / 2} y={h - 10} className="pointer">
            {names.join(' = ')}
          </text>
        ))}
      </Drawing>
    </Scroller>
  )
}

/** Rows of characters. A row slides as a whole, which is the point of string matching. */
export function TextStage({ panel }: { panel: TextPanel }) {
  const rowH = SIZE + 32
  return (
    <Scroller label={panel.label}>
      <Drawing w={panel.slots * STEP + PAD * 2 - (STEP - SIZE)} h={panel.rows.length * (rowH + 18)} label={panel.label}>
        {panel.rows.map((r, y) => (
          <g key={r.label}>
            <text x={PAD} y={y * (rowH + 18) + 9} className="row-label">
              {r.label}
            </text>
            <g className="slide" style={at(PAD + r.shift * STEP, y * (rowH + 18) + 20)}>
              {r.cells.map((c, x) => (
                <Box key={c.id} cell={c} x={x * STEP} y={0} />
              ))}
            </g>
          </g>
        ))}
      </Drawing>
    </Scroller>
  )
}

export function GridStage({ panel }: { panel: GridPanel }) {
  const rows = Math.ceil(panel.cells.length / panel.cols)
  const size = (n: number) => n * STEP + PAD * 2 - (STEP - SIZE)
  return (
    <Scroller label={panel.label}>
      <Drawing w={size(panel.cols)} h={size(rows)} label={panel.label}>
        {panel.cells.map((c, i) => (
          <Box key={c.id} cell={c} wall={c.wall} x={PAD + (i % panel.cols) * STEP} y={PAD + Math.floor(i / panel.cols) * STEP} />
        ))}
      </Drawing>
    </Scroller>
  )
}
