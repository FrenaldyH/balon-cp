/** Builds 2D prefix sums, then answers one rectangle by inclusion and exclusion. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export interface Rect {
  r1: number
  c1: number
  r2: number
  c2: number
}

export function* prefixSum2D(a: number[][], { r1, c1, r2, c2 }: Rect): Generator<Step, number> {
  const [rows, cols] = [a.length, a[0].length]
  const p: number[][] = Array.from({ length: rows + 1 }, () => Array.from({ length: cols + 1 }, () => 0))
  /** Number of filled entries of p, not counting the zero border. */
  let built = 0
  type Paint = (i: number, j: number) => Tone | undefined
  const none: Paint = () => undefined

  const show = (line: string, note: string, inA: Paint = none, inP: Paint = none): Step => ({
    line,
    note,
    panels: [
      { kind: 'grid', label: 'Grid a', cols, cells: a.flatMap((row, i) => row.map((v, j) => ({ id: `${i},${j}`, text: v, tone: inA(i, j) }))) },
      {
        kind: 'grid',
        label: 'p[i][j] = jumlah i baris dan j kolom pertama',
        cols: cols + 1,
        cells: p.flatMap((row, i) =>
          row.map((v, j) => ({ id: `${i},${j}`, text: i && j && (i - 1) * cols + j > built ? '' : v, tone: inP(i, j) })),
        ),
      },
    ],
  })

  yield show('zero', 'Baris 0 dan kolom 0 dari p berisi nol, supaya tepi grid tidak perlu ditangani khusus.', none, (i, j) => (i === 0 || j === 0 ? 'done' : undefined))
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const [up, left, both] = [p[i][j + 1], p[i + 1][j], p[i][j]]
      p[i + 1][j + 1] = a[i][j] + up + left - both
      built++
      const [ni, nj] = j + 1 < cols ? [i, j + 1] : [i + 1, 0]
      yield {
        ...show(
          'build',
          `p[${i + 1}][${j + 1}] = ${a[i][j]} + atas ${up} + kiri ${left} − pojok ${both} = ${p[i + 1][j + 1]}.`,
          (x, y) => (x === i && y === j ? 'active' : x <= i && y <= j ? 'candidate' : undefined),
          (x, y) => (x === i + 1 && y === j + 1 ? 'active' : (x === i && y === j + 1) || (x === i + 1 && y === j) ? 'candidate' : x === i && y === j ? 'discard' : undefined),
        ),
        // One question, at a place where all three neighbours are filled.
        ask:
          ni === 1 && nj === 1
            ? ask(
                'Berapa p[2][2]?',
                a[1][1] + p[1][2] + p[2][1] - p[1][1],
                [a[1][1] + p[1][2] + p[2][1], p[1][2] + p[2][1], a[1][1] + p[1][2]],
                `${a[1][1]} + ${p[1][2]} + ${p[2][1]} − ${p[1][1]}. Pojok kiri atas ikut terhitung di atas dan di kiri, jadi harus dikurangi sekali.`,
              )
            : undefined,
      }
    }

  /** Paints the four used entries of p up to the current step. */
  const used: { i: number; j: number; tone: Tone }[] = []
  const inP: Paint = (i, j) => used.find((u) => u.i === i && u.j === j)?.tone
  const answer = p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1]
  const [whole, top, left, corner] = [p[r2 + 1][c2 + 1], p[r1][c2 + 1], p[r2 + 1][c1], p[r1][c1]]
  const inside = (i: number, j: number) => i <= r2 && j <= c2

  used.unshift({ i: r2 + 1, j: c2 + 1, tone: 'candidate' })
  yield show('whole', `Jumlah baris ${r1}..${r2}, kolom ${c1}..${c2}. Mulai dari semua yang di kiri atas pojok akhirnya: ${whole}.`, (i, j) => (inside(i, j) ? 'candidate' : undefined), inP)
  used.unshift({ i: r1, j: c2 + 1, tone: 'discard' })
  yield show('top', r1 ? `Buang semua baris di atasnya: ${whole} − ${top} = ${whole - top}.` : 'Tidak ada baris di atasnya: kurangi 0.', (i, j) => (!inside(i, j) ? undefined : i < r1 ? 'discard' : 'candidate'), inP)
  used.unshift({ i: r2 + 1, j: c1, tone: 'discard' })
  yield {
    ...show('left', c1 ? `Buang semua kolom di kirinya: ${whole - top} − ${left} = ${whole - top - left}.` : 'Tidak ada kolom di kirinya: kurangi 0.', (i, j) => (!inside(i, j) ? undefined : i < r1 || j < c1 ? 'discard' : 'candidate'), inP),
    ask: ask(
      'Berapa jumlah persegi panjang yang dicari?',
      answer,
      [whole - top - left, whole - top - left - corner, whole - corner],
      r1 && c1 ? `Pojok kiri atas (${corner}) terbuang dua kali: bersama baris atas dan bersama kolom kiri. Kembalikan sekali.` : 'Persegi panjangnya menempel di tepi, jadi pojok yang dikembalikan bernilai 0.',
    ),
  }
  used.unshift({ i: r1, j: c1, tone: 'active' })
  yield show('corner', `Pojok kiri atas terbuang dua kali, jadi kembalikan sekali: ${whole - top - left} + ${corner} = ${answer}.`, (i, j) => (!inside(i, j) ? undefined : i < r1 && j < c1 ? 'active' : i < r1 || j < c1 ? 'discard' : 'candidate'), inP)
  yield show('end', `Jawabannya ${answer}. Empat pembacaan tabel, sebesar apa pun persegi panjangnya.`, (i, j) => (inside(i, j) && i >= r1 && j >= c1 ? 'done' : undefined), inP)
  return answer
}
