/** Counts pairs with a small sum by moving two pointers towards each other. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export function* countPairs(input: number[], x: number): Generator<Step, number> {
  const a = input.map((v, id) => ({ v, id }))
  let [l, r, count] = [0, a.length - 1, 0]

  /** `counted` paints the partners that were just counted together. */
  const show = (line: string, note: string, counted = -1): Step => {
    const tone = (i: number): Tone | undefined => {
      if (line === 'sort') return undefined
      if (counted >= 0) return i === counted ? 'active' : i > counted && i <= r ? 'done' : 'discard'
      return line === 'check' && (i === l || i === r) ? 'active' : i < l || i > r || line === 'end' ? 'discard' : undefined
    }
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: `Pasangan berjumlah ≤ ${x}: ${count}`,
          cells: a.map((e, i) => ({ id: e.id, text: e.v, sub: i, tone: tone(i) })),
          pointers: line === 'sort' ? [] : [{ at: l, label: 'l' }, { at: r, label: 'r' }],
        },
      ],
    }
  }

  yield show('sort', `Hitung pasangan yang jumlahnya paling banyak ${x}.`)
  a.sort((p, q) => p.v - q.v)
  yield show('sort', 'Urutkan dulu. Sekarang menggeser l ke kanan menambah jumlah, dan menggeser r ke kiri menguranginya.')
  while (l < r) {
    const sum = a[l].v + a[r].v
    const fits = sum <= x
    const plus = (k: number) => `Tambah ${k} pasangan, l maju`
    yield {
      ...show('check', `a[${l}] + a[${r}] = ${a[l].v} + ${a[r].v} = ${sum}.`),
      ask: ask(
        `Jumlahnya ${sum}, batasnya ${x}. Apa yang terjadi?`,
        fits ? plus(r - l) : 'r mundur, tidak ada yang dihitung',
        [fits ? 'r mundur, tidak ada yang dihitung' : plus(r - l), plus(1)],
        fits
          ? `Kalau dengan a[${r}] yang terbesar saja masih cukup, semua elemen di antara l dan r juga cukup. Itu ${r - l} pasangan sekaligus.`
          : `a[${l}] adalah yang terkecil yang tersisa. Kalau dengannya saja sudah lebih dari ${x}, a[${r}] tidak punya pasangan lagi.`,
      ),
    }
    if (fits) {
      count += r - l
      l++
      yield show('left', `${sum} ≤ ${x}: a[${l - 1}] cocok dengan ${r - l + 1} elemen di kanannya. l maju.`, l - 1)
    } else {
      r--
      yield show('right', `${sum} > ${x}: a[${r + 1}] terlalu besar untuk siapa pun. r mundur.`)
    }
  }
  yield show('end', `l dan r bertemu. Jawabannya ${count}, dengan paling banyak ${a.length - 1} geseran.`)
  return count
}
