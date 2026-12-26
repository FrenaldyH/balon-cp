/** Fibonacci with fast powers of the 2 x 2 matrix that makes one step. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

type Matrix = number[][]
const multiply = (a: Matrix, b: Matrix): Matrix => a.map((row) => b[0].map((_, j) => row.reduce((s, v, x) => s + v * b[x][j], 0)))

/** Returns F(n), small enough to be exact without a modulus. */
export function* fibonacci(n: number): Generator<Step, number> {
  let r: Matrix = [[1, 0], [0, 1]]
  let m: Matrix = [[1, 1], [1, 0]]
  /** r = T^done, and m = T^size. */
  let [done, size] = [0, 1]
  const bits = [...n.toString(2)].map(Number)

  const show = (line: string, note: string, { bit = -1, left, right }: { bit?: number; left?: Tone; right?: Tone } = {}): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: `Pangkat ${n} dalam biner. Di bawahnya: nilai tiap bit`,
        cells: bits.map((v, i) => {
          const k = bits.length - 1 - i
          return { id: k, text: v, sub: 2 ** k, tone: k === bit ? 'active' : 2 ** k < size && v ? 'done' : undefined }
        }),
      },
      table(`R = T pangkat ${done}`, 'R', [0, 1], [0, 1], (i, j) => r[i][j], () => left),
      table(`M = T pangkat ${size}`, 'M', [0, 1], [0, 1], (i, j) => m[i][j], () => right),
    ],
  })

  yield show('start', `T memajukan Fibonacci satu langkah. Kita butuh T pangkat ${n}, dan R mulai dari pangkat 0.`)
  for (let k = 0; 2 ** k <= n; k++) {
    const on = (n >> k) & 1
    if (on) {
      const next = multiply(r, m)
      yield {
        ...show('take', `Bit bernilai ${2 ** k} adalah 1: R dikalikan M.`, { bit: k, left: 'candidate', right: 'candidate' }),
        ask: ask(
          'R baru = R × M. Berapa isi baris 0, kolom 1?',
          next[0][1],
          [r[0][1] * m[0][1], r[0][1] + m[0][1], next[0][0], next[0][1] + 1],
          `Baris 0 dari R dikali kolom 1 dari M: ${r[0][0]} × ${m[0][1]} + ${r[0][1]} × ${m[1][1]} = ${next[0][1]}.`,
        ),
      }
      r = next
      done += size
      yield show('take', `R sekarang T pangkat ${done}. Isi baris 0, kolom 1 adalah F(${done}) = ${r[0][1]}.`, { bit: k, left: 'active' })
    } else yield show('take', `Bit bernilai ${2 ** k} adalah 0: R tidak berubah.`, { bit: k })
    if (2 ** (k + 1) > n) break
    m = multiply(m, m)
    size *= 2
    yield show('square', `M dikuadratkan: dari pangkat ${size / 2} menjadi pangkat ${size}.`, { right: 'active' })
  }
  yield show('end', `Selesai: F(${n}) = ${r[0][1]}. Hanya ${bits.length - 1 + bits.filter(Boolean).length} perkalian matriks.`, { left: 'done' })
  return r[0][1]
}
