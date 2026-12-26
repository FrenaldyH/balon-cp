/** XOR basis: Gaussian elimination on bits, one number at a time. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

const BITS = 5
const bitsOf = (x: number) => [...x.toString(2).padStart(BITS, '0')]

/** Returns the largest XOR of some of the numbers. */
export function* xorBasis(a: number[]): Generator<Step, number> {
  /** basis[i] has i as its highest bit, or is 0. */
  const basis = Array<number>(BITS).fill(0)
  const size = () => basis.filter(Boolean).length

  /** `x` is the number in hand, `row` the bit that is being handled. */
  const show = (line: string, note: string, x = 0, row = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Angka sekarang', slots: BITS + 1, cells: [...bitsOf(x).map((v, c) => ({ id: c, text: v, sub: 2 ** (BITS - 1 - c), tone: BITS - 1 - c === row ? ('active' as const) : undefined })), { id: 'x', text: x, sub: '=', tone: 'candidate' as const }] },
      table(
        'Basis. Tiap baris disimpan di bit terbesarnya',
        'bit',
        [...Array.from({ length: BITS }, (_, c) => 2 ** (BITS - 1 - c)), 'nilai'],
        Array.from({ length: BITS }, (_, r) => 2 ** (BITS - 1 - r)),
        (r, c) => (basis[BITS - 1 - r] ? (c === BITS ? basis[BITS - 1 - r] : bitsOf(basis[BITS - 1 - r])[c]) : ''),
        (r) => (BITS - 1 - r === row ? 'active' : basis[BITS - 1 - r] ? 'done' : undefined),
      ),
    ],
  })
  /** What is left of x after the basis has been applied. */
  const rest = (x: number) => {
    for (let i = BITS - 1; i >= 0; i--) if (x >> i & 1) x ^= basis[i]
    return x
  }

  for (const v of a) {
    let x = v
    const known = rest(v) === 0
    yield {
      ...show('take', size() ? `Masukkan ${v}. Mulai dari bit terbesarnya.` : `Masukkan ${v}. Basis masih kosong.`, v),
      ask: size() ? ask(`Bisakah ${v} dibuat dari XOR angka-angka di basis?`, known ? 'Bisa' : 'Tidak', ['Bisa', 'Tidak'], known ? 'Setelah di-XOR dengan baris yang bitnya cocok, sisanya 0.' : `Setelah di-XOR dengan baris yang bitnya cocok masih tersisa ${rest(v)}, dan bit terbesarnya belum ada di basis.`) : undefined,
    }
    let stored = false
    for (let i = BITS - 1; i >= 0 && !stored; i--) {
      if (!(x >> i & 1)) continue
      if (!basis[i]) {
        basis[i] = x
        stored = true
        yield show('put', `Belum ada baris untuk bit ${2 ** i}. Simpan ${x} di sana.`, x, i)
      } else {
        const next = x ^ basis[i]
        yield show('reduce', `Bit ${2 ** i} sudah ada barisnya, ${basis[i]}. Hilangkan dengan XOR: ${x} ⊕ ${basis[i]} = ${next}.`, x, i)
        x = next
      }
    }
    if (!stored) yield show('zero', `Habis menjadi 0. ${v} sudah bisa dibuat dari angka-angka lama, jadi tidak perlu disimpan.`)
  }

  let x = 0
  yield show('begin', `Basis berisi ${size()} angka, jadi ada 2^${size()} = ${2 ** size()} hasil XOR berbeda. Cari yang terbesar, mulai dari 0.`)
  for (let i = BITS - 1; i >= 0; i--) {
    if (!basis[i]) continue
    const next = x ^ basis[i]
    const take = next > x
    yield show('best', take ? `Bit ${2 ** i} belum menyala. ${x} ⊕ ${basis[i]} = ${next}, lebih besar. Ambil.` : `Bit ${2 ** i} sudah menyala. ${x} ⊕ ${basis[i]} = ${next}, lebih kecil. Jangan.`, Math.max(x, next), i)
    x = Math.max(x, next)
  }
  yield show('end', `XOR terbesar adalah ${x}.`, x)
  return x
}
