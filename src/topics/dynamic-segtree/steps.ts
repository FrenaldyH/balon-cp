/** Segment tree over 16 positions that creates its nodes only when a point needs them. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export const SIZE = 16

/** Adds each [position, value], then returns the sum over positions l..r. */
export function* sparseSum(points: number[][], [l, r]: number[]): Generator<Step, number> {
  /** Nodes that exist: number in the full tree (root 1, children 2i and 2i + 1) to sum. */
  const sum = new Map<number, number>([[1, 0]])
  const covers = (i: number) => {
    let [lo, hi] = [i, i]
    while (lo < SIZE) [lo, hi] = [2 * lo, 2 * hi + 1]
    return [lo - SIZE, hi - SIZE]
  }
  const name = (i: number) => (i >= SIZE ? `${i - SIZE}` : covers(i).join('-'))
  const slots = new Set(points.map(([p]) => p)).size
  let taken: number[] = []

  const show = (line: string, note: string, now = -1, path: number[] = [], label = ''): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: label || `Simpul yang ada: ${sum.size} dari ${2 * SIZE - 1}`,
        slots,
        nodes: [...sum.keys()]
          .sort((a, b) => a - b)
          .map((i) => ({ id: i, parent: i === 1 ? null : i >> 1, text: sum.get(i)!, sub: name(i), tone: (i === now ? 'active' : taken.includes(i) ? 'done' : path.includes(i) ? 'candidate' : undefined) as Tone | undefined })),
      },
    ],
  })

  yield show('start', `Posisinya 0 sampai ${SIZE - 1}, tetapi di awal hanya akar yang dibuat. Bayangkan ukuran aslinya 10⁹.`)
  for (const [p, x] of points) {
    const path: number[] = []
    for (let i = p + SIZE; i; i >>= 1) path.unshift(i)
    const fresh = path.filter((i) => !sum.has(i)).length
    sum.set(1, sum.get(1)! + x)
    yield {
      ...show('root', `Tambah ${x} di posisi ${p}. Mulai dari akar, lalu turun ke arah ${p}.`, 1),
      ask: ask(
        `Dari akar ke posisi ${p} ada ${path.length} simpul. Berapa yang harus dibuat baru?`,
        fresh,
        [path.length, fresh + 1, Math.max(0, fresh - 1), 0],
        fresh ? `Yang sudah dibuat titik sebelumnya dipakai lagi. ${fresh} sisanya baru.` : 'Jalurnya persis sama dengan titik sebelumnya, jadi semua simpul sudah ada.',
      ),
    }
    for (const [depth, i] of path.entries()) {
      if (!depth) continue
      const made = !sum.has(i)
      sum.set(i, (sum.get(i) ?? 0) + x)
      yield show(made ? 'create' : 'down', made ? `${name(i)} belum ada: buat, isinya ${x}.` : `${name(i)} sudah ada: tambah ${x} menjadi ${sum.get(i)}.`, i, path.slice(0, depth))
    }
  }

  let total = 0
  const label = () => `Jumlah posisi ${l}..${r} sejauh ini: ${total}`
  function* query(i: number): Generator<Step> {
    const [lo, hi] = covers(i)
    if (r < lo || hi < l) return
    if (!sum.has(i)) {
      yield show('empty', `${name(i)} belum pernah dibuat, jadi jumlahnya 0. Tidak perlu turun.`, -1, [i >> 1], label())
      return
    }
    if (l <= lo && hi <= r) {
      total += sum.get(i)!
      taken = [...taken, i]
      yield show('take', `${name(i)} seluruhnya di dalam rentang: ambil ${sum.get(i)}.`, i, [], label())
      return
    }
    yield show('split', `${name(i)} hanya sebagian di dalam ${l}..${r}. Periksa kedua anaknya.`, i, [], label())
    yield* query(2 * i)
    yield* query(2 * i + 1)
  }
  yield* query(1)
  yield show('take', `Selesai: ${total}, dengan ${sum.size} simpul, bukan ${2 * SIZE - 1}.`, -1, [], label())
  return total
}
