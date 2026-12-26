/** Aliens trick: replace "at most k segments" by a fee per segment, and search for the right fee. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

interface Plan {
  value: number
  /** Taken cells: start and end of every segment. */
  runs: [number, number][]
}

export const minus = (x: number) => String(x).replace('-', '−')

/** best[j]: the best plan with at most j segments, for j = 0..most. Only the drawing needs this, the real code does not. */
export function plans(a: number[], most: number): Plan[] {
  const better = (p: Plan | null, q: Plan | null) => (!p || (q && q.value > p.value) ? q : p)
  let open: (Plan | null)[] = Array(most + 1).fill(null)
  const best: Plan[] = Array.from({ length: most + 1 }, () => ({ value: 0, runs: [] }))
  a.forEach((x, i) => {
    open = open.map((o, j) => {
      const longer = o && { value: o.value + x, runs: [...o.runs.slice(0, -1), [o.runs[o.runs.length - 1][0], i] as [number, number]] }
      const fresh = j > 0 ? { value: best[j - 1].value + x, runs: [...best[j - 1].runs, [i, i] as [number, number]] } : null
      return better(longer, fresh)
    })
    open.forEach((o, j) => (best[j] = better(best[j], o)!))
  })
  return best
}

/** Returns the largest total of at most k disjoint segments. */
export function* aliens(a: number[], k: number): Generator<Step, number> {
  const runs = a.filter((x, i) => x > 0 && !(a[i - 1] > 0)).length
  const best = plans(a, Math.max(k, runs))
  const heads = best.map((_, j) => j)
  let lo = 0
  let hi = a.reduce((sum, x) => sum + Math.max(x, 0), 0)

  const show = (line: string, note: string, fee: number | null, peak = -1, tone: 'active' | 'done' = 'active'): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Angka, dan segmen yang diambil',
        cells: a.map((x, i) => ({ id: i, text: minus(x), tone: peak >= 0 && best[peak].runs.some(([l, r]) => l <= i && i <= r) ? tone : undefined })),
      },
      table(
        'Total terbaik menurut batas banyak segmen',
        '≤',
        heads,
        ['total', `pajak ${fee ?? '?'}`],
        (r, j) => (r === 0 ? best[j].value : fee === null ? '' : minus(best[j].value - fee * j)),
        (r, j) => (j === peak ? tone : r === 0 && j === k ? 'candidate' : undefined),
      ),
      { kind: 'array', label: 'Pajak terkecil dan terbesar yang masih mungkin', cells: [{ id: 'lo', text: lo }, { id: 'hi', text: hi }] },
    ],
  })

  yield show('range', `Batas "paling banyak ${k} segmen" diganti pajak: tiap segmen membayar λ, jumlah segmennya bebas. Baris total hanya diintip, kodenya tidak menghitungnya.`, null)
  while (lo < hi) {
    const fee = (lo + hi) >> 1
    const after = best.map((p, j) => p.value - fee * j)
    const top = Math.max(...after)
    const count = after.indexOf(top)
    const enough = count <= k
    yield {
      ...show('try', `Pajak ${fee}: untung bersih terbesar ${top}, dengan ${count} segmen.`, fee, count),
      ask: ask(
        `Pajak ${fee} menghasilkan ${count} segmen, batasnya ${k}. Berikutnya?`,
        enough ? 'Coba pajak lebih murah' : 'Naikkan pajak',
        ['Coba pajak lebih murah', 'Naikkan pajak'],
        enough ? 'Jumlahnya sudah memenuhi batas. Yang dicari pajak terkecil yang masih memenuhi.' : 'Segmennya kebanyakan. Pajak yang lebih mahal membuat segmen lebih jarang.',
      ),
    }
    if (enough) hi = fee
    else lo = fee + 1
    yield show(enough ? 'enough' : 'raise', enough ? `${count} ≤ ${k}: pajak ${fee} cukup. Batas atas menjadi ${hi}.` : `${count} > ${k}: pajak ${fee} terlalu murah. Batas bawah menjadi ${lo}.`, fee, count)
  }
  const value = Math.max(...best.map((p, j) => p.value - lo * j))
  const total = value + lo * k
  yield show('end', `Pajak ${lo} pas. Kembalikan pajaknya: ${value} + ${lo} × ${k} = ${total}.`, lo, k, 'done')
  return total
}
