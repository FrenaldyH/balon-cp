/** Manacher: the longest palindrome around every letter and every gap. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the leftmost longest palindrome of s. */
export function* manacher(s: string): Generator<Step, string> {
  const t = `#${[...s].join('#')}#`
  const n = t.length
  const len: number[] = []
  let [c, r] = [0, 0]
  /** The palindrome of length p around centre i, as it is written in s. */
  const text = (i: number, p: number) => s.slice((i - p) / 2, (i + p) / 2)

  /** `reach` letters on both sides of centre i are known to match. */
  const show = (line: string, note: string, i: number, reach = 0, twin = -1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Kata dengan pemisah. Kuning = palindrom yang paling jauh ke kanan',
        cells: Array.from(t, (ch, k) => ({ id: k, text: ch, tone: k === i ? 'active' : Math.abs(k - i) <= reach ? 'done' : r > 0 && k >= 2 * c - r && k <= r ? 'candidate' : undefined })),
      },
      {
        kind: 'array',
        label: 'Panjang palindrom terpanjang dengan pusat di sini',
        cells: Array.from(t, (_, k) => ({ id: k, text: len[k] ?? '', tone: k === twin ? 'candidate' : k < len.length ? (k === i ? 'active' : 'done') : undefined })),
      },
    ],
  })

  yield show('build', 'Sisipkan # di antara huruf. Pusat di huruf berarti panjang ganjil, pusat di # berarti panjang genap. Dua kasus menjadi satu.', -1, -1)
  for (let i = 0; i < n; i++) {
    let free = 0
    if (i < r) {
      const twin = 2 * c - i
      free = Math.min(r - i, len[twin])
      yield {
        ...show('mirror', `Pusat ${i} ada di dalam palindrom kuning. Cermin menaruhnya di pusat ${twin}, yang panjangnya ${len[twin]}.`, i, -1, twin),
        ask: ask(
          `Tepi kuning tinggal ${r - i} langkah dari pusat ${i}, dan cerminnya punya panjang ${len[twin]}. Tanpa membandingkan, berapa yang pasti?`,
          free,
          [len[twin], r - i, 0, free + 1],
          len[twin] > r - i ? `Di luar tepi kuning belum ada yang tahu isinya, jadi paling banyak ${r - i}.` : `Isi di sekitar pusat ${i} sama persis dengan cerminnya.`,
        ),
      }
    }
    let p = free
    while (i - p > 0 && i + p + 1 < n && t[i - p - 1] === t[i + p + 1]) p++
    len.push(p)
    yield show('extend', `${free ? `Mulai dari ${free}. ` : ''}${p > free ? `Melebar ${p - free} langkah.` : 'Tidak bisa melebar.'} ${p ? `Palindrom "${text(i, p)}", panjang ${p}.` : 'Tidak ada palindrom di sini.'}`, i, p)
    if (i + p > r) {
      ;[c, r] = [i, i + p]
      if (p > 1) yield show('window', `"${text(i, p)}" mencapai paling jauh ke kanan. Pusat berikutnya bisa bercermin di sini.`, i, 0)
    }
  }
  const best = len.indexOf(Math.max(...len))
  yield show('end', `Yang terpanjang "${text(best, len[best])}", panjang ${len[best]}.`, best, len[best])
  return text(best, len[best])
}
