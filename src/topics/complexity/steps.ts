/** Counts how often the innermost line runs in two solutions of the same problem. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the two counts: nested loops, then the single loop. */
export function* countLoops(a: number[]): Generator<Step, [number, number]> {
  const n = a.length
  let [inner, once] = [0, 0]
  let [best, sum] = [a[0], 0]

  /** `from` is the element being processed, and the cells after it up to `to` are read again. */
  const show = (line: string, note: string, slow: boolean, from = -1, to = from): Step => {
    const mark = (on: boolean): Tone | undefined => (on && from >= 0 ? 'active' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: 'Array a',
          cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: i === from ? 'active' : i > from && i <= to ? 'candidate' : undefined })),
        },
        {
          kind: 'table',
          label: 'Berapa kali baris terdalam berjalan',
          corner: 'Cara',
          columns: ['ini', 'n = 10³', 'n = 10⁵'],
          rows: [
            { head: 'Dua loop', cells: [{ id: 'now', text: inner, tone: mark(slow) }, { id: 'k', text: '500.500' }, { id: 'm', text: '5 miliar' }] },
            { head: 'Satu loop', cells: [{ id: 'now', text: once, tone: mark(!slow) }, { id: 'k', text: '1.000' }, { id: 'm', text: '100.000' }] },
          ],
        },
      ],
    }
  }

  const askInner = (l: number) =>
    l < n ? ask(`Berikutnya l = ${l}. Berapa putaran r?`, n - l, [n, n - l - 1, l], `r berjalan dari ${l} sampai ${n - 1}, jadi ${n} − ${l} = ${n - l} putaran.`) : undefined

  yield { ...show('inner', `Cari jumlah subarray terbesar. Cara pertama: coba semua awal l dan semua akhir r.`, true), ask: askInner(0) }
  for (let l = 0; l < n; l++) {
    let s = 0
    for (let r = l; r < n; r++) {
      s += a[r]
      best = Math.max(best, s)
      inner++
    }
    yield { ...show('inner', `l = ${l}: r berjalan sampai ujung, ${n - l} putaran. Totalnya sekarang ${inner}.`, true, l, n - 1), ask: askInner(l + 1) }
  }
  yield {
    ...show('slow', `Selesai, jawabannya ${best}. Totalnya ${n} + ${n - 1} + … + 1 = n(n + 1)/2 = ${inner} putaran.`, true),
    ask: ask(
      'Kalau n menjadi 10 kali lebih besar, kira-kira berapa kali lipat putarannya?',
      '100 kali',
      ['10 kali', '20 kali', '1.000 kali'],
      'Bagian terbesarnya n²/2. n menjadi 10 kali, jadi n² menjadi 100 kali. Angka 1/2 tidak mengubah perbandingan itu, karena itu ditulis O(n²).',
    ),
  }
  // The second way starts from nothing, so that equal answers really mean something.
  best = a[0]
  for (let i = 0; i < n; i++) {
    const fresh = sum <= 0
    sum = Math.max(a[i], sum + a[i])
    best = Math.max(best, sum)
    once++
    yield show('once', fresh ? `Jumlah sebelumnya tidak membantu, mulai lagi dari ${a[i]}.` : `Lanjutkan jumlah sebelumnya: sekarang ${sum}.`, false, i)
  }
  yield show('end', `Jawabannya sama, ${best}, dengan ${once} putaran. Untuk n = 100.000 bedanya sekitar 50.000 kali lipat.`, false)
  return [inner, once]
}
