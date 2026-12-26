/** Sqrt decomposition: whole blocks at once, and single elements only at the two ends. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Sets a[p] = x, then returns the sum of a[l..r]. */
export function* blockSum(input: number[], [p, x]: number[], [from, to]: number[]): Generator<Step, number> {
  const a = [...input]
  const n = a.length
  const b = Math.ceil(Math.sqrt(n))
  const sum = Array.from({ length: Math.ceil(n / b) }, (_, k) => a.slice(k * b, k * b + b).reduce((s, v) => s + v, 0))
  const range = (k: number) => `${k * b}-${Math.min(n, k * b + b) - 1}`
  const taken = new Set<number>()
  const blocks = new Set<number>()
  let total = 0
  let picks = 0

  /** Tones for elements and blocks. Without them, what was already added is blue. */
  const show = (line: string, note: string, cell: (i: number) => Tone | undefined = () => undefined, block: (k: number) => Tone | undefined = () => undefined, label = 'Array a'): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label, cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: cell(i) ?? (taken.has(i) ? 'done' : undefined) })) },
      { kind: 'array', label: 'Jumlah tiap blok', slots: n, cells: sum.map((v, k) => ({ id: k, text: v, sub: range(k), tone: block(k) ?? (blocks.has(k) ? 'done' : undefined) })) },
    ],
  })

  yield show('build', `Ada ${n} elemen. √${n} dibulatkan ke atas = ${b}, jadi tiap blok berisi ${b} elemen dan jumlahnya disimpan.`)
  const home = Math.floor(p / b)
  const diff = x - a[p]
  a[p] = x
  sum[home] += diff
  yield show('update', `Ubah a[${p}] menjadi ${x}. Jumlah blok ${range(home)} ikut berubah ${diff < 0 ? diff : `+${diff}`}. Blok lain tidak.`, (i) => (i === p ? 'active' : undefined), (k) => (k === home ? 'active' : undefined))

  let l = from
  const label = () => `Jumlah a[${from}..${to}] sejauh ini: ${total}`
  while (l <= to) {
    const whole = l % b === 0 && l + b - 1 <= to
    const k = Math.floor(l / b)
    const left = l
    yield {
      ...show(whole ? 'block' : 'single', `Sekarang di indeks ${l}. Sisa rentang ditandai kuning.`, (i) => (i >= left && i <= to ? 'candidate' : undefined), undefined, label()),
      ask: ask(
        `Di indeks ${l}, blok ini menutup ${range(k)} dan rentang berakhir di ${to}. Apa langkah berikutnya?`,
        whole ? 'Ambil jumlah satu blok' : 'Ambil satu elemen',
        ['Ambil jumlah satu blok', 'Ambil satu elemen', 'Lompati'],
        whole ? `Indeks ${l} adalah awal blok, dan blok itu habis sebelum rentang berakhir. Satu angka mewakili ${b} elemen.` : l % b ? `Indeks ${l} ada di tengah blok, jadi jumlah bloknya memuat elemen di luar rentang.` : 'Blok ini lebih panjang dari sisa rentang, jadi jumlahnya terlalu besar.',
      ),
    }
    picks++
    if (whole) {
      total += sum[k]
      for (let i = l; i < l + b; i++) taken.add(i)
      blocks.add(k)
      l += b
      yield show('block', `Ambil blok ${range(k)} sekaligus: +${sum[k]}.`, undefined, (j) => (j === k ? 'active' : undefined), label())
    } else {
      total += a[l]
      taken.add(l)
      l++
      yield show('single', `Ambil a[${left}] saja: +${a[left]}.`, (i) => (i === left ? 'active' : undefined), undefined, label())
    }
  }
  yield show('end', `Selesai: ${total}, dengan ${picks} pengambilan untuk ${to - from + 1} elemen.`, undefined, undefined, label())
  return total
}
