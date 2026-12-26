/** Segment tree whose nodes keep their block sorted. Drawn as one table row per level. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Counts values below x in a[l..r], both ends included. The length of `a` is a power of two. */
export function* countBelow(a: number[], [l, r]: [number, number], x: number): Generator<Step, number> {
  const n = a.length
  /** rows[k] = the array after sorting every block of length 2^k. */
  const rows: number[][] = [a]
  const levels = Math.log2(n) + 1
  interface Block { k: number; from: number }
  const size = (b: Block) => 2 ** b.k
  const name = (b: Block) => (b.k ? `${b.from}..${b.from + size(b) - 1}` : `${b.from}`)

  const show = (line: string, note: string, tone: (k: number, i: number) => Tone | undefined = () => undefined, cell: (i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Array', cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: cell(i) })) },
      table('Baris = panjang blok. Isi tiap blok sudah terurut', '', a.map((_, i) => i), Array.from({ length: levels }, (_, k) => 2 ** k), (k, i) => rows[k]?.[i] ?? '', tone),
    ],
  })
  /** Alternating tones make the blocks of one row visible. */
  const stripes = (level: number) => (k: number, i: number): Tone | undefined => (k !== level ? undefined : Math.floor(i / 2 ** level) % 2 ? 'candidate' : 'active')

  yield show('leaf', 'Paling bawah pohon: blok sepanjang 1, belum ada yang diurutkan.', (k) => (k ? undefined : 'candidate'))
  for (let k = 1; k < levels; k++) {
    rows.push(Array.from({ length: n / 2 ** k }, (_, b) => a.slice(b * 2 ** k, (b + 1) * 2 ** k).sort((p, q) => p - q)).flat())
    yield show('build', `Gabungkan tiap dua blok menjadi blok terurut sepanjang ${2 ** k}, seperti di merge sort.`, stripes(k))
  }

  /** Same walk as the code: from the leaves up, taking a block whenever its parent would stick out. */
  const blocks: Block[] = []
  for (let k = 0, lo = l, hi = r + 1; lo < hi; k++, lo >>= 1, hi >>= 1) {
    if (lo & 1) blocks.push({ k, from: lo++ * 2 ** k })
    if (hi & 1) blocks.push({ k, from: --hi * 2 ** k })
    // At the root both ends are 0 and 1, so the odd right end above takes it.
  }
  const inBlock = (b: Block, k: number, i: number) => k === b.k && i >= b.from && i < b.from + size(b)
  const range = (i: number): Tone | undefined => (i >= l && i <= r ? 'candidate' : undefined)
  let count = 0
  yield show('ask', `Berapa angka di a[${l}..${r}] yang lebih kecil dari ${x}? Rentangnya tertutup oleh ${blocks.length} blok.`, (k, i) => (blocks.some((b) => inBlock(b, k, i)) ? 'candidate' : undefined), range)
  for (const [at, b] of blocks.entries()) {
    const values = rows[b.k].slice(b.from, b.from + size(b))
    const found = values.filter((v) => v < x).length
    const tone = (k: number, i: number): Tone | undefined => (inBlock(b, k, i) ? 'active' : blocks.slice(0, at).some((o) => inBlock(o, k, i)) ? 'done' : blocks.some((o) => inBlock(o, k, i)) ? 'candidate' : undefined)
    if (size(b) > 1) {
      yield {
        ...show('add', `Blok ${name(b)} berisi ${values.join(', ')}, sudah terurut. Cari tempat ${x} dengan binary search.`, tone, range),
        ask: ask(`Berapa angka di blok ${name(b)} yang lebih kecil dari ${x}?`, found, [size(b) - found, found + 1, found - 1, values.filter((v) => v <= x).length].filter((c) => c >= 0 && c <= size(b)), `Isinya ${values.join(', ')}. ${found ? `Tepat ${found} angka pertama lebih kecil dari ${x}.` : `Angka terkecilnya saja sudah tidak lebih kecil dari ${x}.`}`),
      }
    }
    count += found
    yield show('add', `Blok ${name(b)} menyumbang ${found}. Jumlah sejauh ini ${count}.`, tone, range)
  }
  yield show('end', `Ada ${count} angka yang lebih kecil dari ${x}.`, (k, i) => (blocks.some((b) => inBlock(b, k, i)) ? 'done' : undefined), (i) => (i >= l && i <= r && a[i] < x ? 'done' : undefined))
  return count
}
