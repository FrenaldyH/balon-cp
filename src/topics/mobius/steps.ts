/** Counts coprime pairs: for each d, add mu(d) to every pair that d divides. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

/** Prime factors with repeats, smallest first. */
function split(d: number): number[] {
  const out: number[] = []
  for (let p = 2; d > 1; p++)
    while (d % p === 0) {
      out.push(p)
      d /= p
    }
  return out
}
export function mu(d: number): number {
  const primes = split(d)
  return new Set(primes).size < primes.length ? 0 : primes.length % 2 ? -1 : 1
}
const signed = (x: number) => (x > 0 ? `+${x}` : String(x).replace('-', '−'))
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/** Returns the number of pairs x <= n, y <= m without a common divisor. */
export function* coprime(n: number, m: number): Generator<Step, number> {
  const tally = upTo(n).map(() => upTo(m).map(() => 0))
  const known: number[] = []
  let total = 0
  const show = (line: string, note: string, d: number | null, finished = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'μ untuk d = 1, 2, 3, …',
        slots: Math.min(n, m),
        cells: known.map((x, i) => ({ id: i, text: signed(x), sub: i + 1, tone: i + 1 === d ? 'active' : undefined })),
      },
      table(
        `Tiap petak satu pasangan (x, y). Jumlah semua petak: ${total}`,
        'x\\y',
        upTo(m),
        upTo(n),
        (r, c) => signed(tally[r][c]),
        (r, c) => (finished ? (tally[r][c] ? 'done' : undefined) : d && (r + 1) % d === 0 && (c + 1) % d === 0 ? 'active' : undefined),
      ),
    ],
  })

  yield show('prime', `Cari pasangan dengan FPB 1. Petak yang selesai bernilai 1 kalau FPB-nya 1, dan 0 kalau tidak.`, null)
  for (let d = 1; d <= Math.min(n, m); d++) {
    const primes = split(d)
    const value = mu(d)
    const cells = Math.floor(n / d) * Math.floor(m / d)
    const before = show('prime', d === 1 ? 'd = 1 membagi semua pasangan. Mulai dengan menganggap semuanya cocok.' : `d = ${d}${primes.length > 1 ? ` = ${primes.join(' × ')}` : ', bilangan prima'}. Petak oranye: x dan y sama-sama kelipatan ${d}, ada ${cells}.`, d)
    if (d > 1)
      before.ask = ask(
        `Berapa μ(${d})?`,
        signed(value),
        ['+1', '0', '−1'],
        value === 0 ? `${d} memuat prima yang sama dua kali, jadi pasangannya sudah diurus oleh d yang lebih kecil.` : `${d} terdiri dari ${primes.length} prima berbeda, ${primes.length % 2 ? 'ganjil: dikurangkan' : 'genap: ditambahkan kembali'}.`,
      )
    yield before
    known.push(value)
    if (value === 0) {
      yield show('square', `μ(${d}) = 0, karena ${primes[primes.findIndex((p, i) => p === primes[i + 1])]}² membagi ${d}. Lewati.`, d)
      continue
    }
    for (let x = d; x <= n; x += d) for (let y = d; y <= m; y += d) tally[x - 1][y - 1] += value
    total += value * cells
    yield show('add', `μ(${d}) = ${signed(value)}: ${value > 0 ? 'tambah' : 'kurangi'} 1 di ${cells} petak. Jumlahnya menjadi ${total}.`, d)
  }
  yield show('end', `Selesai: ${total} pasangan. Tiap petak sekarang 1 atau 0, padahal FPB tidak pernah dihitung.`, null, true)
  return total
}
