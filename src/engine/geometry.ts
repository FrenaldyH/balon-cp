/** Shared by the geometry topics: points, polygons, and the checks on typed input. */
import { parseRows } from './input.ts'
import { rand } from './run.ts'
import type { PlanePanel, Tone } from './types.ts'

export type Point = [x: number, y: number]

/** Above 0 when o -> a -> b turns left, below 0 when it turns right, 0 when all three are on one line. */
export const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
export const side = (o: Point, a: Point, b: Point) => Math.sign(cross(o, a, b))
/** From left to right, and upwards when x is equal. */
export const byX = (a: Point, b: Point) => a[0] - b[0] || a[1] - b[1]
export const dist2 = (a: Point, b: Point) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

/** Do segments ab and cd share at least one point? */
export function touch(a: Point, b: Point, c: Point, d: Point): boolean {
  const s = [side(a, b, c), side(a, b, d), side(c, d, a), side(c, d, b)]
  if (s.some((v) => v !== 0)) return s[0] * s[1] <= 0 && s[2] * s[3] <= 0
  const [from, to] = [a, b].sort(byX)
  const [start, end] = [c, d].sort(byX)
  return byX(from, end) <= 0 && byX(start, to) <= 0
}

/** Corners of the convex hull, counter-clockwise from the leftmost point. */
export function hull(points: Point[]): Point[] {
  const p = [...points].sort(byX).filter((q, i, all) => i === 0 || byX(q, all[i - 1]) !== 0)
  if (p.length <= 2) return p
  const half = (list: Point[]) => {
    const out: Point[] = []
    for (const q of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop()
      out.push(q)
    }
    return out.slice(0, -1)
  }
  return [...half(p), ...half(p.reverse())]
}

/** Two sides that meet where they should not, or undefined for a proper polygon. Sides are counted from 0. */
function clash(p: Point[]): [number, number] | undefined {
  const n = p.length
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (byX(p[i], p[j]) === 0) return [i, j]
      const [a, b, c, d] = [p[i], p[i + 1], p[j], p[(j + 1) % n]]
      const next = j === i + 1 ? [a, b, d] : (j + 1) % n === i ? [c, a, b] : undefined
      // Neighbours share a corner, so they only clash when the second one runs back over the first.
      const bad = next ? cross(next[0], next[1], next[2]) === 0 && dist2(next[0], next[2]) < Math.max(dist2(next[0], next[1]), dist2(next[1], next[2])) : touch(a, b, c, d)
      if (bad) return [i, j]
    }
  }
}

/** Corners of a polygon, one "x y" per line, in order around the shape. */
export function parsePolygon(text: string | undefined, name: string, maxCount: number): Point[] {
  const p = parseRows(text, { name, min: 0, max: 20 }, 2, 3, maxCount) as Point[]
  const bad = clash(p)
  if (bad) throw new Error(`${name}: sisi ke-${bad[0] + 1} dan ke-${bad[1] + 1} bertabrakan. Tulis titik sudut berurutan mengelilingi bentuknya.`)
  return p
}

/** A polygon around the middle of its corners. Corners sit on a coarse grid, so they stay easy to tell apart. */
export function randomPolygon(n: number): Point[] {
  for (;;) {
    const p = Array.from({ length: n }, (): Point => [1 + 3 * rand(0, 6), 1 + 3 * rand(0, 6)])
    const middle = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / n)
    const angle = (q: Point) => Math.atan2(q[1] - middle[1], q[0] - middle[0])
    p.sort((a, b) => angle(a) - angle(b))
    if (!clash(p)) return p
  }
}

export const pointText = (p: number[][]) => p.map((q) => q.join(' ')).join('\n')

/** The sides of a closed shape, for a plane panel. */
export const sides = (p: Point[], tone: (i: number) => Tone | undefined, name = 'side'): PlanePanel['lines'] =>
  p.length < 2 ? [] : p.map((q, i) => ({ id: `${name}${i}`, from: q, to: p[(i + 1) % p.length], tone: tone(i) }))
