/**
 * Places nodes on an ellipse, the first one at the far left.
 * On an ellipse no straight edge can pass through a third node, so any input stays readable.
 */
export function ellipse(ids: number[]): Map<number, { x: number; y: number }> {
  // Few nodes need less room, and then the whole graph fits on a phone.
  const [rx, ry] = ids.length <= 5 ? [140, 108] : [240, 128]
  return new Map(
    ids.map((id, i) => {
      const angle = Math.PI + (2 * Math.PI * i) / ids.length
      return [id, { x: Math.round(rx + 50 + rx * Math.cos(angle)), y: Math.round(ry + 42 + ry * Math.sin(angle)) }]
    }),
  )
}

/** Places nodes 1..n for a flow: 1 at the far left, n at the far right, the others above and below. */
export function network(n: number): Map<number, { x: number; y: number }> {
  const inner = Array.from({ length: n - 2 }, (_, i) => i + 2)
  // Few nodes need less room, and then the whole network fits on a phone.
  const rx = n <= 5 ? 170 : 240
  const all: [number, { x: number; y: number }][] = [
    [1, { x: 50, y: 170 }],
    [n, { x: 50 + 2 * rx, y: 170 }],
  ]
  // Even nodes on the upper half of an ellipse, odd ones on the lower half.
  for (const [ids, dir] of [[inner.filter((v) => v % 2 === 0), -1], [inner.filter((v) => v % 2 === 1), 1]] as const)
    ids.forEach((v, i) => {
      const angle = Math.PI * (1 - (i + 1) / (ids.length + 1))
      all.push([v, { x: Math.round(50 + rx + rx * Math.cos(angle)), y: Math.round(170 + dir * 128 * Math.sin(angle)) }])
    })
  return new Map(all.sort(([a], [b]) => a - b))
}

/** Style that moves an SVG group. CSS animates the change. */
export const at = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)` })
