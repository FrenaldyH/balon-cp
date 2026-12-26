/** 0-1 BFS on a grid: entering a floor cell is free, breaking a wall costs 1. */
import { ask, shorten } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const MOVES = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
]

/** From the top left to the bottom right. Returns the fewest walls to break. */
export function* fewestWalls(g: string[]): Generator<Step, number> {
  const cols = g[0].length
  const flat = g.join('')
  const wall = (c: number) => (flat[c] === '#' ? 1 : 0)
  const dist = new Map<number, number>([[0, wall(0)]])
  const taken = new Set<number>()
  let dq: { c: number; id: number }[] = [{ c: 0, id: 0 }]
  let made = 1
  const name = (c: number) => `(${Math.floor(c / cols)},${c % cols})`

  const show = (line: string, note: string, now = -1, fresh: number[] = [], route: number[] = []): Step => {
    const tone = (c: number): Tone | undefined => (c === now ? 'active' : fresh.includes(c) ? 'candidate' : route.length ? (route.includes(c) ? 'done' : undefined) : taken.has(c) ? 'done' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'grid',
          label: 'Angka = tembok yang sudah dirusak sampai ke sana. # = tembok',
          cols,
          cells: [...flat].map((_, c) => ({ id: c, wall: !!wall(c) && !dist.has(c), text: dist.has(c) ? (wall(c) ? `#${dist.get(c)}` : dist.get(c)!) : '', tone: tone(c) })),
        },
        {
          kind: 'array',
          label: 'Deque: jarak, dan selnya di bawah (diambil dari kiri)',
          slots: 6,
          cells: shorten(dq.map((e) => ({ id: e.id, text: dist.get(e.c)!, sub: name(e.c), tone: fresh.includes(e.c) ? 'candidate' : undefined })), 6),
        },
      ],
    }
  }

  yield show('start', 'Lantai gratis, tembok berbiaya 1. Mulai dari kiri atas, tujuannya kanan bawah.', 0)
  while (dq.length) {
    const u = dq[0].c
    const d = dist.get(u)!
    dq = dq.slice(1)
    const [i, j] = [Math.floor(u / cols), u % cols]
    const next = MOVES.map(([di, dj]) => [i + di, j + dj])
      .filter(([r, c]) => r >= 0 && c >= 0 && r < g.length && c < cols)
      .map(([r, c]) => r * cols + c)
      .filter((v) => d + wall(v) < (dist.get(v) ?? Infinity))
    taken.add(u)
    const first = next[0]
    yield {
      ...show('take', `Ambil ${name(u)} dari depan, jaraknya ${d}.${next.length ? '' : ' Semua tetangganya sudah punya jarak yang tidak lebih buruk.'}`, u),
      ask:
        first === undefined
          ? undefined
          : ask(
              `Dari sini tercapai ${name(first)}, ${wall(first) ? 'sebuah tembok' : 'sebuah lantai'}. Masuk ke mana?`,
              wall(first) ? 'Belakang deque' : 'Depan deque',
              ['Belakang deque', 'Depan deque'],
              wall(first) ? `Jaraknya ${d + 1}. Sel berjarak ${d} yang masih mengantre harus diambil lebih dulu.` : `Jaraknya tetap ${d}, tidak lebih jauh dari siapa pun di deque.`,
            ),
    }
    if (!next.length) continue
    for (const v of next) {
      dist.set(v, d + wall(v))
      const entry = { c: v, id: made++ }
      dq = wall(v) ? [...dq, entry] : [entry, ...dq]
    }
    const [walls, floors] = [next.filter(wall), next.filter((v) => !wall(v))]
    const parts = [floors.length ? `${floors.map(name).join(' dan ')} lantai: masuk depan.` : '', walls.length ? `${walls.map(name).join(' dan ')} tembok: masuk belakang.` : '']
    yield show(walls.length ? 'back' : 'front', parts.filter(Boolean).join(' '), u, next)
  }

  const goal = flat.length - 1
  const best = dist.get(goal)!
  /** Walks back from the goal along distances that fit. */
  const route = [goal]
  const seen = new Set(route)
  const walk = (c: number): boolean => {
    if (c === 0) return true
    for (const [di, dj] of MOVES) {
      const [r, k] = [Math.floor(c / cols) + di, (c % cols) + dj]
      const v = r * cols + k
      if (r < 0 || k < 0 || r >= g.length || k >= cols || seen.has(v) || dist.get(v)! + wall(c) !== dist.get(c)) continue
      seen.add(v)
      route.push(v)
      if (walk(v)) return true
      route.pop()
    }
    return false
  }
  walk(goal)
  yield show('end', `Sampai di tujuan dengan merusak ${best} tembok. Yang biru adalah salah satu jalurnya.`, -1, [], route)
  return best
}
