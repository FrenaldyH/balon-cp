/** Sum over subsets, one bit at a time. Each column of the table is f after one more bit. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** f has 2^k values. Returns the sum over subsets for every mask. */
export function* subsetSums(f: number[]): Generator<Step, number[]> {
  const k = Math.log2(f.length)
  const bin = (mask: number) => mask.toString(2).padStart(k, '0')
  /** columns[c][mask]: value after c bits, or empty while it is not known. */
  const columns: (number | '')[][] = [[...f], ...Array.from({ length: k }, () => f.map((): number | '' => ''))]

  const show = (line: string, note: string, tone: (mask: number, col: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [table('Baris = himpunan dalam biner. Kolom = bit yang sudah diproses', 'mask', ['awal', ...Array.from({ length: k }, (_, b) => `bit ${b}`)], f.map((_, m) => bin(m)), (m, c) => columns[c][m], tone)],
  })

  yield show('bit', 'Tiap baris mulai dengan nilainya sendiri. Tujuannya: jumlah dari semua himpunan bagiannya.', () => undefined)
  for (let b = 0; b < k; b++) {
    f.forEach((_, m) => {
      if (!((m >> b) & 1)) columns[b + 1][m] = columns[b][m]
    })
    yield show('bit', `Bit ${b}. Baris yang tidak punya bit ini tinggal disalin.`, (m, c) => (c === b + 1 && !((m >> b) & 1) ? 'done' : undefined))
    for (const m of f.keys()) {
      if (!((m >> b) & 1)) continue
      const from = m ^ (1 << b)
      const [own, other] = [Number(columns[b][m]), Number(columns[b][from])]
      const tone = (x: number, c: number): Tone | undefined => (c === b && (x === m || x === from) ? 'candidate' : c === b + 1 && x === m ? 'active' : undefined)
      yield {
        ...show('add', `${bin(m)} punya bit ${b}. Jumlahkan dirinya dengan ${bin(from)}, yaitu himpunan yang sama tanpa bit ${b}.`, tone),
        ask: ask(
          `Kolom sebelumnya: ${bin(m)} berisi ${own}, ${bin(from)} berisi ${other}. Berapa isi baru ${bin(m)}?`,
          own + other,
          [own, other, own + other + f[0], Number(columns[0][m]) + Number(columns[0][from])],
          `Bit ${b} boleh dipakai (${own}) atau tidak (${other}): ${own} + ${other} = ${own + other}.`,
        ),
      }
      columns[b + 1][m] = own + other
      yield show('add', `${own} + ${other} = ${own + other}.`, tone)
    }
  }
  yield show('end', `Selesai: ${k} × ${f.length / 2} penjumlahan. Mencoba semua pasangan himpunan dan bagiannya butuh ${3 ** k}.`, (_, c) => (c === k ? 'done' : undefined))
  return columns[k].map(Number)
}
