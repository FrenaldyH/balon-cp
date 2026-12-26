/**
 * Panel frame: a label and a box that scrolls sideways when the drawing is wider than the screen.
 * After each step the box follows the active cell. Only the box moves, never the page.
 */
import { useEffect, useRef, type ReactNode } from 'react'

/** SVG drawings never shrink below this scale, so their text stays readable. */
const MIN_SCALE = 0.68
const MAX_SCALE = 1.1

export function Scroller({ label, children }: { label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    const target = el.querySelector('[data-tone="active"]')
    if (!target) return
    const a = el.getBoundingClientRect()
    const b = target.getBoundingClientRect()
    if (b.left < a.left + 24 || b.right > a.right - 24) {
      el.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2 })
    }
  })
  return (
    <figure className="panel">
      <figcaption>{label}</figcaption>
      <div className="panel-box" ref={box}>
        {children}
      </div>
    </figure>
  )
}

/** SVG with limits on how far it scales. The step note describes it in words. */
export function Drawing({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      style={{ width: '100%', minWidth: w * MIN_SCALE, maxWidth: w * MAX_SCALE }}
    >
      {children}
    </svg>
  )
}
