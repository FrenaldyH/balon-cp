/** Fenwick tree in two dimensions: every cell of t covers a block that ends at that cell. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

const low = (i: number) => i & -i
/** Indices that an update visits going up, and a prefix sum visits going down. */
const upwards = (i: number, n: number) => {
  const out: number[] = []
  for (; i <= n; i += low(i)) out.push(i)
  return out
}
const downwards = (i: number) => {
  const out: number[] = []
  for (; i > 0; i -= low(i)) out.push(i)
  return out
}

/** Adds x to cell (r, c), then returns the sum of the rectangle. Rows and columns start at 1. */
export function* rectangleSum(input: number[][], [r, c, x]: number[], [r1, c1, r2, c2]: number[]): Generator<Step, number> {
  const g = input.map((row) => [...row])
  const [n, m] = [g.length, g[0].length]
  const t = g.map((row) => row.map(() => 0))
  g.forEach((row, i) => row.forEach((v, j) => upwards(i + 1, n).forEach((a) => upwards(j + 1, m).forEach((b) => (t[a - 1][b - 1] += v)))))
  const count = (k: number) => Array.from({ length: k }, (_, i) => i + 1)

  /** Tones get rows and columns that start at 1. */
  const show = (line: string, note: string, cell: (i: number, j: number) => Tone | undefined, tree: (i: number, j: number) => Tone | undefined, label = 'Grid a'): Step => ({
    line,
    note,
    panels: [
      table(label, 'a', count(m), count(n), (i, j) => g[i][j], (i, j) => cell(i + 1, j + 1)),
      table('Fenwick tree t: tiap kotak = jumlah satu blok', 't', count(m), count(n), (i, j) => t[i][j], (i, j) => tree(i + 1, j + 1)),
    ],
  })
  /** The block of a that t[i][j] covers. */
  const inBlock = (i: number, j: number) => (a: number, b: number) => a > i - low(i) && a <= i && b > j - low(j) && b <= j
  const target = (i: number, j: number) => i >= r1 && i <= r2 && j >= c1 && j <= c2

  yield show('start', 'Baris dan kolom masing-masing memakai aturan Fenwick tree. t sudah diisi dari a.', () => undefined, () => undefined)
  const cells = upwards(r, n).flatMap((i) => upwards(c, m).map((j) => [i, j]))
  yield {
    ...show('add', `Tambah ${x} di baris ${r}, kolom ${c}.`, (i, j) => (i === r && j === c ? 'active' : undefined), () => undefined),
    ask: ask(
      `Baris ${r} naik ke ${upwards(r, n).join(', ')}. Kolom ${c} naik ke ${upwards(c, m).join(', ')}. Berapa kotak t yang berubah?`,
      cells.length,
      [upwards(r, n).length + upwards(c, m).length, 1, n * m, cells.length + 1],
      `Setiap baris berpasangan dengan setiap kolom: ${upwards(r, n).length} × ${upwards(c, m).length} = ${cells.length}.`,
    ),
  }
  g[r - 1][c - 1] += x
  for (const [i, j] of cells) t[i - 1][j - 1] += x
  yield show('add', `${cells.length} kotak yang bloknya memuat sel itu bertambah ${x}.`, (i, j) => (i === r && j === c ? 'active' : undefined), (i, j) => (cells.some(([a, b]) => a === i && b === j) ? 'active' : undefined))

  yield show('corners', `Jumlah baris ${r1}-${r2}, kolom ${c1}-${c2} = empat jumlah yang semuanya mulai dari pojok kiri atas.`, (i, j) => (target(i, j) ? 'candidate' : undefined), () => undefined)
  let total = 0
  const parts: [string, number, number][] = [
    ['+', r2, c2],
    ['−', r1 - 1, c2],
    ['−', r2, c1 - 1],
    ['+', r1 - 1, c1 - 1],
  ]
  for (const [sign, a, b] of parts) {
    if (!a || !b) continue
    let s = 0
    const done: [number, number][] = []
    const label = () => `${sign} baris 1-${a}, kolom 1-${b}. Total: ${total}`
    for (const i of downwards(a))
      for (const j of downwards(b)) {
        s += t[i - 1][j - 1]
        const before = [...done]
        done.push([i, j])
        yield {
          ...show(
            'prefix',
            `t[${i}][${j}] = ${t[i - 1][j - 1]} menutup blok oranye. Jumlah bagian ini: ${s}.`,
            (y, z) => (inBlock(i, j)(y, z) ? 'active' : before.some(([p, q]) => inBlock(p, q)(y, z)) ? 'done' : y <= a && z <= b ? 'candidate' : undefined),
            (y, z) => (y === i && z === j ? 'active' : before.some(([p, q]) => p === y && q === z) ? 'done' : undefined),
            label(),
          ),
        }
      }
    total += sign === '+' ? s : -s
    yield {
      ...show('corners', `Bagian ini ${s}, dan tandanya ${sign}. Total sekarang ${total}.`, (i, j) => (i <= a && j <= b ? 'done' : target(i, j) ? 'candidate' : undefined), () => undefined, label()),
    }
  }
  yield {
    ...show('corners', `Selesai: jumlah persegi panjang itu ${total}.`, (i, j) => (target(i, j) ? 'done' : undefined), () => undefined, `Baris ${r1}-${r2}, kolom ${c1}-${c2}: ${total}`),
  }
  return total
}
