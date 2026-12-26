/** Z function: the start of the word slides under the word, and a window remembers the best copy so far. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns z, with z[0] = 0. */
export function* zFunction(s: string): Generator<Step, number[]> {
  const n = s.length
  const z: number[] = [0]
  let [l, r] = [0, 0]

  /** The start of the word sits under position `i`, with `same` equal letters. The letter after them differs. */
  const show = (line: string, note: string, i = 0, same = 0): Step => {
    /** Offset of the letter that broke the match. */
    const wrong = line === 'extend' ? same : n
    return {
      line,
      note,
      panels: [
        {
          kind: 'text',
          label: 'Kuning = jendela, salinan awal kata yang paling jauh ke kanan',
          slots: n,
          rows: [
            { label: 'Kata', shift: 0, cells: Array.from(s, (c, k) => ({ id: k, text: c, sub: k, tone: k >= i && k < i + same ? 'done' : k === i + wrong ? 'active' : k >= l && k < r ? 'candidate' : undefined })) },
            { label: 'Awal kata, digeser', shift: i, cells: Array.from(s.slice(0, n - i), (c, k) => ({ id: k, text: c, tone: k < same ? 'done' : k === wrong ? 'active' : undefined })) },
          ],
        },
        { kind: 'array', label: 'z: berapa huruf yang cocok dengan awal kata', cells: Array.from(s, (_, k) => ({ id: k, text: z[k] ?? '', sub: k, tone: k >= z.length ? undefined : k === i && i > 0 ? 'active' : 'done' })) },
      ],
    }
  }

  yield show('start', 'Untuk tiap posisi: berapa huruf mulai dari sana yang sama dengan awal kata? Posisi 0 sengaja diisi 0.')
  for (let i = 1; i < n; i++) {
    let free = 0
    if (i < r) {
      const twin = z[i - l]
      free = Math.min(r - i, twin)
      yield {
        ...show('copy', `Posisi ${i} ada di dalam jendela. Jendela itu salinan awal kata, jadi posisi ${i} adalah kembaran posisi ${i - l}, dan z[${i - l}] = ${twin}.`, i),
        ask: ask(
          `Jendela masih memuat ${r - i} huruf dari posisi ${i}, dan z[${i - l}] = ${twin}. Tanpa membandingkan, berapa huruf yang pasti cocok?`,
          free,
          [twin, r - i, 0, free + 1],
          twin > r - i ? `Kembarannya bilang ${twin}, tetapi kita hanya tahu isi jendela: ${r - i} huruf.` : `Kembarannya cocok ${twin} huruf, dan semuanya masih di dalam jendela.`,
        ),
      }
    }
    let same = free
    while (i + same < n && s[same] === s[i + same]) same++
    z.push(same)
    const after = i + same === n ? 'Kata sudah habis' : `Lalu "${s[i + same]}" ≠ "${s[same]}"`
    yield show('extend', `${free ? `Dapat ${free} tanpa membandingkan. ` : ''}${same > free ? `Bandingkan: ${same - free} huruf lagi cocok. ` : ''}${after}, jadi z[${i}] = ${same}.`, i, same)
    if (i + same > r) {
      ;[l, r] = [i, i + same]
      yield show('window', `Salinan ini mencapai posisi ${r - 1}, paling jauh sejauh ini. Jadikan jendela.`, i, same)
    }
  }
  yield show('end', `Selesai. z = ${z.join(', ')}.`)
  return z
}
