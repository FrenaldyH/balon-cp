/** Hungarian algorithm: prices on rows and columns keep the needed cells at zero. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `cost` is square. Returns the lowest total. The state is 1-indexed, as in the code. */
export function* hungarian(cost: number[][]): Generator<Step, number> {
  const n = cost.length
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const u = Array<number>(n + 1).fill(0)
  const v = Array<number>(n + 1).fill(0)
  const owner = Array<number>(n + 1).fill(0)
  const left = (i: number, j: number) => cost[i - 1][j - 1] - u[i] - v[j]
  const num = (x: number) => String(x).replace('-', '−')
  /** Rows that take part in the current search, and the columns they already reach at price zero. */
  let rows: number[] = []
  let cols: number[] = []

  /** `hot` cells are orange, given as [row, column]. */
  const show = (line: string, note: string, hot: number[][] = []): Step => {
    const tone = (i: number, j: number): Tone | undefined => (hot.some(([a, b]) => a === i && b === j) ? 'active' : owner[j] === i ? 'done' : undefined)
    const active = (i: number, j: number): Tone | undefined => tone(i, j) ?? (rows.includes(i) && !cols.includes(j) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        table('Harga asli. Biru = pasangan sementara', 'tugas', ids, ids.map((i) => `orang ${i}`), (r, c) => cost[r][c], (r, c) => tone(r + 1, c + 1)),
        table(
          'Sisa harga = harga asli − angka baris − angka kolom',
          'tugas',
          // The space may not break: a second line in the header would move everything below it.
          ids.map((j) => `${j}\u00a0(${num(v[j])})`),
          ids.map((i) => `orang ${i} (${num(u[i])})`),
          (r, c) => num(left(r + 1, c + 1)),
          (r, c) => active(r + 1, c + 1),
        ),
      ],
    }
  }

  for (const i of ids) {
    owner[0] = i
    const way = Array<number>(n + 1).fill(0)
    const slack = Array<number>(n + 1).fill(Infinity)
    rows = [i]
    cols = []
    yield show('row', i === 1 ? 'Tiap orang mendapat satu tugas, dan totalnya harus semurah mungkin. Mulai dari orang 1.' : `Orang ${i} datang dan mencari tugas dengan sisa harga 0.`)
    let j0 = 0
    do {
      const row = owner[j0]
      for (const j of ids) {
        if (cols.includes(j) || left(row, j) >= slack[j]) continue
        slack[j] = left(row, j)
        way[j] = j0
      }
      const free = ids.filter((j) => !cols.includes(j))
      const j1 = free.reduce((best, j) => (slack[j] < slack[best] ? j : best))
      const delta = slack[j1]
      const from = owner[way[j1]]
      yield {
        ...show('delta', `Di antara sel kuning, sisa harga terkecil adalah ${delta}, di orang ${from} dan tugas ${j1}.`, [[from, j1]]),
        ask:
          delta > 0
            ? ask(
                `Orang ${rows.join(' dan ')} butuh sel bernilai 0 di kolom baru. Berapa yang harus digeser?`,
                delta,
                [Math.max(...free.map((j) => slack[j])), delta + 1, 0],
                `Sisa terkecil di sel kuning adalah ${delta}. Lebih dari itu akan membuat sel tersebut negatif.`,
              )
            : undefined,
      }
      for (const r of rows) u[r] += delta
      for (const j of cols) v[j] -= delta
      for (const j of free) slack[j] -= delta
      j0 = j1
      cols = [...cols, j1]
      const holder = owner[j1]
      const shift = delta === 0 ? 'Sudah 0, jadi tidak perlu menggeser.' : `Naikkan angka baris ${rows.join(', ')} sebesar ${delta}${cols.length > 1 ? `, turunkan angka kolom ${cols.slice(0, -1).join(', ')}` : ''}.`
      if (holder) rows = [...rows, holder]
      yield show('reach', holder ? `${shift} Tugas ${j1} dipegang orang ${holder}, jadi orang ${holder} ikut mencari tugas pengganti.` : `${shift} Tugas ${j1} masih kosong.`, [[from, j1]])
    } while (owner[j0])
    const moved: number[][] = []
    for (; j0; j0 = way[j0]) {
      owner[j0] = owner[way[j0]]
      moved.push([owner[j0], j0])
    }
    rows = []
    cols = []
    yield show('flip', moved.length > 1 ? `Semua di rantai bergeser: ${moved.toReversed().map(([a, b]) => `orang ${a} ke tugas ${b}`).join(', ')}.` : `Orang ${i} mendapat tugas ${moved[0][1]}.`, moved)
  }
  const total = ids.reduce((sum, j) => sum + cost[owner[j] - 1][j - 1], 0)
  yield show('end', `Total ${ids.map((i) => cost[i - 1][owner.indexOf(i, 1) - 1]).join(' + ')} = ${total}. Jumlah semua angka baris dan kolom juga ${total}, dan pembagian apa pun tidak bisa lebih murah dari itu.`)
  return total
}
