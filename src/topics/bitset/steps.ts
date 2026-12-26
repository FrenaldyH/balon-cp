/** Subset sums with one shift and one OR per item, on a whole row of bits at once. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns how many different sums can be made, 0 included. */
export function* countSums(w: number[]): Generator<Step, number> {
  const slots = w.reduce((s, v) => s + v, 0) + 1
  let can = Array.from({ length: slots }, (_, i) => (i === 0 ? 1 : 0))
  const count = (a: number[]) => a.filter(Boolean).length

  /** The lower row is a copy of the upper one, moved `shift` places. */
  const show = (line: string, note: string, copy: number[], shift: number, tone: (s: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'text',
        label: '1 = jumlah itu bisa dibentuk',
        slots,
        rows: [
          { label: 'can', shift: 0, cells: can.map((v, s) => ({ id: s, text: v, sub: s, tone: tone(s) })) },
          // Bits that would leave the row on the right are always 0 here.
          { label: 'can << x', shift, cells: copy.slice(0, slots - shift).map((v, s) => ({ id: s, text: v, tone: v ? 'candidate' : undefined })) },
        ],
      },
    ],
  })
  const old = (s: number): Tone | undefined => (can[s] ? 'done' : undefined)

  yield show('start', 'Tanpa barang, hanya jumlah 0 yang bisa dibentuk. Satu bit untuk tiap jumlah.', can, 0, old)
  for (const x of w) {
    const next = can.map((v, s) => (v || (s >= x && can[s - x]) ? 1 : 0))
    const both = can.filter((v, s) => v && s >= x && can[s - x]).length
    yield {
      ...show('shift', `Barang ${x}: geser seluruh baris ${x} tempat. Itu semua jumlah lama yang ditambah ${x}.`, can, x, old),
      ask: ask(
        `Baris atas = tanpa barang ${x}. Baris bawah = dengan barang ${x}. Setelah digabung dengan OR, berapa angka 1 di baris atas?`,
        count(next),
        [2 * count(can), count(can), count(can) + 1, count(next) + 1],
        both ? `${count(can)} + ${count(can)}, dikurangi ${both} yang bertumpuk di tempat yang sama.` : `Tidak ada yang bertumpuk: ${count(can)} + ${count(can)} = ${count(next)}.`,
      ),
    }
    const before = can
    can = next
    yield show('shift', `OR menggabungkan keduanya. Sekarang ada ${count(can)} jumlah yang bisa dibentuk.`, before, x, (s) => (!before[s] && can[s] ? 'active' : old(s)))
  }
  yield show('read', `Selesai: ${count(can)} jumlah berbeda. Komputer mengerjakan 64 kotak dalam satu operasi.`, can, 0, old)
  return count(can)
}
