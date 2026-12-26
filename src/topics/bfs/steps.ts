/** BFS on a grid. One step per cell taken from the queue, so the wave stays easy to follow. */
import { ask, shorten } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const MOVES = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]

/** Returns the distance from S to T, or -1. */
export function* gridBfs(g: string[]): Generator<Step, number> {
  const cols = g[0].length
  const flat = g.join('')
  const [start, goal] = [flat.indexOf('S'), flat.indexOf('T')]
  const dist: number[] = Array.from({ length: flat.length }, () => -1)
  const parent: number[] = Array.from({ length: flat.length }, () => -1)
  let q: number[] = []
  const name = (c: number) => `(${Math.floor(c / cols)},${c % cols})`

  const show = (line: string, note: string, now = -1, path?: Set<number>): Step => {
    const tone = (c: number): Tone | undefined => {
      if (path) return path.has(c) ? 'done' : undefined
      return c === now ? 'active' : q.includes(c) ? 'candidate' : dist[c] >= 0 ? 'done' : undefined
    }
    return {
      line,
      note,
      panels: [
        {
          kind: 'grid',
          label: 'Labirin: angka = jarak dari S',
          cols,
          cells: [...flat].map((ch, c) => ({
            id: c,
            wall: ch === '#',
            text: ch === '#' ? '' : ch === 'S' || (ch === 'T' && dist[c] < 0) ? ch : dist[c] < 0 ? '' : dist[c],
            tone: tone(c),
          })),
        },
        {
          kind: 'array',
          label: 'Antrean (kiri = depan)',
          slots: 6,
          cells: shorten(
            q.map((c) => ({ id: c, text: name(c), tone: 'candidate', sub: dist[c] })),
            6,
          ),
        },
      ],
    }
  }

  dist[start] = 0
  q.push(start)
  yield show('start', 'S masuk antrean dengan jarak 0.')
  while (q.length) {
    const c = q[0]
    const others = [q[q.length - 1], q[Math.floor(q.length / 2)]].filter((v) => v !== c)
    // The question belongs to the step before, so it is asked on a copy that has not popped yet.
    if (others.length && dist[others[0]] !== dist[c]) {
      yield {
        ...show('pop', `Antrean berisi jarak ${dist[c]} dan ${dist[c] + 1}. Tidak pernah lebih dari dua jarak berbeda.`),
        ask: ask(
          'Sel mana yang diambil berikutnya?',
          name(c),
          others.map(name),
          `Yang paling lama menunggu: ${name(c)}, jaraknya ${dist[c]}. Karena itulah jarak kecil selalu selesai lebih dulu.`,
        ),
      }
    }
    q = q.slice(1)
    const [i, j] = [Math.floor(c / cols), c % cols]
    const added: number[] = []
    for (const [di, dj] of MOVES) {
      const [x, y] = [i + di, j + dj]
      const next = x * cols + y
      if (x < 0 || y < 0 || x >= g.length || y >= cols || flat[next] === '#' || dist[next] >= 0) continue
      dist[next] = dist[c] + 1
      parent[next] = c
      q.push(next)
      added.push(next)
    }
    yield show(
      added.length ? 'push' : 'pop',
      added.length
        ? `Ambil ${name(c)}. ${added.length} tetangga baru mendapat jarak ${dist[c] + 1} dan masuk antrean.`
        : `Ambil ${name(c)}. Semua tetangganya tembok atau sudah punya jarak.`,
      c,
    )
  }
  const path = new Set<number>()
  if (dist[goal] >= 0) for (let c = goal; c >= 0; c = parent[c]) path.add(c)
  yield show(
    'end',
    dist[goal] >= 0
      ? `Antrean kosong. T berjarak ${dist[goal]}; jalurnya didapat dengan mundur dari T ke asal tiap sel.`
      : 'Antrean kosong dan T tidak pernah tersentuh: tidak ada jalan.',
    -1,
    path,
  )
  return dist[goal]
}
