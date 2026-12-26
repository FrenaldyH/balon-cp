/** Random sampling: a value that fills more than half of a range is hit by every second guess. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Random order of the positions l..r. The same seed always gives the same order, so a run can be repeated. */
export function shuffled(l: number, r: number, seed: number): number[] {
  const order = Array.from({ length: r - l + 1 }, (_, i) => l + i)
  let state = seed
  for (let i = order.length - 1; i > 0; i--) {
    state = (state * 16807) % 2147483647
    const j = state % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/** Returns the value that fills more than half of a[l..r], or 0. */
export function* majority(a: number[], l: number, r: number, seed: number): Generator<Step, number> {
  const size = r - l + 1
  const picks = shuffled(l, r, seed)
  const failed: number[] = []

  const show = (line: string, note: string, now = -1, counted = false, found = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: `Rentang ${l}..${r}, ${size} posisi. Dicari yang lebih dari ${Math.floor(size / 2)}`,
        cells: a.map((x, i) => {
          const same = counted && now >= 0 && x === a[now] && l <= i && i <= r
          const tone: Tone | undefined = found && same ? 'done' : i === now ? 'active' : same ? 'candidate' : failed.includes(i) ? 'discard' : undefined
          return { id: i, text: x, sub: i, tone }
        }),
      },
      {
        kind: 'array',
        label: now < 0 ? 'Semua posisi angka terpilih' : `Semua posisi angka ${a[now]}`,
        slots: a.length,
        cells: now < 0 ? [] : a.flatMap((x, i) => (x === a[now] ? [{ id: i, text: i, tone: (l <= i && i <= r ? 'candidate' : undefined) as Tone | undefined }] : [])),
      },
      {
        kind: 'array',
        label: 'Peluang terlewat, jika angkanya memang ada',
        slots: Math.ceil(size / 2),
        cells: failed.map((i, t) => ({ id: i, text: `<1/${2 ** (t + 1)}`, tone: t === failed.length - 1 ? ('active' as const) : undefined })),
      },
    ],
  })

  yield show('start', 'Adakah angka yang mengisi lebih dari separuh rentang? Jika ada, posisi yang dipilih acak akan mengenainya lebih sering daripada tidak.')
  for (const i of picks) {
    yield show('pick', `Pilih posisi acak: ${i}, isinya ${a[i]}.`, i)
    const count = a.slice(l, r + 1).filter((x) => x === a[i]).length
    const good = 2 * count > size
    yield {
      ...show('check', `Dari daftar posisinya, angka ${a[i]} muncul ${count} kali di rentang ini. Cukup binary search dua kali.`, i, true),
      ask: ask(
        `${a[i]} muncul ${count} kali dari ${size} posisi. Berikutnya?`,
        good ? 'Selesai, ini jawabannya' : 'Coba posisi acak lain',
        ['Selesai, ini jawabannya', 'Coba posisi acak lain'],
        good ? `2 × ${count} > ${size}. Sudah diperiksa, jadi tidak mungkin salah.` : `2 × ${count} ≤ ${size}, jadi bukan ${a[i]}. Namun, belum tentu tidak ada.`,
      ),
    }
    if (good) {
      yield show('check', `Ditemukan ${a[i]} setelah ${failed.length + 1} kali mencoba.`, i, true, true)
      return a[i]
    }
    failed.push(i)
    if (2 * failed.length >= size) break
  }
  yield show('none', `Tidak ada. Separuh posisi sudah dicoba tanpa mengulang, jadi di sini pasti. Kode aslinya boleh mengulang posisi, dan setelah 40 percobaan peluang salahnya di bawah 1 per 10¹².`)
  return 0
}
