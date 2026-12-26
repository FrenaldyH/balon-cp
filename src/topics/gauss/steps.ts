/** Gauss-Jordan elimination modulo 7, so every number stays one digit. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

export const P = 7
export const inverse = (v: number) => Array.from({ length: P }, (_, x) => x).find((x) => (x * v) % P === 1)!

/** Each row holds n coefficients and the right side. Returns the solution, or an empty list if it is not unique. */
export function* solve(input: number[][]): Generator<Step, number[]> {
  const a = input.map((r) => [...r])
  const n = a.length
  const columns = [...Array.from({ length: n }, (_, i) => `x${i + 1}`), '=']
  const heads = a.map((_, i) => `Pers. ${i + 1}`)

  const show = (line: string, note: string, tone: (r: number, c: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [table(`Koefisien tiap persamaan, modulo ${P}`, '', columns, heads, (r, c) => a[r][c], tone)],
  })

  yield show('start', `Tiap baris satu persamaan. Targetnya: 1 di diagonal, 0 di tempat lain, semuanya modulo ${P}.`)
  for (let c = 0; c < n; c++) {
    const r = a.findIndex((row, i) => i >= c && row[c])
    if (r < 0) {
      yield show('none', `Tidak ada sisa persamaan yang memuat x${c + 1}. Jawabannya tidak tunggal, atau tidak ada.`, (i, j) => (i >= c && j === c ? 'discard' : undefined))
      return []
    }
    if (r !== c) {
      yield show('find', `Koefisien x${c + 1} di baris ${c + 1} adalah 0. Baris ${r + 1} punya ${a[r][c]}.`, (i, j) => (j === c && i === r ? 'active' : j === c && i === c ? 'discard' : undefined))
      ;[a[r], a[c]] = [a[c], a[r]]
      yield show('swap', `Tukar baris ${c + 1} dan ${r + 1}. Urutan persamaan tidak memengaruhi jawabannya.`, (i) => (i === c || i === r ? 'candidate' : undefined))
    }
    const v = a[c][c]
    if (v !== 1) {
      const inv = inverse(v)
      yield {
        ...show('scale', `Koefisien x${c + 1} di baris ini ${v}. Kita mau 1.`, (i, j) => (i === c ? (j === c ? 'active' : 'candidate') : undefined)),
        ask: ask(`Baris ini dikalikan berapa supaya ${v} menjadi 1 modulo ${P}?`, inv, [P - v, v, 1, P - 1].filter((x) => (x * v) % P !== 1), `${v} × ${inv} = ${v * inv}, yang bersisa 1 modulo ${P}. Jadi ${inv} adalah invers dari ${v}.`),
      }
      a[c] = a[c].map((x) => (x * inv) % P)
      yield show('scale', `Seluruh baris ${c + 1} dikalikan ${inv}.`, (i, j) => (i === c ? (j === c ? 'done' : 'candidate') : undefined))
    }
    for (let i = 0; i < n; i++) {
      const k = a[i][c]
      if (i === c || !k) continue
      const old = a[i]
      const at = (row: number, col: number): Tone | undefined => (row === i ? (col === c ? 'active' : undefined) : row === c ? 'candidate' : undefined)
      yield {
        ...show('clear', `Hapus x${c + 1} dari baris ${i + 1}, koefisiennya ${k}.`, at),
        ask: ask(`Baris ${c + 1} harus dikurangkan berapa kali dari baris ${i + 1}?`, `${k} kali`, [P - k, k + 1, 1, inverse(k)].map((x) => `${x % P} kali`), `Koefisien x${c + 1} di baris ${c + 1} adalah 1, jadi mengurangkannya ${k} kali menghapus tepat ${k}.`),
      }
      a[i] = old.map((x, j) => (x + (P - k) * a[c][j]) % P)
      yield show('clear', `Baris ${i + 1} dikurangi ${k} × baris ${c + 1}. x${c + 1} hilang dari sana.`, (row, col) => (row === i ? (col === c ? 'done' : 'active') : row === c ? 'candidate' : undefined))
    }
  }
  const x = a.map((row) => row[n])
  yield show('end', `Tiap baris tinggal satu variabel: ${x.map((v, i) => `x${i + 1} = ${v}`).join(', ')}.`, (_, c) => (c === n ? 'done' : undefined))
  return x
}
