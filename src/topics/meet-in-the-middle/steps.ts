/** Counts subsets with a given sum by listing the sums of both halves. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the number of subsets of `a` whose sum is x. */
export function* countSubsets(a: number[], x: number): Generator<Step, number> {
  const half = Math.floor(a.length / 2)
  let left = [0]
  let right = [0]
  let count = 0

  /** `now` is an index in the left list, `hits` are indices in the right list. */
  const show = (line: string, note: string, cell: (i: number) => Tone | undefined = () => undefined, now = -1, hits: number[] = []): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Array, target ${x} (ki = separuh kiri, ka = separuh kanan)`, cells: a.map((v, i) => ({ id: i, text: v, sub: i < half ? 'ki' : 'ka', tone: cell(i) })) },
      { kind: 'array', label: 'Semua jumlah dari separuh kiri', slots: 2 ** half, cells: left.map((v, i) => ({ id: i, text: v, tone: i === now ? 'active' : now >= 0 && i < now ? 'discard' : undefined })) },
      { kind: 'array', label: 'Semua jumlah dari separuh kanan', slots: 2 ** (a.length - half), cells: right.map((v, i) => ({ id: i, text: v, tone: hits.includes(i) ? 'done' : undefined })) },
    ],
  })

  yield show('empty', `Belah array menjadi dua. Tiap separuh dimulai dari subset kosong, jumlahnya 0.`, (i) => (i < half ? 'candidate' : undefined))
  for (const [i, v] of a.entries()) {
    if (i < half) left = [...left, ...left.map((s) => s + v)]
    else right = [...right, ...right.map((s) => s + v)]
    const size = i < half ? left.length : right.length
    yield show('double', `Dengan ${v}, tiap jumlah lama punya kembaran yang bertambah ${v}. Separuh ${i < half ? 'kiri' : 'kanan'} sekarang punya ${size} jumlah.`, (k) => (k === i ? 'active' : undefined))
  }
  right = [...right].sort((p, q) => p - q)
  yield show('sort', 'Urutkan yang kanan supaya bisa dicari dengan binary search.')
  for (const [i, s] of left.entries()) {
    const need = x - s
    const hits = right.flatMap((v, j) => (v === need ? [j] : []))
    yield {
      ...show('match', `Dari kiri diambil ${s}. Pasangannya harus menggenapi menjadi ${x}.`, undefined, i),
      ask: ask(`Dari kiri diambil ${s}, targetnya ${x}. Jumlah berapa yang dicari di kanan?`, need, [x, s, x + s], `${x} − ${s} = ${need}.${need < 0 ? ' Semua angkanya tidak negatif, jadi pasangannya tidak ada.' : ''}`),
    }
    count += hits.length
    yield show('match', `${need} muncul ${hits.length} kali di kanan. Total sejauh ini ${count}.`, undefined, i, hits)
  }
  yield show('end', `Ada ${count} subset. Yang ditulis hanya ${left.length} + ${right.length} jumlah, bukan ${2 ** a.length}.`)
  return count
}
