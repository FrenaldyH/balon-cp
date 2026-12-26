/** Fenwick tree: every cell stores the sum of a block whose length is its lowest set bit. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const low = (i: number) => i & -i
/** Subscript 2 says that the digits are binary. */
const bin = (i: number) => `${i.toString(2)}₂`

/** Runs sum(q), then a[p] += x, then sum(q) again. Positions start at 1. Returns both sums. */
export function* fenwick(input: number[], q: number, [p, x]: [number, number]): Generator<Step, [number, number]> {
  const a = [...input]
  const n = a.length
  const t = Array.from({ length: n + 1 }, (_, i) => a.slice(i - low(i), i).reduce((s, v) => s + v, 0))
  const block = (i: number) => (low(i) === 1 ? `a[${i}]` : `a[${i - low(i) + 1}..${i}]`)

  /** Tones are given per position: `ta` for the array, `tt` for the tree. */
  const show = (line: string, note: string, ta: (i: number) => Tone | undefined, tt: (i: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Array a', cells: a.map((v, i) => ({ id: i, text: v, sub: i + 1, tone: ta(i + 1) })) },
      { kind: 'array', label: 't[i] = jumlah blok yang berakhir di i (angka kecil = panjang bloknya)', cells: a.map((_, i) => ({ id: i, text: t[i + 1], sub: low(i + 1), tone: tt(i + 1) })) },
    ],
  })
  const none = () => undefined

  yield show('init', 'Panjang blok t[i] adalah bit terendah dari i. Contohnya 6 = 110₂, bit terendahnya 2, jadi t[6] menyimpan dua elemen.', none, none)

  /** One prefix sum. */
  function* sum(): Generator<Step, number> {
    let s = 0
    const used: number[] = []
    yield show('ask', `Hitung a[1] + … + a[${q}]. Mulai dari t[${q}].`, (i) => (i <= q ? 'candidate' : undefined), none)
    for (let i = q; i > 0; i -= low(i)) {
      s += t[i]
      const from = i - low(i)
      const now = i
      yield {
        ...show('down', `Tambah t[${i}] = ${t[i]}, yang menutup ${block(i)}. Jumlah sejauh ini ${s}.`, (k) => (k > now ? (k <= q ? 'done' : undefined) : k > from ? 'active' : 'candidate'), (k) => (k === now ? 'active' : used.includes(k) ? 'done' : undefined)),
        ask: from
          ? ask(`Sudah termasuk ${block(i)}. t berapa yang diambil berikutnya?`, `t[${from}]`, [i - 1, i >> 1, from >> 1, i + low(i)].filter((c) => c > 0 && c <= n).map((c) => `t[${c}]`), `Bit terendah dari ${i} = ${bin(i)} adalah ${low(i)}. Hapus bit itu: ${i} − ${low(i)} = ${from}, tepat sebelum blok tadi.`)
          : undefined,
      }
      used.push(i)
    }
    yield show('sum', `Indeksnya mencapai 0. Jumlahnya ${s}, dari ${used.length} blok saja.`, (i) => (i <= q ? 'done' : undefined), (i) => (used.includes(i) ? 'done' : undefined))
    return s
  }

  const before = yield* sum()
  a[p - 1] += x
  yield show('add', `Tambah ${x} ke a[${p}]. Blok mana saja yang memuatnya?`, (i) => (i === p ? 'active' : undefined), none)
  const changed: number[] = []
  for (let i = p; i <= n; i += low(i)) {
    t[i] += x
    const now = i
    const next = i + low(i)
    yield {
      ...show('up', low(i) === 1 ? `t[${i}] hanya berisi a[${i}] sendiri, sekarang ${t[i]}.` : `t[${i}] menutup ${block(i)}, termasuk a[${p}]. Nilainya menjadi ${t[i]}.`, (k) => (k === p ? 'active' : k > now - low(now) && k <= now ? 'candidate' : undefined), (k) => (k === now ? 'active' : changed.includes(k) ? 'done' : undefined)),
      ask:
        next <= n
          ? ask(`Blok berikutnya yang memuat a[${p}] ada di t berapa?`, `t[${next}]`, [i + 1, i * 2, n, i - low(i)].filter((c) => c > 0 && c <= n && !(c - low(c) < p && p <= c)).map((c) => `t[${c}]`), `Tambahkan bit terendahnya: ${i} + ${low(i)} = ${next}.`)
          : undefined,
    }
    changed.push(i)
  }
  const after = yield* sum()
  return [before, after]
}
