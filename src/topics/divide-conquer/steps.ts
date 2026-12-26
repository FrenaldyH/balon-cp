/** Merge sort that counts inversions while merging. */
import { ask } from '../../engine/run.ts'
import type { Cell, Step, Tone } from '../../engine/types.ts'

export function* inversions(input: number[]): Generator<Step, number> {
  const a = input.map((v, id) => ({ v, id }))
  let count = 0
  let merged: typeof a = []

  /** Paints the part [l, r) that is being merged; i and j are the fronts of its two halves. */
  const show = (line: string, note: string, part?: { l: number; m: number; r: number; i: number; j: number }): Step => {
    const tone = (k: number): Tone | undefined => {
      if (line === 'end') return 'done'
      if (!part || k < part.l || k >= part.r) return undefined
      if (k < part.i || (k >= part.m && k < part.j)) return 'discard'
      return k === part.i || k === part.j ? 'active' : 'candidate'
    }
    const cell = (e: (typeof a)[number], extra: Partial<Cell>): Cell => ({ id: e.id, text: e.v, ...extra })
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: `Array a. Inversi sejauh ini: ${count}`,
          cells: a.map((e, k) => cell(e, { sub: k, tone: tone(k) })),
          pointers: part ? [...(part.i < part.m ? [{ at: part.i, label: 'i' }] : []), ...(part.j < part.r ? [{ at: part.j, label: 'j' }] : [])] : [],
        },
        { kind: 'array', label: 'Hasil gabungan sementara', slots: a.length + 2, cells: merged.map((e) => cell(e, { tone: 'done' })) },
      ],
    }
  }

  /** Asks how many inversions the next move adds, as long as both halves still have elements. */
  const question = (m: number, r: number, i: number, j: number) => {
    if (i === m || j === r) return undefined
    const [x, y] = [a[i].v, a[j].v]
    const right = x <= y ? 0 : m - i
    return ask(
      `Depan kiri ${x}, depan kanan ${y}. Berapa inversi yang bertambah setelah ini?`,
      right,
      [m - i, 1, 0, r - j],
      x <= y
        ? `${x} ≤ ${y}, jadi ${x} yang diambil. Ia tidak melompati siapa pun.`
        : `${y} diambil lebih dulu dan melompati semua sisa bagian kiri. Bagian itu urut, jadi ${m - i} elemen semuanya lebih besar dari ${y}.`,
    )
  }

  function* sort(l: number, r: number): Generator<Step> {
    if (r - l <= 1) return
    const m = Math.floor((l + r) / 2)
    yield* sort(l, m)
    yield* sort(m, r)
    let [i, j] = [l, m]
    merged = []
    const now = () => ({ l, m, r, i, j })
    const name = (from: number, to: number) => (to - from === 1 ? `a[${from}]` : `a[${from}..${to - 1}]`)
    yield { ...show('split', `${name(l, m)} dan ${name(m, r)} masing-masing sudah urut. Gabungkan.`, now()), ask: question(m, r, i, j) }
    while (i < m || j < r) {
      if (j === r || (i < m && a[i].v <= a[j].v)) {
        const e = a[i++]
        merged.push(e)
        yield { ...show('left', `Ambil ${e.v} dari kiri. Tidak ada inversi baru.`, now()), ask: question(m, r, i, j) }
      } else {
        const e = a[j++]
        merged.push(e)
        count += m - i
        yield {
          ...show('right', m > i ? `Ambil ${e.v} dari kanan. Ia melompati ${m - i} elemen kiri yang lebih besar: +${m - i}.` : `Bagian kiri habis. Ambil ${e.v} dari kanan.`, now()),
          ask: question(m, r, i, j),
        }
      }
    }
    a.splice(l, r - l, ...merged)
    merged = []
    yield show('copy', `Salin kembali: ${name(l, r)} sekarang urut.`, { l, m: r, r, i: r, j: r })
  }

  yield show('split', 'Potong dua terus sampai tiap bagian berisi satu elemen. Satu elemen pasti sudah urut.')
  yield* sort(0, a.length)
  yield show('end', `Semua urut, dan inversinya ${count}. Bubble sort akan butuh tepat ${count} pertukaran.`)
  return count
}
