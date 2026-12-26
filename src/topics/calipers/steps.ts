/** Rotating calipers: while the side turns around the hull, the farthest corner only moves forward. */
import { cross, dist2, hull, sides, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { PlanePanel, Step, Tone } from '../../engine/types.ts'

/** Returns the largest squared distance between two points. */
export function* farthestPair(points: Point[]): Generator<Step, number> {
  const h = hull(points)
  const n = h.length
  const corner = new Map(h.map((q, i) => [q.join(), i]))
  const all = [...new Map(points.map((q) => [q.join(), q])).values()]
  let best = 0
  let pair: Point[] = []

  /** Side i -> i+1 is orange, corner j yellow. `values` are the heights that are compared. */
  const show = (line: string, note: string, i = -1, j = -1, values: (number | '')[] = ['', ''], end = false): Step => {
    const k = (i + 1) % n
    const tone = (q: Point): Tone | undefined => {
      const c = corner.get(q.join())
      if (end) return pair.includes(q) ? 'done' : undefined
      return c === undefined ? 'discard' : i >= 0 && (c === i || c === k) ? 'active' : c === j ? 'candidate' : undefined
    }
    const lines: PlanePanel['lines'] = [...(n > 2 ? sides(h, (s) => (s === i ? 'active' : undefined)) : [])]
    if (j >= 0 && i >= 0) lines.push({ id: 'a', from: h[i], to: h[j], tone: 'candidate' }, { id: 'b', from: h[k], to: h[j], tone: 'candidate' })
    if (pair.length) lines.push({ id: 'best', from: pair[0], to: pair[1], tone: 'done' })
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Sudut selubung diberi nomor',
          points: (end ? all.map((q) => h.find((c) => c.join() === q.join()) ?? q) : all).map((q) => ({ id: q.join(), x: q[0], y: q[1], text: corner.has(q.join()) ? String(corner.get(q.join())! + 1) : undefined, tone: tone(q) })),
          lines,
        },
        {
          kind: 'array',
          label: 'Luas kini, berikutnya, jarak² terbaik',
          slots: 3,
          cells: [
            { id: 'now', text: values[0], tone: values[0] === '' ? undefined : 'candidate' },
            { id: 'next', text: values[1], tone: values[1] === '' ? undefined : 'active' },
            { id: 'best', text: best, tone: end ? 'done' : undefined },
          ],
        },
      ],
    }
  }

  yield show('hull', `Dua titik terjauh pasti sudut selubung, jadi titik di dalam diabaikan. Tersisa ${n} sudut.`)
  if (n <= 2) {
    best = dist2(h[0], h[n - 1])
    pair = [h[0], h[n - 1]]
    yield show('small', n === 1 ? 'Semua titik sama, jadi jaraknya 0.' : `Semua titik segaris: kedua ujungnya yang terjauh, kuadrat jaraknya ${best}.`, -1, -1, undefined, true)
    return best
  }
  for (let i = 0, j = 1; i < n; i++) {
    const k = (i + 1) % n
    const area = (c: number) => cross(h[i], h[k], h[c])
    for (;;) {
      const next = (j + 1) % n
      const [a, b] = [area(j), area(next)]
      const moves = b > a
      yield {
        ...show('advance', `Sisi ${i + 1}-${k + 1}. Mana yang lebih jauh dari sisi ini: sudut ${j + 1} atau ${next + 1}?`, i, j, [a, b]),
        ask: ask(
          `Luas ganda segitiga dengan sudut ${j + 1}: ${a}, dengan sudut ${next + 1}: ${b}. Apa langkahnya?`,
          moves ? `Maju ke sudut ${next + 1}` : `Tetap di sudut ${j + 1}`,
          [`Maju ke sudut ${next + 1}`, `Tetap di sudut ${j + 1}`],
          moves ? 'Alas segitiganya sama, jadi luas lebih besar berarti lebih jauh dari sisi itu.' : 'Luasnya tidak bertambah, jadi setelah ini sudutnya hanya makin dekat.',
        ),
      }
      if (!moves) break
      j = next
      yield show('advance', `Maju ke sudut ${j + 1}.`, i, j)
    }
    const [p, q] = [dist2(h[i], h[j]), dist2(h[k], h[j])]
    const better = Math.max(p, q) > best
    if (better) {
      best = Math.max(p, q)
      pair = p >= q ? [h[i], h[j]] : [h[k], h[j]]
    }
    yield show('measure', `Ukur ke kedua ujung sisi: ${i + 1}-${j + 1} = ${p}, ${k + 1}-${j + 1} = ${q}. ${better ? `Terbaik sekarang ${best}.` : `Tidak melebihi ${best}.`}`, i, j)
  }
  yield show('end', `Satu putaran selesai. Kuadrat jarak terjauh ${best}, antara sudut ${pair.map((q) => corner.get(q.join())! + 1).join(' dan ')}.`, -1, -1, undefined, true)
  return best
}
