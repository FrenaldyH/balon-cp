/** Counts rooms on a grid by filling each one with its number. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const SIDES = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]
const CORNERS = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
]

/** Returns the number of rooms. */
export function* countRooms(g: string[]): Generator<Step, number> {
  const cols = g[0].length
  const flat = g.join('')
  /** Room number per cell, 0 while empty. */
  const room: number[] = Array.from({ length: flat.length }, () => 0)
  const sizes: number[] = []
  const name = (c: number) => `(${Math.floor(c / cols)},${c % cols})`
  /** Open cells next to c in the given directions. */
  const around = (c: number, moves: number[][]) =>
    moves.flatMap(([di, dj]) => {
      const [i, j] = [Math.floor(c / cols) + di, (c % cols) + dj]
      return i >= 0 && j >= 0 && i < g.length && j < cols && flat[i * cols + j] === '.' ? [i * cols + j] : []
    })
  /** Size of the room of c, without painting anything. */
  const measure = (start: number, moves: number[][]) => {
    const seen = new Set([start])
    for (const c of seen) for (const d of around(c, moves)) seen.add(d)
    return seen.size
  }

  const show = (line: string, note: string, now = -1): Step => {
    const tone = (c: number): Tone | undefined => (c === now ? 'active' : !room[c] ? undefined : room[c] === sizes.length && line !== 'end' ? 'candidate' : 'done')
    return {
      line,
      note,
      panels: [
        { kind: 'grid', label: 'Angka = nomor ruangan', cols, cells: [...flat].map((ch, c) => ({ id: c, wall: ch === '#', text: room[c] || '', tone: tone(c) })) },
        { kind: 'array', label: 'Ukuran tiap ruangan', slots: 6, cells: sizes.map((s, i) => ({ id: i, text: s, sub: i + 1, tone: line !== 'end' && i === sizes.length - 1 ? 'candidate' : 'done' })) },
      ],
    }
  }

  function* flood(c: number): Generator<Step> {
    room[c] = sizes.length
    sizes[sizes.length - 1]++
    const next = around(c, SIDES).filter((d) => !room[d]).length
    yield show('fill', `Isi ${name(c)}. ${next ? `${next} tetangga masih kosong.` : 'Tidak ada tetangga kosong, mundur.'}`, c)
    for (const d of around(c, SIDES)) if (!room[d]) yield* flood(d)
  }

  yield show('found', 'Periksa sel satu per satu, dari kiri atas ke kanan bawah.')
  for (let c = 0; c < flat.length; c++) {
    if (flat[c] === '#' || room[c]) continue
    const size = measure(c, SIDES)
    yield {
      ...show('found', `${name(c)} kosong dan belum bernomor: ini ruangan ke-${sizes.length + 1}.`, c),
      ask: ask(
        `Berapa sel yang akan terisi mulai dari ${name(c)}?`,
        size,
        [measure(c, [...SIDES, ...CORNERS]), size + 1, size > 1 ? size - 1 : size + 2],
        `Isian menyebar ke atas, kanan, bawah, dan kiri, tidak miring. Totalnya ${size} sel.`,
      ),
    }
    sizes.push(0)
    yield* flood(c)
  }
  yield show('end', sizes.length ? `Semua sel sudah diperiksa: ${sizes.length} ruangan, yang terbesar ${Math.max(...sizes)} sel.` : 'Tidak ada sel kosong, jadi 0 ruangan.')
  return sizes.length
}
