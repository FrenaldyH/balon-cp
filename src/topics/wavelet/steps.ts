/** Wavelet tree stored row by row: sort by one bit per level, and follow a range down. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export const BITS = 3

/** Returns the k-th smallest (k from 1) of a[l..r], positions from 0 and r included. Values are 0..7. */
export function* kthSmallest(a: number[], l0: number, r0: number, k0: number): Generator<Step, number> {
  /** Row d is the order before level d looks at its bit. */
  const rows: { id: number; x: number }[][] = [a.map((x, id) => ({ id, x }))]
  const bitOf = (d: number, x: number) => (x >> (BITS - 1 - d)) & 1
  const worth = (d: number) => 1 << (BITS - 1 - d)
  const split = (d: number) => [...rows[d].filter((c) => !bitOf(d, c.x)), ...rows[d].filter((c) => bitOf(d, c.x))]
  /** The range at each level, once it is known. */
  const range: [number, number][] = []
  let built = 1

  const show = (line: string, note: string, now = -1, tone: (d: number, i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: Array.from({ length: BITS }, (_, d) => ({
      kind: 'array' as const,
      label: `Baris ${d + 1}, dibelah menurut bit bernilai ${worth(d)} (di bawah angka)`,
      slots: a.length,
      cells: d < built ? rows[d].map((c, i) => ({ id: c.id, text: c.x, sub: bitOf(d, c.x), tone: d === now || range[d] ? (tone(d, i) ?? (range[d] && range[d][0] <= i && i < range[d][1] ? ('candidate' as const) : undefined)) : undefined })) : [],
    })),
  })

  yield show('count', `Angka 0 sampai 7 terdiri dari 3 bit: 4, 2, dan 1. Di baris pertama, lihat bit bernilai 4.`, 0, (d, i) => (bitOf(d, rows[d][i].x) ? undefined : 'active'))
  for (let d = 0; d < BITS - 1; d++) {
    rows.push(split(d))
    built = d + 2
    const zeros = rows[d].filter((c) => !bitOf(d, c.x)).length
    yield show('divide', `Yang bitnya 0 pindah ke kiri (${zeros} angka), yang bitnya 1 ke kanan. Urutan di dalam tiap kelompok tidak berubah.`, d + 1, (row, i) => (row === d + 1 && i < zeros ? 'active' : undefined))
  }

  let [l, r, k] = [l0, r0 + 1, k0]
  let value = 0
  const mark = (d: number, side: number) => (row: number, i: number): Tone | undefined => (row === d && l <= i && i < r && bitOf(d, rows[d][i].x) === side ? 'active' : undefined)
  for (let d = 0; d < BITS; d++) {
    range[d] = [l, r]
    const before = (end: number) => rows[d].slice(0, end).filter((c) => !bitOf(d, c.x)).length
    const [zl, zr, all] = [before(l), before(r), before(a.length)]
    const inside = zr - zl
    const left = k <= inside
    yield {
      ...show('look', `Cari yang terkecil ke-${k} di antara ${r - l} angka kuning baris ${d + 1}. Hitung bit 0 di sana.`, d),
      ask: ask(
        `Ada ${inside} angka berbit 0 dan ${r - l - inside} berbit 1. Yang terkecil ke-${k} ada di kelompok mana?`,
        left ? 'Bit 0' : 'Bit 1',
        ['Bit 0', 'Bit 1'],
        left ? `Semua yang berbit 0 lebih kecil dari yang berbit 1, dan ${k} ≤ ${inside}.` : `Hanya ${inside} angka yang berbit 0. Yang dicari ada sesudahnya.`,
      ),
    }
    const picked = show(
      left ? 'left' : 'right',
      left ? `${k} ≤ ${inside}: jawabannya berbit 0. ${d < BITS - 1 ? 'Ikuti kelompok ini ke baris berikutnya.' : 'Bit terakhir sudah pasti.'}` : `${k} > ${inside}: jawabannya berbit 1, tambah ${worth(d)}. ${inside} angka yang lebih kecil dilewati, sisa urutan ke-${k - inside}.`,
      d,
      mark(d, left ? 0 : 1),
    )
    yield picked
    if (left) [l, r] = [zl, zr]
    else {
      ;[l, r] = [l + all - zl, r + all - zr]
      k -= inside
      value += worth(d)
    }
  }
  yield show('end', `Ketiga bitnya diketahui: angka terkecil ke-${k0} di posisi ${l0}..${r0} adalah ${value}.`, 0, (d, i) => (rows[d][i].x === value && range[d][0] <= i && i < range[d][1] ? 'done' : undefined))
  return value
}
