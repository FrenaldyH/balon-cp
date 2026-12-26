/** Replaces values by their ranks: copy, sort, drop duplicates, look up. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export function* compress(a: number[]): Generator<Step, number[]> {
  let s: { v: number; id: number }[] = []
  const ranks: number[] = []

  /** `now` is the element being looked up. */
  const show = (line: string, note: string, now = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Array a', cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: i === now ? 'active' : undefined })) },
      {
        kind: 'array',
        label: line === 'copy' || line === 'sort' ? 'Salinan s' : 'Nilai berbeda s, posisinya = peringkat',
        slots: a.length,
        cells: s.map((e, i) => ({ id: e.id, text: e.v, sub: i, tone: e.v === a[now] ? 'candidate' : undefined })),
      },
      { kind: 'array', label: 'Hasil', slots: a.length, cells: ranks.map((r, i) => ({ id: i, text: r, sub: i, tone: i === now ? 'active' : 'done' })) },
    ],
  })

  yield show('copy', 'Nilainya bisa sangat besar, padahal yang penting hanya urutannya: mana lebih kecil dari mana.')
  s = a.map((v, id) => ({ v, id }))
  yield show('copy', 'Salin dulu. Array aslinya masih dibutuhkan untuk urutan hasilnya.')
  s.sort((x, y) => x.v - y.v)
  yield show('sort', 'Urutkan salinannya.')
  const sorted = s.map((e) => e.v)
  s = s.filter((e, i) => i === 0 || e.v !== s[i - 1].v)
  const dropped = a.length - s.length
  const rank = (v: number) => s.findIndex((e) => e.v === v)
  /** Asks for the rank of a[i]. The position before duplicates were dropped is a likely mistake. */
  const question = (i: number) =>
    i < a.length
      ? ask(`a[${i}] = ${a[i]} menjadi berapa?`, rank(a[i]), [sorted.lastIndexOf(a[i]), rank(a[i]) + 1, i], `Ada ${rank(a[i])} nilai berbeda yang lebih kecil dari ${a[i]}, jadi posisinya di s adalah ${rank(a[i])}.`)
      : undefined
  yield {
    ...show('unique', dropped ? `Buang ${dropped} nilai kembar. Sekarang posisi di s adalah peringkatnya.` : 'Tidak ada nilai kembar. Posisi di s adalah peringkatnya.'),
    ask: question(0),
  }
  for (let i = 0; i < a.length; i++) {
    ranks.push(rank(a[i]))
    yield { ...show('rank', `Cari ${a[i]} di s dengan binary search: ada di posisi ${ranks[i]}.`, i), ask: question(i + 1) }
  }
  yield show('end', `Selesai. Nilai terbesar turun dari ${Math.max(...a)} menjadi ${s.length - 1}, dan semua perbandingan tetap sama.`)
  return ranks
}
