/** Longest increasing subsequence with the array of smallest endings. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the length of the longest strictly increasing subsequence. */
export function* lis(a: number[]): Generator<Step, number> {
  const tail: number[] = []

  /** `i` is the element being placed, `at` its place in `tail`. */
  const show = (line: string, note: string, i: number, at = -1, tone: Tone = 'candidate'): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Barisan', slots: a.length, cells: a.map((v, k) => ({ id: k, text: v, tone: k === i ? 'active' : undefined })) },
      {
        kind: 'array',
        label: 'Ujung terkecil untuk tiap panjang (angka kecil = panjang)',
        slots: a.length,
        cells: tail.map((v, k) => ({ id: k, text: v, sub: k + 1, tone: k === at ? tone : undefined })),
      },
    ],
  })

  yield show('init', 'Untuk tiap panjang, cukup ingat ujung yang paling kecil: ujung kecil paling mudah disambung.', -1)
  for (const [i, x] of a.entries()) {
    const found = tail.findIndex((t) => t >= x)
    const at = found < 0 ? tail.length : found
    const place = (k: number) => (k === tail.length ? `Ditambahkan sebagai panjang ${k + 1}` : `Mengganti ${tail[k]}`)
    if (tail.length) {
      yield {
        ...show('find', at === tail.length ? `${x} lebih besar dari semua ujung.` : `Ujung pertama yang tidak lebih kecil dari ${x} adalah ${tail[at]}, untuk panjang ${at + 1}.`, i, at),
        // The note above would give the answer away, so the question replaces it.
        ...(tail.length > 1 && {
          note: `Sekarang ${x}. Cari ujung pertama yang tidak lebih kecil darinya.`,
          panels: show('find', '', i).panels,
          ask: ask(
            `Apa yang terjadi dengan ${x}?`,
            place(at),
            [tail.length, tail.length - 1, 0, 1].map(place),
            at === tail.length
              ? `${x} lebih besar dari ${tail[at - 1]}, jadi barisan terpanjang bisa disambung.`
              : `${x} bisa menyambung semua ujung yang lebih kecil darinya, jadi menghasilkan panjang ${at + 1} dengan ujung ${x}, bukan ${tail[at]}.`,
          ),
        }),
      }
    }
    const old = tail[at]
    tail[at] = x
    yield old === undefined
      ? show('append', at ? `Sambung setelah ${tail[at - 1]}: sekarang ada barisan naik sepanjang ${at + 1}.` : `${x} sendirian adalah barisan naik sepanjang 1.`, i, at, 'done')
      : show('replace', old === x ? `Ujungnya sudah ${x}, jadi tidak ada yang berubah.` : `Panjang ${at + 1} sekarang bisa berakhir di ${x}, lebih kecil dari ${old}.`, i, at, 'done')
  }
  yield show('end', `Ada ${tail.length} ujung, jadi barisan naik terpanjang sepanjang ${tail.length}. Deretan ini sendiri belum tentu barisan yang benar-benar ada.`, -1)
  return tail.length
}
