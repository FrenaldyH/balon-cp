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

/** Style that moves an SVG group. CSS animates the change. */
export const at = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)` })
