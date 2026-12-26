/** Segment tree with lazy propagation: a node keeps a promise for its children until someone needs them. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Adds x to a[l..r], then returns the sum of a[from..to]. The length is a power of two. */
export function* lazyAdd(a: number[], [l, r, x]: number[], [from, to]: number[]): Generator<Step, number> {
  const n = a.length
  const sum = [...Array.from({ length: n }, () => 0), ...a]
  for (let i = n - 1; i > 0; i--) sum[i] = sum[2 * i] + sum[2 * i + 1]
  const add = sum.map(() => 0)
  const ids = Array.from({ length: 2 * n - 1 }, (_, i) => i + 1)
  /** First and last index that node i covers. */
  const covers = (i: number) => {
    let [lo, hi] = [i, i]
    while (lo < n) [lo, hi] = [2 * lo, 2 * hi + 1]
    return [lo - n, hi - n]
  }
  const name = (i: number) => (i >= n ? `a[${i - n}]` : covers(i).join('-'))
  /** Nodes that were used whole in the current operation. */
  let whole: number[] = []

  const show = (line: string, note: string, now: number[] = [], label = 'Isi simpul = jumlah. +angka = titipan'): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label,
        nodes: ids.map((i) => ({
          id: i,
          parent: i === 1 ? null : i >> 1,
          text: sum[i],
          sub: name(i) + (i < n && add[i] ? ` +${add[i]}` : ''),
          tone: (now.includes(i) ? 'active' : whole.includes(i) ? 'done' : undefined) as Tone | undefined,
        })),
      },
    ],
  })
  const apply = (i: number, by: number) => {
    const [lo, hi] = covers(i)
    sum[i] += by * (hi - lo + 1)
    add[i] += by
  }
  /** Before going below i, its promise must be passed on. */
  function* push(i: number): Generator<Step> {
    if (!add[i]) return
    const by = add[i]
    apply(2 * i, by)
    apply(2 * i + 1, by)
    add[i] = 0
    yield show('push', `Sebelum turun, titipan +${by} diteruskan ke ${name(2 * i)} dan ${name(2 * i + 1)}.`, [2 * i, 2 * i + 1])
  }

  yield show('build', `Pohon jumlah seperti biasa. Tugas pertama: tambah ${x} ke a[${l}] sampai a[${r}].`)

  function* update(i: number): Generator<Step> {
    const [lo, hi] = covers(i)
    if (r < lo || hi < l) return
    const len = hi - lo + 1
    if (l <= lo && hi <= r) {
      yield {
        ...show('apply', `${name(i)} seluruhnya di dalam rentang.`, [i]),
        ask:
          len === 1
            ? undefined
            : ask(
                `Simpul ${name(i)} sekarang ${sum[i]}, dan semua elemennya ditambah ${x}. Jumlahnya menjadi berapa?`,
                sum[i] + x * len,
                [sum[i] + x, sum[i], sum[i] + x * n],
                `Ada ${len} elemen, masing-masing bertambah ${x}: ${sum[i]} + ${len} × ${x} = ${sum[i] + x * len}.`,
              ),
      }
      apply(i, x)
      whole.push(i)
      yield show('apply', len === 1 ? `Daun: tambah ${x} langsung.` : `Tambah ${len} × ${x} sekaligus, titipkan +${x} untuk anaknya, lalu berhenti.`, [i])
      return
    }
    yield show('down', `${name(i)} hanya sebagian di dalam rentang. Turun ke anaknya.`, [i])
    yield* push(i)
    yield* update(2 * i)
    yield* update(2 * i + 1)
    sum[i] = sum[2 * i] + sum[2 * i + 1]
    yield show('pull', `Kembali ke ${name(i)}: ${sum[2 * i]} + ${sum[2 * i + 1]} = ${sum[i]}.`, [i])
  }
  yield* update(1)

  whole = []
  let total = 0
  const label = () => `Jumlah a[${from}..${to}] sejauh ini: ${total}`
  yield show('split', `Tugas kedua: jumlah a[${from}] sampai a[${to}]. Titipan yang belum diteruskan masih menunggu.`, [], label())
  function* query(i: number): Generator<Step> {
    const [lo, hi] = covers(i)
    if (to < lo || hi < from) return
    if (from <= lo && hi <= to) {
      total += sum[i]
      whole.push(i)
      yield show('take', `${name(i)} seluruhnya di dalam: ambil ${sum[i]}. Titipannya sudah termasuk.`, [i], label())
      return
    }
    yield* push(i)
    yield show('split', `${name(i)} hanya sebagian. Turun ke anaknya.`, [i], label())
    yield* query(2 * i)
    yield* query(2 * i + 1)
  }
  yield* query(1)
  yield show('take', `Selesai: ${total}. Bagian yang tidak ditanyakan tidak pernah disentuh.`, [], label())
  return total
}
