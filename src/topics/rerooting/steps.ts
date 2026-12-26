/** Sum of distances from every node: one pass up for the root, one pass down for all others. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns the sum of distances for nodes 1..n. */
export function* allRoots(parents: number[]): Generator<Step, number[]> {
  const n = parents.length + 1
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const kids = (u: number) => ids.filter((v) => up(v) === u)
  const size = new Map<number, number>()
  const sum = new Map<number, number>()
  /** Nodes whose sum covers the whole tree, not only their subtree. */
  const final = new Set<number>()

  const show = (line: string, note: string, tone: (v: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Di bawah simpul: ukuran subtree | jumlah jarak',
        nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, sub: size.has(v) ? `${size.get(v)} | ${sum.get(v)}` : ' ', tone: tone(v) ?? (final.has(v) ? 'done' : undefined) })),
      },
    ],
  })

  yield show('start', 'Jumlahkan jarak dari satu simpul ke semua simpul lain. Kita mau jawabannya untuk setiap simpul.')

  /** First pass, children before parents. */
  function* gather(u: number): Generator<Step> {
    const below = kids(u)
    for (const v of below) yield* gather(v)
    size.set(u, 1 + below.reduce((s, v) => s + size.get(v)!, 0))
    sum.set(u, below.reduce((s, v) => s + sum.get(v)! + size.get(v)!, 0))
    if (!below.length) return
    const parts = below.map((v) => `(${sum.get(v)} + ${size.get(v)})`).join(' + ')
    yield show('gather', `Simpul ${u}: tiap simpul di bawah anaknya satu langkah lebih jauh, jadi ${parts} = ${sum.get(u)}.`, (v) => (v === u ? 'active' : below.includes(v) ? 'candidate' : undefined))
  }
  yield* gather(1)
  final.add(1)
  yield show('root', `Untuk akar, ${sum.get(1)} sudah jawaban sebenarnya. Untuk simpul lain, itu baru jarak di dalam subtree-nya.`)

  /** Second pass, parents before children. */
  function* shift(u: number): Generator<Step> {
    for (const v of kids(u)) {
      const [s, k] = [sum.get(u)!, size.get(v)!]
      const right = s - k + (n - k)
      const tone = (x: number): Tone | undefined => (x === v ? 'active' : x === u ? 'candidate' : undefined)
      yield {
        ...show('shift', `Pindahkan akar dari ${u} ke ${v}. ${k} simpul di subtree ${v} mendekat satu langkah, ${n - k} lainnya menjauh.`, tone),
        ask: ask(`Jumlah jarak dari ${u} adalah ${s}. Berapa jumlah jarak dari ${v}?`, right, [s - k, s + k - (n - k), s + (n - k), s], `${s} − ${k} + ${n - k} = ${right}.`),
      }
      sum.set(v, right)
      final.add(v)
      yield show('shift', `Jumlah jarak dari ${v}: ${s} − ${k} + ${n - k} = ${right}.`, tone)
      yield* shift(v)
    }
  }
  yield* shift(1)
  const all = ids.map((v) => sum.get(v)!)
  const best = Math.min(...all)
  yield show('end', `Semua jawaban didapat dengan dua kali jalan. Simpul paling pusat: ${ids.filter((v) => sum.get(v) === best).join(' dan ')}, dengan jumlah ${best}.`)
  return all
}
