/** Sparse table for range minimum: blocks of length 1, 2, 4, 8, then two overlapping blocks per question. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the smallest of a[l..r], both ends included. */
export function* sparseMin(a: number[], [l, r]: [number, number]): Generator<Step, number> {
  const n = a.length
  const levels = Math.floor(Math.log2(n)) + 1
  const t: number[][] = [a]
  const span = (i: number, k: number) => (k ? `a[${i}..${i + 2 ** k - 1}]` : `a[${i}]`)

  const show = (line: string, note: string, tone: (k: number, i: number) => Tone | undefined = () => undefined, cell: (i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Array', cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: cell(i) })) },
      table('Baris = panjang blok, kolom = awal blok', '', a.map((_, i) => i), Array.from({ length: levels }, (_, k) => 2 ** k), (k, i) => t[k]?.[i] ?? '', tone),
    ],
  })

  yield show('base', 'Baris pertama: blok sepanjang 1, yaitu arraynya sendiri.', (k) => (k ? undefined : 'done'))
  for (let k = 1; k < levels; k++) {
    const half = 2 ** (k - 1)
    const count = n - 2 ** k + 1
    // Any place whose halves differ makes a real question.
    const i = Math.max(0, Array.from({ length: count }, (_, j) => j).findIndex((j) => t[k - 1][j] !== t[k - 1][j + half]))
    const [x, y] = [t[k - 1][i], t[k - 1][i + half]]
    yield {
      ...show('level', `Blok sepanjang ${2 ** k} terdiri dari dua blok sepanjang ${half}. Contohnya yang mulai di ${i}.`, (row, c) => (row === k - 1 && (c === i || c === i + half) ? 'candidate' : undefined), (c) => (c >= i && c < i + 2 ** k ? 'candidate' : undefined)),
      ask: ask(`Berapa nilai terkecil ${span(i, k)}?`, Math.min(x, y), [Math.max(x, y), x + y, ...a.slice(i, i + 2 ** k)], `Yang lebih kecil dari ${x} (${span(i, k - 1)}) dan ${y} (${span(i + half, k - 1)}).`),
    }
    t.push(Array.from({ length: count }, (_, j) => Math.min(t[k - 1][j], t[k - 1][j + half])))
    yield show('join', `Isi seluruh baris dengan cara yang sama: ${count} blok.`, (row, c) => (row === k && c < count ? 'active' : undefined))
  }

  const length = r - l + 1
  const k = Math.floor(Math.log2(length))
  const second = r - 2 ** k + 1
  const inside = (c: number): Tone | undefined => (c >= l && c <= r ? 'candidate' : undefined)
  yield {
    ...show('size', `Cari yang terkecil di a[${l}..${r}], panjangnya ${length}.`, () => undefined, inside),
    ask: ask(
      `Panjang rentangnya ${length}. Blok sepanjang berapa yang dipakai?`,
      2 ** k,
      [2 ** (k + 1), 2 ** (k - 1), 1].filter((c) => c >= 1 && c <= 2 ** levels),
      `${2 ** k} adalah pangkat dua terbesar yang tidak lebih dari ${length}. Dua blok sepanjang itu pasti menutup seluruh rentang.`,
    ),
  }
  const best = Math.min(t[k][l], t[k][second])
  yield show(
    'query',
    second === l ? `Satu blok pas menutup rentangnya. Yang terkecil ${best}.` : `Satu blok dari kiri (${t[k][l]}), satu dari kanan (${t[k][second]}). ${second < l + 2 ** k ? 'Keduanya boleh bertumpuk. ' : ''}Yang terkecil ${best}.`,
    (row, c) => (row === k && (c === l || c === second) ? 'active' : undefined),
    (c) => (c >= l && c <= r ? 'done' : undefined),
  )
  return best
}
