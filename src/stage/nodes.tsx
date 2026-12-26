/** Stages made of circles and lines: Graph, Tree and Plane. */
import type { GraphPanel, PlanePanel, Tone, TreePanel } from '../engine/types.ts'
import { at } from '../engine/layout.ts'
import { Drawing, Scroller } from './Scroller.tsx'

const R = 22

/** Line as a CSS path, so browsers that can animate `d` do, and others just jump. */
function Line({ d, tone, dashed }: { d: string; tone?: Tone; dashed?: boolean }) {
  return <path className="edge" data-tone={tone} data-dashed={dashed || undefined} d={d} style={{ d: `path("${d}")` } as object} />
}

interface NodeProps {
  x: number
  y: number
  text: string | number
  sub?: string
  tone?: Tone
  /** Where the small text goes, relative to the node. */
  subAt?: [number, number]
}

function Node({ x, y, text, sub, tone, subAt = [0, R + 14] }: NodeProps) {
  return (
    <g className="cell" data-tone={tone} style={at(x, y)}>
      <circle r={R} />
      <text className={String(text).length > 3 ? 'small' : undefined}>{text}</text>
      {sub && (
        <text x={subAt[0]} y={subAt[1]} className="sub">
          {sub}
        </text>
      )}
    </g>
  )
}

export function GraphStage({ panel }: { panel: GraphPanel }) {
  const pos = new Map(panel.nodes.map((n) => [n.id, n]))
  const has = new Set(panel.edges.map((e) => `${e.from}-${e.to}`))
  const w = Math.max(...panel.nodes.map((n) => n.x)) + 50
  const h = Math.max(...panel.nodes.map((n) => n.y)) + 50
  /** Small text sits on the outer side of a node, where no edge can cross it. */
  const outward = (x: number, y: number): [number, number] => {
    const [dx, dy] = [x - w / 2, y - h / 2]
    const len = Math.hypot(dx, dy) || 1
    return [(dx / len) * (R + 14), (dy / len) * (R + 14)]
  }
  const edges = panel.edges.map((e) => {
    const a = pos.get(e.from)!
    const b = pos.get(e.to)!
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len]
    // Two opposite edges are drawn side by side.
    const side = panel.directed && has.has(`${e.to}-${e.from}`) ? 9 : 0
    const p = (t: number, across = 0) => [a.x + ux * t - uy * (side + across), a.y + uy * t + ux * (side + across)].map((v) => v.toFixed(1)).join(' ')
    const end = len - R - 3
    const d = `M${p(R)} L${p(end)}` + (panel.directed ? ` M${p(end - 10, 6)} L${p(end)} L${p(end - 10, -6)}` : '')
    // Labels sit before the middle, because the middles of crossing edges meet in one place.
    const [lx, ly] = p(len * 0.42).split(' ').map(Number)
    return { ...e, key: `${e.from}-${e.to}`, d, lx, ly }
  })
  return (
    <Scroller label={panel.label}>
      <Drawing w={w} h={h} label={panel.label}>
        {edges.map((e) => (
          <Line key={e.key} d={e.d} tone={e.tone} />
        ))}
        {edges.map((e) => (
          <text key={e.key} x={e.lx} y={e.ly} className="edge-label" data-tone={e.tone}>
            {e.text}
          </text>
        ))}
        {panel.nodes.map((n) => (
          <Node key={n.id} {...n} subAt={outward(n.x, n.y)} />
        ))}
      </Drawing>
    </Scroller>
  )
}

/** Puts leaves side by side and each parent in the middle of its children. */
function layout(nodes: TreePanel['nodes']) {
  const kids = new Map<number | null, number[]>()
  for (const n of nodes) kids.set(n.parent, [...(kids.get(n.parent) ?? []), n.id])
  const pos = new Map<number, { x: number; y: number }>()
  let leaf = 0
  const place = (id: number, depth: number): number => {
    const xs = (kids.get(id) ?? []).map((k) => place(k, depth + 1))
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : leaf++
    pos.set(id, { x, y: depth })
    return x
  }
  for (const root of kids.get(null) ?? []) place(root, 0)
  return pos
}

export function TreeStage({ panel }: { panel: TreePanel }) {
  const pos = layout(panel.nodes)
  const slots = panel.slots ?? Math.max(...[...pos.values()].map((p) => p.x)) + 1
  const rowH = panel.nodes.some((n) => n.sub) ? 84 : 62
  const place = (id: number) => {
    const p = pos.get(id)!
    return { x: 34 + p.x * 62, y: 28 + p.y * rowH }
  }
  return (
    <Scroller label={panel.label}>
      <Drawing w={slots * 62 + 6} h={((panel.levels ?? 1) - 1) * rowH + 72} label={panel.label}>
        {panel.nodes.map((n) => {
          const b = place(n.id)
          const a = n.parent === null ? b : place(n.parent)
          return <Line key={n.id} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} tone={n.edge} />
        })}
        {panel.nodes.map((n) => (
          <Node key={n.id} {...n} {...place(n.id)} />
        ))}
        {panel.jumps?.map((j) => {
          const a = place(j.from)
          const b = place(j.to)
          // Bends away from the edges it jumps over.
          const mx = (a.x + b.x) / 2 + 44
          const my = (a.y + b.y) / 2
          return (
            <g key={`${j.from}-${j.to}`}>
              <Line d={`M${a.x + 16} ${a.y - 16} Q${mx} ${my} ${b.x + 18} ${b.y + 14}`} tone="active" dashed />
              <text x={Math.min((mx + (a.x + b.x) / 2) / 2 + 14, slots * 62 - 14)} y={my} className="edge-label" data-tone="active">
                {j.text}
              </text>
            </g>
          )
        })}
      </Drawing>
    </Scroller>
  )
}

/** Coordinate plane, x from 0 to 20 and y upwards from 0 to `top`. Both axes use one scale, so angles are true. */
export function PlaneStage({ panel }: { panel: PlanePanel }) {
  const { top = 20, circle } = panel
  const x = (v: number) => 32 + v * 18
  const y = (v: number) => 24 + (top - v) * 18
  return (
    <Scroller label={panel.label}>
      <Drawing w={414} h={50 + top * 18} label={panel.label}>
        {[0, 5, 10, 15, 20].map((v) => (
          <g key={v} className="axis">
            <path d={`M${x(v)} ${y(0)} V${y(top)}` + (v <= top ? ` M${x(0)} ${y(v)} H${x(20)}` : '')} />
            <text x={x(v)} y={y(0) + 14}>
              {v}
            </text>
            {v > 0 && v <= top && (
              <text x={x(0) - 14} y={y(v)}>
                {v}
              </text>
            )}
          </g>
        ))}
        {panel.lines.map((l) => (
          <Line key={l.id} d={`M${x(l.from[0])} ${y(l.from[1])} L${x(l.to[0])} ${y(l.to[1])}`} tone={l.tone} />
        ))}
        {circle && <circle className="edge" data-tone={circle.tone} style={{ cx: `${x(circle.x)}px`, cy: `${y(circle.y)}px`, r: `${circle.r * 18}px` } as object} />}
        {panel.points.map((p) => (
          <g key={p.id} className="cell" data-tone={p.tone} style={at(x(p.x), y(p.y))}>
            <circle r={9} />
            {p.text && (
              // Near the right edge the text goes to the left of the point.
              <text x={p.x > 18 ? -16 : 16} y={-14} className="sub">
                {p.text}
              </text>
            )}
          </g>
        ))}
      </Drawing>
    </Scroller>
  )
}
