/** Counts domino tilings cell by cell. The state is which of the next m cells are covered already. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Cell, Step, Tone } from '../../engine/types.ts'

/** Board with n rows and m columns. Returns the number of tilings. */
export function* countTilings(n: number, m: number): Generator<Step, number> {
  const masks = Array.from({ length: 1 << m }, (_, k) => k)
  let dp: number[] = masks.map((k) => (k ? 0 : 1))
  let next = masks.map(() => 0)
  /** Column 1 comes first when a mask is written, so it lines up with the board. */
  const text = (mask: number) => Array.from({ length: m }, (_, j) => (mask >> j) & 1).join('')

  /** Board before cell `at`, in the state `mask`. `extra` holds the cells of the dominoes being tried. */
  const show = (line: string, note: string, at: number, mask = -1, extra: number[] = [], into: number[] = []): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: 'Biru = sudah tertutup, oranye = sel sekarang',
        cols: m,
        cells: Array.from({ length: n * m }, (_, id): Cell => {
          const covered = id < at || (mask >= 0 && id < at + m && ((mask >> (id % m)) & 1) === 1)
          const tone: Tone | undefined = id === at ? 'active' : extra.includes(id) ? 'candidate' : covered ? 'done' : undefined
          return { id, text: id === at && covered ? '■' : '', tone: id === at && mask < 0 && line === 'end' ? undefined : tone }
        }),
      },
      table(
        'Banyak cara tiap keadaan. 1 = sudah tertutup',
        '',
        masks.map(text),
        ['dari', 'ke'],
        (r, c) => (r ? next[c] : dp[c]) || '',
        (r, c) => (r ? (into.includes(c) ? 'active' : undefined) : c === mask ? 'candidate' : line === 'end' && c === 0 ? 'done' : undefined),
      ),
    ],
  })

  yield show('init', `Papan ${n} × ${m} diisi domino, sel demi sel dari kiri atas. Yang perlu diingat hanya ${m} sel berikutnya: mana yang sudah tertutup domino sebelumnya. Awalnya tidak ada, dan itu 1 cara.`, 0)
  for (let at = 0; at < n * m; at++) {
    const [i, j] = [Math.floor(at / m), at % m]
    const where = `Baris ${i + 1}, kolom ${j + 1}`
    next = masks.map(() => 0)
    for (const mask of masks) {
      const ways = dp[mask]
      if (!ways) continue
      if ((mask >> j) & 1) {
        const to = mask ^ (1 << j)
        next[to] += ways
        yield show('skip', `${where}, keadaan ${text(mask)}: selnya sudah tertutup domino dari atas atau dari kiri. Lanjut saja ke keadaan ${text(to)}.`, at, mask, [], [to])
        continue
      }
      const down = mask | (1 << j)
      const fits = j + 1 < m && !((mask >> (j + 1)) & 1)
      const side = mask | (1 << (j + 1))
      const why = j + 1 === m ? 'Kolom ini yang terakhir, jadi domino mendatar tidak muat.' : 'Sel di kanannya sudah tertutup, jadi domino mendatar tidak muat.'
      yield {
        ...show('state', `${where}, keadaan ${text(mask)} dengan ${ways} cara. Selnya kosong dan harus ditutup sekarang.`, at, mask, [at + m, ...(fits ? [at + 1] : [])]),
        ask: ask(
          `${where} kosong, keadaannya ${text(mask)}. Domino apa yang bisa dimulai di sini?`,
          fits ? 'Berdiri atau mendatar' : 'Hanya berdiri',
          ['Berdiri atau mendatar', 'Hanya berdiri', 'Hanya mendatar'],
          fits ? 'Sel di kanan dan di bawah sama-sama masih kosong.' : why,
        ),
      }
      next[down] += ways
      if (fits) next[side] += ways
      const under = i + 1 === n ? ' Di baris terakhir domino berdiri keluar papan, dan cara itu tidak akan ikut dihitung di akhir.' : ''
      yield show('place', `Berdiri: menutup sel di bawah, keadaan ${text(down)}. ${fits ? `Mendatar: menutup sel di kanan, keadaan ${text(side)}.` : why} Masing-masing ditambah ${ways}.${under}`, at, mask, [at + m, ...(fits ? [at + 1] : [])], fits ? [down, side] : [down])
    }
    dp = next
    next = masks.map(() => 0)
  }
  yield show('end', dp[0] ? `Semua sel selesai. Keadaan ${text(0)} berarti tidak ada domino yang keluar papan: ${dp[0]} cara.` : `Semua sel selesai, tetapi keadaan ${text(0)} punya 0 cara. ${(n * m) % 2 ? `Papan dengan ${n * m} sel, ganjil, memang tidak bisa dibagi dua-dua.` : ''}`.trim(), n * m)
  return dp[0]
}
