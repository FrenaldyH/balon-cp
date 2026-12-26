/** Suffix array by prefix doubling, then the common prefixes of neighbours. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the starts of the suffixes in dictionary order. */
export function* suffixArray(s: string): Generator<Step, number[]> {
  const n = s.length
  const sa = Array.from({ length: n }, (_, i) => i)
  const text = (i: number) => s.slice(i)
  const lcp = new Map<number, number>()
  let order: number[] = []
  /** What is compared in this round: one letter, or two places. */
  let key: (i: number) => (string | number)[] = () => []
  const shown = (i: number) => key(i).join(' ').replace('-', '−')

  const show = (line: string, note: string, tone: (row: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'table',
        label: 'Semua akhiran',
        corner: 'mulai',
        columns: ['akhiran', 'kunci', 'tempat', 'lcp'],
        rows: sa.map((i, row) => ({
          head: String(i),
          cells: [text(i), shown(i), order[i] ?? '', lcp.get(row) ?? ''].map((v, c) => ({ id: c, text: v, tone: tone(row) })),
        })),
      },
    ],
  })

  yield show('key', `"${s}" punya ${n} akhiran, satu untuk tiap posisi mulai. Kita ingin mengurutkannya seperti di kamus.`)
  for (let half = 0; ; half = Math.max(1, 2 * half)) {
    const old = order
    // −1 means that no letters are left, which comes before every letter.
    key = half ? (i) => [old[i], i + half < n ? old[i + half] : -1] : (i) => [s[i]]
    const compare = (a: number, b: number) => {
      const [x, y] = [key(a), key(b)]
      const k = x.findIndex((v, c) => v !== y[c])
      return k < 0 ? 0 : x[k] < y[k] ? -1 : 1
    }
    const goal = [...sa].sort(compare)
    const letters = Math.max(1, 2 * half)
    yield {
      ...show('key', half ? `Kunci ${letters} huruf: tempat akhiran i, lalu tempat akhiran i + ${half}. Dua angka, karena ${half === 1 ? 'tiap huruf' : `tiap ${half} huruf`} sudah punya tempat. −1 berarti sudah habis.` : 'Mulai dari satu huruf: kunci tiap akhiran adalah huruf pertamanya.'),
      ask: compare(goal[0], goal[1]) < 0 ? ask(`Setelah diurutkan menurut kunci, akhiran mana yang paling depan?`, text(goal[0]), goal.slice(1).map(text), `Kuncinya ${shown(goal[0])}, paling kecil dari semuanya.`) : undefined,
    }
    sa.splice(0, n, ...goal)
    yield show('sort', `Urutkan menurut kunci. Sekarang urutannya benar untuk ${letters} huruf pertama.`)
    order = []
    sa.forEach((i, row) => (order[i] = row && compare(sa[row - 1], i) === 0 ? order[sa[row - 1]] : row ? order[sa[row - 1]] + 1 : 0))
    const alone = (row: number) => sa.every((i, k) => k === row || order[i] !== order[sa[row]])
    const over = order[sa[n - 1]] === n - 1
    yield show(over ? 'done' : 'rank', over ? 'Beri nomor tempat. Semua tempat berbeda, jadi urutannya sudah pasti.' : 'Beri nomor tempat. Kunci yang sama mendapat tempat yang sama, dan harus dipisahkan di babak berikutnya.', (row) => (alone(row) ? 'done' : 'candidate'))
    if (over) break
  }
  for (let row = 0; row < n - 1; row++) {
    const [a, b] = [text(sa[row]), text(sa[row + 1])]
    let h = 0
    while (h < Math.min(a.length, b.length) && a[h] === b[h]) h++
    lcp.set(row, h)
    yield show('lcp', h ? `"${a}" dan "${b}" sama di ${h} huruf pertama.` : `"${a}" dan "${b}" berbeda sejak huruf pertama.`, (r) => (r === row || r === row + 1 ? 'active' : undefined))
  }
  const sum = [...lcp.values()].reduce((x, y) => x + y, 0)
  yield show('end', `Urutan mulainya: ${sa.join(', ')}. Bonus: potongan berbeda ada ${(n * (n + 1)) / 2} − ${sum} = ${(n * (n + 1)) / 2 - sum}, semua potongan dikurangi jumlah lcp.`, () => 'done')
  return sa
}
