/** Splits 1..n into two groups with equal sums, taking the largest number that still fits. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the sum of each group, or -1. */
export function* twoGroups(n: number): Generator<Step, number> {
  const total = (n * (n + 1)) / 2
  const groups: [number[], number[]] = [[], []]
  let need = total / 2

  /** `next` is the number being placed, `last` the one just placed. */
  const show = (line: string, note: string, next = 0, last = 0): Step => {
    const placed = new Set(groups.flat())
    const left = Array.from({ length: n }, (_, i) => n - i).filter((k) => !placed.has(k))
    const row = (label: string, list: number[]) => ({
      kind: 'array' as const,
      label,
      slots: n,
      cells: list.map((k) => ({ id: k, text: k, tone: k === last ? ('active' as const) : ('done' as const) })),
    })
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: 'Belum dibagi', slots: n, cells: left.map((k) => ({ id: k, text: k, tone: k === next ? ('candidate' as const) : undefined })) },
        row(total % 2 ? 'Kelompok A' : `Kelompok A, masih perlu ${need}`, groups[0]),
        row('Kelompok B', groups[1]),
      ],
    }
  }

  yield {
    ...show('total', `Jumlah 1 sampai ${n} adalah ${n} × ${n + 1} / 2 = ${total}.`),
    ask: ask(
      'Bisakah dibagi menjadi dua kelompok berjumlah sama?',
      total % 2 ? 'Mustahil' : 'Mungkin bisa',
      ['Mustahil', 'Mungkin bisa'],
      total % 2 ? `${total} ganjil. Dua jumlah yang sama selalu menghasilkan bilangan genap.` : `${total} genap, jadi tidak ada halangan dari sisi ini. Namun, genap saja belum bukti; susunannya masih harus dibuat.`,
    ),
  }
  if (total % 2) {
    yield show('odd', `${total} ganjil, jadi mustahil. Membuktikan "tidak bisa" adalah separuh dari soal konstruktif.`)
    return -1
  }
  yield show('need', `Tiap kelompok harus berjumlah ${total / 2}. Tawarkan angka dari yang terbesar ke kelompok A.`, n)
  for (let k = n; k >= 1; k--) {
    const fits = k <= need
    const rest = (k * (k - 1)) / 2
    const before = need
    // The question is asked before the number moves.
    yield {
      ...show('need', `Giliran ${k}. Kelompok A masih perlu ${need}.`, k),
      ask: ask(
        `Ke mana ${k}?`,
        fits ? 'Kelompok A' : 'Kelompok B',
        ['Kelompok A', 'Kelompok B'],
        fits ? `${k} ≤ ${need}, masih muat.` : `${k} > ${need}, tidak muat di A.`,
      ),
    }
    if (fits) need -= k
    groups[fits ? 0 : 1].push(k)
    yield show(
      fits ? 'take' : 'skip',
      fits
        ? `${k} ≤ ${before}: masuk A, tinggal ${need}. ${k > 1 ? `Sisa angka berjumlah ${rest}, jadi selalu cukup.` : ''}`.trim()
        : `${k} > ${before}: masuk B. Kebutuhan ${need} masih bisa dipenuhi angka yang lebih kecil.`,
      0,
      k,
    )
  }
  yield show('end', `Kedua kelompok berjumlah ${total / 2}: ${groups[0].join(' + ')} = ${groups[1].join(' + ')}.`)
  return total / 2
}
