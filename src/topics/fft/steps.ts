/** NTT modulo 97 with 4 or 8 points: transform, multiply point by point, transform back. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Small prime with 96 = 3 · 2^5, so 4 and 8 points work. Products of the small inputs stay below it. */
export const MOD = 97
const ROOT = 5

const power = (b: number, e: number): number => (e ? (power((b * b) % MOD, e >> 1) * (e & 1 ? b : 1)) % MOD : 1)

/** Returns the coefficients of the product of two polynomials. */
export function* convolve(p: number[], q: number[]): Generator<Step, number[]> {
  const need = p.length + q.length - 1
  let n = 2
  while (n < need) n *= 2
  const [A, B, C] = [0, 1, 2]
  const rows: (number | '')[][] = [[...p], [...q], Array(n).fill('')]
  const labels = ['A: koefisien', 'B: koefisien', 'C: belum ada']
  const show = (line: string, note: string, tone: (row: number, i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: rows.map((row, r) => ({ kind: 'array' as const, label: labels[r], slots: n, cells: row.map((x, i) => ({ id: i, text: x, sub: i, tone: tone(r, i) })) })),
  })

  const reorder = (a: number[]) => {
    const bits = Math.log2(n)
    const flip = (i: number) => parseInt(i.toString(2).padStart(bits, '0').split('').reverse().join(''), 2)
    return a.map((_, i) => a[flip(i)])
  }
  /** One block of butterflies, changed in place. */
  const block = (a: number[], i: number, len: number, w: number) => {
    for (let j = i, z = 1; j < i + len / 2; j++, z = (z * w) % MOD) {
      const [u, v] = [a[j], (a[j + len / 2] * z) % MOD]
      a[j] = (u + v) % MOD
      a[j + len / 2] = (u - v + MOD) % MOD
    }
  }
  const whole = (a: number[], inverse: boolean) => {
    const out = reorder(a)
    for (let len = 2; len <= n; len *= 2) for (let i = 0; i < n; i += len) block(out, i, len, power(ROOT, inverse ? 96 - 96 / len : 96 / len))
    return out
  }

  yield show('pad', `Kalikan dua polinom. Hasilnya punya ${need} koefisien, jadi perlu paling sedikit ${need} titik. Pangkat dua terdekat: ${n}.`)
  rows[A] = Array.from({ length: n }, (_, i) => p[i] ?? 0)
  rows[B] = Array.from({ length: n }, (_, i) => q[i] ?? 0)
  yield show('pad', `Isi sisanya dengan 0. Semua hitungan di sini modulo ${MOD}, supaya angkanya kecil.`, (r, i) => (r === A && i >= p.length) || (r === B && i >= q.length) ? 'candidate' : undefined)

  rows[A] = reorder(rows[A] as number[])
  labels[A] = 'A: urutan genap dulu, lalu ganjil'
  yield show('order', 'Susun ulang A: indeks genap ke kiri, ganjil ke kanan, begitu terus di tiap separuhnya. Sekarang tiap angka sendirian adalah polinom kecil yang sudah dihitung.', (r) => (r === A ? 'active' : undefined))
  for (let len = 2; len <= n; len *= 2) {
    const w = power(ROOT, 96 / len)
    for (let i = 0; i < n; i += len) {
      const a = rows[A] as number[]
      const [u, v] = [a[i], a[i + len / 2]]
      const tone = (r: number, j: number): Tone | undefined => (r !== A || j < i || j >= i + len ? undefined : j < i + len / 2 ? 'active' : 'candidate')
      const zs = Array.from({ length: len / 2 }, (_, j) => power(w, j))
      yield {
        ...show('butterfly', `Gabungkan dua kelompok berisi ${len / 2}. Yang kuning dikali ${zs.join(', ')}. Lalu kiri = oranye + kuning, kanan = oranye − kuning.`, tone),
        ask: ask(
          `Pasangan pertama: ${u} dan ${v} (dikali 1). Menjadi apa, modulo ${MOD}?`,
          `${(u + v) % MOD} dan ${(u - v + MOD) % MOD}`,
          [`${(u + v) % MOD} dan ${(v - u + MOD) % MOD}`, `${(u * v) % MOD} dan ${(u + v) % MOD}`, `${(u + v + 1) % MOD} dan ${(u - v + MOD + 1) % MOD}`],
          `Jumlahnya ${u} + ${v}, selisihnya ${u} − ${v}. Hasil negatif ditambah ${MOD}.`,
        ),
      }
      const next = [...a]
      block(next, i, len, w)
      rows[A] = next
      labels[A] = len === n ? `A: nilainya di ${n} titik` : `A: kelompok berisi ${len} selesai`
      yield show('butterfly', len === n ? `Selesai: ini nilai polinom A di ${n} titik berbeda, dihitung dengan ${Math.log2(n)} tingkat saja.` : `Kelompok ini sekarang berisi nilai polinom kecilnya di ${len} titik.`, (r, j) => (r === A && j >= i && j < i + len ? 'done' : undefined))
    }
  }
  rows[B] = whole(rows[B] as number[], false)
  labels[B] = `B: nilainya di ${n} titik`
  yield show('both', 'Lakukan hal yang sama pada B.', (r) => (r === B ? 'done' : undefined))

  const [a, b] = [rows[A] as number[], rows[B] as number[]]
  rows[C] = a.map((x, i) => (x * b[i]) % MOD)
  labels[C] = `C: nilainya di ${n} titik`
  yield show('pointwise', `Nilai C di satu titik adalah nilai A kali nilai B di titik itu. Cukup ${n} perkalian. Contoh titik 0: ${a[0]} × ${b[0]} = ${a[0] * b[0]}, modulo ${MOD} = ${(a[0] * b[0]) % MOD}.`, (r) => (r === C ? 'active' : 'candidate'))
  const raw = whole(rows[C] as number[], true)
  rows[C] = raw
  labels[C] = `C: koefisien, masih dikali ${n}`
  yield {
    ...show('back', `Kembali dari nilai ke koefisien: transformasi yang sama dengan pengali kebalikannya. Hasilnya masih ${n} kali terlalu besar.`, (r) => (r === C ? 'active' : undefined)),
    ask: ask(
      `Koefisien C[0] yang benar = A[0] × B[0] dari soal. Berapa?`,
      p[0] * q[0],
      [p[0] + q[0], p[0] * q[0] + 1, (raw[0] + 1) % MOD, raw[0]],
      `${p[0]} × ${q[0]} = ${p[0] * q[0]}. Yang tertulis sekarang ${raw[0]}, yaitu ${n} × ${p[0] * q[0]} modulo ${MOD}.`,
    ),
  }
  const share = power(n, MOD - 2)
  rows[C] = raw.map((x) => (x * share) % MOD)
  labels[C] = 'C: koefisien'
  yield show('divide', `Bagi dengan ${n}, artinya kalikan dengan ${share}, karena ${n} × ${share} = ${n * share} ≡ 1 modulo ${MOD}.`, (r) => (r === C ? 'done' : undefined))
  const result = (rows[C] as number[]).slice(0, need)
  yield show('end', `Hasil: ${result.join(' ')}. C[k] adalah jumlah semua A[i] × B[k − i].`, (r, i) => (r === C && i < need ? 'done' : undefined))
  return result
}
